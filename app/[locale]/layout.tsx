import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PageTransition } from '@/components/layout/PageTransition';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { WebGLAtmosphere } from '@/components/motion/WebGLAtmosphere';
import { EditorialBackdrop } from '@/components/motion/EditorialBackdrop';
import { ScrollColorOrchestrator } from '@/components/motion/ScrollColorOrchestrator';
import { loadAllContent } from '@/lib/content-server';
import { generateBaseMetadata, viewport as baseViewport } from '@/lib/metadata';
import { locales, isValidLocale } from '@/lib/i18n';

export const viewport = baseViewport;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const { site } = await loadAllContent();
  const siteConfig = site || {
    name: 'Vatsal Chauhan',
    role: 'Full Stack Developer | AI/ML Enthusiast',
    shortBio: 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.',
  };
  return generateBaseMetadata({
    title: siteConfig.name,
    description: siteConfig.shortBio,
    path: `/${locale}`,
  });
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();

  const { site, services } = await loadAllContent();
  const siteConfig = site || {
    name: 'Vatsal Chauhan',
    role: 'Full Stack Developer | AI/ML Enthusiast',
    shortBio: 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.',
  };

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <WebGLAtmosphere />
      <ScrollColorOrchestrator />
      <EditorialBackdrop />
      <ScrollProgressBar />

      {/* Header - persists across page transitions */}
      <Header siteConfig={siteConfig} />

      {/* Page Transition Wrapper - only animates main content */}
      <PageTransition>
        {/* Main content */}
        <main id="main" className="relative z-10" tabIndex={-1}>
          {children}
        </main>
      </PageTransition>

      {/* Footer - persists across page transitions */}
      <Footer siteConfig={siteConfig} services={services} />
    </NextIntlClientProvider>
  );
}