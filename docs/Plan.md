# WorldWave Radio — Implementation Plan (v2)

Companion to `project.md`. Laravel + Inertia + React + **Breeze** is already installed, and the prototype PNGs live in `docs/design/`. Work the phases in order; each ends with a **Done when** checklist.

**Suggested pace:** Phase 1 (0.5 d) · Phase 2 (1.5 d) · Phase 3 (1.5 d) · Phase 4 (2 d) · Phase 5 (4–5 d) · Phase 6 (1.5 d)

---

## Phase 1 — Project Setup (audit + adapt the existing Breeze install)

**Steps**

1. **Audit the install** and note the answers, since they change later steps:
   - TypeScript or JavaScript? (`resources/js/app.tsx` vs `app.jsx`). Docs use `.tsx`; rename accordingly if JS.
   - Tailwind version (`package.json`: v3 or v4)?
   - Is Ziggy's `route()` available? (Breeze includes it.)
2. Configure MySQL in `.env`, then `php artisan migrate`. Set `CACHE_STORE`, `SESSION_DRIVER`, `QUEUE_CONNECTION` to `database` and run the cache/queue table migrations if needed.
3. Install frontend deps:
   ```bash
   npm i hls.js lucide-react react-i18next i18next
   npx shadcn@latest init
   npx shadcn@latest add button input dialog sheet select toggle-group slider badge skeleton tooltip sonner dropdown-menu popover scroll-area tabs checkbox label
   ```
4. Add `config/radio.php` and the `radio_browser` block in `config/services.php` (see `project.md §6, §12`).
5. Apply **design tokens** (`project.md §2`) to `resources/css/app.css` and the shadcn variables. Default to the dark theme, add the early theme script in `app.blade.php`, and set the Inter font.
6. Create the folder skeleton (`project.md §4`).
7. **Breeze cleanup list** (do not delete yet; schedule for Phase 4):
   - `Layouts/AuthenticatedLayout`, `Layouts/GuestLayout`
   - `Pages/Dashboard`, `Pages/Welcome`, the `dashboard` route
8. Set up Pest and a CI check: `php artisan test`, `npm run build`, `tsc --noEmit`.
9. Copy the four PNGs into `docs/design/` with their original filenames.

**Done when**
- [ ] App runs (`composer dev` or `php artisan serve` + `npm run dev`) and shows a dark themed page.
- [ ] shadcn components import without errors; tokens render correctly (background `#0B0F17`, teal primary).
- [ ] Breeze login/register still work (nothing broken by the new tooling).

---

## Phase 2 — Auth & Email Verification (Breeze + Resend + modals)

**Steps**

1. `composer require resend/resend-laravel`. Set `MAIL_MAILER=resend`, `RESEND_API_KEY`, `MAIL_FROM_*`; verify the sending domain in Resend.
2. `User implements MustVerifyEmail`. In `AppServiceProvider::boot()`: `Password::defaults(fn () => Password::min(8)->numbers())`.
3. **Breeze backend tweaks:**
   - Redirects to `route('dashboard')` become `route('discover')` (login, register, verification, password confirm).
   - Post-auth redirect = `url()->previous()` unless it is an auth route, then `/discover`; same-origin only.
   - Confirm `name` is stored from "Full Name / Display Name".
   - Make sure no OAuth/social code exists.
4. **Rate limiters** (`AppServiceProvider`): verification resend 1/min + 5/hour per user; password reset request 5/min per IP.
5. Queue notifications (`ShouldQueue`) and run `php artisan queue:work` in dev.
6. **Build the auth UI to match the mockups** (`project.md §3.2`):
   - Shared parts: `AuthModal` shell (504 px card, header with logo + close, divider), `AuthField` (icon + input), `PasswordInput` (eye toggle).
   - `LoginForm` (Remember me, Forgot password?, Create one, Continue browsing as guest).
   - `RegisterForm` (Full Name / Display Name, Email, Password with helper text, Confirm Password, terms links, Sign in link).
   - `ForgotForm` (email, Send Reset Link, Back to Sign In).
   - **Design-less screens (follow the same layout):** `VerifyNotice` (resend button, 60 s countdown, sign out) and `ResetForm` (set new password, opened from the email link).
   - `AuthModalContext.open(view, reason?)`; forms use `useForm` with `preserveScroll` and show server validation errors inline.
