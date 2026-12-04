import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { X, ChevronRight, Radio, SlidersHorizontal } from 'lucide-react';
import { StationCard } from '@/Components/Station/StationCard';
import { Button } from '@/Components/ui/button';
import { StationSkeleton } from '@/Components/Station/StationSkeleton';
import { useStationLoading } from '@/lib/useStationLoading';

export default function Discover({ stations, filters, countries, tags, stats, upstream_error }) {
    const { t } = useTranslation();
    const page = usePage();
    const [localFilters, setLocalFilters] = useState(filters);
    const [showFilters, setShowFilters] = useState(false);
    const loading = useStationLoading();
    // viewMode is now controlled by Topbar via URL params
    const viewMode = page.url.split('view=')[1]?.split('&')[0] || 'grid';

    // Sync local filters with URL params
    useEffect(() => {
        setLocalFilters(filters);
    }, [filters]);

    const handleSearch = (e) => {
        e.preventDefault();
        const params = { ...localFilters, q: localFilters.q, page: 1, view: viewMode };
        router.visit(route('discover', params), { preserveState: true, preserveScroll: true });
    };

    const handleFilterChange = (key, value) => {
        setLocalFilters(prev => ({ ...prev, [key]: value, page: 1, view: viewMode }));
    };

    const handleCountrySelect = (code) => {
        const isDeselecting = localFilters.country === code;
        handleFilterChange('country', isDeselecting ? null : code);
    };

    const handleTagSelect = (tag) => {
        const isDeselecting = localFilters.tag === tag;
        handleFilterChange('tag', isDeselecting ? null : tag);
    };

    // Page changes reload only the list, so the player and sidebar stay as they are
    const visitPage = (pageNumber) => {
        router.visit(route('discover', { ...filters, live: filters.live ? 1 : 0, page: pageNumber, view: viewMode }), {
            only: ['stations', 'filters', 'upstream_error'],
            preserveState: true,
        });
    };

    const handleSortChange = (sort) => {
        handleFilterChange('sort', sort);
    };

    const handleLiveToggle = () => {
        handleFilterChange('live', !localFilters.live);
    };

    const clearAllFilters = () => {
        setLocalFilters({
            q: '',
            country: null,
            tag: null,
            sort: 'clickcount',
            page: 1,
            live: true,
            bitrate: null,
            codec: null,
            view: 'grid',
        });
        router.visit(route('discover', { q: '', live: true, view: 'grid' }), { preserveState: true });
    };

    const applyFilters = () => {
        const params = { ...localFilters, page: 1, view: viewMode };
        router.visit(route('discover', params), { preserveState: true, preserveScroll: true });
        setShowFilters(false);
    };

    // Chips mirror the filters the server applied; removing one reloads at once.
    const visitWith = (changes) => {
        const params = Object.fromEntries(
            Object.entries({ ...filters, ...changes, page: 1, view: viewMode }).filter(([, value]) => value !== null && value !== '')
        );
        if (params.live !== undefined) params.live = params.live ? 1 : 0;
        router.visit(route('discover', params), { preserveScroll: true });
    };

    const countryName = (code) => countries.find((c) => c.code === code)?.name ?? code;

    // The heading says what the list below is showing
    const heading = (() => {
        if (filters.q) return t('discover.titleSearch', { query: filters.q });
        const tag = filters.tag && filters.tag.replace(/(^|\s)\p{L}/gu, (letter) => letter.toUpperCase());
        const country = filters.country && countryName(filters.country);
        if (tag && country) return t('discover.titleTagCountry', { tag, country });
        if (tag) return t('discover.titleTag', { tag });
        if (country) return t('discover.titleCountry', { country });
        return t(filters.live ? 'discover.title' : 'discover.titleAll');
    })();

    const chips = [
        filters.q && { key: 'q', label: filters.q, remove: { q: '' } },
        filters.country && { key: 'country', label: countryName(filters.country), remove: { country: null } },
        filters.tag && { key: 'tag', label: filters.tag, remove: { tag: null } },
        filters.live && { key: 'live', label: t('discover.liveOnly'), remove: { live: false } },
        filters.bitrate && { key: 'bitrate', label: t('discover.bitrateChip', { bitrate: filters.bitrate }), remove: { bitrate: null } },
        filters.codec && { key: 'codec', label: filters.codec, remove: { codec: null } },
    ].filter(Boolean);

    const total = stations.capped ? `${stations.total}+` : stations.total.toLocaleString();
    const from = stations.total === 0 ? 0 : (stations.current_page - 1) * stations.per_page + 1;
    const to = from === 0 ? 0 : from + stations.data.length - 1;

    // 1 2 3 4 5 6 7, or 1 … 4 5 6 … 17 for longer lists
    const pageItems = (() => {
        const { current_page: current, last_page: last } = stations;
        if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);
        const start = Math.max(2, Math.min(current - 1, last - 4));
        const middle = [start, start + 1, start + 2];
        return [1, start > 2 ? 'gap-start' : null, ...middle, start + 2 < last - 1 ? 'gap-end' : null, last].filter(Boolean);
    })();

    // "30k+" style figures; hidden behind a dash until the API has answered
    const stationsFigure = stats.stations >= 1000 ? `${Math.floor(stats.stations / 1000)}k+` : stats.stations || '—';
    const countriesFigure = stats.countries ? `${stats.countries}+` : '—';

    // Memoized filtered countries/tags for sidebar display
    const topCountries = useMemo(() =>
        countries.slice(0, 20).map(c => ({
            code: c.code,
            name: c.name,
            count: c.stationcount,
        })), [countries]);

    const topTags = useMemo(() =>
        tags.slice(0, 30).map(t => ({
            name: t.name,
            count: t.stationcount,
        })), [tags]);

    return (
        <>
            <Head title={heading} />

            {/* Filter row — second line of the header, pinned while the page scrolls */}
            <div className="sticky -top-4 z-20 -mx-4 -mt-4 flex min-h-[66px] items-center gap-4 border-b border-border bg-background px-4 py-2 md:-top-6 md:-mx-6 md:-mt-6 md:px-6 xl:-mx-8 xl:px-8">
                <button
                    type="button"
                    onClick={() => setShowFilters(!showFilters)}
                    className={cn('flex shrink-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide hover:text-text', showFilters ? 'text-primary' : 'text-muted-foreground')}
                    aria-expanded={showFilters}
                >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    {t('discover.filters')}
                </button>

                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    {chips.map((chip) => (
                        <button
                            key={chip.key}
                            type="button"
                            onClick={() => visitWith(chip.remove)}
                            className="flex h-[30px] items-center gap-2 rounded-md border border-primary/30 bg-primary/10 px-2.5 text-[11px] text-primary hover:bg-primary/20"
                        >
                            {chip.label}
                            <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                    ))}
                    {chips.length > 0 && (
                        <button type="button" onClick={clearAllFilters} className="px-2 text-[11px] text-muted-foreground hover:text-text">
                            {t('discover.clearAll')}
                        </button>
                    )}
                </div>

                <p className="hidden shrink-0 text-[11px] text-muted-foreground md:block xl:pr-20">{t('discover.tagline')}</p>
            </div>

            <div className="space-y-6 pt-6">
                {/* Page heading */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-[11px] font-semibold uppercase text-primary">{t('discover.kicker')}</p>
                        <h1 className="mt-1 text-[26px] font-semibold leading-8 text-text">{heading}</h1>
                        <p className="mt-0.5 text-xs text-muted-foreground">{t('discover.subtitle')}</p>
                    </div>
                    <p className="flex h-[30px] items-center gap-2.5 rounded-full border border-amber/30 bg-amber/10 px-3 pr-11 text-[11px] text-amber">
                        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                        {t('discover.stationsLiveNow', { count: total })}
                    </p>
                </div>

                {/* Banner */}
                <section className="flex flex-col gap-4 rounded-xl border border-primary/20 bg-primary/10 px-[21px] py-[21px] sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                        <h2 className="text-[22px] font-semibold leading-7 text-text">{t('discover.heroTitle')}</h2>
                        <p className="mt-1 text-xs text-muted-foreground">{t('discover.heroDescription')}</p>
                    </div>
                    <dl className="flex shrink-0">
                        {[[countriesFigure, 'discover.countriesToExplore'], [stationsFigure, 'discover.stationsOneWorld']].map(([figure, label]) => (
                            <div key={label} className="border-l border-border pl-[29px] pr-4 xl:w-[185px]">
                                <dt className="text-2xl font-bold leading-7 text-primary">{figure}</dt>
                                <dd className="mt-1 text-[11px] text-muted-foreground">{t(label)}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                {/* Filters Panel */}
                {showFilters && (
                    <div className="bg-surface border border-border rounded-xl p-6 animate-slide-down">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-semibold text-text">{t('discover.filters')}</h2>
                            <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                                <X className="w-4 h-4 mr-1" />
                                {t('discover.clearAll')}
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {/* Sort */}
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-2">{t('discover.sortBy')}</label>
                                <select
                                    value={localFilters.sort}
                                    onChange={(e) => handleSortChange(e.target.value)}
                                    className="w-full h-10 px-3 bg-surface-2 border border-border rounded-lg text-text focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                                >
                                    <option value="clickcount">{t('discover.sortPopular')}</option>
                                    <option value="votes">{t('discover.sortVotes')}</option>
                                    <option value="name">{t('discover.sortName')}</option>
                                </select>
                            </div>

                            {/* Live Only */}
                            <div className="flex items-end">
                                <label className="flex items-center gap-2 cursor-pointer w-full">
                                    <input
                                        type="checkbox"
                                        checked={localFilters.live}
                                        onChange={handleLiveToggle}
                                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                                    />
                                    <span className="text-sm font-medium text-text">{t('discover.liveOnly')}</span>
                                </label>
                            </div>

                            {/* Min Bitrate */}
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-2">{t('discover.minBitrate')}</label>
                                <select
                                    value={localFilters.bitrate || ''}
                                    onChange={(e) => handleFilterChange('bitrate', e.target.value || null)}
                                    className="w-full h-10 px-3 bg-surface-2 border border-border rounded-lg text-text focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                                >
                                    <option value="">{t('discover.anyBitrate')}</option>
                                    <option value="64">64 kbps</option>
                                    <option value="128">128 kbps</option>
                                    <option value="192">192 kbps</option>
                                </select>
                            </div>

                            {/* Codec */}
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-2">{t('discover.codec')}</label>
                                <select
                                    value={localFilters.codec || ''}
                                    onChange={(e) => handleFilterChange('codec', e.target.value || null)}
                                    className="w-full h-10 px-3 bg-surface-2 border border-border rounded-lg text-text focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                                >
                                    <option value="">{t('discover.anyCodec')}</option>
                                    <option value="MP3">MP3</option>
                                    <option value="AAC">AAC</option>
                                    <option value="OGG">OGG</option>
                                    <option value="HLS">HLS</option>
                                </select>
                            </div>
                        </div>

                        {/* Country & Tag Chips */}
                        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-3">{t('discover.browseByCountry')}</label>
                                <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-2">
                                    {topCountries.map((country) => (
                                        <button
                                            key={country.code}
                                            onClick={() => handleCountrySelect(country.code)}
                                            className={cn(
                                                'px-3 py-1.5 text-sm rounded-full border transition-colors capitalize',
                                                localFilters.country === country.code
                                                    ? 'bg-primary text-primary-fg border-primary'
                                                    : 'bg-surface-2 text-muted-foreground border-border hover:text-text hover:bg-surface-3'
                                            )}
                                        >
                                            <span className="flex items-center gap-1">
                                                <span className={`fi fi-${country.code.toLowerCase()} rounded-sm`} aria-hidden="true" />
                                                {country.name}
                                                <span className="px-1.5 py-0.5 text-xs bg-surface/50 rounded-full">{country.count.toLocaleString()}</span>
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-3">{t('discover.genresTags')}</label>
                                <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-2">
                                    {topTags.map((tag) => (
                                        <button
                                            key={tag.name}
                                            onClick={() => handleTagSelect(tag.name)}
                                            className={cn(
                                                'px-3 py-1.5 text-sm rounded-full border transition-colors capitalize',
                                                localFilters.tag === tag.name
                                                    ? 'bg-primary text-primary-fg border-primary'
                                                    : 'bg-surface-2 text-muted-foreground border-border hover:text-text hover:bg-surface-3'
                                            )}
                                        >
                                            {tag.name} <span className="px-1.5 py-0.5 text-xs bg-surface/50 rounded-full">{tag.count.toLocaleString()}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <Button onClick={applyFilters} className="w-full sm:w-auto">
                                {t('discover.apply')}
                            </Button>
                        </div>
                    </div>
                )}

                {/* Upstream Error Notice */}
                {upstream_error === true && (
                    <div className="bg-warning/10 border border-warning/30 text-warning rounded-xl p-4 flex items-center gap-3 animate-slide-down">
                        <Radio className="w-5 h-5 flex-shrink-0" />
                        <p className="text-sm">{t('discover.upstreamError')}</p>
                    </div>
                )}

                {/* Stations Grid/List */}
                <div className={cn(viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 xl:gap-5' : 'space-y-2')}>
                    {loading ? (
                        <>
                            <p className="sr-only" role="status">{t('discover.loading')}</p>
                            {Array.from({ length: 6 }, (_, index) => (
                                <StationSkeleton key={index} viewMode={viewMode} />
                            ))}
                        </>
                    ) : stations.data.length > 0 ? (
                        stations.data.map((station) => (
                            <StationCard
                                key={station.stationuuid}
                                station={station}
                                viewMode={viewMode}
                                queue={stations.data}
                            />
                        ))
                    ) : (
                        <div className="col-span-full text-center py-16">
                            <Radio className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                            <h3 className="text-lg font-medium text-text mb-2">{t('discover.noResults')}</h3>
                            <p className="text-muted-foreground mb-6">{t('discover.adjustFilters')}</p>
                            <Button variant="outline" onClick={clearAllFilters}>
                                <X className="w-4 h-4 mr-1" />
                                {t('discover.clearAll')}
                            </Button>
                        </div>
                    )}
                </div>

                {/* Result count + pagination */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[11px] text-muted-foreground">
                        {t(filters.live ? 'discover.showingLive' : 'discover.showing', { from, to, total })}
                    </p>
                    {stations.last_page > 1 && (
                        <nav className="flex items-center gap-1" aria-label={t('discover.pagination')}>
                            {pageItems.map((item) =>
                                typeof item === 'string' ? (
                                    <span key={item} className="px-1 text-xs text-muted-foreground">…</span>
                                ) : (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => visitPage(item)}
                                        className={cn('h-8 min-w-8 rounded-md text-xs', stations.current_page === item ? 'font-semibold text-primary' : 'text-muted-foreground hover:text-text')}
                                        aria-current={stations.current_page === item ? 'page' : undefined}
                                    >
                                        {item}
                                    </button>
                                )
                            )}
                            <button
                                type="button"
                                onClick={() => visitPage(stations.current_page + 1)}
                                disabled={stations.current_page >= stations.last_page}
                                className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-text disabled:opacity-40"
                                aria-label={t('discover.next')}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </nav>
                    )}
                </div>
            </div>
        </>
    );
}
