import { Head, Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { Heart, HeartOff, Radio, Music, Globe, Search, Loader2, Zap, ExternalLink } from 'lucide-react';
import { usePlayer } from '@/Store/Context/PlayerContext';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { useFavorites } from '@/Store/Context/FavoritesContext';
import { StationCard } from '@/Components/Station/StationCard';
import { Button } from '@/Components/ui/button';
import { Skeleton } from '@/Components/ui/skeleton';

export default function Favorites({ requiresVerification }) {
    const { t } = useTranslation();
    const { auth } = usePage().props;
    const { playStation, current, status } = usePlayer();
    // The context is seeded from the server and updates as soon as a heart is toggled
    const { favorites: allFavorites, removeFavorite, isFavorite } = useFavorites();
    const { open: openAuth } = useAuthModal();

    const isPlaying = (station) => current?.stationuuid === station.stationuuid && status === 'playing';
    const isLoading = (station) => current?.stationuuid === station.stationuuid && (status === 'loading' || status === 'buffering');

    if (requiresVerification) {
        return (
            <>
                <Head title={t('favorites.title')} />
                <div className="max-w-xl mx-auto px-4 py-12 text-center">
                    <Radio className="w-16 h-16 text-muted-foreground mx-auto mb-6 opacity-50" />
                    <h1 className="text-2xl font-semibold text-text mb-4">{t('favorites.title')}</h1>
                    <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                        {t('favorites.verifyToSave')}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Button render={<Link href={route('discover')} />} nativeButton={false} className="w-full sm:w-auto">
                            <Radio className="w-4 h-4 mr-2" />
                            {t('favorites.goToDiscover') || 'Go to Discover'}
                        </Button>
                        <Button variant="outline" onClick={() => openAuth('verify')} className="w-full sm:w-auto">
                            {t('favorites.verifyEmail') || 'Verify Email'}
                        </Button>
                    </div>
                </div>
            </>
        );
    }

    if (!auth.user) {
        return (
            <>
                <Head title={t('favorites.title')} />
                <div className="max-w-xl mx-auto px-4 py-12 text-center">
                    <Radio className="w-16 h-16 text-muted-foreground mx-auto mb-6 opacity-50" />
                    <h1 className="text-2xl font-semibold text-text mb-4">{t('favorites.title')}</h1>
                    <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                        {t('favorites.loginToSave')}
                    </p>
                    <Button onClick={() => openAuth('login', t('favorites.loginToSave'))} className="w-full sm:w-auto">
                        <Radio className="w-4 h-4 mr-2" />
                        {t('favorites.signIn') || 'Sign In'}
                    </Button>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title={t('favorites.title')} />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-text">{t('favorites.title')}</h1>
                        <p className="text-muted-foreground mt-1">{allFavorites.length} {allFavorites.length === 1 ? 'station' : 'stations'} saved</p>
                    </div>
                </div>

                {allFavorites.length === 0 ? (
                    <div className="text-center py-16">
                        <Radio className="w-16 h-16 text-muted-foreground mx-auto mb-6 opacity-50" />
                        <h2 className="text-xl font-medium text-text mb-2">{t('favorites.empty')}</h2>
                        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                            Start exploring and save stations you love!
                        </p>
                        <Button render={<Link href={route('discover')} />} nativeButton={false} className="w-full sm:w-auto">
                            <Radio className="w-4 h-4 mr-2" />
                            {t('favorites.goToDiscover') || 'Go to Discover'}
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 xl:gap-5">
                        {allFavorites.map((station) => (
                            <StationCard
                                key={station.stationuuid}
                                station={station}
                                viewMode="grid"
                                queue={allFavorites}
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}