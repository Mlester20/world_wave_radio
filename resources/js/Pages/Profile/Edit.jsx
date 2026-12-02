import { Head, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit() {
    const { t } = useTranslation();
    const user = usePage().props.auth.user;

    // Signing out/deleting clears the user before this page is swapped out
    if (!user) {
        return null;
    }

    return (
        <>
            <Head title={t('profile.title')} />

            <div className="mx-auto w-full max-w-5xl space-y-4">
                <header className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-5">
                    <span
                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-fg"
                        aria-hidden="true"
                    >
                        {user.name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                    <div className="min-w-0 flex-1">
                        <h1 className="truncate text-2xl font-bold tracking-tight text-text">{user.name}</h1>
                        <p className="mt-0.5 truncate text-sm text-muted-foreground">{user.email}</p>
                    </div>
                </header>

                <div className="grid gap-4 lg:grid-cols-2">
                    <UpdateProfileInformationForm />
                    <UpdatePasswordForm />
                </div>

                <DeleteUserForm />
            </div>
        </>
    );
}
