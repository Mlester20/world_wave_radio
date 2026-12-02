# WorldWave Radio — Project Blueprint (v2)

A global multi-station online radio web app. Guests browse and play freely; verified users can favorite stations.

**Stack:** Laravel + **Breeze (React/Inertia, already installed)** · React · Tailwind CSS · shadcn/ui · Lucide · MySQL · `hls.js` · Resend · Radio Browser API

**Design source of truth:** put the four prototype screens in `docs/design/` (keep the filenames):

| File | Defines |
|---|---|
| `WorldWave_Radio___Discover.png` | App shell, sidebar, topbar, filter chips, hero, station grid, pagination, player bar |
| `WorldWave___Sign_in.png` | Sign In modal |
| `WorldWave___Create_account.png` | Create Account modal |
| `WorldWave___Reset_password.png` | Forgot Password modal |

> **Note on colors:** hex values below were estimated from the PNGs. Replace them with exact values from your design file before finalizing `app.css`.

---

## 1. System Overview

| Concern | Decision |
|---|---|
| Rendering | Laravel monolith, Inertia + React. Breeze provides the auth backend and scaffolding. |
| Radio data | Radio Browser API, **only called from Laravel** (`RadioBrowserService`). |
| Caching | `Cache::remember`: 15 min station searches, 6 h countries/tags/stats. Stale fallback on upstream failure. |
| Pagination | **Fetch once, paginate locally.** Laravel fetches up to 200 stations per filter combination, caches the list, and slices it into pages (see §7). This gives exact totals and numbered pages like the prototype. |
| Auth | Email + password only (Breeze). Register, login, forgot/reset password, email verification. **No OAuth.** |
| Mail | Resend as the Laravel mailer. |
| Playback | One persistent `<audio>` element owned by a React provider inside a **persistent Inertia layout**. `hls.js` only for `.m3u8`. |
| Favorites | MySQL `favorite_stations`; requires authenticated **and** verified user. |
| Recently Played | `localStorage` (last 20). Works for guests; no DB table. |
| Theme | Dark by default, light optional via the moon toggle (stored in `localStorage`). |
| i18n | UI language selector (`EN` in the prototype). English at launch, structure ready for more (see §11). |

### Architecture flow

```mermaid
flowchart LR
  subgraph Browser
    L[Persistent AppLayout]
    P[PlayerProvider + audio element + hls.js]
    PG[Inertia Pages: Discover / Favorites / Recent / Auth / Legal]
    M[Auth modal]
    L --- P
    L --- PG
    L --- M
  end
  subgraph Laravel
    C[DiscoverController / FavoriteController / StationClickController]
    S[RadioBrowserService]
    CA[(Cache)]
    DB[(MySQL)]
    BR[Breeze Auth controllers]
  end
  RB[Radio Browser API]
  RS[Resend]

  PG -- Inertia visit --> C
  M -- POST login/register/forgot --> BR
  C --> S --> CA
  S -- miss --> RB
  C -- is_favorited --> DB
  C -- Inertia props --> PG
  P -- direct stream --> ST[(Radio streams)]
  BR -- mail --> RS
```

**Key principle:** audio goes **directly** from the radio server to the user's `<audio>` element. Laravel only supplies metadata and never proxies audio.

---

## 2. Design Tokens (from prototype)

| Token | Hex (approx.) | Usage |
|---|---|---|
| `--ww-bg` | `#0B0F17` | App background |
| `--ww-surface` | `#131A26` | Sidebar, cards, player bar, modals |
| `--ww-surface-2` | `#182235` | Inputs, hover, country count pills, tag pills |
| `--ww-border` | `#1E2A3B` | Card borders, dividers, input borders |
| `--ww-text` | `#E8EEF6` | Primary text |
| `--ww-muted` | `#7C8A9D` | Secondary text, placeholders, section labels |
| `--ww-primary` | `#4FE3D4` | Primary buttons, active states, links, play button, heart (filled) |
| `--ww-primary-fg` | `#062B28` | Text on primary buttons (dark on teal) |
| `--ww-primary-soft` | `rgba(79,227,212,.12)` | Active nav bg, active card tint, hero panel tint |
| `--ww-amber` | `#F5B94A` | `LIVE` indicator on idle cards, "N stations live now" badge |
| `--ww-danger` | `#F43F5E` | Errors, destructive actions |

