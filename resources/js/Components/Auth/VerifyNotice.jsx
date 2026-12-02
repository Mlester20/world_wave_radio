'use client';

import { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { toast } from '@/Components/ui/sonner';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { useTranslation } from 'react-i18next';
import { Trans } from 'react-i18next';

export function VerifyNotice({ onClose }) {
    const { t } = useTranslation();
    const { open: openAuth } = useAuthModal();
    const { auth, verificationFailed } = usePage().props;
    const email = auth?.user?.email ?? '';
    // Nothing was sent, so let the user retry right away
    const [countdown, setCountdown] = useState(verificationFailed ? 0 : 60);
    const [canResend, setCanResend] = useState(Boolean(verificationFailed));
    const [isResending, setIsResending] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    setCanResend(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const handleResend = () => {
        if (!canResend || isResending) return;
        setIsResending(true);
        router.post('/email/verification-notification', {}, {
            preserveScroll: true,
            onSuccess: () => {
                setIsResending(false);
                setCountdown(60);
                setCanResend(false);
            },
            onError: (errors) => {
                setIsResending(false);
                Object.values(errors).forEach((message) => toast.error(message));
            },
        });
    };

    const handleSignOut = () => {
        onClose();
        router.post('/logout');
    };

    return (
        <div className="space-y-5">
            <div className="space-y-1.5">
                <h2 className="text-[28px] font-semibold text-text">{t('auth.verifyEmail.title')}</h2>
                <p className={verificationFailed ? 'text-danger' : 'text-muted-foreground'} role="status">
                    {verificationFailed
                        ? t('auth.verifyEmail.sendFailed', { email })
                        : t('auth.verifyEmail.subtitle', { email })}
                </p>
            </div>

            <div className="space-y-3">
                <Button
                    onClick={handleResend}
                    disabled={!canResend || isResending}
                    className="w-full h-12 bg-primary text-primary-fg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                    {isResending ? t('auth.verifyEmail.loading') : t('auth.verifyEmail.resendButton')}
                </Button>
                {!canResend && (
                    <p className="text-center text-sm text-muted-foreground">
                        {t('auth.verifyEmail.countdown', { seconds: countdown })}
                    </p>
                )}
            </div>

            <p className="text-center text-sm text-muted-foreground">
                <Trans i18nKey="auth.verifyEmail.notReceived">
                    Didn't receive the email? Check your spam folder or request a new link.
                </Trans>
            </p>

            <div className="flex gap-3">
                <Button
                    variant="outline"
                    onClick={handleSignOut}
                    className="flex-1 h-12 border-border text-text hover:bg-surface-2"
                >
                    {t('auth.verifyEmail.signOut')}
                </Button>
            </div>
        </div>
    );
}