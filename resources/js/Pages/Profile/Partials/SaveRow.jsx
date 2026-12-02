import { Button } from '@/Components/ui/button';

/** Submit button pinned to the bottom of a profile card, with the "Saved" note. */
export default function SaveRow({ label, savedLabel, processing, saved }) {
    return (
        <div className="mt-auto flex items-center gap-4 pt-5">
            <Button type="submit" disabled={processing} className="h-11 px-6 font-semibold text-primary-fg hover:bg-primary/90">
                {label}
            </Button>
            <p role="status" className="text-sm text-primary">
                {saved ? savedLabel : ''}
            </p>
        </div>
    );
}
