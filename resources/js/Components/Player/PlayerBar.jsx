import { Play, Pause, Heart, Volume2, VolumeX, Volume1, Timer, ListMusic, Maximize, SkipBack, SkipForward, Shuffle, Repeat, Music, Ellipsis } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle } from '@/Components/ui/sheet';
import { usePlayer } from '@/Store/Context/PlayerContext';
import { useFavorites } from '@/Store/Context/FavoritesContext';
import { StationArt } from '@/Components/Station/StationArt';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { VolumeSlider } from './VolumeSlider';
import { playerCaption } from './playerCaption';
import { useState, useEffect, useRef } from 'react';

const SLEEP_MINUTES = [null, 15, 30, 45, 60, 90];

function QueueList({ queue, current, onSelect, emptyText }) {
    if (queue.length === 0) {
        return <p className="px-2 py-3 text-xs text-muted-foreground">{emptyText}</p>;
    }

    return (
        <ul className="scroll-thin max-h-64 overflow-y-auto">
            {queue.map((station) => (
                <li key={station.stationuuid}>
                    <button
                        type="button"
                        onClick={() => onSelect(station)}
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
    );
}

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
        openNowPlaying,
        playNext,
        playPrevious,
    } = usePlayer();

    const { toggleFavorite, isFavorite } = useFavorites();
    const [sleepMinutes, setSleepMinutes] = useState(null);
    const [chosenSleep, setChosenSleep] = useState(null);
    const [moreOpen, setMoreOpen] = useState(false);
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

    const handleSleepSelect = (minutes) => {
        setSleepTimer(minutes); // the context expects minutes
        setChosenSleep(minutes);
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

    const remainingSleep = sleepEndsAt ? Math.max(0, sleepEndsAt - Date.now()) : 0;
    const isFavoriteStation = current ? isFavorite(current.stationuuid) : false;
    const level = muted ? 0 : volume;
    const VolumeIcon = level === 0 ? VolumeX : level < 0.5 ? Volume1 : Volume2;

    const details = current
        ? [current.country, (current.tags || '').split(',').filter(Boolean).slice(0, 2).map((tag) => tag.trim()).join(' / ')]
              .filter(Boolean)
              .join('  ·  ')
        : t('player.selectStation');

    const caption = playerCaption(t, status, error, current);

    const iconButton = 'rounded-lg p-1.5 transition-colors disabled:opacity-40';
    const idle = 'text-muted-foreground enabled:hover:text-text';

    const activeSleep = sleepEndsAt ? chosenSleep : null;
    const sleepLabel = (minutes) => (minutes === null ? t('player.off') : t('player.minutes', { min: minutes }));
    const sleepClass = (minutes) =>
        minutes === activeSleep ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-surface-2 hover:text-text';

    return (
        <footer className="relative grid h-[92px] shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-border bg-surface px-3 sm:gap-4 sm:px-4 md:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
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
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                {current ? (
                    <button type="button" onClick={() => openNowPlaying(true)} className="shrink-0 rounded-[10px]" aria-label={t('player.openNowPlaying')}>
                        <StationArt station={current} loading={isLoading} className="h-11 w-11 sm:h-[54px] sm:w-[54px]" />
                    </button>
                ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-primary/15 sm:h-[54px] sm:w-[54px]">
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
                        className={cn(iconButton, 'ml-3 hidden shrink-0 sm:block', isFavoriteStation ? 'text-primary' : idle)}
                        aria-label={isFavoriteStation ? t('stationCard.unfavorite') : t('stationCard.favorite')}
                        aria-pressed={isFavoriteStation}
                    >
                        <Heart className={cn('h-5 w-5', isFavoriteStation && 'fill-current')} />
                    </button>
                )}
            </div>

            {/* Transport */}
            <div className="flex flex-col items-center">
                <div className="flex items-center gap-1 sm:gap-3 xl:gap-6">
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
                    <button
                        type="button"
                        onClick={() => setMoreOpen(true)}
                        className={cn(iconButton, 'lg:hidden', sleepEndsAt ? 'text-primary' : idle)}
                        aria-label={t('player.more')}
                        aria-expanded={moreOpen}
                    >
                        <Ellipsis className="h-5 w-5" />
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
                            'mt-0.5 max-w-[150px] truncate text-[10px] leading-3 sm:max-w-[320px]',
                            isError ? 'text-danger' : 'text-muted-foreground/70'
                        )}
                        title={caption}
                    >
                        {caption}
                    </p>
                )}
            </div>

            {/* Volume + tools */}
            <div className="hidden items-center justify-end gap-3 lg:flex">
                <button type="button" onClick={toggleMute} className={cn(iconButton, idle)} aria-label={muted ? t('player.unmute') : t('player.mute')}>
                    <VolumeIcon className="h-[18px] w-[18px]" />
                </button>
                <VolumeSlider level={level} onChange={setVolume} label={t('player.volume')} className="w-16 xl:w-24" />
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
                                {SLEEP_MINUTES.map((minutes) => (
                                    <button
                                        key={String(minutes)}
                                        type="button"
                                        onClick={() => handleSleepSelect(minutes)}
                                        className={cn('rounded px-3 py-2 text-left text-sm transition-colors', sleepClass(minutes))}
                                    >
                                        {sleepLabel(minutes)}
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
                            <QueueList queue={queue} current={current} onSelect={playStation} emptyText={t('player.queueEmpty')} />
                        </div>
                    )}
                </div>
                <button type="button" onClick={() => openNowPlaying(true)} disabled={!current} className={cn(iconButton, idle)} aria-label={t('player.openNowPlaying')}>
                    <Maximize className="h-[18px] w-[18px]" />
                </button>
            </div>
            {/* Small screens: everything that does not fit in the bar */}
            <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
                <SheetContent side="bottom" className="scroll-thin max-h-[85dvh] gap-5 overflow-y-auto rounded-t-2xl border-border bg-surface p-5 text-text">
                    <div className="pr-10">
                        <SheetTitle className="truncate text-base text-text">{current ? current.name : t('player.noStationPlaying')}</SheetTitle>
                        <p className="mt-1 truncate text-xs capitalize text-muted-foreground">{details}</p>
                    </div>

                    {current && (
                        <div className="flex items-center gap-2">
                            {[
                                [Heart, t(isFavoriteStation ? 'stationCard.unfavorite' : 'stationCard.favorite'), isFavoriteStation, () => { setMoreOpen(false); toggleFavorite(current); }],
                                [Shuffle, t('player.shuffle'), shuffle, toggleShuffle],
                                [Repeat, t('player.repeat'), repeat, toggleRepeat],
                            ].map(([Icon, label, active, onClick], index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={onClick}
                                    className={cn('flex h-11 flex-1 items-center justify-center rounded-lg border border-border', active ? 'bg-primary/15 text-primary' : 'text-muted-foreground')}
                                    aria-label={label}
                                    aria-pressed={active}
                                >
                                    <Icon className={cn('h-5 w-5', Icon === Heart && active && 'fill-current')} />
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="flex items-center gap-3">
                        <button type="button" onClick={toggleMute} className={cn(iconButton, idle)} aria-label={muted ? t('player.unmute') : t('player.mute')}>
                            <VolumeIcon className="h-5 w-5" />
                        </button>
                        <VolumeSlider level={level} onChange={setVolume} label={t('player.volume')} className="flex-1" />
                        <span className="w-9 text-right text-xs text-muted-foreground">{Math.round(level * 100)}%</span>
                    </div>

                    <div>
                        <p className="mb-2 flex items-center justify-between text-xs font-semibold text-text">
                            {t('player.sleepTimer')}
                            {sleepEndsAt && <span className="text-primary">{formatTime(remainingSleep)}</span>}
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                            {SLEEP_MINUTES.map((minutes) => (
                                <button
                                    key={String(minutes)}
                                    type="button"
                                    onClick={() => handleSleepSelect(minutes)}
                                    className={cn('rounded-lg border border-border py-2 text-xs', sleepClass(minutes))}
                                    aria-pressed={minutes === activeSleep}
                                >
                                    {sleepLabel(minutes)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <p className="mb-1 text-xs font-semibold text-text">{t('player.queue')}</p>
                        <QueueList queue={queue} current={current} onSelect={playStation} emptyText={t('player.queueEmpty')} />
                    </div>
                </SheetContent>
            </Sheet>
        </footer>
    );
}
