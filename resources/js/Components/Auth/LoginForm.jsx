'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { usePage, router } from '@inertiajs/react';
import { Mail } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Checkbox } from '@/Components/ui/checkbox';
import { AuthField } from './AuthField';
import { PasswordInput } from './PasswordInput';
import { toast } from '@/Components/ui/sonner';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { useTranslation } from 'react-i18next';
import { Trans } from 'react-i18next';

export function LoginForm({ reason, onClose }) {
    const { t } = useTranslation();
    const { open: openAuth } = useAuthModal();
    const { flash } = usePage().props;
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
        setError,
        clearErrors,
    } = useForm({
        defaultValues: {
            email: '',
            password: '',
            remember: true,
        },
    });

    const onSubmit = async (data) => {
        setIsLoading(true);
        clearErrors();

        router.post('/login', data, {
            onSuccess: () => {
                setIsLoading(false);
                if (reason) {
                    toast.success(t('auth.loginRequired'));
                }
                onClose();
            },
            onError: (serverErrors) => {
                setIsLoading(false);
                Object.entries(serverErrors).forEach(([field, message]) => {
                    if (['email', 'password'].includes(field)) {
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
            {reason && (
                <p className="text-center text-sm text-muted-foreground">{reason}</p>
            )}

            {/* Title + subtitle — leading-tight so the two never overlap (§3) */}
            <div className="pb-7 [@media(max-height:760px)]:pb-1">
                <h2 className="text-[28px] font-bold leading-tight tracking-tight text-text">
                    {t('auth.welcomeBack')}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    <Trans i18nKey="auth.signInDescription">
                        Sign in to sync your favorite stations across devices.
                    </Trans>
                </p>
            </div>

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
                    autoComplete="current-password"
                    placeholder={t('auth.passwordPlaceholder')}
                    error={errors.password?.message}
                    {...register('password')}
                />

                {/* Remember me + Forgot password — one row, no wrap (§5) */}
                <div className="mt-4 flex flex-nowrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <Checkbox
                            id="remember"
                            checked={watch('remember')}
                            onCheckedChange={(checked) => setValue('remember', checked)}
                            className="border-primary/60 bg-primary/15 text-primary dark:bg-primary/15"
                        />
                        <label htmlFor="remember" className="cursor-pointer text-xs text-muted-foreground">
                            {t('auth.rememberMe')}
                        </label>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            onClose();
                            openAuth('forgot');
                        }}
                        className="whitespace-nowrap text-xs font-medium text-primary hover:underline"
                    >
                        {t('auth.forgotPasswordLink')}
                    </button>
                </div>
            </div>

            <Button
                type="submit"
                className="!mt-[34px] [@media(max-height:760px)]:!mt-4 h-12 w-full rounded-lg border-0 bg-primary text-sm font-semibold text-primary-fg hover:bg-primary/90"
                disabled={isLoading}
            >
                {isLoading ? t('auth.loading') : t('auth.signInButton')}
            </Button>

            {/* Footer — divider, create-one, guest (§5) */}
            <div className="!mt-6 border-t border-border pt-6 [@media(max-height:760px)]:!mt-4 [@media(max-height:760px)]:pt-4">
                <p className="text-center text-xs text-muted-foreground">
                    {/* Keep the link element as child #1 so it maps to <1> in en.json */}
                    <Trans i18nKey="auth.dontHaveAccount">
                        Don't have an account? <button type="button" onClick={() => { onClose(); openAuth('register'); }} className="font-semibold text-primary hover:underline">{t('auth.createOne')}</button>
                    </Trans>
                </p>
                <button
                    type="button"
                    onClick={onClose}
                    className="mt-[23px] [@media(max-height:760px)]:mt-3 block w-full text-center text-xs font-medium text-muted-foreground transition-colors hover:text-text"
                >
                    {t('auth.continueAsGuest')}
                </button>
            </div>
        </form>
    );
}
