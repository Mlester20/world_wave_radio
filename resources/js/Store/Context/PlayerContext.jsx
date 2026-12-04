import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { useRecentlyPlayed } from '@/Store/Context/RecentlyPlayedContext';
import { createAudioEngine } from '@/lib/audioEngine';

const PlayerContext = createContext(null);

const STATUS = {
    IDLE: 'idle',
    LOADING: 'loading',
    BUFFERING: 'buffering',
    PLAYING: 'playing',
    PAUSED: 'paused',
    ERROR: 'error',
};

// Storage can be blocked (private mode, quota); the player must work without it
const readStorage = (key) => {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
};

const writeStorage = (key, value) => {
    try {
        localStorage.setItem(key, value);
    } catch {
        // not saved, nothing else to do
    }
};

const streamUrl = (station) => station?.stream_url || station?.url_resolved || station?.url;

const readLastStation = () => {
    try {
        const station = JSON.parse(readStorage('ww:last'));
        return station?.stationuuid && streamUrl(station) ? station : null;
    } catch {
        return null;
    }
};

const readVolume = () => {
    const saved = parseFloat(readStorage('ww:volume'));
    return Number.isFinite(saved) ? Math.max(0, Math.min(1, saved)) : 0.7;
};

export function PlayerProvider({ children }) {
    const { addStation: addRecentlyPlayed } = useRecentlyPlayed();
    // The last station comes back after a refresh, shown but never auto-played
    const [current, setCurrent] = useState(readLastStation);
    const [queue, setQueue] = useState(() => (current ? [current] : []));
    const [status, setStatus] = useState(STATUS.IDLE);
    const [error, setError] = useState(null); // 'timeout' | 'network' | 'unsupported'
    const [volume, setVolume] = useState(readVolume);
    const [muted, setMuted] = useState(false);
    const [shuffle, setShuffle] = useState(() => readStorage('ww:shuffle') === 'true');
    const [repeat, setRepeat] = useState(false);
    const [sleepEndsAt, setSleepEndsAt] = useState(null);
    const [nowPlayingOpen, setNowPlayingOpen] = useState(false);
    const [queueOpen, setQueueOpen] = useState(false);

    // The engine outlives renders, so its callbacks read the latest values here
    const loadingStationRef = useRef(null);
    const addRecentlyPlayedRef = useRef(addRecentlyPlayed);
    addRecentlyPlayedRef.current = addRecentlyPlayed;

    const [engine] = useState(() =>
        createAudioEngine({
            onStatus: (next) => {
                setStatus(next);
                if (next !== STATUS.ERROR) setError(null);
            },
            onError: setError,
            onFirstPlaying: () => {
                const station = loadingStationRef.current;
                // Count the play for Radio Browser; failures don't matter to the listener
                window.axios.post(`/radio/click/${station.stationuuid}`).catch(() => {});
                addRecentlyPlayedRef.current?.(station);
            },
        })
    );

    useEffect(() => {
        writeStorage('ww:volume', volume.toString());
    }, [volume]);

    useEffect(() => {
        writeStorage('ww:shuffle', shuffle.toString());
    }, [shuffle]);

    useEffect(() => {
        engine.setVolume(volume, muted);
    }, [engine, volume, muted]);

    useEffect(() => () => engine.destroy(), [engine]);

    // Sleep timer: fade out over 10 s once the time is up
    useEffect(() => {
        if (!sleepEndsAt) return undefined;
        const timer = setTimeout(() => {
            engine.fadeOut(10000, () => setSleepEndsAt(null));
        }, Math.max(0, sleepEndsAt - Date.now()));

        return () => {
            clearTimeout(timer);
            engine.cancelFade();
        };
    }, [engine, sleepEndsAt]);

    const loadStation = useCallback((station) => {
        loadingStationRef.current = station;
        setCurrent(station);
        writeStorage('ww:last', JSON.stringify(station));

        const url = streamUrl(station);
        engine.load(url, { isHls: Boolean(station.is_hls) || url.includes('.m3u8') });
    }, [engine]);

    const play = useCallback(() => {
        if (!current || status === STATUS.PLAYING) return;
        // Nothing connected yet (restored station), or the last attempt failed
        if (!engine.hasSource() || status === STATUS.ERROR) {
            loadStation(current);
        } else {
            engine.resume();
        }
    }, [engine, current, status, loadStation]);

    const pause = useCallback(() => engine.pause(), [engine]);

    const toggle = useCallback(() => {
        if ([STATUS.PLAYING, STATUS.LOADING, STATUS.BUFFERING].includes(status)) {
            pause();
        } else {
            play();
        }
    }, [status, play, pause]);

    const playStation = useCallback((station, newQueue = null) => {
        if (newQueue) {
            setQueue(newQueue);
        } else {
            setQueue((prev) => (prev.some((s) => s.stationuuid === station.stationuuid) ? prev : [...prev, station]));
        }
        loadStation(station);
    }, [loadStation]);

    const step = useCallback((direction) => {
        if (queue.length === 0) return;
        const currentIndex = queue.findIndex((s) => s.stationuuid === current?.stationuuid);
        let index;
        if (shuffle) {
            index = Math.floor(Math.random() * queue.length);
        } else {
            index = currentIndex + direction;
            if (index < 0 || index >= queue.length) {
                if (!repeat) return;
                index = (index + queue.length) % queue.length;
            }
        }
        loadStation(queue[index]);
    }, [queue, current, shuffle, repeat, loadStation]);

    const playNext = useCallback(() => step(1), [step]);
    const playPrevious = useCallback(() => step(-1), [step]);

    // Media keys and the OS "now playing" widget
    useEffect(() => {
        if (!('mediaSession' in navigator) || !current) return;

        navigator.mediaSession.metadata = new MediaMetadata({
            title: current.name,
            artist: current.country,
            artwork: current.favicon ? [{ src: current.favicon }] : [],
        });
        navigator.mediaSession.playbackState = status === STATUS.PLAYING ? 'playing' : 'paused';

        const actions = { play, pause, nexttrack: playNext, previoustrack: playPrevious };
        Object.entries(actions).forEach(([action, handler]) => navigator.mediaSession.setActionHandler(action, handler));
    }, [current, status, play, pause, playNext, playPrevious]);

    // Space toggles play, unless the focused element already uses it
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.code !== 'Space' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
            if (!current || document.querySelector('[role="dialog"]:not([data-now-playing])')) return;
            if (e.target.closest?.('input, textarea, select, button, a, summary, [contenteditable="true"], [role="button"], [role="checkbox"], [role="slider"], [role="menuitem"]')) return;

            e.preventDefault(); // don't scroll the page
            toggle();
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [current, toggle]);

    const setVolumeLevel = useCallback((v) => {
        setVolume(Math.max(0, Math.min(1, v)));
        // Moving the slider while muted should be heard
        setMuted(false);
    }, []);

    const toggleMute = useCallback(() => setMuted((prev) => !prev), []);

    const toggleShuffleMode = useCallback(() => {
        setShuffle(prev => !prev);
    }, []);

    const toggleRepeatMode = useCallback(() => {
        setRepeat(prev => !prev);
    }, []);

    const setSleepTimer = useCallback((minutes) => {
        if (minutes === null) {
            setSleepEndsAt(null);
        } else {
            setSleepEndsAt(Date.now() + minutes * 60 * 1000);
        }
    }, []);

    const openQueue = useCallback((open) => setQueueOpen(open), []);
    const openNowPlaying = useCallback((open) => setNowPlayingOpen(open), []);

    return (
        <PlayerContext.Provider value={{
            current,
            queue,
            status,
            error,
            volume,
            muted,
            shuffle,
            repeat,
            sleepEndsAt,
            nowPlayingOpen,
            queueOpen,
            play,
            pause,
            toggle,
            playStation,
            playNext,
            playPrevious,
            setVolume: setVolumeLevel,
            toggleMute,
            toggleShuffle: toggleShuffleMode,
            toggleRepeat: toggleRepeatMode,
            setSleepTimer,
            openQueue,
            openNowPlaying,
            STATUS,
        }}>
            {children}
        </PlayerContext.Provider>
    );
}

export function usePlayer() {
    const context = useContext(PlayerContext);
    if (!context) {
        throw new Error('usePlayer must be used within a PlayerProvider');
    }
    return context;
}