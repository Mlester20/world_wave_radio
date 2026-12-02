import { Button } from '@/Components/ui/button';
import { Link } from '@inertiajs/react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { AuthCard } from '@/Components/Auth/AuthCard';

export default function VerifyEmail({ status }) {
    const { t } = useTranslation();
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <>
            <Head title={t('auth.verifyEmail.title')} />
            <div className="flex min-h-[calc(100vh-92px-92px)] items-center justify-center px-4 py-8">
                <AuthCard>
                    <div className="space-y-5">
                        <div className="space-y-1.5">
                            <h2 className="text-[28px] font-semibold text-text">{t('auth.verifyEmail.title')}</h2>
                            <p className="text-muted-foreground">
                                {t('auth.verifyEmail.subtitle', { email: usePage().props.auth?.user?.email ?? '' })}
                            </p>
                        </div>

                        {status === 'verification-link-sent' && (
                            <div className="mb-4 text-sm font-medium text-green-600">
                                A new verification link has been sent to the email address you provided during registration.
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-4">
                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full h-12 bg-primary text-primary-fg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                            >
                                {processing ? t('auth.verifyEmail.loading') : t('auth.verifyEmail.resendButton')}
                            </Button>
                        </form>

                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                render={<Link href={route('logout')} method="post" as="button" />}
                                className="flex-1 h-12 border-border text-text hover:bg-surface-2"
                            >
                                {t('auth.verifyEmail.signOut')}
                            </Button>
                        </div>
                    </div>
                </AuthCard>
            </div>
        </>
    );
}