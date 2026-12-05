import type { Metadata, Viewport } from 'next';
import { Inter_Tight, JetBrains_Mono } from 'next/font/google';
import '@/app/globals.css';
import { LenisProvider } from '@/lib/lenis';
import { Preloader } from '@/components/layout/Preloader';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { DinoBuddy } from '@/components/ui/DinoBuddy';
import { loadAllContent } from '@/lib/content-server';
import { generateBaseMetadata, generatePersonJsonLd, generateWebSiteJsonLd, viewport as baseViewport } from '@/lib/metadata';
import { JsonLdScript } from '@/components/seo/JsonLd';

// Fonts
const displayFont = Inter_Tight({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800', '900'],
  preload: true,
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500'],
  preload: true,
});

export const metadata = generateBaseMetadata();

export const viewport = baseViewport;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  console.log('[RootLayout] Loading content...');
  const { site } = await loadAllContent();
  console.log('[RootLayout] Content loaded:', { site: !!site });
  const name = site?.name || 'Vatsal Chauhan';
  const city = site?.location?.split(',')[0] || 'Raipur';

  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
        {/* JSON-LD Structured Data */}
        <JsonLdScript data={generatePersonJsonLd(site)} id="json-ld-person" />
        <JsonLdScript data={generateWebSiteJsonLd(site)} id="json-ld-website" />
      </head>
      <body
        className={`${displayFont.variable} ${monoFont.variable} font-display antialiased`}
      >
        {/* Skip to content link */}
        <a href="#main" className="skip-link">
          Skip to content
        </a>

        {/* Lenis Provider for smooth scroll - wraps everything */}
        <LenisProvider>
          <Preloader name={name} city={city} />
          <CustomCursor />
          <DinoBuddy />
          {children}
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