7. Make the Breeze URL pages (`Login`, `Register`, `ForgotPassword`, `ResetPassword`, `VerifyEmail`) render the same forms in a centered card, since email links land there.
8. Add `/terms` and `/privacy` (static Inertia pages, `LegalController`). Draft content is needed; get it reviewed before launch.
9. **Pest tests:** register sends a verification email (`Notification::fake()`); unverified user is redirected from `/favorites`; resend is throttled; password rule rejects "abcdefgh" (no number); post-login redirect returns to the previous page.

**Done when**
- [ ] New account receives a real email via Resend and the link verifies it.
- [ ] Forgot/reset password works end to end (modal and email link page).
- [ ] The three mockup modals match the design at 1440 px; remaining auth screens follow the same style.
- [ ] Resend button is rate limited and shows the countdown.

---

## Phase 3 — `RadioBrowserService` + Caching + Favorites

**Steps**

1. **`RadioBrowserService`** (contract in `project.md §7`):
   - `Http::withUserAgent('WorldWaveRadio/1.0')->timeout(8)->retry(2, 200)` with mirror fallback.
   - `search($filters)`: sends `countrycode`, `name`, `tag`, `bitrateMin`, `codec`, `hidebroken=true` (when `live`), `order`, `reverse=true`, `limit=200`; drops `lastcheckok != 1` when `live`; normalizes to the `Station` shape (including `frequency`, `language[]`, `is_secure`, `is_hls`, `is_online`).
   - Cache the full list with key `rb:search:{md5(filters without page)}` for **15 min**; `countries()`, `tags()`, `stats()` for **6 h**. Write `:stale` copies for upstream-failure fallback.
   - `paginate($filters)` slices `page_size` items and returns `current_page`, `last_page`, `total`, `capped`.
   - `registerClick($uuid)` → `GET /url/{uuid}`, 3 s timeout, errors swallowed.
2. **Validation:** `StationSearchRequest` (`q` max 100; `country` `/^[A-Za-z]{2}$/` uppercased; `tag` max 50; `sort` in `clickcount|votes|name`; `page` ≥ 1; `live` boolean default true; `bitrate` in 64/128/192; `codec` in MP3/AAC/OGG/HLS).
3. **Migration + model:** `favorite_stations` as in `project.md §5`; `FavoriteStation` model; `User::favoriteStations()`.
4. **Controllers & routes** (names in `project.md §8`):
   - `DiscoverController@index`: calls the service, attaches `is_favorited` with one `whereIn('stationuuid', …)->pluck` query, renders `Discover` with `stations`, `filters`, `countries`, `tags`, `stats`, `upstream_error`. Pinned countries come first in the list when no search is active.
   - `FavoriteController@index|store|destroy` behind `auth` + `verified`; `store` uses `updateOrCreate`; both mutations return `back()`.
   - `StationClickController` (`throttle:60,1`) returns 204.
   - `RecentController` and `LegalController` render shell pages.
5. **`HandleInertiaRequests`** shares `auth.user` (with `email_verified`), `favoriteIds`, `flash`, `locale`.
6. **Tests (Pest + `Http::fake`):** correct query params sent (`countrycode=PH`, `hidebroken=true`, `bitrateMin`); dead stations dropped; page 2 request makes **no** second upstream call; stale fallback on a 500; `live=0` keeps offline stations; frequency parsing ("Wish 107.5 FM" → `107.5`); favorites store/destroy idempotent; guest redirected; `is_favorited` correct.

**Done when**
- [ ] `/discover?country=PH` returns normalized Philippine stations with exact `total` and `last_page`.
- [ ] Changing pages or sorting within the cache window makes zero upstream calls.
- [ ] Verified users can add and remove favorites (unique); guests and unverified users cannot.
- [ ] Tests green.

---

## Phase 4 — Persistent Layout & Global Audio Player

**Steps**

1. **Persistent layout:** set the default `page.layout` in `app.tsx` (`project.md §10`) and build `AppLayout` with the providers, Sidebar/Topbar placeholders, `PlayerBar`, and `AuthModal`. Remove the per-page `AuthenticatedLayout`/`GuestLayout` wrappers from every Breeze page you keep; delete `Dashboard` and `Welcome`.
2. **`lib/audioEngine.ts`:** implement `load/play/pause/setVolume/fadeOut/on/destroy`:
   - `loadToken` guard; HLS via `hls.js`; Safari native HLS; plain `audio.src` otherwise.
   - 12 s timeout; recovery (network ×3, media ×1); `NotAllowedError` / `AbortError` handling.
   - Click counter on first `playing` per load (`fetch` POST with CSRF header, `keepalive`).
   - Reload on resume after a pause longer than 30 s.
