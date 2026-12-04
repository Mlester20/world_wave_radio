import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import fil from './locales/fil.json';

/** Add a language here and import its locale file above. */
export const LANGUAGES = [
    { code: 'en', short: 'EN', label: 'English' },
    { code: 'fil', short: 'FIL', label: 'Filipino' },
];

const STORAGE_KEY = 'ww:lang';

const savedLanguage = () => {
    try {
        const code = localStorage.getItem(STORAGE_KEY);
        return LANGUAGES.some((language) => language.code === code) ? code : 'en';
    } catch {
        return 'en';
    }
};

/** Remembers the choice; the cookie lets Laravel translate its messages and emails. */
const remember = (code) => {
    document.documentElement.lang = code;
    document.cookie = `ww_lang=${code}; path=/; max-age=31536000; SameSite=Lax`;
    try {
        localStorage.setItem(STORAGE_KEY, code);
    } catch {
        // storage blocked: the choice lasts until the page is closed
    }
};

i18n.on('languageChanged', remember);

i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: en },
            fil: { translation: fil },
        },
        lng: savedLanguage(),
        fallbackLng: 'en',
        // Log missing keys to the console in development only.
        debug: import.meta.env.DEV,
        interpolation: {
            escapeValue: false,
        },
        react: {
            useSuspense: false,
        },
    });

export default i18n;
