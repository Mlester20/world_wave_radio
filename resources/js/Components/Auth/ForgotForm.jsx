'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { AuthField } from './AuthField';
import { toast } from '@/Components/ui/sonner';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { useTranslation } from 'react-i18next';
import { Trans } from 'react-i18next';

export function ForgotForm({ onClose }) {
    const { t } = useTranslation();
    const { open: openAuth } = useAuthModal();
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
        clearErrors,
    } = useForm({
        defaultValues: {
            email: '',
        },
    });

    const onSubmit = async (data) => {
        setIsLoading(true);
        clearErrors();

        router.post('/forgot-password', data, {
            onSuccess: () => {
                setIsLoading(false);
                toast.success(t('auth.emailSent'));
                onClose();
                openAuth('login');
            },
            onError: (serverErrors) => {
                setIsLoading(false);
                Object.entries(serverErrors).forEach(([field, message]) => {
                    if (['email'].includes(field)) {
                        setError(field, { message });
                    } else {
                        toast.error(message);
                    }
                });
            },
        });
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="space-y-1.5">
                <h2 className="text-[28px] font-semibold text-text">{t('auth.resetYourPassword')}</h2>
                <p className="text-muted-foreground">
                    <Trans i18nKey="auth.forgotPasswordDescription">
                        Enter your email and we'll send you a link to reset your password.
                    </Trans>
                </p>
            </div>

            <AuthField
                label={t('auth.email')}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder={t('auth.emailPlaceholder')}
                error={errors.email?.message}
                required
                {...register('email')}
            />

            <Button
                type="submit"
                className="w-full h-12 bg-primary text-primary-fg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                disabled={isLoading}
            >
                {isLoading ? t('auth.loading') : t('auth.sendResetLink')}
            </Button>

            <button
                type="button"
                onClick={() => {
                    onClose();
                    openAuth('login');
                }}
                className="w-full text-center text-sm text-primary hover:underline font-medium"
            >
                {t('auth.backToSignIn')}
            </button>
        </form>
    );
}