Map these to shadcn variables (`--background`, `--card`, `--popover`, `--primary`, `--primary-foreground`, `--secondary`, `--muted`, `--muted-foreground`, `--border`, `--input`, `--ring`) in `resources/css/app.css`.

**Typography:** Inter (or Geist). Page titles 600 weight, about 28 px. Section labels (`BROWSE BY COUNTRY`, `GENRES / TAGS`, `FILTERS`) are uppercase, 11 px, `tracking-wider`, muted. The kicker `DISCOVER THE WORLD` is uppercase teal.

**Shape & size hints (1440 × 900 frame):**

| Element | Size |
|---|---|
| Sidebar | 260 px wide |
| Topbar | ~92 px (search 44 px high) |
| Player bar | ~92 px, fixed bottom |
| Station card | ~358 × 174, radius 12 |
| Modal | 504 px wide, radius 16, padding 40 |
| Inputs / primary buttons | 48 px high, radius 8 |
| Grid gap | 20 px |

**Light theme:** not designed. Proposed defaults: bg `#F4F7FA`, surface `#FFFFFF`, border `#DDE5EE`, text `#0F1724`, primary `#0FB5A6` (darker teal for contrast). Needs design sign-off.

---

## 3. Screen Specs

### 3.1 App shell (Discover mockup)

**Sidebar**
- Logo block: teal rounded square with waveform icon, `WorldWave`, caption `RADIO WITHOUT BORDERS`.
- Nav: **Discover** (compass), **Favorites** (heart), **Recently Played** (clock). Active item: `--ww-primary-soft` background, teal text, 3 px teal bar on the left edge.
- **Browse by country:** "Find a country" input (client-side filter), pinned list with flag, name, and count pill. Default pins: PH, JP, US, GB, KR (`config/radio.php`). **View all countries →** opens a dialog listing every country with search.
- **Genres / Tags:** pills (default set: OPM, Pop, News, Jazz, Lo-Fi, Rock, Chill, from `config/radio.php`). Selected pill is teal outline with tint. Clicking toggles the `tag` filter.
- Footer: pulsing teal dot + "The world is on air".

**Topbar**
- Search input with search icon, placeholder "Search global radio stations, countries, or genres…", and `⌘K` hint (Ctrl+K on Windows/Linux). The shortcut focuses the input.
- Suggestions dropdown while typing: *Stations matching "q"*, plus *Country: X* and *Genre: Y* if the query matches a known country or tag.
- Grid / list view toggle, moon (theme) toggle, language selector (`EN ⌄`).
- Guests see **Sign In / Sign Up** in the topbar; signed-in users see an avatar menu (Profile, Verify email if needed, Sign out).

**Filter row**
- Label `FILTERS`, active chips with ×, `Clear all`, and the right-aligned tagline "Tune in. Feel connected."
- Chips: **Live only** (default on), **128 kbps+** (bitrate minimum), and chips for active country, tag, codec.
- Adding filters: the mockup only shows chips, so clicking `FILTERS` opens a popover with *Live only*, *Min bitrate* (64 / 128 / 192+), and *Codec* (MP3 / AAC / OGG / HLS). **Proposed, needs your confirmation.**

**Header & hero**
- Kicker `DISCOVER THE WORLD`, title "Featured & Live Stations", subtitle "Local favorites. Global discoveries. Always live." The title adapts: country filter → "{Country} Stations", tag → "{Tag} Stations", search → `Results for "q"`.
- Amber badge: "{total} stations live now" (shows `200+` when capped).
- Hero panel: "No borders. Just good radio." + two stats: **195+ countries to explore** and **30k+ stations, one world** (from `/stats` and the countries list, cached 6 h, floored to a "k+" format).

