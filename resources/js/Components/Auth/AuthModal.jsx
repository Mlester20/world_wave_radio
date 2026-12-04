import { Dialog, DialogContent } from '@/Components/ui/dialog';
import { X, AudioLines } from 'lucide-react';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';
import { ForgotForm } from './ForgotForm';
import { ResetForm } from './ResetForm';
import { VerifyNotice } from './VerifyNotice';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export function AuthModal() {
    const { t } = useTranslation();
    const { mode, reason, isOpen, close } = useAuthModal();

    if (!isOpen || !mode) return null;

    const renderContent = () => {
        switch (mode) {
            case 'login':
                return <LoginForm reason={reason} onClose={close} />;
            case 'register':
                return <RegisterForm onClose={close} />;
            case 'forgot':
                return <ForgotForm onClose={close} />;
            case 'reset':
                return <ResetForm onClose={close} />;
            case 'verify':
                return <VerifyNotice onClose={close} />;
            default:
                return null;
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={close}>
            {/* Register is wider so its fields sit in two columns; short screens
                get tighter spacing so the modals fit without scrolling. */}
            {/* sm padding is 39px + the 1px border = 40px inset, 424px content */}
            <DialogContent
                className={cn(
                    'w-full max-w-[504px] rounded-2xl border border-border bg-card p-6 shadow-2xl ring-0 sm:max-w-[504px] sm:p-[39px]',
                    '[@media(max-height:760px)]:my-3 [@media(max-height:760px)]:py-5',
                    mode === 'register' && 'md:max-w-[720px]'
                )}
                overlayClassName="bg-slate-900/40 dark:bg-background/85 supports-backdrop-filter:backdrop-blur-none"
                showCloseButton={false}
            >
                {/* Header — one row: logo, brand block, X far right */}
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-primary">
                            <AudioLines className="h-5 w-5 text-primary-fg" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-xl font-bold leading-[22px] text-text">WorldWave</p>
                            <p className="text-[9px] font-semibold uppercase leading-[14px] tracking-wide text-muted-foreground">
                                {t('app.logoCaption')}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="-mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-2 hover:text-text"
                        aria-label={t('common.close')}
                        onClick={close}
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>

                <div className="mt-8 border-b border-border [@media(max-height:760px)]:mt-3" />

                <div className="pt-[26px] [@media(max-height:760px)]:pt-4">{renderContent()}</div>
            </DialogContent>
        </Dialog>
    );
}
