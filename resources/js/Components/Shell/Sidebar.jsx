import { Compass, Heart, Clock, AudioLines, ChevronRight, Lock, Search, Moon, Sun } from 'lucide-react';
import { Link, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { useTheme } from '@/Store/Context/ThemeContext';
import { LANGUAGES } from '@/i18n';

const NAV_ITEMS = [
    { route: 'discover', paths: ['/', '/discover'], label: 'sidebar.discover', icon: Compass },
    // Guests see Favorites too (docs/project.md §3.1) — with a lock icon; the
    // click opens the Sign In modal instead of navigating (see renderNav below).
    { route: 'favorites.index', paths: ['/favorites'], label: 'sidebar.favorites', icon: Heart, auth: true },
    { route: 'recent', paths: ['/recent', '/recently-played'], label: 'sidebar.recentlyPlayed', icon: Clock },
];

// Genre pills from config/radio.php - will be passed as prop or use default
const DEFAULT_GENRE_PILLS = ['opm', 'pop', 'news', 'jazz', 'lo-fi', 'rock', 'chill'];

const FEATURED_COUNTRIES = [
    ['PH', 'Philippines'],
    ['JP', 'Japan'],
    ['US', 'United States'],
    ['GB', 'United Kingdom'],
    ['KR', 'South Korea'],
];

const HEADING = 'mb-3 px-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground';

/** Inner sidebar content — used by both desktop <aside> and mobile SheetContent. */
export function SidebarContent({ genrePills = DEFAULT_GENRE_PILLS }) {
    const { t, i18n } = useTranslation();
    const { theme, toggleTheme } = useTheme();
    const { props, url } = usePage();
    const { auth, countries, filters } = props;
    const { open: openAuth } = useAuthModal();
    const [query, setQuery] = useState('');
    const [showAll, setShowAll] = useState(false);
    const path = url.split('?')[0];

    // Station counts come with the Discover page; other pages show no badge.
    const allCountries = useMemo(() => {
        const byCode = new Map();
        (countries ?? []).forEach(({ code, name, stationcount }) => byCode.set(code, { code, name, count: stationcount }));
        return byCode;
    }, [countries]);

    const featured = FEATURED_COUNTRIES.map(([code, name]) => ({ code, name, count: allCountries.get(code)?.count }));
    const everyCountry = [...allCountries.values()].sort((a, b) => a.name.localeCompare(b.name));
    const source = everyCountry.length && (showAll || query) ? everyCountry : featured;
    const shown = source.filter((country) => country.name.toLowerCase().includes(query.trim().toLowerCase()));

    const navClass = 'relative flex h-11 w-full min-w-0 items-center gap-4 rounded-lg px-4 text-sm font-medium transition-colors';

    return (
        <div className="flex h-full min-h-0 w-full flex-col">
            {/* Header — shrink-0 */}
            <div className="flex shrink-0 items-center gap-2.5 px-6 pb-8 pt-7">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-primary">
                    <AudioLines className="h-5 w-5 text-primary-fg" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                    <p className="truncate text-xl font-bold leading-[22px] text-text">WorldWave</p>
                    <p className="truncate text-[9px] font-semibold uppercase leading-[14px] tracking-wide text-muted-foreground">
                        {t('sidebar.logoCaption')}
                    </p>
                </div>
            </div>

            {/* Scroll area — flex-1, scrolls independently */}
            <div className="scroll-thin min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-4">
                <nav className="space-y-1">
                    {NAV_ITEMS.map((item) => {
                        // Guest + auth-gated item: don't navigate — open Sign In
                        // with the reason from docs/project.md §3.1 / §7 rule 11.
                        if (item.auth && !auth.user) {
                            return (
                                <button
                                    key={item.route}
                                    type="button"
                                    onClick={() => openAuth('login', t('favorites.loginToSave'))}
                                    className={cn(navClass, 'text-muted-foreground hover:bg-surface-2 hover:text-text')}
                                >
                                    <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                                    <span className="truncate">{t(item.label)}</span>
                                    <Lock className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground/70" aria-hidden="true" />
                                </button>
                            );
                        }
                        const isActive = item.paths.includes(path);
                        return (
                            <Link
                                key={item.route}
                                href={route(item.route)}
                                className={cn(navClass, isActive ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-surface-2 hover:text-text')}
                                aria-current={isActive ? 'page' : undefined}
                            >
                                {isActive && <span className="absolute left-0 h-5 w-[3px] rounded-full bg-primary" aria-hidden="true" />}
                                <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                                <span className="truncate">{t(item.label)}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Browse by Country */}
                <div className="mt-10">
                    <h3 className={HEADING}>{t('sidebar.browseByCountry')}</h3>
                    <div className="relative mx-2 mb-2">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={t('sidebar.findCountry')}
                            aria-label={t('sidebar.findCountry')}
                            className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-2 text-xs text-text placeholder:text-muted-foreground/70 focus:border-primary/60 focus:ring-0"
                        />
                    </div>

                    <div className={cn((showAll || query) && 'scroll-thin max-h-72 overflow-y-auto')}>
                        {shown.map((country) => (
                            <Link
                                key={country.code}
                                href={route('discover', { country: country.code })}
                                className={cn(
                                    'flex h-[43px] w-full min-w-0 items-center justify-between gap-2 rounded-lg px-2.5 text-[13px] transition-colors hover:bg-surface-2',
                                    filters?.country === country.code ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
                                )}
                            >
                                <span className="flex min-w-0 items-center gap-2.5">
                                    <span className={`fi fi-${country.code.toLowerCase()} shrink-0 rounded-sm text-base`} aria-hidden="true" />
                                    <span className="truncate">{country.name}</span>
                                </span>
                                {country.count !== undefined && (
                                    <span className="min-w-10 shrink-0 rounded-md bg-surface-2 px-2 py-1 text-center text-[11px] text-muted-foreground">
                                        {country.count.toLocaleString()}
                                    </span>
                                )}
                            </Link>
                        ))}
                    </div>

                    {everyCountry.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setShowAll((value) => !value)}
                            className="mt-2 flex w-full items-center justify-between px-2.5 py-1 text-xs font-medium text-primary hover:underline"
                            aria-expanded={showAll}
                        >
                            {t('sidebar.viewAllCountries')}
                            <ChevronRight className={cn('h-4 w-4 shrink-0 transition-transform', showAll && 'rotate-90')} />
                        </button>
                    )}
                </div>

                {/* Genres/Tags */}
                <div className="mt-8">
                    <h3 className={HEADING}>{t('sidebar.genresTags')}</h3>
                    <div className="flex flex-wrap gap-2 px-2">
                        {genrePills.map((tag) => (
                            <Link
                                key={tag}
                                href={route('discover', { tag })}
                                className={cn(
                                    'rounded-md border px-3 py-1.5 text-[11px] capitalize transition-colors',
                                    filters?.tag === tag
                                        ? 'border-primary/30 bg-primary/15 text-primary'
                                        : 'border-border text-muted-foreground hover:text-text'
                                )}
                            >
                                {tag}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            {/* Language and theme for screens where the topbar hides them */}
            <div className="flex shrink-0 items-center gap-2 border-t border-border px-6 pt-4 lg:hidden">
                {LANGUAGES.map(({ code, label }) => (
                    <button
                        key={code}
                        type="button"
                        onClick={() => i18n.changeLanguage(code)}
                        className={cn(
                            'h-9 rounded-lg border px-3 text-xs',
                            i18n.resolvedLanguage === code ? 'border-primary/30 bg-primary/15 text-primary' : 'border-border text-muted-foreground'
                        )}
                        aria-pressed={i18n.resolvedLanguage === code}
                    >
                        {label}
                    </button>
                ))}
                <button
                    type="button"
                    onClick={toggleTheme}
                    className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-text"
                    aria-label={t(theme === 'dark' ? 'topbar.lightTheme' : 'topbar.darkTheme')}
                >
                    {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </button>
            </div>

            {/* Footer — shrink-0, outside the scroll area */}
            <div className="flex shrink-0 items-center gap-2 px-6 py-5 text-[11px] text-muted-foreground">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" aria-hidden="true" />
                <span>{t('sidebar.worldIsOnAir')}</span>
            </div>
        </div>
    );
}

/** Desktop sidebar wrapper — <aside> with fixed width, border, bg. */
export function Sidebar({ className = 'hidden h-full w-[260px] shrink-0 border-r border-border bg-card lg:block', genrePills = DEFAULT_GENRE_PILLS }) {
    return (
        <aside className={className}>
            <SidebarContent genrePills={genrePills} />
        </aside>
    );
}
