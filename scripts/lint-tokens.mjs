#!/usr/bin/env node
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

const ROOT = 'resources/js';
const REGEX = /\b(text|placeholder|fill|stroke|caret)-(muted|secondary|accent|card|popover)(?![\w-])/g;
const IS_UI = /\/ui\//;

function dfs(dir) {
    const entries = readdirSync(dir, { withFileTypes: true });
    const files = [];
    for (const ent of entries) {
        const p = join(dir, ent.name);
        if (ent.isDirectory()) files.push(...dfs(p));
        else if (ent.name.endsWith('.jsx') || ent.name.endsWith('.tsx')) files.push(p);
    }
    return files;
}

const all = dfs(ROOT);
let violations = 0;
for (const f of all) {
    if (IS_UI.test(f)) continue;
    const content = readFileSync(f, 'utf8');
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
        let m;
        while ((m = REGEX.exec(line)) !== null) {
            violations++;
            console.error(f + ':' + (idx + 1) + ': ' + m[0]);
        }
    });
}

if (violations > 0) {
    console.error('\nFAIL lint:tokens — ' + violations + ' background-token-as-text violation(s). Use -foreground variants.');
    process.exit(1);
} else {
    console.log('PASS lint:tokens — no background tokens used as text colors.');
    process.exit(0);
}