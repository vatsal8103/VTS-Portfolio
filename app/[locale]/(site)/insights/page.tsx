import { Metadata } from 'next';
import { InsightsPreview } from '@/components/sections/InsightsPreview';
import { loadAllContent } from '@/lib/content-server';
import { generateBaseMetadata, generateArticleJsonLd } from '@/lib/metadata';
import { JsonLdScript } from '@/components/seo/JsonLd';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { articles } = await loadAllContent();
  const publishedArticles = articles.filter(a => !a.draft);
  return generateBaseMetadata({
    title: 'Insights',
    description: 'Articles and insights on web development, AI/ML, and technology.',
    path: '/insights',
  });
}

export default async function InsightsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { articles, site } = await loadAllContent();
  const locale = (await params).locale;
  const publishedArticles = articles.filter(a => !a.draft);

  return (
    <>
      <JsonLdScript
        data={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'Insights',
          description: 'Articles and insights on web development, AI/ML, and technology.',
          url: 'https://vatsalchauhan.dev/insights',
          blogPosts: publishedArticles.map(article => generateArticleJsonLd(article.slug)).filter(Boolean),
        }}
        id="json-ld-blog"
      />
      <div className="pt-16">
        <InsightsPreview articles={publishedArticles} />
      </div>
    </>
  );
}