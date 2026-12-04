import { useEffect, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Globe, Hash, Radio, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/Components/ui/input';
import { usePlayer } from '@/Store/Context/PlayerContext';
import { cn } from '@/lib/utils';

const DEBOUNCE_MS = 400;
/** One letter matches almost everything, so it is not worth a request. */
const MIN_LENGTH = 2;

/** True on Apple platforms — drives the ⌘K vs Ctrl K hint (not translatable). */
const IS_APPLE =
    typeof navigator !== 'undefined' &&
    (/Mac|iPhone|iPad|iPod/i.test(navigator.platform || '') ||
        /Mac/.test(navigator.userAgent || ''));

// Only Discover sends these lists; remember them for suggestions on other pages
let knownCountries = [];
let knownTags = [];

/** Names starting with the query first, then names containing it. */
const matches = (items, query, limit) => {
    const needle = query.toLowerCase();
    return items
        .map((item) => ({ item, at: item.name.toLowerCase().indexOf(needle) }))
        .filter(({ at }) => at >= 0)
        .sort((a, b) => Math.min(a.at, 1) - Math.min(b.at, 1))
        .slice(0, limit)
        .map(({ item }) => item);
};

export function SearchBar() {
    const { t } = useTranslation();
    const page = usePage();
    const { playStation } = usePlayer();
    const { filters, stations, countries, tags, genrePills } = page.props;
    const isDiscover = page.component === 'Discover';
    const applied = isDiscover ? (filters?.q ?? '') : '';

    const [value, setValue] = useState(applied);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const [searching, setSearching] = useState(false);

    const inputRef = useRef(null);
    const containerRef = useRef(null);
    const timerRef = useRef(null);
    const sentRef = useRef(applied);

    if (countries?.length) knownCountries = countries;
    if (tags?.length) knownTags = tags;

    const query = value.trim();

    const cancelPending = () => clearTimeout(timerRef.current);

    // Follow changes made elsewhere (chip removed, back button) without
    // overwriting what is being typed when our own search comes back
    useEffect(() => {
        if (applied !== sentRef.current) {
            cancelPending();
            sentRef.current = applied;
            setValue(applied);
        }
    }, [applied]);

    // A search still waiting must not fire after the user has moved to another page
    useEffect(() => cancelPending, [page.component]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                inputRef.current?.focus();
                setOpen(true);
            }
        };
        const handleClickOutside = (e) => {
            if (!containerRef.current?.contains(e.target)) setOpen(false);
        };
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    /** Visits Discover; on Discover the other filters stay applied. */
    const visitDiscover = (changes, options = {}) => {
        const view = new URL(page.url, window.location.origin).searchParams.get('view');
        const merged = { ...(isDiscover ? filters : {}), ...(view ? { view } : {}), ...changes, page: 1 };
        const params = Object.fromEntries(
            Object.entries(merged)
                .filter(([, v]) => v !== null && v !== undefined && v !== '')
                .map(([key, v]) => [key, typeof v === 'boolean' ? Number(v) : v])
        );
        sentRef.current = params.q ?? '';
        router.get(route('discover'), params, {
            onStart: () => setSearching(true),
            onFinish: () => setSearching(false),
            ...options,
        });
    };

    const searchAsYouType = (next) => {
        cancelPending();
        if (!isDiscover) return; // don't pull the user away from another page
        const q = next.trim();
        if (q === sentRef.current || (q !== '' && q.length < MIN_LENGTH)) return;

        timerRef.current = setTimeout(() => {
            visitDiscover({ q }, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: ['stations', 'filters', 'upstream_error'],
            });
        }, DEBOUNCE_MS);
    };

    const close = () => {
        setOpen(false);
        setActive(-1);
    };

    const submit = () => {
        cancelPending();
        close();
        visitDiscover({ q: query }, { preserveState: isDiscover });
    };

    /** Picking a country or genre replaces the typed text with that filter. */
    const browse = (filter) => {
        cancelPending();
        close();
        setValue('');
        visitDiscover({ q: '', ...filter }, { preserveState: isDiscover });
    };

    // Station matches are the list the server returned for exactly this text
    const resultsAreCurrent = isDiscover && query !== '' && applied === query;
    const stationMatches = resultsAreCurrent ? stations.data.slice(0, 5) : [];
    const countryMatches = query ? matches(knownCountries, query, 4) : [];
    const genreList = knownTags.length ? knownTags : (genrePills ?? []).map((name) => ({ name }));
    const genreMatches = query ? matches(genreList, query, 4) : [];

    const groups = [
        {
            label: t('topbar.suggestStations'),
            icon: Radio,
            items: stationMatches.map((station) => ({
                key: station.stationuuid,
                text: station.name,
                hint: station.country,
                select: () => {
                    close();
                    playStation(station, stations.data);
                },
            })),
        },
        {
            label: t('topbar.suggestCountries'),
            icon: Globe,
            items: countryMatches.map((country) => ({
                key: country.code,
                text: country.name,
                select: () => browse({ country: country.code }),
            })),
        },
        {
            label: t('topbar.suggestGenres'),
            icon: Hash,
            items: genreMatches.map((genre) => ({
                key: genre.name,
                text: genre.name,
                capitalize: true, // tags arrive in lower case
                select: () => browse({ tag: genre.name }),
            })),
        },
    ].filter((group) => group.items.length > 0);

    const options = [
        ...groups.flatMap((group) => group.items),
        ...(query ? [{ key: 'search', text: t('topbar.searchFor', { query }), select: submit }] : []),
    ];
    const expanded = open && options.length > 0;

    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            if (expanded) e.preventDefault(); // keep the text, only close the list
            close();
        } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && options.length) {
            e.preventDefault();
            setOpen(true);
            const step = e.key === 'ArrowDown' ? 1 : -1;
            // -1 means the text itself, so Enter runs a normal search
            setActive((current) => ((current + 1 + step + options.length + 1) % (options.length + 1)) - 1);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (expanded && options[active]) options[active].select();
        else submit();
    };

    let index = -1;
    const renderOption = (item, Icon) => {
        index += 1;
        const position = index;
        return (
            <li key={item.key} id={`search-option-${position}`} role="option" aria-selected={position === active}>
                <button
                    type="button"
                    tabIndex={-1}
                    // Keep focus in the input so the click is not lost to blur
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActive(position)}
                    onClick={item.select}
                    className={cn(
                        'flex w-full items-center gap-3 px-4 py-2 text-left text-[13px]',
                        position === active ? 'bg-surface-2 text-text' : 'text-muted-foreground'
                    )}
                >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className={cn('truncate', item.capitalize && 'capitalize')}>{item.text}</span>
                    {item.hint && <span className="ml-auto shrink-0 pl-3 text-xs text-muted-foreground/70">{item.hint}</span>}
                </button>
            </li>
        );
    };

    return (
        <form ref={containerRef} onSubmit={handleSubmit} className="relative min-w-0 flex-1" role="search">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
                ref={inputRef}
                type="search"
                value={value}
                maxLength={100}
                onChange={(e) => {
                    setValue(e.target.value);
                    setOpen(true);
                    setActive(-1);
                    searchAsYouType(e.target.value);
                }}
                onFocus={() => setOpen(true)}
                onBlur={close}
                onKeyDown={handleKeyDown}
                placeholder={t('topbar.searchPlaceholder')}
                aria-label={t('topbar.searchPlaceholder')}
                autoComplete="off"
                role="combobox"
                aria-expanded={expanded}
                aria-controls="search-suggestions"
                aria-activedescendant={expanded && active >= 0 ? `search-option-${active}` : undefined}
                className="h-11 border-border bg-card pl-12 pr-16 text-[13px] text-text placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/20 dark:bg-card md:text-[13px]"
            />
            {searching ? (
                <span className="absolute right-4 top-1/2 -mt-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-hidden="true" />
            ) : (
                <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-border bg-surface px-2 py-0.5 text-xs text-muted-foreground sm:block">
                    {IS_APPLE ? '⌘K' : 'Ctrl K'}
                </kbd>
            )}

            {expanded && (
                <div
                    id="search-suggestions"
                    role="listbox"
                    className="scroll-thin absolute inset-x-0 top-full z-50 mt-2 max-h-[min(420px,60dvh)] min-w-[260px] overflow-y-auto rounded-lg border border-border bg-surface py-2 shadow-lg"
                >
                    {groups.map((group) => (
                        <div key={group.label} role="group" aria-label={group.label}>
                            <p className="px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground/70">
                                {group.label}
                            </p>
                            <ul>{group.items.map((item) => renderOption(item, group.icon))}</ul>
                        </div>
                    ))}
                    {query && (
                        <ul className={cn(groups.length > 0 && 'mt-1 border-t border-border pt-1')}>
                            {renderOption(options[options.length - 1], Search)}
                        </ul>
                    )}
                </div>
            )}
        </form>
    );
}
