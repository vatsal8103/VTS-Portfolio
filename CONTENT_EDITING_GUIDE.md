# Content Editing Guide

This guide explains how to edit and manage content for the VTS Portfolio website.

## Project Structure

Content is managed through TypeScript files in `lib/content/` and MDX files in `content/`.

### Core Content Files

| File | Purpose |
|------|---------|
| `lib/content.ts` | Main content exports and getters |
| `lib/schema.ts` | Zod schemas for type validation |
| `lib/metadata.ts` | SEO metadata generation |
| `messages/en.json` | English translations |
| `messages/hi.json` | Hindi translations |

### Content Directories

| Directory | Purpose |
|-----------|---------|
| `content/projects/` | Project case studies (MDX) |
| `content/articles/` | Blog articles (MDX) |
| `content/services/` | Service pages (MDX) |
| `public/media/` | Images, videos, album art |

---

## Editing Site Configuration

Edit `lib/content.ts` to update the `siteConfig` object:

```typescript
export const siteConfig = {
  name: 'Vatsal Chauhan',
  role: 'Full Stack Developer | AI/ML Enthusiast',
  shortBio: 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python...',
  longBio: 'I am a Computer Science and Engineering student...',
  email: 'hello@vatsalchauhan.dev',
  location: 'Raipur, India',
  timezone: 'Asia/Kolkata',
  availability: 'Open to internships, collaborations...',
  socials: {
    github: 'https://github.com/Vatsal8103',
    linkedin: 'https://linkedin.com/in/vatsalchauhan',
    leetcode: 'https://leetcode.com/vatsalchauhan',
    twitter: 'https://twitter.com/vatsalchauhan',
  },
  contactHero: {
    title: "Let's Work Together",
    subtitle: 'Have a project in mind? I\'d love to hear about it...',
  },
  aboutHero: {
    title: 'About Me',
    subtitle: 'I craft digital experiences that blend creativity with technical excellence.',
  },
  aboutBio: {
    paragraphs: [
      'First paragraph...',
      'Second paragraph...',
      'Third paragraph...',
    ],
  },
}
```

---

## Adding/Editing Projects

Projects are defined in `lib/content.ts` in the `projects` array. Each project has:

```typescript
{
  id: 'unique-id',
  slug: 'project-slug',           // URL: /work/project-slug
  title: 'Project Title',
  type: 'Web App',                // Category for filtering
  role: 'Full Stack Developer',
  client: 'Client Name',          // Optional
  year: '2024',
  description: 'Short description for cards',
  longDescription: 'Longer description for case study page',
  thumbnail: '/media/projects/thumb.jpg',
  images: [
    '/media/projects/hero.jpg',
    '/media/projects/full-bleed.jpg',
    '/media/projects/two-up-1.jpg',
    '/media/projects/two-up-2.jpg',
  ],
  technologies: ['Next.js', 'TypeScript', 'Tailwind', 'PostgreSQL'],
  link: 'https://live-demo.com',   // Optional live demo
  repo: 'https://github.com/...',  // Optional source code
  process: [                       // Optional process steps
    { title: 'Discovery', description: '...', duration: '1 week' },
    { title: 'Design', description: '...', duration: '2 weeks' },
  ],
  deliverables: ['Item 1', 'Item 2'],
  includes: ['Feature 1', 'Feature 2'],
  faq: [
    { question: 'Q?', answer: 'A.' },
  ],
}
```

### Project Images

Place images in `public/media/projects/`:
- `thumb.jpg` - Card thumbnail (4:3 aspect ratio)
- `hero.jpg` - Hero image (16:9)
- `full-bleed.jpg` - Full-width image (21:9)
- `two-up-1.jpg`, `two-up-2.jpg` - Side-by-side images (4:3)

---

## Adding/Editing Articles (Blog)

Articles are MDX files in `content/articles/`:

```mdx
---
title: 'Article Title'
date: '2024-01-15'
excerpt: 'Short description for cards and SEO'
coverImage: '/media/articles/cover.jpg'
tags: ['React', 'TypeScript', 'Performance']
readTime: '5 min read'
---

# Article Title

Your article content here with **Markdown** support.

## Heading

Content with *emphasis* and `code`.

> Quote block with line-by-line reveal animation

![Image description](/media/articles/image.jpg)

```tsx
// Code blocks with syntax highlighting
function example() {
  return 'Hello World';
}
```

<Video src="/videos/demo.mp4" />
```

