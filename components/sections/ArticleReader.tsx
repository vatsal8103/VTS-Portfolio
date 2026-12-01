'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/i18n';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { ArticleFrontmatter } from '@/lib/schema';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface ArticleReaderProps {
  article: ArticleFrontmatter;
  nextArticle?: ArticleFrontmatter;
}

const articleBodies: Record<string, { heading: string; body: string }[]> = {
  'nextjs-15-react-19-getting-started': [
    {
      heading: 'Server-First Architecture with App Router',
      body: 'Next.js 15 refines the mental model around server components, async request APIs, and granular caching control. By keeping data-loading boundaries strictly on the server, client bundles stay lean while maintaining instant hydration for interactive motion layers.',
    },
    {
      heading: 'React 19 Ergonomics & Optimistic UI',
      body: 'React 19 brings smoother form actions, ref-as-prop ergonomics, and concurrent rendering stability. Pairing Server Components for structured metadata with focused Client Components lets animations run unhindered on the GPU.',
    },
    {
      heading: 'Practical Production Checklist',
      body: 'Always guard client-only animation libraries behind window/reduced-motion checks, keep route parameters awaited cleanly in async layouts, and leverage localized routing to serve multilingual pages without extra client redirects.',
    },
  ],
  'building-ai-applications-python': [
    {
      heading: 'Designing Clean Python ML Services',
      body: 'Production AI applications thrive on clear separation between model inference and web presentation. Exposing FastAPI endpoints with strict Pydantic schemas keeps latency predictable and decouples heavy Python environments from Next.js frontends.',
    },
    {
      heading: 'Multimodal & Vision-Based Workflows',
      body: 'Whether processing satellite scenes or user assessment vectors, deterministic preprocessing and structured JSON outputs turn experimental notebooks into resilient user-facing features.',
    },
    {
      heading: 'From Prototype to Deployed Product',
      body: 'Containerizing inference workers, validating payloads on both boundaries, and presenting confidence/metrics transparently in the UI ensures end-users trust the insights generated.',
    },
  ],
  'optimizing-performance-gsap-lenis': [
    {
      heading: 'Syncing Lenis & GSAP Ticker',
      body: 'Driving Lenis directly inside gsap.ticker with lagSmoothing(0) ensures scroll interpolation and ScrollTrigger pin calculations share the exact same animation frame, preventing jitter between smooth wheel momentum and scrubbed timelines.',
    },
    {
      heading: 'Avoiding Layout Thrashing & Compositor Traps',
      body: 'Animate only GPU-friendly properties like transform, opacity, and clip-path. Never leave CSS transition-transform utilities active on elements whose transform is scrubbed by ScrollTrigger—doing so forces the browser to restart transitions on every single scroll pixel.',
    },
    {
      heading: 'Bidirectional Storytelling',
      body: 'Use scrubbed timelines and reversible toggleActions so users can fluidly scrub backward and forward through poster tracks, word highlights, and masked reveals without losing visual continuity.',
    },
  ],
};

export function ArticleReader({ article, nextArticle }: ArticleReaderProps) {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);

  const sections = articleBodies[article.slug] || [
    { heading: 'Overview', body: article.excerpt },
  ];

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ar-stagger',
        { y: 36, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'expo.out' }
      );

      if (coverRef.current) {
        gsap.fromTo(
          coverRef.current,
          { scale: 0.95, opacity: 0.2, clipPath: 'inset(12% 0% 12% 0% round 24px)' },
          {
            scale: 1,
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 24px)',
            duration: 1.1,
            ease: 'expo.out',
          }
        );
      }

      gsap.utils.toArray<HTMLElement>('[data-ar-block]').forEach((block) => {
        gsap.fromTo(
          block,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: block,
              start: 'top 88%',
              end: 'bottom 10%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotion, article.slug]);

  return (
    <article ref={rootRef} className="pt-28 lg:pt-36 pb-24 section-warm-glow" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="container-portfolio max-w-4xl mx-auto">
        <div className="ar-stagger mb-8">
          <Link
            href="/insights"
            data-cursor="link"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-full surface-tinted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            style={{ color: 'var(--ink-2)' }}
          >
            <span>←</span>
            <span>All Insights</span>
          </Link>
        </div>

        <div className="ar-stagger flex flex-wrap items-center gap-3 mb-4">
          <time className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
            {new Date(article.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </time>
          {article.readTime && (
            <span className="font-mono text-xs" style={{ color: 'var(--ink-2)' }}>
              • {article.readTime}
            </span>
          )}
        </div>

        <h1
          className="ar-stagger text-h2 font-semibold leading-[1.05] mb-6"
          style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
        >
          {article.title}
        </h1>

        <p className="ar-stagger text-lg sm:text-xl leading-relaxed mb-6" style={{ color: 'var(--ink-2)' }}>
          {article.excerpt}
        </p>

        <div className="ar-stagger flex flex-wrap gap-2 mb-10">
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono text-xs uppercase tracking-wider px-3 py-1 rounded-full"
              style={{
                backgroundColor: 'rgba(255, 90, 54, 0.14)',
                color: 'var(--accent)',
                border: '1px solid rgba(255, 90, 54, 0.3)',
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {article.coverImage && (
          <div
            ref={coverRef}
            className="relative aspect-[16/9] w-full rounded-[24px] overflow-hidden mb-14 border"
            style={{ borderColor: 'var(--line)', backgroundColor: 'var(--bg-2)' }}
          >
            <Image
              src={article.coverImage}
              alt={article.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        )}

        <div className="space-y-8 mb-20">
          {sections.map((sec, idx) => (
            <section
              key={idx}
              data-ar-block
              className="p-6 sm:p-8 rounded-[20px] surface-tinted"
            >
              <span className="font-mono text-xs text-[var(--accent)] block mb-2">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <h2 className="text-h3 font-medium mb-3" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
                {sec.heading}
              </h2>
              <p className="text-body leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        {nextArticle && (
          <div className="pt-12 border-t" style={{ borderColor: 'var(--line)' }}>
            <span className="font-mono text-xs uppercase tracking-widest block mb-4" style={{ color: 'var(--accent)' }}>
              Up Next
            </span>
            <Link
              href={`/insights/${nextArticle.slug}`}
              data-cursor="view"
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-[20px] surface-tinted transition-colors hover:border-[var(--accent)]"
            >
              <div>
                <p className="font-mono text-xs uppercase tracking-wider mb-1 text-[var(--accent)]">
                  {nextArticle.readTime || 'Article'}
                </p>
                <h3 className="text-xl sm:text-2xl font-medium group-hover:text-[var(--accent)] transition-colors" style={{ color: 'var(--ink)' }}>
                  {nextArticle.title}
                </h3>
              </div>
              <span className="font-mono text-sm text-[var(--accent)] shrink-0">Read →</span>
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
