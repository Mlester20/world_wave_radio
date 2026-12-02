import { useForm } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { PasswordInput } from '@/Components/Auth/PasswordInput';
import ProfileCard from './ProfileCard';
import SaveRow from './SaveRow';

export default function UpdatePasswordForm() {
    const { t } = useTranslation();
    const passwordInput = useRef();
    const currentPasswordInput = useRef();

    const { data, setData, errors, put, reset, processing, recentlySuccessful } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (serverErrors) => {
                if (serverErrors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (serverErrors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <ProfileCard icon={KeyRound} title={t('profile.passwordTitle')} description={t('profile.passwordDescription')}>
            <form onSubmit={updatePassword} className="mt-5 flex flex-1 flex-col">
                <div className="space-y-4">
                    <PasswordInput
                        ref={currentPasswordInput}
                        label={t('profile.currentPassword')}
                        name="current_password"
                        autoComplete="current-password"
                        value={data.current_password}
                        onChange={(e) => setData('current_password', e.target.value)}
                        error={errors.current_password}
                    />
                    <PasswordInput
                        ref={passwordInput}
                        label={t('profile.newPassword')}
                        name="password"
                        autoComplete="new-password"
                        placeholder={t('auth.newPasswordPlaceholder')}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        error={errors.password}
                    />
                    <PasswordInput
                        label={t('auth.confirmPassword')}
                        name="password_confirmation"
                        autoComplete="new-password"
                        placeholder={t('auth.confirmPasswordPlaceholder')}
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        error={errors.password_confirmation}
                    />
                </div>
                <SaveRow
                    label={t('profile.updatePassword')}
                    savedLabel={t('profile.saved')}
                    processing={processing}
                    saved={recentlySuccessful}
                />
            </form>
        </ProfileCard>
    );
}
