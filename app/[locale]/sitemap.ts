import { MetadataRoute } from 'next';
import { getProjects, getArticles, getServices } from '@/lib/content';
import { locales, defaultLocale } from '@/lib/i18n';

const siteUrl = 'https://vatsalchauhan.dev';

export default function sitemap(): MetadataRoute.Sitemap {
  const projects = getProjects();
  const articles = getArticles();
  const services = getServices();

  const staticRoutes = [
    '',
    '/work',
    '/insights',
    '/about',
    '/contact',
    '/services',
    '/resume',
    '/privacy',
    '/cookies',
    '/terms',
  ];

  const sitemapEntries: MetadataRoute.Sitemap = [];

  // Add static routes for all locales
  locales.forEach((locale) => {
    staticRoutes.forEach((route) => {
      sitemapEntries.push({
        url: `${siteUrl}/${locale}${route}`,
        lastModified: new Date(),
        changeFrequency: route === '' ? 'weekly' : 'monthly',
        priority: route === '' ? 1.0 : 0.8,
        alternates: {
          languages: generateAlternates(route),
        },
      });
    });
  });

  // Add project routes for all locales
  locales.forEach((locale) => {
    projects.forEach((project) => {
      sitemapEntries.push({
        url: `${siteUrl}/${locale}/work/${project.slug}`,
        lastModified: project.year ? new Date(project.year) : new Date(),
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: {
          languages: generateAlternates(`/work/${project.slug}`),
        },
      });
    });
  });

  // Add article routes for all locales
  locales.forEach((locale) => {
    articles.forEach((article) => {
      sitemapEntries.push({
        url: `${siteUrl}/${locale}/insights/${article.slug}`,
        lastModified: new Date(article.date),
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: {
          languages: generateAlternates(`/insights/${article.slug}`),
        },
      });
    });
  });

  // Add service routes for all locales
  locales.forEach((locale) => {
    services.forEach((service) => {
      sitemapEntries.push({
        url: `${siteUrl}/${locale}/services/${service.slug}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: {
          languages: generateAlternates(`/services/${service.slug}`),
        },
      });
    });
  });

  return sitemapEntries;
}

function generateAlternates(path: string): Record<string, string> {
  const alternates: Record<string, string> = {};
  locales.forEach((locale) => {
    alternates[locale] = `${siteUrl}/${locale}${path}`;
  });
  alternates['x-default'] = `${siteUrl}/${defaultLocale}${path}`;
  return alternates;
}