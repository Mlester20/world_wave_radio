import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Button } from '@/Components/ui/button';
import { Link } from '@inertiajs/react';
import { Head, useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Trans } from 'react-i18next';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { AuthCard } from '@/Components/Auth/AuthCard';

export default function ResetPassword({ token, email }) {
    const { t } = useTranslation();
    const { open: openAuth } = useAuthModal();
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title={t('auth.resetPassword')} />
            <div className="flex min-h-[calc(100vh-92px-92px)] items-center justify-center px-4 py-8">
                <AuthCard>
                    <div className="space-y-5">
                        <div className="space-y-1.5">
                            <h2 className="text-[28px] font-semibold text-text">{t('auth.resetYourPassword')}</h2>
                            <p className="text-muted-foreground">
                                <Trans i18nKey="auth.resetPasswordDescription">{t('auth.resetPasswordDescription')}</Trans>
                            </p>
                        </div>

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
                                    readOnly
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
                                    autoComplete="new-password"
                                    autoFocus
                                    required
                                />
                                {errors.password && (
                                    <p className="mt-1.5 text-sm text-danger" role="alert">{errors.password}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="password_confirmation" className="text-sm font-medium text-text">
                                    {t('auth.confirmPassword')}
                                </Label>
                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    name="password_confirmation"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    className="mt-1 w-full h-11 bg-surface-2 border-border text-text placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                                    autoComplete="new-password"
                                    required
                                />
                                {errors.password_confirmation && (
                                    <p className="mt-1.5 text-sm text-danger" role="alert">{errors.password_confirmation}</p>
                                )}
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full h-12 bg-primary text-primary-fg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                            >
                                {processing ? t('auth.loading') : t('auth.resetPasswordButton')}
                            </Button>
                        </form>

                        <p className="text-center text-sm text-muted-foreground">
                            <Trans i18nKey="auth.dontHaveAccount" components={{ createOne: <span className="text-primary font-medium hover:underline cursor-pointer" onClick={() => openAuth('register')}>{t('auth.createOne')}</span> }}>
                                Don't have an account? <createOne>Create one</createOne>
                            </Trans>
                        </p>
                    </div>
                </AuthCard>
            </div>
        </>
    );
}