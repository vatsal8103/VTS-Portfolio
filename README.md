# VTS Portfolio

A high-performance, animated portfolio website built with Next.js 15, GSAP, and modern web technologies.

## Features

- **Next.js 15 App Router** with React 19
- **GSAP 3** animations with ScrollTrigger, Flip, SplitText
- **Lenis** smooth scrolling with GSAP ticker integration
- **next-intl** i18n (English/Hindi)
- **Contentlayer2** for MDX content management
- **next/font** self-hosted fonts (Inter Tight, Bricolage Grotesque, JetBrains Mono)
- **Zod** schema validation
- **JSON-LD** structured data (Person, WebSite, CreativeWork, BlogPosting, Service, ItemList, BreadcrumbList)
- **Dynamic OG Images** with next/og (ImageResponse)
- **View Transitions API** theme toggle with circle-wipe animation
- **prefers-reduced-motion** and **prefers-color-scheme** support
- **Lighthouse targets**: Performance ≥90, Accessibility ≥95, SEO 100

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Animation | GSAP 3 (ScrollTrigger, Flip, SplitText) |
| Smooth Scroll | Lenis |
| i18n | next-intl |
| Content | Contentlayer2 (MDX) |
| Validation | Zod |
| Fonts | next/font (self-hosted) |
| Images | next/image (AVIF/WebP) |
| Deployment | Vercel |

## Getting Started

### Prerequisites

- Node.js 20+
- npm / pnpm / yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Vatsal8103/VTS-Portfolio.git
cd VTS-Portfolio

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

See [.env.example](.env.example) for all available variables. Required variables:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
NEXT_PUBLIC_SITE_NAME=Your Name
CONTACT_EMAIL=your-email@example.com
```

## Project Structure

```
├── app/                          # Next.js App Router pages
│   ├── [locale]/                # Internationalized routes
│   │   ├── (site)/              # Main site pages
│   │   │   ├── work/            # Work listing & case studies
│   │   │   ├── insights/        # Blog articles
│   │   │   ├── services/        # Services pages
│   │   │   ├── about/           # About page
│   │   │   └── contact/         # Contact form
│   │   ├── layout.tsx           # Root layout with providers
│   │   ├── page.tsx             # Home page
│   │   ├── sitemap.ts           # Dynamic sitemap
│   │   └── robots.ts            # Robots.txt
│   ├── opengraph-image.tsx      # Dynamic OG image (main)
│   └── globals.css              # Global styles & design tokens
├── components/
│   ├── layout/                  # Layout components (Header, Footer, Preloader, PageTransition)
│   ├── sections/                # Page sections (Hero, WorkPreview, AboutPreview, etc.)
│   ├── ui/                      # UI components (CustomCursor, ThemeToggle, LiveClock, etc.)
│   └── seo/                     # SEO components (JsonLdScript)
├── content/                     # MDX content (projects, articles, services)
├── hooks/                       # Custom React hooks
├── lib/                         # Utilities & configurations
│   ├── content.ts               # Content getters & site config
│   ├── schema.ts                # Zod schemas
│   ├── metadata.ts              # SEO metadata generation
│   ├── motion.ts                # GSAP easing & duration tokens
│   ├── split-text.ts            # SplitText hook
│   └── lenis.ts                 # Lenis provider & hook
├── messages/                    # i18n translations (en.json, hi.json)
├── public/                      # Static assets
│   ├── media/                   # Images, videos
│   └── fonts/                   # Self-hosted fonts (if any)
├── .env.example                 # Environment variables template
├── CONTENT_EDITING_GUIDE.md     # How to edit content
├── VERCEL_DEPLOY.md             # Vercel deployment guide
├── next.config.mjs              # Next.js configuration
├── tailwind.config.ts           # Tailwind configuration
└── tsconfig.json                # TypeScript configuration
```

## Available Scripts

```bash
# Development
npm run dev              # Start dev server with Turbopack
npm run dev:clean        # Start dev server (clean cache)

# Building
npm run build            # Production build
npm run start            # Preview production build

# Code Quality
npm run lint             # Run ESLint
npx tsc --noEmit         # TypeScript type check

# Contentlayer
npm run contentlayer:build   # Build content layer
npm run contentlayer:dev     # Watch content layer

# Utility
rtk gain               # Show token savings (if RTK installed)
```

## Content Management

### Adding Projects

Edit `lib/content.ts` → `projects` array. See [CONTENT_EDITING_GUIDE.md](CONTENT_EDITING_GUIDE.md) for full schema.

### Adding Articles

Create `.mdx` files in `content/articles/`:

```mdx
---
title: 'Article Title'
date: '2024-01-15'
excerpt: 'Short description'
coverImage: '/media/articles/cover.jpg'
tags: ['React', 'TypeScript']
readTime: '5 min read'
---

Article content...
```

### Adding Services

Edit `lib/content.ts` → `services` array. See [CONTENT_EDITING_GUIDE.md](CONTENT_EDITING_GUIDE.md) for full schema.

### Translations

Edit `messages/en.json` and `messages/hi.json` with matching keys.

## Animation & Performance

### Animation Principles

- **Transform/opacity/clip-path/filter only** - no layout-triggering properties
- **prefers-reduced-motion** respected everywhere
- **ScrollTrigger cleanup** on route changes via `useScrollTriggerCleanup` hook
- **GSAP contexts** for proper cleanup

### Performance Optimizations

- Next.js Image with AVIF/WebP, explicit sizes, blur placeholders
- Self-hosted fonts with `display: swap`, subsetting, preload
- Dynamic imports for heavy components
- ISR/SSG where appropriate
- Code splitting by route

## SEO & Structured Data

### Metadata

Per-page metadata in each page's server component:

```typescript
export async function generateMetadata(): Promise<Metadata> {
  return generateBaseMetadata({
    title: 'Page Title',
    description: 'Page description',
    path: '/page-path',
  });
}
```

### JSON-LD Types

- **Person** - Home page
- **WebSite** - Home page
- **ItemList** - Work, Insights, Services listings
- **CreativeWork** - Project detail pages
- **BlogPosting** - Article pages
- **Service** - Service detail pages
- **BreadcrumbList** - All pages

### Sitemap & Robots

Auto-generated at build time:
- `/sitemap.xml` - All routes + content
- `/robots.txt` - Crawl rules + sitemap reference

## Deployment

### Vercel (Recommended)

See [VERCEL_DEPLOY.md](VERCEL_DEPLOY.md) for complete guide.

Quick steps:
1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

### Other Platforms

The app builds to a standard Next.js output. Deploy anywhere that supports Node.js:

```bash
npm run build
npm start
```

## Lighthouse Targets

| Metric | Target |
|--------|--------|
| Performance | ≥ 90 |
| Accessibility | ≥ 95 |
| Best Practices | ≥ 90 |
| SEO | 100 |

Run audit:
```bash
npx lighthouse http://localhost:3000 --output=html --view
```

## Accessibility

- Semantic HTML5
- ARIA labels & roles
- Focus visible outlines
- Skip to content link
- Keyboard navigation (Tab, Escape, Arrow keys)
- Focus traps in modals/menus
- Reduced motion support
- Color contrast ratios
- Screen reader friendly

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT License - feel free to use as a template for your own portfolio.

## Credits

- **Fonts**: Inter Tight, Bricolage Grotesque (Google Fonts), JetBrains Mono
- **Animation**: GSAP by GreenSock
- **Smooth Scroll**: Lenis by Studio Freight
- **Icons**: Custom SVG icons
- **Inspiration**: Various portfolio sites & design systems