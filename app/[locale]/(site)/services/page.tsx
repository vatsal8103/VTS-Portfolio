import { Metadata } from 'next';
import { ServicesShowcase } from '@/components/sections/ServicesShowcase';
import { ContactCTA } from '@/components/sections/ContactCTA';
import { loadAllContent } from '@/lib/content-server';
import { generateBaseMetadata } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  return generateBaseMetadata({
    title: 'Services',
    description: 'Full-stack web engineering, AI/ML system integration, and kinetic frontend craftsmanship.',
    path: '/services',
  });
}

export default async function ServicesPage() {
  const { services, site } = await loadAllContent();

  return (
    <>
      <ServicesShowcase services={services} />
      <ContactCTA siteConfig={site} />
    </>
  );
}
