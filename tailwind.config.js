import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';
import animate from 'tailwindcss-animate';

/**
 * All colors are stored as space-separated RGB channel triplets in app.css
 * (e.g. `--primary: 79 227 212;`). Wrapping them with
 * `rgb(var(--x) / <alpha-value>)` lets Tailwind generate BOTH the plain
 * utilities (`bg-primary`) and the opacity-modified ones (`bg-primary/20`).
 * A plain `'var(--x)'` string silently drops every `/alpha` utility.
 */
const rgb = (v) => `rgb(${v} / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
    // The theme button decides, not the operating system
    darkMode: 'class',

    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter Variable', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                // Shadcn variables (ui/* primitives depend on these)
                border: rgb('var(--border)'),
                input: rgb('var(--input)'),
                ring: rgb('var(--ring)'),
                background: rgb('var(--background)'),
                foreground: rgb('var(--foreground)'),
                primary: {
                    DEFAULT: rgb('var(--primary)'),
                    foreground: rgb('var(--primary-foreground)'),
                },
                secondary: {
                    DEFAULT: rgb('var(--secondary)'),
                    foreground: rgb('var(--secondary-foreground)'),
                },
                muted: {
                    DEFAULT: rgb('var(--muted)'),
                    foreground: rgb('var(--muted-foreground)'),
                },
                accent: {
                    DEFAULT: rgb('var(--accent)'),
                    foreground: rgb('var(--accent-foreground)'),
                },
                popover: {
                    DEFAULT: rgb('var(--popover)'),
                    foreground: rgb('var(--popover-foreground)'),
                },
                card: {
                    DEFAULT: rgb('var(--card)'),
                    foreground: rgb('var(--card-foreground)'),
                },
                destructive: rgb('var(--destructive)'),

                // WorldWave design tokens (--ww-*; dark values are the source of truth)
                surface: {
                    DEFAULT: rgb('var(--ww-surface)'),
                    2: rgb('var(--ww-surface-2)'),
                    3: rgb('var(--ww-surface-3)'),
                },
                body: rgb('var(--ww-bg)'),
                'primary-soft': rgb('var(--ww-primary-soft)'),
                'primary-fg': rgb('var(--ww-primary-fg)'),
                'border-hover': rgb('var(--ww-border-hover)'),
                danger: rgb('var(--ww-danger)'),
                warning: rgb('var(--ww-warning)'),
                amber: rgb('var(--ww-amber)'),
                text: rgb('var(--ww-text)'),
            },
            borderWidth: {
                3: '3px',
            },
            ringWidth: {
                3: '3px',
            },
        },
    },

    plugins: [forms, animate],
};