3. **`PlayerContext`:** state + actions (`project.md §10`), persist `ww:volume`, `ww:last`, and the shuffle setting; wrap every storage call in try/catch.
4. **`PlayerBar` core UI** per the mockup: logo tile, name, `Country · tags`, heart; Previous / Play-Pause (large teal circle, spinner while loading) / Next; `LIVE` badge; caption ("Streaming in high quality", "Connecting…", errors); volume slider with `%`; top status line (shimmer / static / error).
5. **Media Session API** and `Space` shortcut (when the focus is not in an input).
6. **Temporary harness page** with 3 hard-coded stations (MP3, AAC, HLS) to verify the engine before the Discover UI exists.

**Done when**
- [ ] Playing a station then navigating Discover → Favorites → Login page → back never interrupts the audio.
- [ ] Rapid station switching never leaves two streams playing.
- [ ] HLS and plain streams play; a bad URL shows a friendly error within about 12 s.
- [ ] Volume survives a refresh; media keys work on desktop Chrome.

---

## Phase 5 — Discover UI, Filters, Favorites, Recently Played & Player Extras

Split into sub-steps so each can be reviewed against the mockup.

### 5A — Shell
1. **Sidebar:** logo block, nav (Discover / Favorites with lock hint for guests / Recently Played), `CountryList` (find-a-country input, pinned countries with flag + count pills, **View all countries** dialog with search), `TagPills` (genre pills from config), footer "The world is on air". Mobile: `Sheet`.
2. **Topbar:** `SearchBar` (400 ms debounce, `router.get` with `preserveState`, `preserveScroll`, `replace`), `⌘K`/`Ctrl+K` focus shortcut, `SearchSuggestions` (station / country / genre matches), `ViewToggle` (persisted), `ThemeToggle`, `LanguageSelect`, `UserMenu` (guest: Sign In / Sign Up; user: avatar menu, Profile, Sign out, unverified badge).
3. **Filter row:** `FilterBar` chips (Live only, bitrate, codec, country, tag) with ×, `Clear all`, tagline; `FilterPopover` to add filters.

### 5B — Discover page
4. Header (kicker, adaptive title, subtitle), amber "N stations live now" badge, `HeroPanel` with stats from `stats` prop.
5. `StationGrid` + `StationRow`; `StationCard` per spec (logo tile with favicon → frequency → initials fallback, language line, 2 tags, LIVE marker, bitrate · codec, heart, play button, active state with equalizer + `ON AIR`).
6. **Numbered `Pagination`** and "Showing {from}–{to} of {total} live stations" (`200+` when capped). Page changes use `router.get` with `only: ['stations','filters']`.
7. Skeletons, empty state, and upstream-error banner.
8. Clicking a card calls `playStation(station, visibleStations)`.

### 5C — Favorites & Recently Played
9. `FavoritesContext` seeded from `favoriteIds`, optimistic toggle with rollback + toast. `FavoriteButton`: guest → `AuthModal('login', 'favorites')`; unverified → `AuthModal('verify')`.
10. `Favorites` page (from MySQL, same grid) with empty state.
11. `RecentlyPlayedContext` (`ww:recent`, 20 items, dedupe, newest first) written when playback actually starts; `Recent` page with "Clear history".

### 5D — Player extras
12. **Shuffle** and **Repeat (loop queue)** wired to Previous/Next.
13. **Sleep timer** (Off/15/30/45/60/90, 10 s fade, countdown on the icon).
14. **Queue sheet** (click to play, current highlighted).
15. **Fullscreen Now Playing** overlay (artwork tile, info, controls, equalizer).

### 5E — Theme & i18n
16. `ThemeContext` with persisted toggle (light tokens once designed).
17. `react-i18next` set up with `en.json`; move all strings to `t()`; `LanguageSelect` persists `ww:lang`.

### 5F — Polish
18. URL reflects `q`, `country`, `tag`, `sort`, `page`, `live`, `bitrate`, `codec`, so filters are shareable and the back button works.
19. Responsive pass at 375 / 768 / 1280 px (proposed mobile behavior in `project.md §3.2`), keyboard navigation, focus rings, `prefers-reduced-motion`.

