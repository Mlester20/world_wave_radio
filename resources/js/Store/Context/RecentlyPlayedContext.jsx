import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const RecentlyPlayedContext = createContext(null);
const MAX_RECENT = 20;

export function RecentlyPlayedProvider({ children }) {
    const [recentlyPlayed, setRecentlyPlayed] = useState(() => {
        if (typeof window !== 'undefined') {
            try {
                const stored = localStorage.getItem('ww:recentlyPlayed');
                return stored ? JSON.parse(stored) : [];
            } catch {
                return [];
            }
        }
        return [];
    });

    useEffect(() => {
        localStorage.setItem('ww:recentlyPlayed', JSON.stringify(recentlyPlayed));
    }, [recentlyPlayed]);

    const addStation = useCallback((station) => {
        setRecentlyPlayed(prev => {
            const filtered = prev.filter(s => s.stationuuid !== station.stationuuid);
            return [station, ...filtered].slice(0, MAX_RECENT);
        });
    }, []);

    const clearHistory = useCallback(() => {
        setRecentlyPlayed([]);
    }, []);

    return (
        <RecentlyPlayedContext.Provider value={{
            recentlyPlayed,
            addStation,
            clearHistory,
        }}>
            {children}
        </RecentlyPlayedContext.Provider>
    );
}

export function useRecentlyPlayed() {
    const context = useContext(RecentlyPlayedContext);
    if (!context) {
        throw new Error('useRecentlyPlayed must be used within a RecentlyPlayedProvider');
    }
    return context;
}