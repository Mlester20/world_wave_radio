import { useTranslation } from 'react-i18next';

export default function Terms() {
    const { t } = useTranslation();

    return (
        <div className="max-w-3xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-semibold text-text mb-8">Terms of Service</h1>
            <div className="prose prose-invert max-w-none text-muted-foreground">
                <p className="mb-4">
                    Welcome to WorldWave Radio. By accessing or using our service, you agree to be bound by these Terms of Service.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">1. Acceptance of Terms</h2>
                <p className="mb-4">
                    By creating an account or using WorldWave Radio, you agree to these Terms of Service and our Privacy Policy. If you do not agree, please do not use our service.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">2. Use of Service</h2>
                <p className="mb-4">
                    WorldWave Radio provides access to publicly available radio streams from around the world. We do not host, control, or take responsibility for the content, quality, or availability of third-party radio stations.
                </p>
                <p className="mb-4">
                    You agree to use the service only for personal, non-commercial purposes. You may not attempt to scrape, download, or redistribute station streams or metadata.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">3. User Accounts</h2>
                <p className="mb-4">
                    You may create an account to save favorite stations. You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account.
                </p>
                <p className="mb-4">
                    You must provide accurate information during registration and keep it updated. You must be at least 13 years old to create an account.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">4. Favorites and Personal Data</h2>
                <p className="mb-4">
                    Favorites are stored in our database and linked to your account. We do not sell your personal data. See our Privacy Policy for details on data handling.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">5. Content Disclaimer</h2>
                <p className="mb-4">
                    Radio streams are provided by third parties. WorldWave Radio does not control, endorse, or assume responsibility for any content broadcast by these stations, including but not limited to music, advertisements, talk shows, or opinions expressed.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">6. Availability</h2>
                <p className="mb-4">
                    We strive to keep the service available but do not guarantee uninterrupted access. Stations may go offline, change URLs, or become unavailable without notice.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">7. Termination</h2>
                <p className="mb-4">
                    We may suspend or terminate your account if you violate these Terms. You may delete your account at any time through your profile settings.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">8. Changes to Terms</h2>
                <p className="mb-4">
                    We may update these Terms from time to time. Continued use of the service after changes constitutes acceptance of the new Terms.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">9. Contact</h2>
                <p className="mb-4">
                    For questions about these Terms, please contact us at legal@worldwave.example.
                </p>

                <p className="mt-8 text-sm text-muted-foreground">
                    Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
            </div>
        </div>
    );
}