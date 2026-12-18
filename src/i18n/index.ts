import en from './en.json';
import es from './es.json';
import he from './he.json';

export const locales = ['en', 'es', 'he'] as const;
export type Locale = (typeof locales)[number];
export type Dictionary = typeof en;

const dictionaries: Record<Locale, Dictionary> = { en, es, he };

export const t = (locale: Locale): Dictionary => dictionaries[locale];
export const dir = (locale: Locale) => (locale === 'he' ? 'rtl' : 'ltr');
export const path = (locale: Locale) => (locale === 'en' ? '/' : `/${locale}/`);

/** Labels of the language switcher, always shown in their own language. */
export const languageLabels: Record<Locale, string> = { en: 'EN', es: 'ES', he: 'עב' };

/** WhatsApp numbers: demo requests go to the product line, leads to the sales line. */
export const whatsapp = {
  demo: 'https://wa.me/50686626700',
  contact: 'https://wa.me/50672502807',
};
