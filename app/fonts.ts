import { Inter_Tight } from 'next/font/google';
import { JetBrains_Mono } from 'next/font/google';
import localFont from 'next/font/local';

/*
  Display font - Inter Tight as primary, with Bricolage Grotesque as fallback
  We'll use Inter Tight from Google Fonts
*/
export const displayFont = Inter_Tight({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600'],
});

/*
  Mono font - JetBrains Mono from Google Fonts
*/
export const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500'],
});

/* Optional: If user provides custom Bricolage Grotesque, uncomment and add font files */
/*
export const bricolageFont = localFont({
  src: [
    { path: '../../public/fonts/BricolageGrotesque-Regular.woff2', weight: '400' },
    { path: '../../public/fonts/BricolageGrotesque-Medium.woff2', weight: '500' },
    { path: '../../public/fonts/BricolageGrotesque-SemiBold.woff2', weight: '600' },
  ],
  variable: '--font-display',
  display: 'swap',
});
*/