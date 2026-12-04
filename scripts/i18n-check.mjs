#!/usr/bin/env node
/**
 * i18n:check — static key audit for WorldWave Radio.
 *
 * Verifies that every statically-used translation key `t('…')` in resources/js
 * resolves to a leaf string in resources/js/i18n/locales/en.json (the single
 * default "translation" namespace).
 *
 * Also fails when a component requests a legacy namespace
 * (`useTranslation('ns')`) — all keys must come from the default namespace
 * with full dotted paths.
 *
 * Exits 1 if any used key is missing; otherwise prints a summary.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, extname, relative, sep } from 'node:path';

const root = process.cwd();
const srcDir = join(root, 'resources', 'js');
const localeFile = join(srcDir, 'i18n', 'locales', 'en.json');

const files = [];
(function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, entry.name);
        if (entry.isDirectory()) walk(p);
        else if (['.js', '.jsx', '.ts', '.tsx'].includes(extname(entry.name))) files.push(p);
    }
})(srcDir);

const en = JSON.parse(readFileSync(localeFile, 'utf8'));

/** Resolve a dotted key to a leaf string in the translation object. */
function resolve(key) {
    const lookup = (path) => path.split('.').reduce((node, part) => node?.[part], en);
    // Plural keys exist only as key_one / key_other
    return typeof lookup(key) === 'string' || typeof lookup(`${key}_other`) === 'string';
}

/** Every leaf key, as dotted paths. */
const leaves = (node, prefix = '') =>
    Object.entries(node).flatMap(([key, value]) =>
        typeof value === 'object' ? leaves(value, `${prefix}${key}.`) : [`${prefix}${key}`]
    );

// t('key') / t("key") / t('key', {vars}) — but NOT reset('x'), split(','), post('/x'), obj.t('x').
// The lookbehind excludes any preceding word character, `$`, `.` or quote.
const KEY_RE = /(?<![A-Za-z0-9_.$'"])t\(\s*(['"])([^'"\n]+?)\1\s*[,)]/g;
// Legacy namespace usage — must not exist.
const NS_RE = /useTranslation\(\s*['"]/;

const missing = [];
const namespaces = [];
let checked = 0;

for (const file of files) {
    const rel = relative(root, file).split(sep).join('/');
    const source = readFileSync(file, 'utf8');

    if (NS_RE.test(source)) namespaces.push(rel);

    let match;
    KEY_RE.lastIndex = 0;
    while ((match = KEY_RE.exec(source)) !== null) {
        checked += 1;
        const key = match[2];
        if (!resolve(key)) {
            const line = source.slice(0, match.index).split('\n').length;
            missing.push({ key, where: `${rel}:${line}` });
        }
    }
}

let failed = false;

if (namespaces.length > 0) {
    failed = true;
    console.error(`✖ Legacy namespace usage found (useTranslation('ns') is not allowed — use the default namespace with dotted keys):`);
    for (const f of namespaces) console.error(`  ${f}`);
    console.error();
}

if (missing.length > 0) {
    failed = true;
    console.error(`✖ ${missing.length} translation key${missing.length === 1 ? '' : 's'} used in code but missing from en.json:`);
    for (const { key, where } of missing) console.error(`  ${key}  (${where})`);
    console.error();
}

// Every other language must have exactly the English keys
const localeDir = join(srcDir, 'i18n', 'locales');
const english = new Set(leaves(en));
for (const name of readdirSync(localeDir).filter((n) => n.endsWith('.json') && n !== 'en.json')) {
    const other = new Set(leaves(JSON.parse(readFileSync(join(localeDir, name), 'utf8'))));
    const absent = [...english].filter((key) => !other.has(key));
    const extra = [...other].filter((key) => !english.has(key));
    if (absent.length || extra.length) {
        failed = true;
        console.error(`✖ ${name} differs from en.json. Missing: ${absent.join(', ') || 'none'}. Extra: ${extra.join(', ') || 'none'}.`);
    }
}

if (failed) process.exit(1);

console.log(`✓ i18n OK — ${checked} key usages across ${files.length} files all resolve in en.json (single default namespace).`);