**Station grid**
- 3 columns desktop, 2 tablet, 1 mobile. List mode uses rows with the same info.
- **Card contents:** logo tile, name, country, `Language / Language`, up to 2 tag pills, `LIVE` marker (amber dot when idle), `128 kbps · MP3`, heart (top right), circular play button (bottom right).
- **Active (playing) card:** teal border and tint, teal `LIVE` dot, equalizer bars + `ON AIR`, play button becomes a filled teal pause button.
- **Logo tile:** the favicon if it loads. Otherwise a colored tile whose hue is hashed from the station name, showing a **frequency parsed from the name** (regex `\b\d{2,3}(\.\d)?\b`, for example "107.5") or else initials (max 4 chars).
- **Footer:** "Showing {from}–{to} of {total} live stations" and numbered pagination `1 2 3 4 ›` (ellipsis for more than 7 pages).

**Player bar (fixed bottom)**
- **Top edge:** thin teal line. Since live streams have no progress, it is an indeterminate shimmer while `loading/buffering`, a static 30 %-opacity teal line while `playing`, and danger-colored on error.
- **Left:** logo tile, station name, `Country · tag / tag`, heart.
- **Center:** Shuffle · Previous · **Play/Pause (large teal circle)** · Next · Repeat · `LIVE` badge. Caption below: "Streaming in high quality" (bitrate ≥ 128), "Connecting…", "Buffering…", or the error message.
- **Right:** volume icon + slider + `70%`, **Sleep timer**, **Queue**, **Fullscreen (Now Playing)**.
- Shuffle picks a random station from the queue. Repeat means "loop the queue" (Next at the end wraps to the first). Repeat-one has no meaning for live radio.
- Sleep timer: Off / 15 / 30 / 45 / 60 / 90 min, with a 10 s volume fade before pausing, and a countdown shown on the icon.
- Queue: a `Sheet` listing the current queue, click to play, current item highlighted.
- Fullscreen: an overlay with large artwork tile, station info, main controls, and the equalizer visual.

### 3.2 Auth modals (Sign In / Create Account / Reset Password mockups)

All three share a layout: dimmed + blurred Discover behind, a 504 px card with header (logo block left, `×` close right), divider, title (28 px, 600), subtitle (muted), form, primary button, footer links.

| Modal | Fields & elements |
|---|---|
| **Sign In** — "Welcome back to WorldWave" | Email (mail icon), Password (lock icon + eye toggle), **Remember me** checkbox (checked by default), **Forgot password?** link, **Sign In** button, "Don't have an account? **Create one**", **Continue browsing as guest** (closes modal). Email field shows the teal focus ring. |
| **Create Account** — "Create your WorldWave account" | **Full Name / Display Name** (user icon, "How should we call you?"), Email, Password ("Create a password", helper "Use at least 8 characters, including a number."), **Confirm Password**, **Create Account** button, terms text (links to `/terms` and `/privacy`), "Already have an account? **Sign in**". |
| **Reset Password** — "Reset your password" | Email, **Send Reset Link** button, "← Back to Sign In". |

**Not in the mockups (needs design, follow the same layout):**
- **Verify Email notice:** shows the user's email, **Resend Verification Email** button with a 60 s countdown, "Sign out" link.
- **Set new password** (opened from the email link `/reset-password/{token}`): Email (readonly), New password, Confirm, **Reset Password** button.
- **Guest heart prompt:** the Sign In modal with a reason line above the title ("Sign in to save favorites").
- **Loading, empty, error states** for Discover, Favorites, Recently Played.
- **Mobile and tablet** layouts: proposed behavior is sidebar into a `Sheet`, a compact two-row player, a stacked filter row, a full-width modal.

---

## 4. Folder & File Structure (adapted to Breeze)

Breeze already created `Pages/`, `Layouts/`, `Components/` and `routes/auth.php`. Keep what is useful, replace what conflicts.

### Laravel

