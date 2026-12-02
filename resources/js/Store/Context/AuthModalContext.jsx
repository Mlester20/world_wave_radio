import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { usePage } from '@inertiajs/react';

const AuthModalContext = createContext(null);

export function AuthModalProvider({ children }) {
    const { props } = usePage();
    // Visits to /login or /register are redirected to / by Laravel with this
    // prop flashed onto the Discover page; the matching modal opens on mount.
    // Auth is modal-only — there is no standalone login/register page.
    const authModal = props.authModal ?? null;

    const [mode, setMode] = useState(null);
    const [reason, setReason] = useState(null);
    const [isOpen, setIsOpen] = useState(false);

    const open = useCallback((newMode, newReason = null) => {
        setMode(newMode);
        setReason(newReason);
        setIsOpen(true);
    }, []);

    const close = useCallback(() => {
        setMode(null);
        setReason(null);
        setIsOpen(false);
    }, []);

    // Open the matching modal automatically when Laravel lands us on /
    // with authModal flashed (covers direct visits and auth redirects).
    useEffect(() => {
        if (authModal === 'login' || authModal === 'register') {
            open(authModal);
        }
    }, [authModal, open]);

    return (
        <AuthModalContext.Provider value={{ mode, reason, isOpen, open, close }}>
            {children}
        </AuthModalContext.Provider>
    );
}

export function useAuthModal() {
    const context = useContext(AuthModalContext);
    if (!context) {
        throw new Error('useAuthModal must be used within an AuthModalProvider');
    }
    return context;
}
