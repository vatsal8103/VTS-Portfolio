import { Metadata } from 'next';
import { Hero } from '@/components/sections/Hero';
import { WorkPreview } from '@/components/sections/WorkPreview';
import { AboutPreview } from '@/components/sections/AboutPreview';
import { ExperiencePreview } from '@/components/sections/ExperiencePreview';
import { InsightsPreview } from '@/components/sections/InsightsPreview';
import { ClientsPreview } from '@/components/sections/ClientsPreview';
import { TestimonialsPreview } from '@/components/sections/TestimonialsPreview';
import { ContactCTA } from '@/components/sections/ContactCTA';
import { loadAllContent } from '@/lib/content-server';
import { generateBaseMetadata } from '@/lib/metadata';
import { JsonLdScript } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await loadAllContent();
  const siteConfig = site || {
    name: 'Vatsal Chauhan',
    role: 'Full Stack Developer | AI/ML Enthusiast',
    shortBio: 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.',
    longBio: 'I am a Computer Science and Engineering student specializing in AI at SSIPMT, affiliated with CSVTU. I enjoy building full-stack applications and exploring AI/ML technologies to solve real-world problems.',
    email: 'vatsalchauhan8103@gmail.com',
    location: 'Raipur, India',
    timezone: 'Asia/Kolkata',
    availability: 'Open to internships, collaborations, networking, and software engineering opportunities.',
    socials: {
      linkedin: 'https://linkedin.com/in/vatsalchauhan',
      github: 'https://github.com/Vatsal8103',
      leetcode: 'https://leetcode.com/vatsalchauhan',
      twitter: 'https://twitter.com/vatsalchauhan',
      instagram: 'https://instagram.com/vatsalchauhan',
    },
  };
  return generateBaseMetadata({
    title: siteConfig.name,
    description: siteConfig.shortBio,
    path: '/',
  });
}

export default async function HomePage() {
  // Load all content server-side
  console.log('[HomePage] Loading content...');
  const { site, projects, experience, clients, articles, testimonials } = await loadAllContent();
  console.log('[HomePage] Content loaded:', { site: !!site, projects: projects?.length, experience: experience?.length });

  const siteConfig = site || {
    name: 'Vatsal Chauhan',
    role: 'Full Stack Developer | AI/ML Enthusiast',
    shortBio: 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.',
    longBio: 'I am a Computer Science and Engineering student specializing in AI at SSIPMT, affiliated with CSVTU. I enjoy building full-stack applications and exploring AI/ML technologies to solve real-world problems.',
    email: 'vatsalchauhan8103@gmail.com',
    location: 'Raipur, India',
    timezone: 'Asia/Kolkata',
    availability: 'Open to internships, collaborations, networking, and software engineering opportunities.',
    socials: {
      linkedin: 'https://linkedin.com/in/vatsalchauhan',
      github: 'https://github.com/Vatsal8103',
      leetcode: 'https://leetcode.com/vatsalchauhan',
      twitter: 'https://twitter.com/vatsalchauhan',
      instagram: 'https://instagram.com/vatsalchauhan',
    },
  };

  return (
    <>
      <JsonLdScript
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Home',
          description: siteConfig.shortBio,
          url: 'https://vatsalchauhan.dev',
        }}
        id="json-ld-homepage"
      />
      {/* Hero section */}
      <Hero siteConfig={siteConfig} />
      <WorkPreview projects={projects} siteConfig={siteConfig} />
      <AboutPreview siteConfig={siteConfig} />
      <ExperiencePreview experience={experience} clients={clients} siteConfig={siteConfig} />
      <InsightsPreview articles={articles} />
      <ClientsPreview clients={clients} />
      <TestimonialsPreview testimonials={testimonials} />
      <ContactCTA siteConfig={siteConfig} />
    </>
  );
}