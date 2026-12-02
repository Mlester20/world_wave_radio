import { Play, Pause, Heart, Volume2, VolumeX, Volume1, Timer, ListMusic, Maximize, SkipBack, SkipForward, Shuffle, Repeat, Music } from 'lucide-react';
import { usePlayer } from '@/Store/Context/PlayerContext';
import { useFavorites } from '@/Store/Context/FavoritesContext';
import { StationArt } from '@/Components/Station/StationArt';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useState, useEffect, useRef } from 'react';

export function PlayerBar() {
    const { t } = useTranslation();
    const {
        current,
        status,
        error,
        volume,
        muted,
        shuffle,
        repeat,
        sleepEndsAt,
        queue,
        queueOpen,
        playStation,
        toggle,
        setVolume,
        toggleMute,
        toggleShuffle,
        toggleRepeat,
        setSleepTimer,
        openQueue,
        playNext,
        playPrevious,
    } = usePlayer();

    const { toggleFavorite, isFavorite } = useFavorites();
    const [sleepMinutes, setSleepMinutes] = useState(null);
    const sleepTimerRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (sleepTimerRef.current && !sleepTimerRef.current.contains(e.target)) {
                setSleepMinutes(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Re-render every second so the sleep countdown moves
    const [, setTick] = useState(0);
    useEffect(() => {
        if (!sleepEndsAt) return undefined;
        const interval = setInterval(() => setTick((tick) => tick + 1), 1000);
        return () => clearInterval(interval);
    }, [sleepEndsAt]);

    const handleVolumeChange = (e) => {
        const value = parseFloat(e.target.value);
        setVolume(value);
    };

    const handleSleepSelect = (minutes) => {
        setSleepTimer(minutes); // the context expects minutes
        setSleepMinutes(null);
    };

    const formatTime = (ms) => {
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const isPlaying = status === 'playing';
    const isLoading = status === 'loading' || status === 'buffering';
    const isError = status === 'error';

    const caption = {
        idle: () => t('player.pressPlay'),
        loading: () => t('player.connecting'),
        buffering: () => t('player.buffering'),
        playing: () => t(current?.bitrate >= 128 ? 'player.streamingQuality' : 'player.streamingLive'),
        paused: () => t('player.paused'),
        error: () => t(`player.errors.${error ?? 'unsupported'}`),
    }[status];
    const remainingSleep = sleepEndsAt ? Math.max(0, sleepEndsAt - Date.now()) : 0;
    const isFavoriteStation = current ? isFavorite(current.stationuuid) : false;
    const level = muted ? 0 : volume;
    const VolumeIcon = level === 0 ? VolumeX : level < 0.5 ? Volume1 : Volume2;

    const details = current
        ? [current.country, (current.tags || '').split(',').filter(Boolean).slice(0, 2).map((tag) => tag.trim()).join(' / ')]
              .filter(Boolean)
              .join('  ·  ')
        : 'Select a station to start listening';

    const toggleFullscreen = () => {
        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            document.documentElement.requestFullscreen?.();
        }
    };

    const iconButton = 'rounded-lg p-1.5 transition-colors disabled:opacity-40';
    const idle = 'text-muted-foreground enabled:hover:text-text';

    return (
        <footer className="relative grid h-[92px] shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-t border-border bg-surface px-4 md:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            {/* Status line: static while playing, pulsing while connecting, red on error */}
            {(isPlaying || isLoading || isError) && (
                <span
                    className={cn(
                        'absolute -top-px left-0 h-0.5',
                        isPlaying && 'w-1/4 bg-primary',
                        isLoading && 'w-full animate-pulse bg-primary/60',
                        isError && 'w-full bg-danger'
                    )}
                    aria-hidden="true"
                />
            )}

            {/* Now playing + favorite */}
            <div className="flex min-w-0 items-center gap-3.5">
                {current ? (
                    <StationArt station={current} loading={isLoading} className="h-[54px] w-[54px]" />
                ) : (
                    <div className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-[10px] bg-primary/15">
                        <Music className="h-6 w-6 text-primary" aria-hidden="true" />
                    </div>
                )}
                <div className="min-w-0 max-w-[220px]">
                    <p className="truncate text-sm font-semibold text-text">{current ? current.name : t('player.noStationPlaying')}</p>
                    <p className={cn('mt-1 truncate text-xs text-muted-foreground', current && 'capitalize')}>{details}</p>
                </div>
                {current && (
                    <button
                        type="button"
                        onClick={() => toggleFavorite(current)}
                        className={cn(iconButton, 'ml-3 shrink-0', isFavoriteStation ? 'text-primary' : idle)}
                        aria-label={isFavoriteStation ? t('stationCard.unfavorite') : t('stationCard.favorite')}
                        aria-pressed={isFavoriteStation}
                    >
                        <Heart className={cn('h-5 w-5', isFavoriteStation && 'fill-current')} />
                    </button>
                )}
            </div>

            {/* Transport */}
            <div className="flex flex-col items-center">
                <div className="flex items-center gap-3 xl:gap-6">
                    <button type="button" onClick={toggleShuffle} disabled={!current} className={cn(iconButton, 'hidden md:block', shuffle ? 'text-primary' : idle)} aria-label={t('player.shuffle')} aria-pressed={shuffle}>
                        <Shuffle className="h-[18px] w-[18px]" />
                    </button>
                    <button type="button" onClick={playPrevious} disabled={!current} className={cn(iconButton, idle)} aria-label={t('player.previous')}>
                        <SkipBack className="h-5 w-5" />
                    </button>
                    <button
                        type="button"
                        onClick={toggle}
                        disabled={!current}
                        className="flex h-[50px] w-[50px] items-center justify-center rounded-full bg-primary text-primary-fg transition-colors enabled:hover:bg-primary/90 disabled:bg-surface-3 disabled:text-muted-foreground"
                        aria-label={isPlaying || isLoading ? t('player.pause') : t('player.play')}
                    >
                        {isLoading ? (
                            <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        ) : isPlaying ? (
                            <Pause className="h-5 w-5" />
                        ) : (
                            <Play className="ml-0.5 h-5 w-5" />
                        )}
                    </button>
                    <button type="button" onClick={playNext} disabled={!current} className={cn(iconButton, idle)} aria-label={t('player.next')}>
                        <SkipForward className="h-5 w-5" />
                    </button>
                    <button type="button" onClick={toggleRepeat} disabled={!current} className={cn(iconButton, 'hidden md:block', repeat ? 'text-primary' : idle)} aria-label={t('player.repeat')} aria-pressed={repeat}>
                        <Repeat className="h-[18px] w-[18px]" />
                    </button>
                    {current && !isError && (
                        <span className="hidden items-center gap-1.5 text-[11px] font-bold text-primary xl:flex">
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {t('stationCard.live')}
                        </span>
                    )}
                </div>
                {current && (
                    <p
                        role="status"
                        className={cn(
                            'mt-0.5 max-w-[170px] truncate text-[10px] leading-3 sm:max-w-[320px]',
                            isError ? 'text-danger' : 'text-muted-foreground/70'
                        )}
                        title={caption()}
                    >
                        {caption()}
                    </p>
                )}
            </div>

            {/* Volume + tools */}
            <div className="hidden items-center justify-end gap-3 lg:flex">
                <button type="button" onClick={toggleMute} className={cn(iconButton, idle)} aria-label={muted ? t('player.unmute') : t('player.mute')}>
                    <VolumeIcon className="h-[18px] w-[18px]" />
                </button>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={level}
                    onChange={handleVolumeChange}
                    style={{ background: `linear-gradient(to right, rgb(var(--ww-primary)) ${level * 100}%, rgb(var(--ww-surface-3)) ${level * 100}%)` }}
                    className="h-1 w-16 cursor-pointer appearance-none rounded-full xl:w-24 [&::-moz-range-thumb]:h-2.5 [&::-moz-range-thumb]:w-2.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-text [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-text"
                    aria-label={t('player.volume')}
                />
                <span className="w-8 text-[11px] text-muted-foreground">{Math.round(level * 100)}%</span>

                <span className="mx-1 h-8 w-px bg-border" aria-hidden="true" />

                <div className="relative flex items-center gap-1.5" ref={sleepTimerRef}>
                    {sleepEndsAt && <span className="text-[11px] text-primary">{formatTime(remainingSleep)}</span>}
                    <button
                        type="button"
                        onClick={() => setSleepMinutes(sleepMinutes === null ? 0 : null)}
                        className={cn(iconButton, sleepEndsAt ? 'text-primary' : idle)}
                        aria-label={t('player.sleepTimer')}
                        aria-expanded={sleepMinutes !== null}
                    >
                        <Timer className="h-[18px] w-[18px]" />
                    </button>
                        {sleepMinutes !== null && (
                            <div className="absolute bottom-full right-0 mb-2 bg-surface border border-border rounded-lg shadow-lg p-2 flex flex-col gap-1 z-50 min-w-[140px]">
                                {[
                                    { label: t('player.off') || 'Off', minutes: null },
                                    { label: '10 min', minutes: 10 },
                                    { label: '20 min', minutes: 20 },
                                    { label: '30 min', minutes: 30 },
                                    { label: '45 min', minutes: 45 },
                                    { label: '60 min', minutes: 60 },
                                    { label: '90 min', minutes: 90 },
                                    { label: '120 min', minutes: 120 },
                                ].map((option) => (
                                    <button
                                        key={option.minutes}
                                        onClick={() => handleSleepSelect(option.minutes)}
                                        className={cn(
                                            'px-3 py-2 text-sm text-left rounded transition-colors',
                                            sleepEndsAt && option.minutes && Math.abs(sleepEndsAt - (Date.now() + option.minutes * 60 * 1000)) < 60000
                                                ? 'bg-primary/15 text-primary'
                                                : (!sleepEndsAt && option.minutes === null)
                                                    ? 'bg-primary/15 text-primary'
                                                    : 'text-muted-foreground hover:text-text hover:bg-surface-2'
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        )}
                </div>
                <div className="relative flex">
                    <button type="button" onClick={() => openQueue(!queueOpen)} className={cn(iconButton, queueOpen ? 'text-primary' : idle)} aria-label={t('player.queue')} aria-expanded={queueOpen}>
                        <ListMusic className="h-[18px] w-[18px]" />
                    </button>
                    {queueOpen && (
                        <div className="absolute bottom-full right-0 z-50 mb-3 w-72 rounded-lg border border-border bg-surface p-2 shadow-lg">
                            <p className="px-2 py-1 text-xs font-semibold text-text">{t('player.queue')}</p>
                            {queue.length === 0 ? (
                                <p className="px-2 py-3 text-xs text-muted-foreground">{t('player.queueEmpty')}</p>
                            ) : (
                                <ul className="scroll-thin max-h-64 overflow-y-auto">
                                    {queue.map((station) => (
                                        <li key={station.stationuuid}>
                                            <button
                                                type="button"
                                                onClick={() => playStation(station)}
                                                className={cn(
                                                    'w-full rounded px-2 py-2 text-left text-xs',
                                                    station.stationuuid === current?.stationuuid ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-surface-2 hover:text-text'
                                                )}
                                            >
                                                <span className="block truncate font-medium">{station.name}</span>
                                                <span className="block truncate opacity-70">{station.country}</span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </div>
                <button type="button" onClick={toggleFullscreen} className={cn(iconButton, idle)} aria-label={t('player.fullscreen')}>
                    <Maximize className="h-[18px] w-[18px]" />
                </button>
            </div>
        </footer>
    );
}
