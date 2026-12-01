import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectCaseStudy } from '@/components/sections/ProjectCaseStudy';
import { loadAllContent } from '@/lib/content-server';
import { generateBaseMetadata } from '@/lib/metadata';
import { locales } from '@/lib/i18n';

export async function generateStaticParams() {
  const { projects } = await loadAllContent();
  return locales.flatMap((locale) =>
    projects.map((project) => ({ locale, slug: project.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await loadAllContent();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return generateBaseMetadata({ title: 'Project Not Found' });

  return generateBaseMetadata({
    title: project.title,
    description: project.description,
    path: `/work/${project.slug}`,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const { projects } = await loadAllContent();
  const sorted = [...projects].sort((a, b) => a.order - b.order);
  const currentIndex = sorted.findIndex((p) => p.slug === slug);

  if (currentIndex === -1) {
    notFound();
  }

  const project = sorted[currentIndex];
  const nextProject = sorted[(currentIndex + 1) % sorted.length];

  return <ProjectCaseStudy project={project} nextProject={nextProject} />;
}
