import { useEffect, useRef } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { ChevronDown, Heart, Pause, Play, Repeat, Shuffle, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePlayer } from '@/Store/Context/PlayerContext';
import { useFavorites } from '@/Store/Context/FavoritesContext';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { StationArt } from '@/Components/Station/StationArt';
import { VolumeSlider } from './VolumeSlider';
import { playerCaption } from './playerCaption';
import { cn } from '@/lib/utils';

const BARS = [0, 350, 150, 500, 250, 100, 450];

export function NowPlaying() {
    const { t } = useTranslation();
    const {
        current, status, error, volume, muted, shuffle, repeat, nowPlayingOpen,
        openNowPlaying, toggle, playNext, playPrevious, setVolume, toggleMute, toggleShuffle, toggleRepeat,
    } = usePlayer();
    const { toggleFavorite, isFavorite } = useFavorites();
    const { isOpen: authOpen } = useAuthModal();
    const popupRef = useRef(null);

    // Hearting as a guest opens Sign In; get out of its way
    useEffect(() => {
        if (authOpen) openNowPlaying(false);
    }, [authOpen, openNowPlaying]);

    if (!current) return null;

    const isPlaying = status === 'playing';
    const isLoading = status === 'loading' || status === 'buffering';
    const favorite = isFavorite(current.stationuuid);
    const level = muted ? 0 : volume;
    // Only the language needs capitalising; CSS would also turn "kbps" into "Kbps"
    const language = current.language?.replace(/(^|[\s,/])(\p{L})/gu, (_, gap, letter) => gap + letter.toUpperCase());
    const details = [current.country, language, current.bitrate ? `${current.bitrate} kbps` : null]
        .filter(Boolean)
        .join('  ·  ');
    const tags = (current.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean).slice(0, 4);
    const round = 'flex h-11 w-11 items-center justify-center rounded-full transition-colors';

    return (
        <Dialog.Root open={nowPlayingOpen} onOpenChange={(open) => openNowPlaying(open)}>
            <Dialog.Portal>
                <Dialog.Popup
                    ref={popupRef}
                    initialFocus={popupRef}
                    // Space keeps toggling playback here (see PlayerContext)
                    data-now-playing=""
                    className="scroll-thin fixed inset-0 z-50 overflow-y-auto bg-background text-text outline-none data-open:animate-in data-open:fade-in-0"
                >
                    <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center gap-6 px-6 py-16 text-center [@media(max-height:760px)]:gap-3 [@media(max-height:760px)]:py-6">
                        <Dialog.Close
                            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-text"
                            aria-label={t('player.closeNowPlaying')}
                        >
                            <ChevronDown className="h-5 w-5" />
                        </Dialog.Close>

                        <Dialog.Title className="text-[11px] font-semibold uppercase tracking-widest text-primary">
                            {t('player.nowPlaying')}
                        </Dialog.Title>

                        <StationArt
                            station={current}
                            loading={isLoading}
                            className="h-56 w-56 rounded-3xl [@media(max-height:760px)]:h-32 [@media(max-height:760px)]:w-32"
                        />

                        <div className="w-full min-w-0">
                            <p className="truncate text-2xl font-bold">{current.name}</p>
                            <p className="mt-1 truncate text-sm text-muted-foreground">{details}</p>
                            {tags.length > 0 && (
                                <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                                    {tags.map((tag) => (
                                        <span key={tag} className="rounded bg-surface-2 px-2 py-1 text-[11px] capitalize text-muted-foreground">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Equalizer: moves only while audio is playing */}
                        <div className="flex h-8 items-end gap-1" aria-hidden="true">
                            {BARS.map((delay) => (
                                <span
                                    key={delay}
                                    className={cn('w-1.5 origin-bottom rounded-full bg-primary', isPlaying ? 'ww-bar h-8' : 'h-1.5 opacity-40')}
                                    style={{ animationDelay: `${delay}ms` }}
                                />
                            ))}
                        </div>

                        <p role="status" className={cn('text-xs', status === 'error' ? 'text-danger' : 'text-muted-foreground')}>
                            {playerCaption(t, status, error, current)}
                        </p>

                        <div className="flex items-center gap-3 sm:gap-5">
                            <button type="button" onClick={toggleShuffle} className={cn(round, shuffle ? 'text-primary' : 'text-muted-foreground hover:text-text')} aria-label={t('player.shuffle')} aria-pressed={shuffle}>
                                <Shuffle className="h-5 w-5" />
                            </button>
                            <button type="button" onClick={playPrevious} className={cn(round, 'text-text hover:bg-surface-2')} aria-label={t('player.previous')}>
                                <SkipBack className="h-6 w-6" />
                            </button>
                            <button
                                type="button"
                                onClick={toggle}
                                className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-fg hover:bg-primary/90"
                                aria-label={isPlaying || isLoading ? t('player.pause') : t('player.play')}
                            >
                                {isLoading ? (
                                    <span className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                ) : isPlaying ? (
                                    <Pause className="h-7 w-7" />
                                ) : (
                                    <Play className="ml-1 h-7 w-7" />
                                )}
                            </button>
                            <button type="button" onClick={playNext} className={cn(round, 'text-text hover:bg-surface-2')} aria-label={t('player.next')}>
                                <SkipForward className="h-6 w-6" />
                            </button>
                            <button type="button" onClick={toggleRepeat} className={cn(round, repeat ? 'text-primary' : 'text-muted-foreground hover:text-text')} aria-label={t('player.repeat')} aria-pressed={repeat}>
                                <Repeat className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex w-full items-center gap-3">
                            <button type="button" onClick={toggleMute} className="text-muted-foreground hover:text-text" aria-label={muted ? t('player.unmute') : t('player.mute')}>
                                {level === 0 ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                            </button>
                            <VolumeSlider level={level} onChange={setVolume} label={t('player.volume')} className="flex-1" />
                            <button
                                type="button"
                                onClick={() => toggleFavorite(current)}
                                className={cn('ml-2', favorite ? 'text-primary' : 'text-muted-foreground hover:text-text')}
                                aria-label={favorite ? t('stationCard.unfavorite') : t('stationCard.favorite')}
                                aria-pressed={favorite}
                            >
                                <Heart className={cn('h-5 w-5', favorite && 'fill-current')} />
                            </button>
                        </div>
                    </div>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
