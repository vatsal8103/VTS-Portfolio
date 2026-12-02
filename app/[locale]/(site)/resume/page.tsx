import { setRequestLocale } from 'next-intl/server';
import { loadAllContent } from '@/lib/content-server';
import { generateBaseMetadata } from '@/lib/metadata';
import { ResumeView } from '@/components/sections/ResumeView';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateBaseMetadata({
    title: 'Resume — Vatsal Chauhan',
    description: 'Interactive resume and downloadable PDF CV of Vatsal Chauhan — Full Stack Developer & AI/ML Enthusiast.',
    path: `/${locale}/resume`,
  });
}

export default async function ResumePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const { site } = await loadAllContent();

  return <ResumeView siteConfig={site} />;
}
