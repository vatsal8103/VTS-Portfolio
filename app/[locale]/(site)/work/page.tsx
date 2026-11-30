import { Metadata } from 'next';
import { WorkPreview } from '@/components/sections/WorkPreview';
import { loadAllContent } from '@/lib/content-server';
import { generateBaseMetadata, generateProjectJsonLd } from '@/lib/metadata';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { notFound } from 'next/navigation';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { projects } = await loadAllContent();
  return generateBaseMetadata({
    title: 'Work',
    description: 'Explore my projects and case studies showcasing full-stack development, AI/ML applications, and frontend development.',
    path: '/work',
  });
}

export default async function WorkPage({ params }: { params: Promise<{ locale: string }> }) {
  const { projects, site } = await loadAllContent();
  const locale = (await params).locale;

  return (
    <>
      <JsonLdScript
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Projects',
          itemListElement: projects.map((project, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: generateProjectJsonLd(project.slug),
          })),
        }}
        id="json-ld-projects"
      />
      <WorkPreview projects={projects} siteConfig={site} />
    </>
  );
}