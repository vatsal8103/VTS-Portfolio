import { createSharedPathnamesNavigation } from 'next-intl/navigation';

export const locales = ['en', 'hi'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const localeNames: Record<Locale, string> = {
  en: 'English',
  hi: 'हिन्दी',
};

export function isValidLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}

// Navigation exports
export const { Link, redirect, usePathname, useRouter } =
  createSharedPathnamesNavigation({ locales, localePrefix: 'always' });