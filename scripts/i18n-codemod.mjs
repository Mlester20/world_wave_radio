#!/usr/bin/env node
/**
 * One-shot codemod: useTranslation('ns') → useTranslation(), and
 * t('key') → t('ns.key') for every statically-called key in each file.
 * Special-cases auth.password.helper → auth.passwordHelper (auth.password
 * is a leaf string, so a nested helper under it could never resolve).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const NS = {
    'resources/js/Components/Auth/ForgotForm.jsx': 'auth',
    'resources/js/Components/Auth/LoginForm.jsx': 'auth',
    'resources/js/Components/Auth/RegisterForm.jsx': 'auth',
    'resources/js/Components/Auth/ResetForm.jsx': 'auth',
    'resources/js/Components/Auth/VerifyNotice.jsx': 'verifyEmail',
    'resources/js/Components/Player/PlayerBar.jsx': 'player',
    'resources/js/Components/Shell/Sidebar.jsx': 'sidebar',
    'resources/js/Components/Station/StationCard.jsx': 'stationCard',
    'resources/js/Pages/Discover.jsx': 'discover',
    'resources/js/Pages/Favorites.jsx': 'favorites',
    'resources/js/Pages/Legal/Privacy.jsx': 'common',
    'resources/js/Pages/Legal/Terms.jsx': 'common',
    'resources/js/Pages/RecentlyPlayed.jsx': 'recentlyPlayed',
    'resources/js/Store/Context/FavoritesContext.jsx': 'toast',
};

for (const [rel, ns] of Object.entries(NS)) {
    const path = join(root, rel);
    let src = readFileSync(path, 'utf8');

    src = src.replace(/useTranslation\(\s*'(?:[^']+)'\s*\)/, 'useTranslation()');

    src = src.replace(/(?<![A-Za-z0-9_.$'"])t\(\s*'([^']+)'\s*([,)])/g, (m, key, tail) => {
        if (key === 'auth.password.helper') return `t('auth.passwordHelper'${tail}`;
        if (key.includes('.')) return m; // already dotted — leave alone
        return `t('${ns}.${key}'${tail}`;
    });

    writeFileSync(path, src);
    console.log(`✓ ${rel} → ns "${ns}"`);
}
console.log('Done.');