```
app/
├─ Http/
│  ├─ Controllers/
│  │  ├─ Auth/…                        # Breeze (adjust redirects, see §9)
│  │  ├─ DiscoverController.php
│  │  ├─ FavoriteController.php
│  │  ├─ RecentController.php          # renders shell page (data is client-side)
│  │  ├─ StationClickController.php
│  │  ├─ LegalController.php           # /terms, /privacy
│  │  └─ ProfileController.php         # Breeze
│  ├─ Middleware/HandleInertiaRequests.php   # shared props
│  └─ Requests/
│     ├─ StationSearchRequest.php
│     └─ StoreFavoriteRequest.php
├─ Models/
│  ├─ User.php                         # implements MustVerifyEmail
│  └─ FavoriteStation.php
├─ Providers/AppServiceProvider.php    # RateLimiter + Password::defaults
└─ Services/RadioBrowserService.php
config/
├─ services.php                        # radio_browser block
└─ radio.php                           # pinned countries, genre pills, featured, page size
database/migrations/…_create_favorite_stations_table.php
routes/
├─ web.php
└─ auth.php                            # Breeze
```

### React (`resources/js`) — examples use `.tsx`; use `.jsx` if your Breeze install is JavaScript

```
resources/js/
├─ app.tsx                              # createInertiaApp + default persistent layout
├─ Layouts/
│  └─ AppLayout.tsx                     # NEW: providers + shell; replaces AuthenticatedLayout/GuestLayout
├─ Pages/
│  ├─ Discover.tsx
│  ├─ Favorites.tsx
│  ├─ Recent.tsx
│  ├─ Legal/Terms.tsx, Privacy.tsx
│  ├─ Auth/                             # Breeze pages, restyled; render the same forms as the modal
│  │  ├─ Login.tsx, Register.tsx, ForgotPassword.tsx, ResetPassword.tsx, VerifyEmail.tsx
│  └─ Profile/…                         # Breeze, restyled (low priority)
├─ Components/
│  ├─ Shell/        Sidebar.tsx, Topbar.tsx, CountryList.tsx, CountryDialog.tsx, TagPills.tsx,
│  │                SearchBar.tsx, SearchSuggestions.tsx, FilterBar.tsx, FilterPopover.tsx,
│  │                ViewToggle.tsx, ThemeToggle.tsx, LanguageSelect.tsx, UserMenu.tsx
│  ├─ Stations/     StationGrid.tsx, StationCard.tsx, StationRow.tsx, StationLogo.tsx,
│  │                FavoriteButton.tsx, Pagination.tsx, HeroPanel.tsx, EmptyState.tsx, StationSkeleton.tsx
│  ├─ Player/       PlayerBar.tsx, PlayPauseButton.tsx, VolumeSlider.tsx, LiveBadge.tsx,
│  │                StreamBadge.tsx, Equalizer.tsx, SleepTimer.tsx, QueueSheet.tsx, NowPlayingOverlay.tsx
│  ├─ Auth/         AuthModal.tsx, LoginForm.tsx, RegisterForm.tsx, ForgotForm.tsx,
│  │                ResetForm.tsx, VerifyNotice.tsx, PasswordInput.tsx, AuthField.tsx
│  └─ ui/           # shadcn/ui
├─ Store/Context/
│  ├─ PlayerContext.tsx
│  ├─ FavoritesContext.tsx
│  ├─ RecentlyPlayedContext.tsx
│  ├─ AuthModalContext.tsx              # open('login'|'register'|'forgot'|'verify', reason?)
│  └─ ThemeContext.tsx
├─ i18n/  index.ts, locales/en.json
├─ lib/   audioEngine.ts, stream.ts, stationLogo.ts, utils.ts
└─ types/ index.d.ts
```

**Breeze leftovers to remove or replace:** `Layouts/AuthenticatedLayout`, `Layouts/GuestLayout`, `Pages/Dashboard`, `Pages/Welcome`, the `dashboard` route. Breeze components (`TextInput`, `PrimaryButton`, `Modal`, and so on) can stay until the shadcn replacements are in.

