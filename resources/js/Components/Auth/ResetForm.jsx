'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { usePage, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { AuthField } from './AuthField';
import { PasswordInput } from './PasswordInput';
import { toast } from '@/Components/ui/sonner';
import { useTranslation } from 'react-i18next';
import { Trans } from 'react-i18next';

export function ResetForm({ onClose }) {
    const { t } = useTranslation();
    const { flash } = usePage().props;
    const { token } = usePage().props;
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
        setError,
        clearErrors,
    } = useForm({
        defaultValues: {
            email: usePage().props.email || '',
            token: token,
            password: '',
            password_confirmation: '',
        },
    });

    const password = watch('password');

    const onSubmit = async (data) => {
        setIsLoading(true);
        clearErrors();

        router.post('/reset-password', data, {
            onSuccess: () => {
                setIsLoading(false);
                toast.success(t('auth.password') || 'Password has been reset');
                onClose();
            },
            onError: (serverErrors) => {
                setIsLoading(false);
                Object.entries(serverErrors).forEach(([field, message]) => {
                    if (['email', 'password', 'password_confirmation'].includes(field)) {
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
                    <Trans i18nKey="auth.resetPasswordDescription">
                        Enter your new password below.
                    </Trans>
                </p>
            </div>

            <AuthField
                label={t('auth.email')}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                disabled
                value={usePage().props.email || ''}
                {...register('email')}
            />

            <PasswordInput
                label={t('auth.password')}
                name="password"
                autoComplete="new-password"
                placeholder={t('auth.password')}
                error={errors.password?.message}
                required
                {...register('password')}
            />

            <PasswordInput
                label={t('auth.confirmPassword')}
                name="password_confirmation"
                autoComplete="new-password"
                placeholder={t('auth.confirmPassword')}
                error={errors.password_confirmation?.message}
                required
                {...register('password_confirmation')}
            />

            <p className="text-xs text-muted-foreground">
                <Trans i18nKey="auth.passwordHelper">
                    Use at least 8 characters, including a number.
                </Trans>
            </p>

            <Button
                type="submit"
                className="w-full h-12 bg-primary text-primary-fg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                disabled={isLoading}
            >
                {isLoading ? t('auth.loading') : t('auth.resetPasswordButton')}
            </Button>
        </form>
    );
}