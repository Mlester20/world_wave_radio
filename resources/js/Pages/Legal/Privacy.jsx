import { useTranslation } from 'react-i18next';

export default function Privacy() {
    const { t } = useTranslation();

    return (
        <div className="max-w-3xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-semibold text-text mb-8">Privacy Policy</h1>
            <div className="prose prose-invert max-w-none text-muted-foreground">
                <p className="mb-4">
                    WorldWave Radio respects your privacy. This Privacy Policy explains what data we collect, how we use it, and your rights.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">1. Data We Collect</h2>
                <p className="mb-4"><strong>Account Data:</strong> When you create an account, we store your name, email address, and hashed password.</p>
                <p className="mb-4"><strong>Favorites:</strong> Stations you mark as favorites are stored with your account (station UUID, name, stream URL, favicon, country, codec, bitrate).</p>
                <p className="mb-4"><strong>Usage Data (Local Only):</strong> Recently played stations (last 20), volume level, theme preference, shuffle/repeat settings, and language preference are stored in your browser's localStorage and never sent to our servers.</p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">2. How We Use Your Data</h2>
                <ul className="list-disc list-inside mb-4 space-y-2">
                    <li>To provide and maintain your account</li>
                    <li>To sync your favorites across devices</li>
                    <li>To send verification and password reset emails (via Resend)</li>
                    <li>To improve the service (aggregated, anonymized analytics)</li>
                </ul>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">3. Data We Do NOT Collect</h2>
                <ul className="list-disc list-inside mb-4 space-y-2">
                    <li>Your listening history (stays in your browser)</li>
                    <li>Your IP address beyond standard web logs</li>
                    <li>Precise location data</li>
                    <li>Advertising identifiers</li>
                </ul>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">4. Third-Party Services</h2>
                <p className="mb-4">
                    <strong>Resend:</strong> Used for transactional emails (verification, password reset). See Resend's privacy policy.
                </p>
                <p className="mb-4">
                    <strong>Radio Browser API:</strong> We fetch station metadata from the public Radio Browser API. Your IP is sent to their servers when you load the Discover page.
                </p>
                <p className="mb-4">
                    <strong>Radio Stations:</strong> When you play a station, your audio player connects directly to the station's stream server. We do not proxy audio.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">5. Data Retention</h2>
                <p className="mb-4">
                    Account data is retained while your account is active. You may delete your account at any time, which removes all associated data. Favorites are deleted when you remove them or delete your account.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">6. Your Rights</h2>
                <p className="mb-4">You have the right to:</p>
                <ul className="list-disc list-inside mb-4 space-y-2">
                    <li>Access your personal data</li>
                    <li>Correct inaccurate data</li>
                    <li>Delete your data (via account deletion)</li>
                    <li>Export your favorites</li>
                    <li>Object to processing</li>
                </ul>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">7. Security</h2>
                <p className="mb-4">
                    We use industry-standard practices: password hashing (bcrypt), HTTPS enforcement, CSRF protection, and rate limiting. However, no internet transmission is 100% secure.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">8. Children's Privacy</h2>
                <p className="mb-4">
                    Our service is not directed at children under 13. We do not knowingly collect data from children under 13. If you believe we have collected such data, please contact us.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">9. Changes to This Policy</h2>
                <p className="mb-4">
                    We may update this Privacy Policy. Material changes will be announced via email or a prominent notice in the app.
                </p>

                <h2 className="text-xl font-semibold text-text mt-8 mb-4">10. Contact</h2>
                <p className="mb-4">
                    For privacy questions or to exercise your rights, email privacy@worldwave.example.
                </p>

                <p className="mt-8 text-sm text-muted-foreground">
                    Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
            </div>
        </div>
    );
}