---

## 5. Database Schema (MySQL)

### `users`
Breeze/Laravel default. `User implements MustVerifyEmail`. Register stores the **Full Name / Display Name** in `name`.

### `favorite_stations`

| Column | Type | Notes |
|---|---|---|
| `id` | bigint unsigned PK | |
| `user_id` | foreignId → `users.id` | `cascadeOnDelete()` |
| `stationuuid` | char(36) | Radio Browser UUID |
| `name` | string(255) | |
| `stream_url` | text | from `url_resolved` |
| `favicon` | text, nullable | |
| `country` | string(100), nullable | |
| `countrycode` | char(2), nullable | ISO 3166-1 alpha-2 |
| `codec` | string(20), nullable | |
| `bitrate` | unsignedInteger, default 0 | |
| `created_at`, `updated_at` | timestamps | |

**Constraint:** `UNIQUE (user_id, stationuuid)`.

```php
Schema::create('favorite_stations', function (Blueprint $t) {
    $t->id();
    $t->foreignId('user_id')->constrained()->cascadeOnDelete();
    $t->char('stationuuid', 36);
    $t->string('name');
    $t->text('stream_url');
    $t->text('favicon')->nullable();
    $t->string('country', 100)->nullable();
    $t->char('countrycode', 2)->nullable();
    $t->string('codec', 20)->nullable();
    $t->unsignedInteger('bitrate')->default(0);
    $t->timestamps();
    $t->unique(['user_id', 'stationuuid']);
});
```

---

## 6. `config/radio.php`

```php
return [
    'page_size'      => 12,     // 3-column grid
    'fetch_limit'    => 200,    // stations fetched per filter combo, then paginated locally
    'pinned_countries' => ['PH', 'JP', 'US', 'GB', 'KR'],
    'genre_pills'    => ['opm', 'pop', 'news', 'jazz', 'lo-fi', 'rock', 'chill'],
    'featured_uuids' => [],     // optional curated stationuuids shown first on unfiltered Discover
    'min_bitrate_options' => [64, 128, 192],
];
```

---

## 7. Radio Browser Integration

**Base URL:** `https://de1.api.radio-browser.info/json` · **Header:** `User-Agent: WorldWaveRadio/1.0` · Keep a mirror list in `config/services.php` and retry the next host on connection failure.

### Endpoints used

| Purpose | Request |
|---|---|
| Search | `GET /stations/search?countrycode=PH&name=…&tag=…&bitrateMin=128&codec=MP3&hidebroken=true&order=clickcount&reverse=true&limit=200` |
| Countries | `GET /countries?hidebroken=true&order=stationcount&reverse=true` → use `iso_3166_1`, `name`, `stationcount` |
| Tags | `GET /tags?hidebroken=true&order=stationcount&reverse=true&limit=40` |
| Global stats | `GET /stats` → total working stations for the hero panel |
| Count a play | `GET /url/{stationuuid}` (once per play start) |

### Rules

- **Filter by `countrycode`** (ISO alpha-2), never by display name.
- **Live only (default on):** send `hidebroken=true` and drop rows where `lastcheckok != 1`. When the user removes the chip (`live=0`), omit `hidebroken` and keep offline stations, flagged `is_online: false` and rendered dimmed.
- **Mapped fields:** `stationuuid`, `name`, `url_resolved`, `favicon`, `country`, `countrycode`, `language`, `tags`, `codec`, `bitrate`, `lastcheckok`.
- **Normalization:** trim `name`; `tags` CSV → `string[]`; `language` CSV → capitalized array (shown as `Filipino / English`); empty `favicon` → `null`; `is_secure` (https) and `is_hls`; `frequency` (parsed from the name, may be `null`).
- **Pagination (fetch once, paginate locally):**
  1. Cache key = `rb:search:{md5(sorted filters WITHOUT page)}`, TTL 15 min, holding up to 200 normalized stations.
  2. Laravel slices `page_size` items for the requested `page` and returns `total`, `last_page`, `capped` (`total == fetch_limit`).
  3. Page changes cost zero upstream calls. UI shows `200+` when `capped`.
