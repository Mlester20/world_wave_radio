import { Play, Pause, Heart, HeartOff, Globe, Music, Zap, ExternalLink, AudioLines } from 'lucide-react';
import { useState } from 'react';
import { usePlayer } from '@/Store/Context/PlayerContext';
import { useFavorites } from '@/Store/Context/FavoritesContext';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { StationArt } from './StationArt';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/Components/ui/tooltip';

export function StationCard({ station, viewMode = 'grid', queue }) {
    const { t } = useTranslation();
    const { playStation, current, status, toggle } = usePlayer();
    const { favorites, toggleFavorite, isFavorite } = useFavorites();
    const [hovered, setHovered] = useState(false);
    const [showTooltip, setShowTooltip] = useState(false);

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

    const formatLanguage = () => {
        if (!station.languagecodes) return station.language || '';
        const codes = station.languagecodes.split(',');
        if (codes.length === 1) return codes[0].toUpperCase();
        return codes.slice(0, 2).map(c => c.toUpperCase()).join(' / ');
    };

    if (viewMode === 'list') {
        return (
            <div
                className={cn(
                    'group flex items-center gap-4 p-3 rounded-xl bg-surface border border-border transition-all',
                    'hover:bg-surface-2 hover:border-border-hover',
                    isCurrent && 'bg-primary-soft border-primary/30'
                )}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
            >
                <div className="relative flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden bg-surface-2">
                    {station.favicon ? (
                        <img
                            src={station.favicon}
                            alt=""
                            className="w-full h-full object-cover"
                            loading="lazy"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <Music className="w-6 h-6 text-muted-foreground" />
                        </div>
                    )}
                    {isLoading && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        </div>
                    )}
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-text truncate">{station.name}</h3>
                        {station.lastcheckok && (
                            <span className="flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-green-500/20 text-green-400">
                                <Zap className="w-3 h-3" />
                                LIVE
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <Globe className="w-3 h-3" />
                            {station.country}
                        </span>
                        {station.bitrate && (
                            <span className="flex items-center gap-1">
                                <Music className="w-3 h-3" />
                                {station.bitrate} kbps
                            </span>
                        )}
                        {station.codec && (
                            <span className="text-muted-foreground/70">{station.codec.toUpperCase()}</span>
                        )}
                        {station.language && (
                            <span className="flex items-center gap-1">
                                <span className="text-[10px] font-mono">{formatLanguage()}</span>
                            </span>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <button
                                        onClick={handlePlayClick}
                                        disabled={isLoading}
                                        className={cn(
                                            'p-2 rounded-lg transition-all flex items-center justify-center',
                                            isCurrent
                                                ? 'bg-primary text-primary-fg hover:bg-primary/90'
                                                : 'text-muted-foreground hover:text-text hover:bg-surface-3'
                                        )}
                                        aria-label={isPlaying ? t('stationCard.pause') : t('stationCard.play')}
                                    >
                                        {isLoading ? (
                                            <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                        ) : isPlaying ? (
                                            <Pause className="w-5 h-5" />
                                        ) : (
                                            <Play className="w-5 h-5" />
                                        )}
                                    </button>
                                }
                            />
                            <TooltipContent side="top" align="center" className="text-xs">
                                {isPlaying ? t('stationCard.pause') : t('stationCard.play')}
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <button
                                        onClick={handleFavoriteClick}
                                        className={cn(
                                            'p-2 rounded-lg transition-all flex items-center justify-center',
                                            isFavoriteStation
                                                ? 'text-danger hover:bg-danger/10'
                                                : 'text-muted-foreground hover:text-text hover:bg-surface-3'
                                        )}
                                        aria-label={isFavoriteStation ? t('stationCard.unfavorite') : t('stationCard.favorite')}
                                        aria-pressed={isFavoriteStation}
                                    >
                                        {isFavoriteStation ? <Heart className="w-5 h-5 fill-current" /> : <HeartOff className="w-5 h-5" />}
                                    </button>
                                }
                            />
                            <TooltipContent side="top" align="center" className="text-xs">
                                {isFavoriteStation ? t('stationCard.unfavorite') : t('stationCard.favorite')}
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    <a
                        href={station.url_resolved || station.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg text-muted-foreground hover:text-text hover:bg-surface-3 transition-colors"
                        aria-label="Open station website"
                    >
                        <ExternalLink className="w-5 h-5" />
                    </a>
                </div>
            </div>
        );
    }

    const tags = (station.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean).slice(0, 2);
    const languages = (station.language || '')
        .split(',')
        .map((language) => language.trim())
        .filter(Boolean)
        .slice(0, 2)
        .join(' / ');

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
                <button
                    type="button"
                    onClick={handleFavoriteClick}
                    className={cn(
                        '-m-1 shrink-0 rounded-lg p-1 transition-colors',
                        isFavoriteStation ? 'text-primary' : 'text-muted-foreground hover:text-text'
                    )}
                    aria-label={isFavoriteStation ? t('stationCard.unfavorite') : t('stationCard.favorite')}
                    aria-pressed={isFavoriteStation}
                >
                    <Heart className={cn('h-[18px] w-[18px]', isFavoriteStation && 'fill-current')} />
                </button>
            </div>

            <div className="mt-4 flex h-[22px] items-center justify-between gap-2">
                <div className="flex min-w-0 gap-1.5 overflow-hidden">
                    {tags.map((tag) => (
                        <span key={tag} className="max-w-[96px] truncate rounded bg-surface-2 px-2 py-1 text-[11px] capitalize leading-[14px] text-muted-foreground">
                            {tag}
                        </span>
                    ))}
                </div>
                {Boolean(station.lastcheckok) && (
                    <span className={cn('mr-10 flex shrink-0 items-center gap-1.5 text-[10px] font-bold', isCurrent ? 'text-primary' : 'text-amber')}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {t('stationCard.live')}
                    </span>
                )}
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
                    <button
                        type="button"
                        onClick={isCurrent && (isPlaying || status === 'paused') ? toggle : handlePlayClick}
                        disabled={isLoading}
                        className={cn(
                            'flex h-8 w-8 items-center justify-center rounded-full transition-colors',
                            isCurrent ? 'bg-primary text-primary-fg hover:bg-primary/90' : 'bg-surface-3 text-text hover:bg-border-hover'
                        )}
                        aria-label={isPlaying ? t('stationCard.pause') : t('stationCard.play')}
                    >
                        {isPlaying ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />}
                    </button>
                </div>
            </div>
        </article>
    );
}
