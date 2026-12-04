import { Play, Pause, Heart, ExternalLink, AudioLines } from 'lucide-react';
import { usePlayer } from '@/Store/Context/PlayerContext';
import { useFavorites } from '@/Store/Context/FavoritesContext';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { StationArt } from './StationArt';

export function StationCard({ station, viewMode = 'grid', queue }) {
    const { t } = useTranslation();
    const { playStation, current, status, toggle } = usePlayer();
    const { toggleFavorite, isFavorite } = useFavorites();

    const isCurrent = current?.stationuuid === station.stationuuid;
    const isPlaying = isCurrent && status === 'playing';
    const isLoading = isCurrent && (status === 'loading' || status === 'buffering');
    const isFavoriteStation = isFavorite(station.stationuuid);

    const handlePlayClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        playStation(station, queue);
    };

    const handleFavoriteClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(station);
    };

    const formatBitrateCodec = () => {
        const parts = [];
        if (station.bitrate) parts.push(`${station.bitrate} kbps`);
        if (station.codec && station.codec.toUpperCase() !== 'UNKNOWN') parts.push(station.codec.toUpperCase());
        return parts.join(' · ');
    };

    const tags = (station.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean).slice(0, 2);
    const languages = (station.language || '')
        .split(',')
        .map((language) => language.trim())
        .filter(Boolean)
        .slice(0, 2)
        .join(' / ');

    const favoriteButton = (
        <button
            type="button"
            onClick={handleFavoriteClick}
            className={cn(
                'shrink-0 rounded-lg p-1 transition-colors',
                isFavoriteStation ? 'text-primary' : 'text-muted-foreground hover:text-text'
            )}
            aria-label={isFavoriteStation ? t('stationCard.unfavorite') : t('stationCard.favorite')}
            aria-pressed={isFavoriteStation}
        >
            <Heart className={cn('h-[18px] w-[18px]', isFavoriteStation && 'fill-current')} />
        </button>
    );

    const playButton = (
        <button
            type="button"
            onClick={isCurrent && (isPlaying || status === 'paused') ? toggle : handlePlayClick}
            disabled={isLoading}
            className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors',
                isCurrent ? 'bg-primary text-primary-fg hover:bg-primary/90' : 'bg-surface-3 text-text hover:bg-border-hover'
            )}
            aria-label={isPlaying ? t('stationCard.pause') : t('stationCard.play')}
        >
            {isPlaying ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />}
        </button>
    );

    const liveMarker = Boolean(station.lastcheckok) && (
        <span className={cn('flex shrink-0 items-center gap-1.5 text-[10px] font-bold', isCurrent ? 'text-primary' : 'text-amber')}>
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {t('stationCard.live')}
        </span>
    );

    if (viewMode === 'list') {
        return (
            <article
                className={cn(
                    'flex min-w-0 items-center gap-3 rounded-xl border border-border bg-surface p-3 transition-colors sm:gap-4',
                    isCurrent ? 'border-primary/50 bg-primary/10' : 'hover:border-border-hover'
                )}
            >
                <StationArt station={station} loading={isLoading} className="h-14 w-14" />
                <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[15px] font-semibold leading-5 text-text" title={station.name}>
                        {station.name}
                    </h3>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                        {station.country}
                        {languages && (
                            <span className="capitalize text-muted-foreground/70">
                                {station.country ? `  ·  ${languages}` : languages}
                            </span>
                        )}
                    </p>
                </div>
                <div className="hidden w-52 shrink-0 gap-1.5 overflow-hidden lg:flex">
                    {tags.map((tag) => (
                        <span key={tag} className="max-w-[96px] truncate rounded bg-surface-2 px-2 py-1 text-[11px] capitalize leading-[14px] text-muted-foreground">
                            {tag}
                        </span>
                    ))}
                </div>
                <p className="hidden w-28 shrink-0 truncate text-[11px] text-muted-foreground md:block">{formatBitrateCodec()}</p>
                <div className="hidden w-12 shrink-0 sm:block">{liveMarker}</div>
                {favoriteButton}
                <div className="hidden w-[26px] shrink-0 sm:block">
                    {station.homepage && (
                        <a
                            href={station.homepage}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block rounded-lg p-1 text-muted-foreground transition-colors hover:text-text"
                            aria-label={t('stationCard.website')}
                            title={t('stationCard.website')}
                        >
                            <ExternalLink className="h-[18px] w-[18px]" />
                        </a>
                    )}
                </div>
                {playButton}
            </article>
        );
    }

    return (
        <article
            className={cn(
                'flex min-w-0 flex-col rounded-xl border border-border bg-surface px-[15px] pb-1.5 pt-[15px] transition-colors',
                isCurrent ? 'border-primary/50 bg-primary/10' : 'hover:border-border-hover'
            )}
        >
            <div className="flex items-start gap-3.5">
                <StationArt station={station} loading={isLoading} className="h-[62px] w-[62px]" />
                <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[15px] font-semibold leading-5 text-text" title={station.name}>
                        {station.name}
                    </h3>
                    <p className="mt-1 truncate text-xs text-muted-foreground">{station.country}</p>
                    <p className="mt-0.5 truncate text-[11px] capitalize text-muted-foreground/70">{languages}</p>
                </div>
                <div className="-m-1">{favoriteButton}</div>
            </div>

            <div className="mt-4 flex h-[22px] items-center justify-between gap-2">
                <div className="flex min-w-0 gap-1.5 overflow-hidden">
                    {tags.map((tag) => (
                        <span key={tag} className="max-w-[96px] truncate rounded bg-surface-2 px-2 py-1 text-[11px] capitalize leading-[14px] text-muted-foreground">
                            {tag}
                        </span>
                    ))}
                </div>
                <div className="mr-10 shrink-0">{liveMarker}</div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-[5px]">
                <p className="truncate text-[11px] text-muted-foreground">{formatBitrateCodec()}</p>
                <div className="flex shrink-0 items-center gap-3">
                    {isPlaying && (
                        <span className="flex items-center gap-3 text-[10px] font-bold text-primary">
                            <AudioLines className="h-5 w-5 animate-pulse" aria-hidden="true" />
                            ON AIR
                        </span>
                    )}
                    {playButton}
                </div>
            </div>
        </article>
    );
}
