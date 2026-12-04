import { Skeleton } from '@/Components/ui/skeleton';

/** Placeholder in the shape of a station card or list row. */
export function StationSkeleton({ viewMode = 'grid' }) {
    if (viewMode === 'list') {
        return (
            <div className="flex items-center gap-4 rounded-xl border border-border bg-surface p-3" aria-hidden="true">
                <Skeleton className="h-14 w-14 shrink-0 rounded-[10px] bg-surface-2" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/3 bg-surface-2" />
                    <Skeleton className="h-3 w-1/5 bg-surface-2" />
                </div>
                <Skeleton className="h-8 w-8 rounded-full bg-surface-2" />
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-border bg-surface p-[15px]" aria-hidden="true">
            <div className="flex gap-3.5">
                <Skeleton className="h-[62px] w-[62px] shrink-0 rounded-[10px] bg-surface-2" />
                <div className="flex-1 space-y-2 pt-1">
                    <Skeleton className="h-4 w-3/4 bg-surface-2" />
                    <Skeleton className="h-3 w-1/2 bg-surface-2" />
                    <Skeleton className="h-3 w-1/3 bg-surface-2" />
                </div>
            </div>
            <Skeleton className="mt-4 h-[22px] w-2/5 bg-surface-2" />
            <div className="mt-4 flex items-center justify-between">
                <Skeleton className="h-3 w-24 bg-surface-2" />
                <Skeleton className="h-8 w-8 rounded-full bg-surface-2" />
            </div>
        </div>
    );
}