- **Never cache `is_favorited`.** Attach it per request from MySQL.

### `RadioBrowserService`

```php
class RadioBrowserService
{
    public function search(array $filters): array;  // full normalized list (cached 15 min)
    public function paginate(array $filters): array; // ['data','current_page','last_page','total','capped','error']
    public function countries(): array;              // [{code,name,stationcount}] (6 h)
    public function tags(): array;                   // [{name,stationcount}] (6 h)
    public function stats(): array;                  // ['stations' => int, 'countries' => int] (6 h)
    public function registerClick(string $uuid): void; // fire-and-forget, 3 s timeout
    private function get(string $path, array $query): array; // withUserAgent, timeout(8), retry(2,200), mirrors
}
```

**Stale fallback:** every successful fetch also writes `{key}:stale` with `Cache::forever`. On upstream failure serve `:stale`; if none exists return empty data with `error = true`.

---

## 8. Routes & Inertia Contracts

Use Ziggy's `route()` helper in React (Breeze includes it).

| Method | URI | Name | Middleware | Target |
|---|---|---|---|---|
| GET | `/` , `/discover` | `discover` | — | `DiscoverController@index` |
| GET | `/favorites` | `favorites.index` | `auth`, `verified` | `FavoriteController@index` |
| POST | `/favorites` | `favorites.store` | `auth`, `verified` | upsert, `back()` |
| DELETE | `/favorites/{stationuuid}` | `favorites.destroy` | `auth`, `verified` | `back()` |
| GET | `/recent` | `recent` | — | `RecentController@index` |
| POST | `/radio/click/{stationuuid}` | `radio.click` | `throttle:60,1` | 204 |
| GET | `/terms`, `/privacy` | `terms`, `privacy` | — | `LegalController` |
| — | Breeze auth | `login`, `register`, `password.request`, `password.reset`, `verification.notice`, `verification.send`, … | Breeze | Breeze |

**Discover query params:** `q`, `country` (ISO), `tag`, `sort` (`clickcount` | `votes` | `name`), `page`, `live` (`1` default | `0`), `bitrate` (64 | 128 | 192), `codec` (`MP3`|`AAC`|`OGG`|`HLS`).

```ts
export interface Station {
  stationuuid: string;
  name: string;
  stream_url: string;
  favicon: string | null;
  frequency: string | null;     // parsed from name, e.g. "107.5"
  country: string;
  countrycode: string;
  language: string[];
  tags: string[];
  codec: string;
  bitrate: number;              // 0 = unknown
  is_secure: boolean;
  is_hls: boolean;
  is_online: boolean;
  is_favorited: boolean;
}

export interface SharedProps {
  auth: { user: null | { id: number; name: string; email: string; email_verified: boolean } };
  favoriteIds: string[];
  flash: { success?: string; error?: string; warning?: string; status?: string };
  locale: string;
}

export interface DiscoverProps extends SharedProps {
  stations: { data: Station[]; current_page: number; last_page: number; total: number; capped: boolean };
  filters: { q: string; country: string | null; tag: string | null; sort: string; page: number;
             live: boolean; bitrate: number | null; codec: string | null };
  countries: { code: string; name: string; stationcount: number }[];
  tags: { name: string; stationcount: number }[];
  stats: { stations: number; countries: number };
  upstream_error: boolean;
}

export interface FavoritesProps extends SharedProps { stations: Station[] }
```

---

## 9. Auth & Email (Breeze + Resend)

**Already provided by Breeze:** register, login (with `remember`), logout, forgot/reset password, email verification routes (`verification.notice`, `verification.verify`, `verification.send`).

**Adjustments:**

