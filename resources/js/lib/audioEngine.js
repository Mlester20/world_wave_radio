/**
 * Owns the single <audio> element for live streams: loading (plain and HLS),
 * timeouts, reconnects, and the pause/resume rules. React only listens to it.
 */

const TIMEOUT_MS = 12000;
const NETWORK_RETRIES = 3;
const RETRY_DELAY_MS = 800;
/** Resuming after a longer pause reconnects, so the listener hears live audio. */
const LIVE_RESUME_MS = 30000;

export function createAudioEngine({ onStatus, onError, onFirstPlaying }) {
    const audio = new Audio();
    audio.preload = 'auto';

    let source = null; // { url, hls }
    let hls = null;
    let token = 0; // bumps on every (re)connect so late callbacks are ignored
    let status = 'idle';
    let counted = false; // onFirstPlaying runs once per load()
    let stale = false; // the connection is gone; resume() must reconnect
    let pausedAt = 0;
    let startedAt = 0;
    let networkRetries = 0;
    let mediaRecovered = false;
    let watchdog = null;
    let retryTimer = null;
    let fadeTimer = null;
    let fadeDone = null;
    let volume = 1;

    const setStatus = (next) => {
        status = next;
        onStatus(next);
    };

    const stopWatchdog = () => {
        clearTimeout(watchdog);
        watchdog = null;
    };

    const stopFade = () => {
        clearInterval(fadeTimer);
        fadeTimer = null;
        fadeDone = null;
        audio.volume = volume;
    };

    /** A pause, resume or new station ends the fade; tell whoever started it. */
    const endFade = () => {
        const done = fadeDone;
        stopFade();
        done?.();
    };

    const teardown = () => {
        token += 1;
        stopWatchdog();
        clearTimeout(retryTimer);
        retryTimer = null;
        if (hls) {
            hls.destroy();
            hls = null;
        }
        audio.pause();
        if (audio.getAttribute('src')) {
            audio.removeAttribute('src');
            audio.load();
        }
    };

    const fail = (code) => {
        teardown();
        stale = true;
        setStatus('error');
        onError(code);
    };

    /**
     * Gives a connect or a stall 12 s to produce audio. Before the first sound
     * the 12 s covers all retries, so a bad URL never takes longer than that.
     */
    const startWatchdog = () => {
        stopWatchdog();
        watchdog = setTimeout(() => {
            // A stream that was playing and then stalled gets reconnect attempts
            if (counted && status === 'buffering') reconnect('timeout');
            else fail('timeout');
        }, counted ? TIMEOUT_MS : Math.max(0, startedAt + TIMEOUT_MS - Date.now()));
    };

    const reconnect = (code) => {
        if (retryTimer) return;
        if (networkRetries >= NETWORK_RETRIES) {
            // A stream that never produced sound had no connection to lose
            fail(counted ? code : 'unsupported');
            return;
        }
        networkRetries += 1;
        stopWatchdog();
        setStatus('buffering');
        retryTimer = setTimeout(() => {
            retryTimer = null;
            connect('buffering');
        }, RETRY_DELAY_MS * networkRetries);
    };

    const startPlayback = (myToken) => {
        audio.play().catch((err) => {
            if (myToken !== token) return;
            if (err.name === 'NotAllowedError') {
                // Autoplay blocked: wait for the next click
                stopWatchdog();
                pausedAt = Date.now();
                setStatus('paused');
            }
            // AbortError is a superseded play(); real failures arrive as 'error' events
        });
    };

    const attachHls = (Hls, myToken) => {
        const instance = new Hls({ lowLatencyMode: false, maxBufferLength: 30 });
        hls = instance;
        instance.on(Hls.Events.ERROR, (event, data) => {
            if (myToken !== token || !data.fatal) return;
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
                reconnect('network');
            } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !mediaRecovered) {
                mediaRecovered = true;
                instance.recoverMediaError();
            } else {
                fail('unsupported');
            }
        });
        instance.loadSource(source.url);
        instance.attachMedia(audio);
    };

    async function connect(initialStatus = 'loading') {
        teardown();
        const myToken = token;
        stale = false;
        setStatus(initialStatus);
        startWatchdog();

        if (source.hls) {
            let Hls;
            try {
                // Loaded on demand so MP3/AAC listeners never download it
                Hls = (await import('hls.js')).default;
            } catch {
                if (myToken === token) fail('network');
                return;
            }
            if (myToken !== token) return;

            if (Hls.isSupported()) {
                attachHls(Hls, myToken);
                startPlayback(myToken);
                return;
            }
        }

        // Plain streams, and browsers with native HLS (Safari)
        audio.src = source.url;
        startPlayback(myToken);
    }

    const listeners = {
        playing: () => {
            if (!source || status === 'error') return;
            stopWatchdog();
            networkRetries = 0;
            setStatus('playing');
            if (!counted) {
                counted = true;
                onFirstPlaying();
            }
        },
        waiting: () => {
            if (status !== 'playing') return;
            setStatus('buffering');
            startWatchdog();
        },
        // Pauses we did not start: headphones unplugged, OS controls, etc.
        pause: () => {
            if (!audio.paused || audio.ended) return;
            if (!hls && !audio.getAttribute('src')) return; // our own teardown
            if (status !== 'playing' && status !== 'buffering') return;
            stopWatchdog();
            pausedAt = Date.now();
            setStatus('paused');
        },
        // A live stream should never end; the server dropped us
        ended: () => reconnect('network'),
        error: () => {
            // hls.js reports its own errors; an empty src is our teardown
            if (hls || !audio.getAttribute('src') || !audio.error) return;
            const { code } = audio.error;
            if (code === MediaError.MEDIA_ERR_ABORTED) return;
            if (code === MediaError.MEDIA_ERR_NETWORK) reconnect('network');
            else if (counted) reconnect('network');
            else fail('unsupported');
        },
    };

    Object.entries(listeners).forEach(([name, handler]) => audio.addEventListener(name, handler));

    return {
        load(url, { isHls = false } = {}) {
            endFade();
            source = { url, hls: isHls };
            counted = false;
            networkRetries = 0;
            mediaRecovered = false;
            startedAt = Date.now();
            connect();
        },

        hasSource: () => source !== null,

        pause() {
            if (!source || status === 'error') {
                endFade();
                return;
            }
            pausedAt = Date.now();
            if (status === 'loading' || status === 'buffering') {
                // Cancel the pending connection; resume() starts over
                teardown();
                stale = true;
            } else {
                audio.pause();
            }
            endFade(); // restore the level only once the sound has stopped
            setStatus('paused');
        },

        resume() {
            if (!source) return;
            endFade();
            if (stale || Date.now() - pausedAt > LIVE_RESUME_MS) {
                networkRetries = 0;
                mediaRecovered = false;
                startedAt = Date.now();
                connect();
                return;
            }
            startPlayback(token);
        },

        setVolume(next, muted) {
            volume = next;
            audio.muted = muted;
            // A running sleep fade keeps control of the level
            if (!fadeTimer) audio.volume = next;
        },

        /** Lowers the volume over `duration`, pauses, then restores the level. */
        fadeOut(duration, onDone) {
            stopFade();
            fadeDone = onDone;
            const steps = 20;
            let step = 0;
            fadeTimer = setInterval(() => {
                step += 1;
                audio.volume = volume * Math.max(0, 1 - step / steps);
                if (step >= steps) this.pause();
            }, duration / steps);
        },

        /** Stops a fade without calling its onDone. */
        cancelFade: stopFade,

        destroy() {
            stopFade();
            teardown();
            source = null;
            status = 'idle';
        },
    };
}
