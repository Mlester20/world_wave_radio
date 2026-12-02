import { Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { Radio, Music, Globe, Search, Loader2, Zap, ExternalLink, Trash2, X } from 'lucide-react';
import { usePlayer } from '@/Store/Context/PlayerContext';
import { useRecentlyPlayed } from '@/Store/Context/RecentlyPlayedContext';
import { StationCard } from '@/Components/Station/StationCard';
import { Button } from '@/Components/ui/button';
import { Skeleton } from '@/Components/ui/skeleton';

export default function RecentlyPlayed() {
    const { t } = useTranslation();
    const { playStation, current, status } = usePlayer();
    const { recentlyPlayed, clearHistory } = useRecentlyPlayed();

    const isPlaying = (station) => current?.stationuuid === station.stationuuid && status === 'playing';
    const isLoading = (station) => current?.stationuuid === station.stationuuid && (status === 'loading' || status === 'buffering');

    return (
        <>
            <Head title={t('recentlyPlayed.title')} />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-text">{t('recentlyPlayed.title')}</h1>
                        <p className="text-muted-foreground mt-1">{recentlyPlayed.length} {recentlyPlayed.length === 1 ? 'station' : 'stations'}</p>
                    </div>
                    {recentlyPlayed.length > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={clearHistory}
                            className="gap-2 text-muted-foreground hover:text-danger"
                        >
                            <Trash2 className="w-4 h-4" />
                            {t('recentlyPlayed.clearHistory')}
                        </Button>
                    )}
                </div>

                {recentlyPlayed.length === 0 ? (
                    <div className="text-center py-16">
                        <Radio className="w-16 h-16 text-muted-foreground mx-auto mb-6 opacity-50" />
                        <h2 className="text-xl font-medium text-text mb-2">{t('recentlyPlayed.empty')}</h2>
                        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                            Stations you play will appear here automatically.
                        </p>
                        <Button render={<Link href={route('discover')} />} nativeButton={false} className="w-full sm:w-auto">
                            <Radio className="w-4 h-4 mr-2" />
                            {t('recentlyPlayed.goToDiscover') || 'Go to Discover'}
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 xl:gap-5">
                        {recentlyPlayed.map((station) => (
                            <StationCard
                                key={station.stationuuid}
                                station={station}
                                viewMode="grid"
                                queue={recentlyPlayed}
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}