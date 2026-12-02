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

export default function Register() {
    const { t } = useTranslation();
    const { open: openAuth } = useAuthModal();
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title={t('auth.signUp')} />
            <div className="flex min-h-[calc(100vh-92px-92px)] items-center justify-center px-4 py-8">
                <AuthCard>
                    <div className="space-y-5">
                        <div className="space-y-1.5">
                            <h2 className="text-[28px] font-semibold text-text">{t('auth.createYourAccount')}</h2>
                            <p className="text-muted-foreground">
                                <Trans i18nKey="auth.signUpDescription">{t('auth.signUpDescription')}</Trans>
                            </p>
                        </div>

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <Label htmlFor="name" className="text-sm font-medium text-text">
                                    {t('auth.fullName')}
                                </Label>
                                <Input
                                    id="name"
                                    name="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="mt-1 w-full h-11 bg-surface-2 border-border text-text placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                                    autoComplete="name"
                                    autoFocus
                                    required
                                />
                                {errors.name && (
                                    <p className="mt-1.5 text-sm text-danger" role="alert">{errors.name}</p>
                                )}
                            </div>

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
                                    autoComplete="new-password"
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

                            <p className="text-xs text-muted-foreground">
                                <Trans i18nKey="auth.termsText" components={{ terms: <a href="#" className="text-primary hover:underline">{t('auth.termsOfService')}</a>, privacy: <a href="#" className="text-primary hover:underline">{t('auth.privacyPolicy')}</a> }}>
                                    By creating an account, you agree to our <terms>Terms of Service</terms> and <privacy>Privacy Policy</privacy>.
                                </Trans>
                            </p>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full h-12 bg-primary text-primary-fg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                            >
                                {processing ? t('auth.loading') : t('auth.createAccountButton')}
                            </Button>
                        </form>

                        <p className="text-center text-sm text-muted-foreground">
                            <Trans i18nKey="auth.alreadyHaveAccount" components={{ signInLink: <span className="text-primary font-medium hover:underline cursor-pointer" onClick={() => openAuth('login')}>{t('auth.signInLink')}</span> }}>
                                Already have an account? <signInLink>Sign in</signInLink>
                            </Trans>
                        </p>
                    </div>
                </AuthCard>
            </div>
        </>
    );
}