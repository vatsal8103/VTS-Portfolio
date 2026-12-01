import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ServiceDetailView } from '@/components/sections/ServicesShowcase';
import { loadAllContent } from '@/lib/content-server';
import { generateBaseMetadata } from '@/lib/metadata';
import { locales } from '@/lib/i18n';

export async function generateStaticParams() {
  const { services } = await loadAllContent();
  return locales.flatMap((locale) =>
    services.map((service) => ({ locale, slug: service.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { services } = await loadAllContent();
  const service = services.find((s) => s.slug === slug);
  if (!service) return generateBaseMetadata({ title: 'Service Not Found' });

  return generateBaseMetadata({
    title: service.title,
    description: service.description,
    path: `/services/${service.slug}`,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const { services } = await loadAllContent();
  const service = services.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  return <ServiceDetailView service={service} />;
}