1. `User implements MustVerifyEmail` (the Registered event then sends the verification email).
2. Password rule in `AppServiceProvider::boot()`: `Password::defaults(fn () => Password::min(8)->numbers());` (matches the helper text in the mockup).
3. Register request already has `name`, `email`, `password`, `password_confirmation`. Rename UI labels to "Full Name / Display Name".
4. Replace redirects to `route('dashboard')` with `route('discover')`, and remove the dashboard route.
5. **Post-auth redirect:** modals post from whatever page the user is on. After login/register redirect to `url()->previous()` unless it is an auth route (then `/discover`), so filters and the playing station are not lost.
6. After registration the user stays signed in: show the Verify Email modal and a non-blocking banner until verified.
7. Resend: `composer require resend/resend-laravel`; `MAIL_MAILER=resend`, `RESEND_API_KEY`, `MAIL_FROM_*`. Verify the sending domain (SPF/DKIM). The sandbox sender only delivers to your own account email.
8. Queue verification and reset notifications.
9. Rate limits: `verification.send` limited 1/min and 5/hour per user; password reset requests 5/min per IP; Breeze's login throttle stays.
10. **Modal-first, page-compatible:** the modal forms use `useForm` against Breeze routes. The Breeze URLs (`/login`, `/register`, `/forgot-password`, `/reset-password/{token}`, `/verify-email`) still render pages, since email links point there. These pages render the same form components inside `AppLayout` (centered card), so audio is never interrupted.
11. Guest rules: heart click opens the Sign In modal with reason "Sign in to save favorites". Unverified user clicking heart opens the Verify Email modal (no request sent).

---

## 10. Persistent Layout & Audio Engine

### Persistent layout (Breeze change required)

Breeze pages wrap themselves in `<AuthenticatedLayout>` / `<GuestLayout>` **inside each page component**, which remounts the layout on every visit and would kill audio. Instead set one default layout in `app.tsx`:

```tsx
resolve: async (name) => {
  const page = (await resolvePageComponent(`./Pages/${name}.tsx`, import.meta.glob('./Pages/**/*.tsx'))) as any;
  page.default.layout ??= (node: React.ReactNode) => <AppLayout>{node}</AppLayout>;
  return page;
}
```

Remove the layout wrappers from every Breeze page you keep. `AppLayout` composes `ThemeProvider > PlayerProvider > FavoritesProvider > RecentlyPlayedProvider > AuthModalProvider` around Sidebar, Topbar, `{children}`, `PlayerBar`, `AuthModal`.

### `lib/audioEngine.ts` (framework-free)

```ts
type Status = 'idle' | 'loading' | 'buffering' | 'playing' | 'paused' | 'error';

class AudioEngine {
  constructor(audio: HTMLAudioElement);
  load(station: Station): Promise<void>;
  play(): Promise<void>;
  pause(): void;
  setVolume(v: number): void;        // 0..1
  fadeOut(ms: number): Promise<void>; // used by sleep timer
  on(event: 'status' | 'error', cb): () => void;
  destroy(): void;
}
```

**`load()` strategy:**
1. Increment `loadToken`; abort after any `await` if the token changed (rapid switching).
2. Tear down: `hls?.destroy()`, `audio.removeAttribute('src')`, `audio.load()`.
3. `is_hls`: `Hls.isSupported()` → hls.js (`lowLatencyMode:false`, `maxBufferLength:30`); else Safari native (`canPlayType('application/vnd.apple.mpegurl')`); else error "Format not supported".
4. Otherwise `audio.src = url`. Do **not** set `crossOrigin`.
5. 12 s load timeout → "Stream timed out".
6. `audio.play()`: handle `NotAllowedError` (set `paused`), ignore `AbortError`.

**Errors:** hls fatal `NETWORK_ERROR` → `startLoad()` ×3; `MEDIA_ERROR` → `recoverMediaError()` ×1; else destroy + error. `audio` `error` event maps `MediaError.code` to friendly text. `playing` fires the click counter once per load. After more than 30 s of pause, resuming reloads the stream so the user hears live audio.

**Media Session API:** metadata (title = name, artist = country, artwork = favicon) and `play/pause/previoustrack/nexttrack` handlers.

