import { useForm, usePage } from '@inertiajs/react';
import { Mail, User, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AuthField } from '@/Components/Auth/AuthField';
import { useAuthModal } from '@/Store/Context/AuthModalContext';
import ProfileCard from './ProfileCard';
import SaveRow from './SaveRow';

export default function UpdateProfileInformationForm() {
    const { t } = useTranslation();
    const user = usePage().props.auth.user;
    const { open: openAuth } = useAuthModal();

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        name: user.name,
        email: user.email,
    });

    const submit = (e) => {
        e.preventDefault();
        patch(route('profile.update'), {
            preserveScroll: true,
            onSuccess: (page) => {
                const saved = page.props.auth.user;
                if (saved.email !== user.email && !saved.email_verified) openAuth('verify');
            },
        });
    };

    return (
        <ProfileCard icon={UserRound} title={t('profile.infoTitle')} description={t('profile.infoDescription')}>
            <form onSubmit={submit} className="mt-5 flex flex-1 flex-col">
                <div className="space-y-4">
                    <AuthField
                        label={t('auth.fullName')}
                        name="name"
                        autoComplete="name"
                        required
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        leftIcon={<User className="h-5 w-5" aria-hidden="true" />}
                        error={errors.name}
                    />
                    <AuthField
                        label={t('auth.emailAddress')}
                        name="email"
                        type="email"
                        autoComplete="username"
                        required
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        leftIcon={<Mail className="h-5 w-5" aria-hidden="true" />}
                        error={errors.email}
                    />
                </div>
                <SaveRow
                    label={t('profile.saveChanges')}
                    savedLabel={t('profile.saved')}
                    processing={processing}
                    saved={recentlySuccessful}
                />
            </form>
        </ProfileCard>
    );
}
