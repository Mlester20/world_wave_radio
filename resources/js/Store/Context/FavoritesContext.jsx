import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import { toast } from '@/Components/ui/sonner';
import { useTranslation } from 'react-i18next';
import { useAuthModal } from '@/Store/Context/AuthModalContext';

const FavoritesContext = createContext(null);
const MAX_FAVORITES = 200;

export function FavoritesProvider({ children }) {
    const { t } = useTranslation();
    const { auth } = usePage().props;
    const serverFavorites = usePage().props.favorites;
    const { open: openAuth } = useAuthModal();

    const [favorites, setFavorites] = useState(() => (Array.isArray(serverFavorites) ? serverFavorites : []));

    const favoritesRef = useRef(favorites);
    favoritesRef.current = favorites;

    const canSync = Boolean(auth?.user?.email_verified);

    // MySQL is the source of truth; the server shares the list on every page
    useEffect(() => {
        setFavorites(Array.isArray(serverFavorites) ? serverFavorites : []);
    }, [serverFavorites]);

    // axios sends the XSRF-TOKEN cookie, which stays valid after a modal sign-in
    const syncAdd = useCallback(async (station) => {
        try {
            await window.axios.post('/favorites', {
                stationuuid: station.stationuuid,
                name: station.name,
                url: station.url,
                url_resolved: station.url_resolved,
                favicon: station.favicon,
                tags: station.tags,
                country: station.country,
                countrycode: station.countrycode || null,
                language: station.language,
                languagecodes: station.languagecodes,
                bitrate: station.bitrate,
                codec: station.codec,
                clickcount: station.clickcount,
                is_hls: station.is_hls,
                stream_url: station.stream_url || station.url_resolved || station.url,
            });
            return true;
        } catch {
            return false;
        }
    }, []);

    const syncRemove = useCallback(async (stationuuid) => {
        try {
            await window.axios.delete(`/favorites/${stationuuid}`);
            return true;
        } catch {
            return false;
        }
    }, []);

    /** True when the user may save favorites; otherwise opens the right modal. */
    const allowed = useCallback(() => {
        if (!auth?.user) {
            openAuth('login', t('favorites.loginToSave'));
            return false;
        }
        if (!canSync) {
            openAuth('verify');
            return false;
        }
        return true;
    }, [auth, canSync, openAuth, t]);

    const addFavorite = useCallback((station) => {
        if (!station?.stationuuid || !allowed()) return;
        if (favoritesRef.current.some(s => s.stationuuid === station.stationuuid)) return;
        setFavorites(prev => [station, ...prev].slice(0, MAX_FAVORITES));
        syncAdd(station).then(ok => {
            if (ok) return;
            setFavorites(prev => prev.filter(s => s.stationuuid !== station.stationuuid));
            toast.error(t('toast.error'));
        });
    }, [allowed, syncAdd, t]);

    const removeFavorite = useCallback((stationuuid) => {
        if (!allowed()) return;
        const removed = favoritesRef.current.find(s => s.stationuuid === stationuuid);
        setFavorites(prev => prev.filter(s => s.stationuuid !== stationuuid));
        syncRemove(stationuuid).then(ok => {
            if (ok) return;
            if (removed) setFavorites(prev => [removed, ...prev]);
            toast.error(t('toast.error'));
        });
    }, [allowed, syncRemove, t]);

    const toggleFavorite = useCallback((station) => {
        if (!station?.stationuuid) return;
        if (favoritesRef.current.some(s => s.stationuuid === station.stationuuid)) {
            removeFavorite(station.stationuuid);
        } else {
            addFavorite(station);
        }
    }, [addFavorite, removeFavorite]);

    const isFavorite = useCallback((stationuuid) => {
        return favorites.some(s => s?.stationuuid === stationuuid);
    }, [favorites]);

    return (
        <FavoritesContext.Provider value={{
            favorites,
            addFavorite,
            removeFavorite,
            toggleFavorite,
            isFavorite,
        }}>
            {children}
        </FavoritesContext.Provider>
    );
}

export function useFavorites() {
    const context = useContext(FavoritesContext);
    if (!context) {
        throw new Error('useFavorites must be used within a FavoritesProvider');
    }
    return context;
}