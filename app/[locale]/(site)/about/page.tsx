import { Metadata } from 'next';
import { AboutPreview } from '@/components/sections/AboutPreview';
import { ExperiencePreview } from '@/components/sections/ExperiencePreview';
import { loadAllContent } from '@/lib/content-server';
import { generateBaseMetadata } from '@/lib/metadata';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { site } = await loadAllContent();
  return generateBaseMetadata({
    title: 'About',
    description: 'Learn more about my background, experience, and skills as a full-stack developer and AI/ML enthusiast.',
    path: '/about',
  });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { site, experience, clients } = await loadAllContent();
  const locale = (await params).locale;

  return (
    <>
      <AboutPreview siteConfig={site} />
      <ExperiencePreview experience={experience} clients={clients} siteConfig={site} />
    </>
  );
}