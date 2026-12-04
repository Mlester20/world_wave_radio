import { Children, useState, useMemo } from 'react';
import { usePage } from '@inertiajs/react';
import { Toaster } from '@/Components/ui/sonner';
import { ThemeProvider, useTheme } from '@/Store/Context/ThemeContext';
import { PlayerProvider } from '@/Store/Context/PlayerContext';
import { FavoritesProvider } from '@/Store/Context/FavoritesContext';
import { RecentlyPlayedProvider } from '@/Store/Context/RecentlyPlayedContext';
import { AuthModalProvider } from '@/Store/Context/AuthModalContext';
import { Sidebar, SidebarContent } from '@/Components/Shell/Sidebar';
import { Topbar } from '@/Components/Shell/Topbar';
import { PlayerBar } from '@/Components/Player/PlayerBar';
import { NowPlaying } from '@/Components/Player/NowPlaying';
import { AuthModal } from '@/Components/Auth/AuthModal';
import { ErrorBoundary } from '@/Components/ErrorBoundary';
import { Sheet, SheetContent } from '@/Components/ui/sheet';
import { X } from 'lucide-react';

const DEFAULT_GENRE_PILLS = ['opm', 'pop', 'news', 'jazz', 'lo-fi', 'rock', 'chill'];

/** Toasts follow the app theme and its colors. */
function AppToaster() {
    const { theme } = useTheme();

    return (
        <Toaster
            position="bottom-right"
            theme={theme}
            style={{
                '--normal-bg': 'rgb(var(--popover))',
                '--normal-text': 'rgb(var(--popover-foreground))',
                '--normal-border': 'rgb(var(--border))',
                '--border-radius': 'var(--radius)',
            }}
        />
    );
}

export default function AppLayout({ children, title }) {
    const { props } = usePage();
    const genrePills = useMemo(() => props.genrePills ?? DEFAULT_GENRE_PILLS, [props.genrePills]);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <ThemeProvider>
            <AuthModalProvider>
                <FavoritesProvider>
                    <RecentlyPlayedProvider>
                        <PlayerProvider>
                            <div className="h-dvh flex flex-col overflow-hidden bg-background text-text">
                                {/* Mobile sidebar — Sheet */}
                                <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                                    <SheetContent side="left" className="!w-[280px] p-0">
                                        <SidebarContent genrePills={genrePills} />
                                    </SheetContent>
                                </Sheet>

                                <div className="flex min-h-0 flex-1 overflow-hidden">
                                    {/* Desktop sidebar — fixed width aside */}
                                    <Sidebar genrePills={genrePills} />
                                    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                                        <Topbar onMenuClick={() => setSidebarOpen(true)} />
                                        <main scroll-region="" className="flex-1 overflow-y-auto scroll-thin p-4 md:p-6 xl:px-8">
                                            <ErrorBoundary>
                                                {Children.only(children)}
                                            </ErrorBoundary>
                                        </main>
                                    </div>
                                </div>

                                <PlayerBar className="shrink-0 w-full h-[92px] border-t border-border bg-surface" />

                                <AuthModal />
                                <NowPlaying />
                                <AppToaster />
                            </div>
                        </PlayerProvider>
                    </RecentlyPlayedProvider>
                </FavoritesProvider>
            </AuthModalProvider>
        </ThemeProvider>
    );
}