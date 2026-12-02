import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Button } from '@/Components/ui/button';
import { Link } from '@inertiajs/react';
import { Head, useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Trans } from 'react-i18next';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import { AuthCard } from '@/Components/Auth/AuthCard';

export default function ConfirmPassword() {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title={t('auth.confirmPassword')} />
            <div className="flex min-h-[calc(100vh-92px-92px)] items-center justify-center px-4 py-8">
                <AuthCard>
                    <div className="space-y-5">
                        <div className="space-y-1.5">
                            <h2 className="text-[28px] font-semibold text-text">{t('auth.confirmPassword')}</h2>
                            <p className="text-muted-foreground text-sm">
                                This is a secure area of the application. Please confirm your password before continuing.
                            </p>
                        </div>

                        <form onSubmit={submit} className="space-y-4">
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
                                    autoFocus
                                    required
                                />
                                {errors.password && (
                                    <p className="mt-1.5 text-sm text-danger" role="alert">{errors.password}</p>
                                )}
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full h-12 bg-primary text-primary-fg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                            >
                                {processing ? t('auth.loading') : t('auth.confirmPassword')}
                            </Button>
                        </form>
                    </div>
                </AuthCard>
            </div>
        </>
    );
}