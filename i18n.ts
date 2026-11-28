import { createSharedPathnamesNavigation } from 'next-intl/navigation';
import { locales, defaultLocale, type Locale } from '@/lib/i18n';

export const { Link, redirect, usePathname, useRouter } =
  createSharedPathnamesNavigation({ locales, localePrefix: 'always' });

export type { Locale };
export { locales, defaultLocale };