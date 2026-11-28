import { Metadata } from 'next';
import { Hero } from '@/components/sections/Hero';
import { WorkPreview } from '@/components/sections/WorkPreview';
import { AboutPreview } from '@/components/sections/AboutPreview';
import { ExperiencePreview } from '@/components/sections/ExperiencePreview';
import { InsightsPreview } from '@/components/sections/InsightsPreview';
import { ClientsPreview } from '@/components/sections/ClientsPreview';
import { TestimonialsPreview } from '@/components/sections/TestimonialsPreview';
import { ContactCTA } from '@/components/sections/ContactCTA';
import { getSiteConfig } from '@/lib/content';

export async function generateMetadata(): Promise<Metadata> {
  const siteConfig = getSiteConfig();
  return {
    title: siteConfig?.name || 'Vatsal Chauhan',
    description: siteConfig?.shortBio || 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.',
  };
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <WorkPreview />
      <AboutPreview />
      <ExperiencePreview />
      <InsightsPreview />
      <ClientsPreview />
      <TestimonialsPreview />
      <ContactCTA />
    </>
  );
}