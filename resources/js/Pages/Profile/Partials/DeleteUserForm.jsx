import { useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PasswordInput } from '@/Components/Auth/PasswordInput';
import { Button } from '@/Components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/Components/ui/dialog';

export default function DeleteUserForm() {
    const { t } = useTranslation();
    const [confirming, setConfirming] = useState(false);
    const passwordInput = useRef();

    const { data, setData, delete: destroy, processing, reset, errors, clearErrors } = useForm({
        password: '',
    });

    const closeModal = () => {
        setConfirming(false);
        clearErrors();
        reset();
    };

    const deleteUser = (e) => {
        e.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    return (
        <section className="flex flex-col gap-4 rounded-2xl border border-danger/30 bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-danger/10 text-danger">
                    <Trash2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                    <h2 className="text-base font-semibold leading-5 text-text">{t('profile.deleteTitle')}</h2>
                    <p className="mt-1 max-w-xl text-[13px] leading-5 text-muted-foreground">
                        {t('profile.deleteDescription')}
                    </p>
                </div>
            </div>

            <Button
                type="button"
                variant="outline"
                onClick={() => setConfirming(true)}
                className="h-11 shrink-0 border-danger/40 bg-danger/10 px-5 font-semibold text-danger hover:bg-danger/20 hover:text-danger dark:border-danger/40 dark:bg-danger/10 dark:hover:bg-danger/20"
            >
                {t('profile.deleteTitle')}
            </Button>

            <Dialog open={confirming} onOpenChange={(open) => !open && closeModal()}>
                <DialogContent
                    className="max-w-[440px] rounded-2xl border border-border bg-card p-6 ring-0 sm:max-w-[440px]"
                    overlayClassName="bg-slate-900/40 dark:bg-background/85 supports-backdrop-filter:backdrop-blur-none"
                    showCloseButton={false}
                >
                    <form onSubmit={deleteUser} noValidate>
                        <DialogTitle className="text-lg font-semibold leading-6 text-text">
                            {t('profile.deleteConfirmTitle')}
                        </DialogTitle>
                        <DialogDescription className="mt-2 text-[13px] leading-5 text-muted-foreground">
                            {t('profile.deleteConfirmDescription')}
                        </DialogDescription>

                        <div className="mt-5">
                            <PasswordInput
                                ref={passwordInput}
                                label={t('auth.password')}
                                name="password"
                                placeholder={t('auth.passwordPlaceholder')}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                error={errors.password}
                            />
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <Button type="button" variant="outline" onClick={closeModal} className="h-11 px-5">
                                {t('profile.cancel')}
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-11 bg-danger px-5 font-semibold text-background hover:bg-danger/90"
                            >
                                {t('profile.deleteTitle')}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </section>
    );
}
