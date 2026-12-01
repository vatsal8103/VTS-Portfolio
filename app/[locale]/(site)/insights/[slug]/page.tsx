import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleReader } from '@/components/sections/ArticleReader';
import { loadAllContent } from '@/lib/content-server';
import { generateBaseMetadata } from '@/lib/metadata';
import { locales } from '@/lib/i18n';

export async function generateStaticParams() {
  const { articles } = await loadAllContent();
  const published = articles.filter((a) => !a.draft);
  return locales.flatMap((locale) =>
    published.map((article) => ({ locale, slug: article.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { articles } = await loadAllContent();
  const article = articles.find((a) => a.slug === slug && !a.draft);
  if (!article) return generateBaseMetadata({ title: 'Article Not Found' });

  return generateBaseMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/insights/${article.slug}`,
  });
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const { articles } = await loadAllContent();
  const published = articles.filter((a) => !a.draft);
  const currentIndex = published.findIndex((a) => a.slug === slug);

  if (currentIndex === -1) {
    notFound();
  }

  const article = published[currentIndex];
  const nextArticle = published[(currentIndex + 1) % published.length];

  return <ArticleReader article={article} nextArticle={nextArticle} />;
}
