import type { Metadata, Viewport } from 'next';
import { getSiteConfig, getProjects, getProjectBySlug, getArticles, getArticleBySlug, getServices, getServiceBySlug } from './content';
import type { SiteConfig } from './schema';
import { locales, defaultLocale, type Locale } from '@/lib/i18n';

const siteUrl = 'https://vatsalchauhan.dev';

interface BaseMetadataOptions {
  title?: string;
  description?: string;
  path?: string;
  locale?: Locale;
  noIndex?: boolean;
  noFollow?: boolean;
}

interface OpenGraphOptions {
  type?: 'website' | 'article';
  title?: string;
  description?: string;
  image?: string;
  images?: Array<{ url: string; width: number; height: number; alt: string }>;
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  tags?: string[];
  path?: string;
}

/**
 * Generate base metadata with defaults
 */
export function generateBaseMetadata(options: BaseMetadataOptions = {}): Metadata {
  const siteConfig = getSiteConfig();
  const locale = options.locale || defaultLocale;
  const url = `${siteUrl}${options.path || ''}`;

  const title = options.title
    ? { default: options.title, template: '%s | Vatsal Chauhan' }
    : { default: 'Vatsal Chauhan | Full Stack Developer & AI/ML Enthusiast', template: '%s | Vatsal Chauhan' };

  const description = options.description || siteConfig?.shortBio || 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.';

  const metadata: Metadata = {
    title,
    description,
    keywords: ['Full Stack Developer', 'React', 'Next.js', 'Node.js', 'Python', 'AI/ML', 'Machine Learning', 'TypeScript'],
    authors: [{ name: siteConfig?.name || 'Vatsal Chauhan' }],
    creator: siteConfig?.name || 'Vatsal Chauhan',
    publisher: siteConfig?.name || 'Vatsal Chauhan',
    robots: {
      index: !options.noIndex,
      follow: !options.noFollow,
      googleBot: {
        index: !options.noIndex,
        follow: !options.noFollow,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: generateOpenGraph({
      type: 'website',
      title: options.title,
      description,
      image: '/og-image.jpg',
    }),
    twitter: generateTwitterCard({
      title: options.title,
      description,
      image: '/og-image.jpg',
    }),
    alternates: {
      canonical: url,
      languages: generateHreflang(url, locale),
    },
    verification: {
      google: 'google-site-verification-code',
    },
  };

  return metadata;
}

/**
 * Generate OpenGraph metadata
 */
export function generateOpenGraph(options: OpenGraphOptions = {}): Metadata['openGraph'] {
  const siteConfig = getSiteConfig();
  const images = options.images || [{
    url: options.image || '/og-image.jpg',
    width: 1200,
    height: 630,
    alt: options.title || 'Vatsal Chauhan Portfolio',
  }];

  return {
    type: options.type || 'website',
    locale: 'en_US',
    url: options.path ? `${siteUrl}${options.path}` : siteUrl,
    siteName: 'Vatsal Chauhan Portfolio',
    title: options.title || 'Vatsal Chauhan | Full Stack Developer & AI/ML Enthusiast',
    description: options.description || siteConfig?.shortBio || 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.',
    images,
    ...(options.type === 'article' && {
      publishedTime: options.publishedTime,
      modifiedTime: options.modifiedTime,
      authors: options.authors,
      tags: options.tags,
    }),
  };
}

/**
 * Generate Twitter Card metadata
 */
export function generateTwitterCard(options: { title?: string; description?: string; image?: string } = {}) {
  return {
    card: 'summary_large_image',
    title: options.title || 'Vatsal Chauhan | Full Stack Developer & AI/ML Enthusiast',
    description: options.description || 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.',
    images: [options.image || '/og-image.jpg'],
    creator: '@vatsalchauhan',
  };
}

/**
 * Generate hreflang alternates for all locales
 */
export function generateHreflang(baseUrl: string, currentLocale: Locale) {
  const hreflang: Record<string, string> = {};

  locales.forEach((locale) => {
    const path = baseUrl.replace(siteUrl, '');
    const localizedPath = path.startsWith(`/${currentLocale}`)
      ? path.replace(`/${currentLocale}`, `/${locale}`)
      : `/${locale}${path}`;
    hreflang[locale] = `${siteUrl}${localizedPath}`;
  });

  hreflang['x-default'] = `${siteUrl}/${defaultLocale}`;

  return hreflang;
}

/**
 * Generate JSON-LD Person schema
 */
export function generatePersonJsonLd(siteConfig?: SiteConfig) {
  // If siteConfig not provided, try to get it from cache (for backward compatibility)
  const config = siteConfig || getSiteConfig();

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: config?.name || 'Vatsal Chauhan',
    url: siteUrl,
    image: `${siteUrl}/og-image.jpg`,
    sameAs: [
      config?.socials?.github,
      config?.socials?.linkedin,
      config?.socials?.leetcode,
    ].filter(Boolean),
    jobTitle: config?.role || 'Full Stack Developer',
    worksFor: {
      '@type': 'Organization',
      name: 'Freelance',
    },
    knowsAbout: [
      'React.js',
      'Next.js',
      'Node.js',
      'TypeScript',
      'Python',
      'Machine Learning',
      'AI/ML',
      'Full Stack Development',
      'Web Development',
    ],
    email: config?.email,
  };
}

/**
 * Generate JSON-LD WebSite schema
 */
export function generateWebSiteJsonLd(siteConfig?: SiteConfig) {
  // If siteConfig not provided, try to get it from cache (for backward compatibility)
  const config = siteConfig || getSiteConfig();

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: config?.name ? `${config.name} Portfolio` : 'Vatsal Chauhan Portfolio',
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * Generate JSON-LD Project schema for work pages
 */
export function generateProjectJsonLd(slug: string) {
  const project = getProjectBySlug(slug);
  const siteConfig = getSiteConfig();

  if (!project) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.description,
    url: `${siteUrl}/work/${slug}`,
    image: project.thumbnail ? `${siteUrl}${project.thumbnail}` : undefined,
    creator: {
      '@type': 'Person',
      name: siteConfig?.name || 'Vatsal Chauhan',
    },
    dateCreated: project.year ? new Date(project.year).toISOString() : undefined,
    keywords: project.technologies?.join(', '),
    genre: project.type,
    ...(project.link && { exampleOfWork: project.link }),
    ...(project.repo && { codeRepository: project.repo }),
  };
}

/**
 * Generate JSON-LD Article schema for insights pages
 */
export function generateArticleJsonLd(slug: string) {
  const article = getArticleBySlug(slug);
  const siteConfig = getSiteConfig();

  if (!article) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    image: article.coverImage ? `${siteUrl}${article.coverImage}` : undefined,
    datePublished: article.date,
    dateModified: article.date,
    author: {
      '@type': 'Person',
      name: siteConfig?.name || 'Vatsal Chauhan',
      url: siteUrl,
    },
    publisher: {
      '@type': 'Person',
      name: siteConfig?.name || 'Vatsal Chauhan',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}/insights/${slug}`,
    },
    articleSection: article.tags?.[0],
    keywords: article.tags?.join(', '),
    wordCount: article.readTime ? parseInt(article.readTime) * 200 : undefined,
  };
}

/**
 * Generate JSON-LD Service schema for services pages
 */
export function generateServiceJsonLd(slug: string) {
  const service = getServiceBySlug(slug);
  const siteConfig = getSiteConfig();

  if (!service) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.description,
    url: `${siteUrl}/services/${slug}`,
    provider: {
      '@type': 'Person',
      name: siteConfig?.name || 'Vatsal Chauhan',
      url: siteUrl,
    },
    areaServed: 'Worldwide',
    serviceType: service.category,
    ...(service.startingPrice && {
      offers: {
        '@type': 'Offer',
        name: service.title,
        description: service.description,
        price: service.startingPrice.replace(/[^\d.]/g, ''),
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
    }),
  };
}

/**
 * Generate JSON-LD BreadcrumbList schema
 */
export function generateBreadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${siteUrl}${item.url}`,
    })),
  };
}

/**
 * Generate viewport metadata
 */
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F4F1EA' },
    { media: '(prefers-color-scheme: dark)', color: '#0D0D0C' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};