### Article Fields

| Field | Required | Description |
|-------|----------|-------------|
| title | Yes | Article title |
| date | Yes | Publication date (YYYY-MM-DD) |
| excerpt | Yes | Short description |
| coverImage | Yes | Hero/cover image path |
| tags | Yes | Array of tags |
| readTime | Yes | Estimated read time |

---

## Adding/Editing Services

Services are defined in `lib/content.ts` in the `services` array:

```typescript
{
  id: 'unique-id',
  slug: 'service-slug',           // URL: /services/service-slug
  title: 'Service Title',
  category: 'Web Development',    // Category badge
  description: 'Short description for cards',
  longDescription: 'Detailed description for service page',
  icon: (                         // React component or SVG
    <svg>...</svg>
  ),
  timeline: '2-4 weeks',
  startingPrice: '$5,000',
  includes: [
    'Feature 1',
    'Feature 2',
    'Feature 3',
  ],
  process: [
    { title: 'Discovery', description: '...', duration: '1 week' },
    { title: 'Development', description: '...', duration: '2-3 weeks' },
  ],
  deliverables: ['Deliverable 1', 'Deliverable 2'],
  technologies: ['Next.js', 'React', 'Node.js'],
  faq: [
    { question: 'How long does it take?', answer: 'Typically 2-4 weeks...' },
  ],
}
```

---

## Translations (i18n)

The site supports English (`en`) and Hindi (`hi`).

### Adding New Translations

1. Edit `messages/en.json` - Add your keys and English values
2. Edit `messages/hi.json` - Add the same keys with Hindi values

```json
{
  "common": {
    "newKey": "English text",
    "anotherKey": "Another text"
  },
  "work": {
    "title": "Selected Work"
  }
}
```

### Using Translations in Components

```tsx
import { useTranslations } from 'next-intl';

function MyComponent() {
  const t = useTranslations('common');  // Namespace
  return <h1>{t('newKey')}</h1>;
}
```

---

## Media Assets

### Images

Place images in `public/media/`:
- `projects/` - Project images
- `articles/` - Article cover images
- `about/` - About page avatar
- `album-art/` - Spotify album art placeholders
- `clients/` - Client logos (SVG preferred)

### Videos

Place videos in `public/videos/`:
- `project-demo.mp4` - Project page video
- `article-demo.mp4` - Article page video

### Optimization

Images are automatically optimized by Next.js Image component. For best results:
- Use WebP/AVIF formats
- Keep original dimensions reasonable
- Provide appropriate `sizes` prop in Image components

---

## SEO Metadata

Each page generates metadata automatically. To customize:

### Per-Page Metadata

Edit the page's server component (e.g., `app/(site)/work/page.tsx`):

```typescript
export async function generateMetadata(): Promise<Metadata> {
  return generateBaseMetadata({
    title: 'Custom Title',
    description: 'Custom description for SEO',
    path: '/work',
  });
}
```

### Open Graph Images

Dynamic OG images are generated in:
- `app/opengraph-image.tsx` - Main site OG image
- `app/(site)/work/[slug]/opengraph-image.tsx` - Project OG
- `app/(site)/insights/[slug]/opengraph-image.tsx` - Article OG
- `app/(site)/services/[slug]/opengraph-image.tsx` - Service OG

---

## JSON-LD Structured Data

Structured data is automatically generated for:
- **Person** - Home page
- **WebSite** - Home page
- **ItemList** - Work, Insights, Services listing pages
- **CreativeWork** - Project detail pages
- **BlogPosting** - Article pages
- **Service** - Service detail pages
- **BreadcrumbList** - All pages

No manual editing needed - it's derived from content.

---

## Sitemap & Robots

Auto-generated at:
- `/sitemap.xml` - All routes, projects, articles, services
- `/robots.txt` - Crawl rules with sitemap reference

---

## Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm start

# Type check
npx tsc --noEmit

# Lint
npm run lint
```

---

## Content Validation

All content is validated via Zod schemas in `lib/schema.ts`. Invalid content will cause build errors.

Run type check after editing:
```bash
npx tsc --noEmit
```