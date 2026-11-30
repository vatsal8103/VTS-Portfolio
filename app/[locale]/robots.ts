import { MetadataRoute } from 'next';

const siteUrl = 'https://vatsalchauhan.dev';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/_next/',
        '/_vercel/',
        '/*.json$',
        '/*.xml$',
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}