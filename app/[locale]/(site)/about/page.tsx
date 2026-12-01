import { Metadata } from 'next';
import { AboutPreview } from '@/components/sections/AboutPreview';
import { AboutDetails } from '@/components/sections/AboutDetails';
import { ExperiencePreview } from '@/components/sections/ExperiencePreview';
import { ContactCTA } from '@/components/sections/ContactCTA';
import { loadAllContent } from '@/lib/content-server';
import { getSkills } from '@/lib/content';
import { generateBaseMetadata } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  return generateBaseMetadata({
    title: 'About',
    description: 'Learn more about my background, experience, and skills as a full-stack developer and AI/ML enthusiast.',
    path: '/about',
  });
}

export default async function AboutPage() {
  const { site, experience } = await loadAllContent();
  const skills = getSkills();

  return (
    <div className="pt-16">
      <AboutPreview siteConfig={site} />
      <AboutDetails skills={skills} />
      <ExperiencePreview experience={experience} siteConfig={site} />
      <ContactCTA siteConfig={site} />
    </div>
  );
}