### `PlayerContext`

```ts
interface PlayerState {
  current: Station | null;
  queue: Station[];
  status: Status;
  error: string | null;
  volume: number;        // 'ww:volume'
  muted: boolean;
  shuffle: boolean;      // 'ww:shuffle'
  repeat: boolean;       // loop queue
  sleepEndsAt: number | null;
  nowPlayingOpen: boolean;
  queueOpen: boolean;
}
interface PlayerActions {
  playStation(s: Station, queue?: Station[]): void;
  toggle(): void; next(): void; prev(): void;
  setVolume(v: number): void; toggleMute(): void;
  toggleShuffle(): void; toggleRepeat(): void;
  setSleepTimer(minutes: number | null): void;
  openQueue(open: boolean): void; openNowPlaying(open: boolean): void;
}
```

The provider renders the single `<audio>` element and owns one `AudioEngine`. The last station is saved in `ww:last` (shown paused after refresh, never auto-played).

---

## 11. Theme & i18n

- **Theme:** `ThemeContext` toggles `class="dark"` on `<html>`, stored in `ww:theme`, default dark. Add an inline script in `app.blade.php` to set the class before first paint (prevents a flash). Light tokens are defined in `app.css` once designed.
- **i18n:** `react-i18next` with `locales/en.json`. All UI strings go through `t()`. `LanguageSelect` switches the language and stores it in `ww:lang` (shared prop `locale` for server-side validation messages via `app()->setLocale`). Launch language: English. Adding Filipino later is a new JSON file. **Open question:** which languages do you want at launch?

---

## 12. Environment & Config

```dotenv
APP_URL=https://worldwave.example
DB_CONNECTION=mysql
CACHE_STORE=database
QUEUE_CONNECTION=database
SESSION_DRIVER=database

MAIL_MAILER=resend
RESEND_API_KEY=
MAIL_FROM_ADDRESS=no-reply@worldwave.example
MAIL_FROM_NAME="WorldWave Radio"

RADIO_BROWSER_BASE_URL=https://de1.api.radio-browser.info/json
RADIO_BROWSER_USER_AGENT=WorldWaveRadio/1.0
```

```php
// config/services.php
'radio_browser' => [
    'base_url'   => env('RADIO_BROWSER_BASE_URL'),
    'user_agent' => env('RADIO_BROWSER_USER_AGENT', 'WorldWaveRadio/1.0'),
    'timeout'    => 8,
    'mirrors'    => ['https://de2.api.radio-browser.info/json', 'https://fi1.api.radio-browser.info/json'],
],
```

---

## 13. Non-Functional Requirements

- **Performance:** cached Discover renders in under 300 ms; lazy-load logos at fixed size.
- **Accessibility:** all player controls keyboard operable with `aria-label`s; `Space` toggles play outside inputs; modals trap focus and close on `Esc`; visible focus ring in `--ww-primary`; respect `prefers-reduced-motion` (disable equalizer and shimmer animations).
- **Security:** CSRF via Inertia; validate every favorite payload; `stream_url` is only used as `audio.src`; redirects after auth are same-origin only.
- **Privacy:** only favorites and account data are stored server-side; history, volume, theme, and language stay in the browser.
- **Compliance:** do not proxy or re-stream audio; respect Radio Browser etiquette (User-Agent, caching, click counting).

---

## 14. Open Decisions (need your input)

1. **Light theme:** do you want it? If yes, the design is needed (proposed tokens in §2).
2. **Languages:** which locales at launch besides English?
3. **"Live only" meaning:** proposed as "working stations only" (default on). Is that what you intended?
4. **Add-filter UI:** confirm the proposed popover under the `FILTERS` label.
5. **Page size:** the mockup shows 6 per page. Proposed 12 (full 3-column rows). Confirm?
6. **Featured stations:** curated list (`featured_uuids`) or simply the top by `clickcount`?
7. **Mobile/tablet and empty/error/verify screens:** design them or follow the proposed behavior in §3?