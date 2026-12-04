import { cn } from '@/lib/utils';

export function VolumeSlider({ level, onChange, label, className }) {
    return (
        <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={level}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            style={{ background: `linear-gradient(to right, rgb(var(--ww-primary)) ${level * 100}%, rgb(var(--ww-surface-3)) ${level * 100}%)` }}
            className={cn(
                'h-1 cursor-pointer appearance-none rounded-full [&::-moz-range-thumb]:h-2.5 [&::-moz-range-thumb]:w-2.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-text [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-text',
                className
            )}
            aria-label={label}
        />
    );
}
