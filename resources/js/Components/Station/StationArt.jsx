import { useState } from 'react';
import { cn } from '@/lib/utils';

const TONES = [
    'bg-orange-400/15 text-orange-700 dark:text-orange-300',
    'bg-pink-400/15 text-pink-700 dark:text-pink-300',
    'bg-indigo-400/20 text-indigo-700 dark:text-indigo-300',
    'bg-sky-400/15 text-sky-700 dark:text-sky-300',
    'bg-yellow-600/20 text-yellow-800 dark:text-yellow-200/80',
    'bg-purple-400/15 text-purple-700 dark:text-purple-300',
];

/** Frequency parsed from the name ("107.5"), otherwise up to four initials. */
function artLabel({ frequency, name = '' }) {
    const parsed = frequency ?? name.match(/\b\d{2,3}(\.\d)?\b/)?.[0];
    if (parsed) return parsed;
    const words = name.match(/[\p{L}\p{N}]+/gu) ?? [];
    return (words.length > 1 ? words.map((word) => word[0]).join('') : words[0] ?? 'FM').slice(0, 4).toUpperCase();
}

/** Station logo, falling back to a colored radio tile; used by the station card and the player bar. */
export function StationArt({ station, className, loading = false }) {
    const seed = [...(station.stationuuid ?? '')].reduce((sum, c) => sum + c.charCodeAt(0), 0);

    // Remember which URL failed, so a different station gets its own attempt
    const [failedLogo, setFailedLogo] = useState(null);

    if (station.favicon && failedLogo !== station.favicon && !loading) {
        return (
            <img
                src={station.favicon}
                alt=""
                loading="lazy"
                onError={() => setFailedLogo(station.favicon)}
                className={cn('shrink-0 rounded-[10px] bg-surface-2 object-contain', className)}
            />
        );
    }

    return (
        <div
            className={cn('flex shrink-0 flex-col items-center justify-center gap-1 rounded-[10px]', TONES[seed % TONES.length], className)}
            aria-hidden="true"
        >
            {loading ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
                <svg className="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 8l11-5" />
                    <rect x="3" y="8" width="18" height="13" rx="2" />
                    <circle cx="15.5" cy="14.5" r="2.5" />
                    <path d="M7 12.5h3M7 16.5h3" />
                </svg>
            )}
            <span className="text-[10px] font-bold leading-none">{artLabel(station)}</span>
        </div>
    );
}
