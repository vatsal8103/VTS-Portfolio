import type { Metadata, Viewport } from 'next';
import { Inter_Tight, JetBrains_Mono } from 'next/font/google';
import '@/app/globals.css';
import { LenisProvider } from '@/lib/lenis';
import { Preloader } from '@/components/layout/Preloader';
import { PageTransition } from '@/components/layout/PageTransition';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { getSiteConfig } from '@/lib/content';

// Fonts
const displayFont = Inter_Tight({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600'],
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: {
    default: 'Vatsal Chauhan | Full Stack Developer & AI/ML Enthusiast',
    template: '%s | Vatsal Chauhan',
  },
  description: 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.',
  keywords: ['Full Stack Developer', 'React', 'Next.js', 'Node.js', 'Python', 'AI/ML', 'Machine Learning', 'TypeScript'],
  authors: [{ name: 'Vatsal Chauhan' }],
  creator: 'Vatsal Chauhan',
  publisher: 'Vatsal Chauhan',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://vatsalchauhan.dev',
    siteName: 'Vatsal Chauhan Portfolio',
    title: 'Vatsal Chauhan | Full Stack Developer & AI/ML Enthusiast',
    description: 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Vatsal Chauhan Portfolio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vatsal Chauhan | Full Stack Developer & AI/ML Enthusiast',
    description: 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.',
    images: ['/og-image.jpg'],
  },
  verification: {
    google: 'google-site-verification-code',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F4F1EA' },
    { media: '(prefers-color-scheme: dark)', color: '#0D0D0C' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteConfig = getSiteConfig();
  const name = siteConfig?.name || 'Vatsal Chauhan';
  const city = siteConfig?.location?.split(',')[0] || 'Raipur';

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
      </head>
      <body
        className={`${displayFont.variable} ${monoFont.variable} font-display antialiased`}
        style={{
          backgroundColor: 'var(--bg)',
          color: 'var(--ink)',
        }}
      >
        {/* Skip to content link */}
        <a href="#main" className="skip-link">
          Skip to content
        </a>

        {/* Lenis Provider for smooth scroll */}
        <LenisProvider>
          {/* Preloader - rendered first, above everything */}
          <Preloader name={name} city={city} onComplete={() => {}} />

          {/* Page Transition Wrapper */}
          <PageTransition>
            {/* Main content */}
            <main id="main" className="relative z-10">
              {children}
            </main>
          </PageTransition>

          {/* Custom Cursor - rendered last, above everything except preloader */}
          <CustomCursor />
        </LenisProvider>

        {/* No-script fallback for preloader */}
        <noscript>
          <style dangerouslySetInnerHTML={{
            __html: `
              .preloader-overlay { display: none !important; }
              html[data-loading] { overflow: auto !important; }
              body { opacity: 1 !important; cursor: auto !important; }
            `
          }} />
        </noscript>
      </body>
    </html>
  );
}