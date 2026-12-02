'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { router } from '@inertiajs/react';
import { Mail, User } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { AuthField } from './AuthField';
import { PasswordInput } from './PasswordInput';
import { toast } from '@/Components/ui/sonner';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { useTranslation } from 'react-i18next';
import { Trans } from 'react-i18next';

export function RegisterForm({ onClose }) {
    const { t } = useTranslation();
    const { open: openAuth } = useAuthModal();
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
            name: '',
            email: '',
            password: '',
            password_confirmation: '',
        },
    });

    const password = watch('password');

    const onSubmit = async (data) => {
        setIsLoading(true);
        clearErrors();

        router.post('/register', data, {
            onSuccess: () => {
                setIsLoading(false);
                // After registration, switch the modal to the verify-email
                // notice. (openAuth replaces the current mode, so no close first.)
                openAuth('verify');
            },
            onError: (serverErrors) => {
                setIsLoading(false);
                Object.entries(serverErrors).forEach(([field, message]) => {
                    if (['name', 'email', 'password', 'password_confirmation'].includes(field)) {
                        setError(field, { message });
                    } else {
                        toast.error(message);
                    }
                });
            },
        });
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 [@media(max-height:760px)]:space-y-3" noValidate>
            {/* Title + subtitle — leading-tight so the two never overlap (§3) */}
            <div className="pb-6 [@media(max-height:760px)]:pb-1">
                <h2 className="text-[28px] font-bold leading-tight tracking-tight text-text">
                    {t('auth.createYourAccount')}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    <Trans i18nKey="auth.signUpDescription">
                        Save favorite global stations and keep your listening list synced.
                    </Trans>
                </p>
            </div>

            {/* Two columns from md: Name | Email, Password | Confirm */}
            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 [@media(max-height:760px)]:gap-y-3">
                <AuthField
                    label={t('auth.fullName')}
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder={t('auth.namePlaceholder')}
                    leftIcon={<User className="h-5 w-5" aria-hidden="true" />}
                    error={errors.name?.message}
                    {...register('name')}
                />

                <AuthField
                    label={t('auth.emailAddress')}
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder={t('auth.emailPlaceholder')}
                    leftIcon={<Mail className="h-5 w-5" aria-hidden="true" />}
                    error={errors.email?.message}
                    {...register('email')}
                />

                <div>
                    <PasswordInput
                        label={t('auth.password')}
                        name="password"
                        autoComplete="new-password"
                        placeholder={t('auth.newPasswordPlaceholder')}
                        error={errors.password?.message}
                        {...register('password')}
                    />
                    {/* Helper directly under the Password field, before Confirm (§4) */}
                    <p className="mt-3 text-[11px] leading-4 text-muted-foreground">
                        <Trans i18nKey="auth.passwordHelper">
                            Use at least 8 characters, including a number.
                        </Trans>
                    </p>
                </div>

                <PasswordInput
                    label={t('auth.confirmPassword')}
                    name="password_confirmation"
                    autoComplete="new-password"
                    placeholder={t('auth.confirmPasswordPlaceholder')}
                    error={errors.password_confirmation?.message}
                    {...register('password_confirmation')}
                />
            </div>

            <Button
                type="submit"
                className="!mt-[28px] [@media(max-height:760px)]:!mt-4 h-12 w-full rounded-lg border-0 bg-primary text-sm font-semibold text-primary-fg hover:bg-primary/90"
                disabled={isLoading}
            >
                {isLoading ? t('auth.loading') : t('auth.createAccountButton')}
            </Button>

            <p className="mx-auto max-w-[340px] text-center md:max-w-none text-xs leading-[15px] text-muted-foreground">
                {/* Keep link elements at child positions #1 and #3 so they map to <1>/<3> in en.json */}
                <Trans i18nKey="auth.termsText">
                    By creating an account, you agree to our <a href="/terms" className="hover:text-text hover:underline">{t('auth.termsOfService')}</a> and <a href="/privacy" className="hover:text-text hover:underline">{t('auth.privacyPolicy')}</a>.
                </Trans>
            </p>

            <p className="text-center text-xs text-muted-foreground">
                {/* Keep the link element as child #1 so it maps to <1> in en.json */}
                <Trans i18nKey="auth.alreadyHaveAccount">
                    Already have an account? <button type="button" onClick={() => { onClose(); openAuth('login'); }} className="font-semibold text-primary hover:underline">{t('auth.signInLink')}</button>
                </Trans>
            </p>
        </form>
    );
}