**Done when**
- [ ] Discover, Sign In, Create Account, and Reset Password visually match the four PNGs at 1440 px.
- [ ] Guest can browse, search, filter, paginate, and play with no friction.
- [ ] Guest heart opens the Sign In modal; after sign-in and verification, favoriting works instantly and survives reload.
- [ ] Prev/Next/Shuffle/Repeat follow the list the user started from; sleep timer pauses playback at zero.
- [ ] Theme and language choices persist.

---

## Phase 6 — Edge Cases & QA

### Edge-case checklist

| Case | Handling |
|---|---|
| **Mixed content** (HTTPS site, `http://` stream) | The browser blocks it. Show an amber badge on cards and a warning in the player; on failure show "This station uses an insecure (HTTP) stream that your browser blocked." Provide an **HTTPS only** filter (default on in production). No audio proxying. |
| **Missing/broken favicon** | `StationLogo` falls back to the frequency/initials tile; `onError` triggers the fallback. |
| **Name with no frequency** | Show up to 4 initials; hue hashed from the name so it stays stable. |
| **Dead or slow streams** | `live` filter, 12 s timeout, friendly error with "Try another station", optional auto-skip to the next in queue. |
| **Rapid station switching** | `loadToken` guard; ignore `AbortError`; always destroy the previous hls instance. |
| **Autoplay blocked** | Start only from a click; on `NotAllowedError` show the paused state. |
| **Radio Browser outage** | Mirror fallback, timeouts, stale cache, non-blocking banner. |
| **Capped results** | Show `200+`; sorting by popularity keeps the best on page 1. |
| **Search special characters** | Validate, trim, cap lengths, let `Http` encode the query. |
| **Duplicate favorite clicks** | Unique constraint + `updateOrCreate`; button disabled while the request runs. |
| **Favorited station removed upstream** | Stored locally so it still renders; on playback error offer "Remove from favorites". |
| **Unverified user actions** | `verified` middleware redirect plus UI hint opening the Verify modal. |
| **Verification email abuse** | Named limiter (1/min, 5/hour), 60 s countdown, generic success message. |
| **Login from modal loses context** | Redirect to `url()->previous()` (same-origin, non-auth routes); audio keeps playing because the layout persists. |
| **Modal vs direct URL** | `/login` etc. render the same forms in `AppLayout`; reset/verify email links work. |
| **Theme flash on load** | Inline script sets the `dark` class before first paint. |
| **`localStorage` unavailable** | All reads/writes in try/catch; fall back to in-memory state. |
| **Sleep timer + tab in background** | Use timestamps (`sleepEndsAt`), not just `setInterval`, so throttled timers do not drift. |
| **Long names / many tags / unknown bitrate** | Truncate with `title`; max 2–3 tags; hide bitrate when 0. |
| **Unknown/missing countrycode** | Skip in the country list; display names via `Intl.DisplayNames` with API name as fallback. |

### QA matrix

- **Browsers:** Chrome, Firefox, Safari (macOS + iOS), Edge, Chrome Android.
- **Streams:** MP3 (Icecast), AAC/AAC+, OGG, HLS `.m3u8`, an `http://` stream, a dead URL.
- **Journeys:** guest browse → play → navigate everywhere (no interruption) · guest heart → register → verify email → favorite · forgot/reset password · resend throttle · logout while playing · filter/URL sharing · sleep timer.
- **Visual QA:** side-by-side comparison with the four PNGs in `docs/design/`.
- **Automated:** Pest feature tests (service, controllers, auth); optional Playwright for persistent-player and favorites flows.
- **Perf/a11y:** Lighthouse on `/discover`; keyboard-only run through modals and the player.

### Pre-launch checklist

- [ ] Resend domain verified; production `MAIL_FROM_ADDRESS` set
- [ ] Terms of Service and Privacy Policy content reviewed
- [ ] `APP_DEBUG=false`; `php artisan config:cache route:cache view:cache`
- [ ] Queue worker (Supervisor) and scheduler running
- [ ] HTTPS enforced; HSTS enabled
- [ ] `RADIO_BROWSER_USER_AGENT` set; mirror list configured
- [ ] Error monitoring (Sentry/Flare) enabled
- [ ] Database backups for `users` and `favorite_stations`

**Done when**
- [ ] Every edge case above is handled or has a documented decision.
- [ ] Tests and production build pass in CI.
- [ ] QA matrix signed off.