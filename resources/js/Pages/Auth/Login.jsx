import { Checkbox } from '@/Components/ui/checkbox';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Button } from '@/Components/ui/button';
import { Link } from '@inertiajs/react';
import { Head, useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Trans } from 'react-i18next';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { AuthCard } from '@/Components/Auth/AuthCard';
import { cn } from '@/lib/utils';

export default function Login({ status, canResetPassword }) {
    const { t } = useTranslation();
    const { open: openAuth } = useAuthModal();
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title={t('auth.signIn')} />
            <div className="flex min-h-[calc(100vh-92px-92px)] items-center justify-center px-4 py-8">
                <AuthCard>
                    <div className="space-y-5">
                        <div className="space-y-1.5">
                            <h2 className="text-[28px] font-semibold text-text">{t('auth.welcomeBack')}</h2>
                            <p className="text-muted-foreground">
                                <Trans i18nKey="auth.signInDescription">{t('auth.signInDescription')}</Trans>
                            </p>
                        </div>

                        {status && (
                            <div className="mb-4 text-sm font-medium text-green-600">
                                {status}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <Label htmlFor="email" className="text-sm font-medium text-text">
                                    {t('auth.email')}
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="mt-1 w-full h-11 bg-surface-2 border-border text-text placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                                    autoComplete="username"
                                    autoFocus
                                    required
                                />
                                {errors.email && (
                                    <p className="mt-1.5 text-sm text-danger" role="alert">{errors.email}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="password" className="text-sm font-medium text-text">
                                    {t('auth.password')}
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    name="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="mt-1 w-full h-11 bg-surface-2 border-border text-text placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                                    autoComplete="current-password"
                                    required
                                />
                                {errors.password && (
                                    <p className="mt-1.5 text-sm text-danger" role="alert">{errors.password}</p>
                                )}
                            </div>

                            <div className="flex items-center justify-between">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <Checkbox
                                        name="remember"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                                    />
                                    <span className="text-sm text-muted-foreground">{t('auth.rememberMe')}</span>
                                </label>

                                {canResetPassword && (
                                    <Link
                                        href={route('password.request')}
                                        className="text-sm text-primary hover:underline"
                                    >
                                        {t('auth.forgotPasswordLink')}
                                    </Link>
                                )}
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full h-12 bg-primary text-primary-fg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                            >
                                {processing ? t('auth.loading') : t('auth.signInButton')}
                            </Button>
                        </form>

                        <p className="text-center text-sm text-muted-foreground">
                            <Trans i18nKey="auth.dontHaveAccount" components={{ createOne: <span className="text-primary font-medium hover:underline cursor-pointer" onClick={() => openAuth('register')}>{t('auth.createOne')}</span> }}>
                                Don't have an account? <createOne>Create one</createOne>
                            </Trans>
                        </p>
                        <div className="text-center">
                            <button
                                onClick={() => openAuth('register')}
                                className="text-sm text-primary font-medium hover:underline"
                            >
                                {t('auth.createAccount')}
                            </button>
                        </div>
                    </div>
                </AuthCard>
            </div>
        </>
    );
}