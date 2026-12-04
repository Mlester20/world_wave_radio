import { Search, LayoutGrid, List, Moon, Sun, ChevronDown, User, LogOut, ShieldCheck, Menu, Check } from 'lucide-react';
import { Link, usePage, router } from '@inertiajs/react';
import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Input } from '@/Components/ui/input';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { useTheme } from '@/Store/Context/ThemeContext';
import { useTranslation } from 'react-i18next';

/** True on Apple platforms — drives the ⌘K vs Ctrl K hint (not translatable). */
const IS_APPLE =
    typeof navigator !== 'undefined' &&
    (/Mac|iPhone|iPad|iPod/i.test(navigator.platform || '') ||
        /Mac/.test(navigator.userAgent || ''));

/** Add a language here once its locale file exists in i18n/locales. */
const LANGUAGES = [{ code: 'en', label: 'English' }];

export function Topbar({ onMenuClick }) {
    const { t, i18n } = useTranslation();
    const { auth } = usePage().props;
    const page = usePage();
    const { open: openAuth } = useAuthModal();
    const { theme, toggleTheme } = useTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showLanguageMenu, setShowLanguageMenu] = useState(false);
    const languageMenuRef = useRef(null);
    const language = (i18n.resolvedLanguage || 'en').slice(0, 2);
    const searchRef = useRef(null);
    const userMenuRef = useRef(null);

    const isDiscover = page.component === 'Discover';

    // Get viewMode from URL params
    const viewMode = page.url.split('view=')[1]?.split('&')[0] || 'grid';

    const handleKeyDown = (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            searchRef.current?.focus();
        }
        if (e.key === 'Escape') {
            setShowUserMenu(false);
            setShowLanguageMenu(false);
        }
    };

    useEffect(() => {
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
                setShowUserMenu(false);
            }
            if (languageMenuRef.current && !languageMenuRef.current.contains(e.target)) {
                setShowLanguageMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        router.visit(route('discover', { q: searchQuery }), { preserveState: true });
    };

    const handleViewModeChange = (mode) => {
        const url = new URL(page.url, window.location.origin);
        url.searchParams.set('view', mode);
        url.searchParams.set('page', '1');
        router.visit(url.pathname + url.search, { preserveState: true, preserveScroll: true });
    };

    return (
        <header
            className={cn(
                'sticky top-0 z-40 flex shrink-0 items-center gap-4 bg-background px-4 md:px-6 xl:px-8',
                // On Discover the filter row below completes the header (and draws its border)
                isDiscover ? 'h-[76px] pt-2' : 'h-[92px] border-b border-border'
            )}
        >
            <button
                onClick={onMenuClick}
                className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-text hover:bg-surface-2 transition-colors"
                aria-label="Open menu"
            >
                <Menu className="w-6 h-6" />
            </button>
            <form onSubmit={handleSearch} className="relative min-w-0 flex-1">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-[18px] h-[18px] pointer-events-none" aria-hidden="true" />
                    <Input
                        ref={searchRef}
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t('topbar.searchPlaceholder')}
                        aria-label={t('topbar.searchPlaceholder')}
                        autoComplete="off"
                        className="h-11 pl-12 pr-16 text-[13px] md:text-[13px] bg-card dark:bg-card border-border text-text placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/20"
                    />
                    <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-xs px-2 py-0.5 bg-surface border border-border rounded text-muted-foreground hidden sm:block pointer-events-none">
                        {IS_APPLE ? '⌘K' : 'Ctrl K'}
                    </kbd>
                </div>

            </form>

            <div className="flex items-center gap-2 xl:gap-4">
                {isDiscover && (
                    <div className="hidden h-11 shrink-0 items-center gap-1 rounded-lg border border-border bg-card px-1 sm:flex">
                        {[['grid', LayoutGrid, 'topbar.gridView'], ['list', List, 'topbar.listView']].map(([mode, Icon, label]) => (
                            <button
                                key={mode}
                                type="button"
                                onClick={() => handleViewModeChange(mode)}
                                className={cn(
                                    'flex h-9 w-9 items-center justify-center rounded-md transition-colors',
                                    viewMode === mode ? 'bg-surface-2 text-primary' : 'text-muted-foreground hover:text-text'
                                )}
                                aria-label={t(label)}
                                aria-pressed={viewMode === mode}
                            >
                                <Icon className="h-[18px] w-[18px]" />
                            </button>
                        ))}
                    </div>
                )}

                <button
                    type="button"
                    onClick={toggleTheme}
                    className="hidden h-11 w-11 items-center justify-center rounded-lg border border-border bg-card text-text transition-colors hover:bg-surface-2 sm:flex"
                    aria-label={t('topbar.themeToggle')}
                >
                    {theme === 'dark' ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
                </button>

                <span className="hidden h-7 w-px bg-border md:block" aria-hidden="true" />

                <div className="relative" ref={languageMenuRef}>
                    <button
                        type="button"
                        onClick={() => setShowLanguageMenu((open) => !open)}
                        className="hidden items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-surface-2 hover:text-text md:flex"
                        aria-label={t('topbar.language')}
                        aria-expanded={showLanguageMenu}
                    >
                        <span className="font-medium uppercase">{language}</span>
                        <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    {showLanguageMenu && (
                        <div className="absolute right-0 top-full z-50 mt-2 min-w-[140px] rounded-lg border border-border bg-surface py-1 shadow-lg">
                            {LANGUAGES.map(({ code, label }) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => {
                                        i18n.changeLanguage(code);
                                        setShowLanguageMenu(false);
                                    }}
                                    className={cn(
                                        'flex w-full items-center justify-between gap-4 px-4 py-2 text-left text-sm transition-colors',
                                        language === code ? 'text-primary' : 'text-muted-foreground hover:bg-surface-2 hover:text-text'
                                    )}
                                    aria-pressed={language === code}
                                >
                                    {label}
                                    {language === code && <Check className="h-4 w-4" aria-hidden="true" />}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {auth.user ? (
                    <div className="relative" ref={userMenuRef}>
                        <button
                            onClick={() => setShowUserMenu(!showUserMenu)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-text hover:bg-surface-2 transition-colors"
                            aria-label="User menu"
                            aria-expanded={showUserMenu}
                        >
                            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                                <span className="text-primary-fg font-medium text-sm">
                                    {auth.user.name?.charAt(0).toUpperCase() || 'U'}
                                </span>
                            </div>
                            <ChevronDown className="w-3.5 h-3.5" />
                        </button>

                        {showUserMenu && (
                            <div className="absolute right-0 top-full mt-2 bg-surface border border-border rounded-lg shadow-lg py-1 min-w-[180px] z-50">
                                <div className="px-4 py-2 border-b border-border">
                                    <p className="text-sm font-medium text-text">{auth.user.name}</p>
                                    <p className="text-xs text-muted-foreground">{auth.user.email}</p>
                                </div>
                                <Link
                                    href={route('profile.edit')}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:text-text hover:bg-surface-2 transition-colors"
                                    onClick={() => setShowUserMenu(false)}
                                >
                                    <User className="w-4 h-4" />
                                    Profile
                                </Link>
                                {!auth.user.email_verified && (
                                    <button
                                        onClick={() => {
                                            openAuth('verify');
                                            setShowUserMenu(false);
                                        }}
                                        className="flex items-center gap-2 px-4 py-2 text-sm text-primary hover:bg-primary-soft transition-colors w-full text-left"
                                    >
                                        <ShieldCheck className="w-4 h-4" />
                                        Verify Email
                                    </button>
                                )}
                                <form onSubmit={(e) => { e.preventDefault(); router.post('/logout'); }}>
                                    <button
                                        type="submit"
                                        className="flex items-center gap-2 px-4 py-2 text-sm text-danger hover:bg-surface-2 transition-colors w-full text-left"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Sign Out
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => openAuth('login')}
                            className="whitespace-nowrap px-2 py-2 text-sm font-medium text-muted-foreground xl:px-4 hover:text-text transition-colors rounded-lg"
                        >
                            {t('topbar.signIn')}
                        </button>
                        <button
                            onClick={() => openAuth('register')}
                            className="whitespace-nowrap px-3 py-2 text-sm font-medium bg-primary xl:px-4 text-primary-fg rounded-lg hover:bg-primary/90 transition-colors"
                        >
                            {t('topbar.signUp')}
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}
