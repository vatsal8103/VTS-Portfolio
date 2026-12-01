import { Metadata } from 'next';
import { ContactForm } from './ContactForm';
import { ContactCTA } from '@/components/sections/ContactCTA';
import { loadAllContent } from '@/lib/content-server';
import { generateBaseMetadata } from '@/lib/metadata';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { site } = await loadAllContent();
  const siteConfig = site || {
    name: 'Vatsal Chauhan',
    email: 'vatsalchauhan8103@gmail.com',
    location: 'Raipur, India',
    timezone: 'Asia/Kolkata',
    availability: 'Open to internships, collaborations, networking, and software engineering opportunities.',
    socials: {
      github: 'https://github.com/vatsal8103',
      linkedin: 'https://www.linkedin.com/in/vatsal-chauhan-653354329/',
      leetcode: 'https://leetcode.com/u/vatsal8103/',
    },
  };
  return generateBaseMetadata({
    title: 'Contact',
    description: 'Get in touch with me for collaborations, freelance work, or just to say hello.',
    path: '/contact',
  });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { site, services } = await loadAllContent();
  const locale = (await params).locale;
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
      linkedin: 'https://www.linkedin.com/in/vatsal-chauhan-653354329/',
      github: 'https://github.com/vatsal8103',
      leetcode: 'https://leetcode.com/u/vatsal8103/',
      twitter: 'https://twitter.com/vatsalchauhan',
      instagram: 'https://instagram.com/vatsalchauhan',
    },
  };

  return (
    <div className="pt-16">
      <ContactCTA siteConfig={siteConfig} />
      <ContactForm siteConfig={siteConfig} />
    </div>
  );
}