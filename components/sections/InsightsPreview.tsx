'use client';

import { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/i18n';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTranslations } from 'next-intl';
import type { ArticleFrontmatter } from '@/lib/schema';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function getArticleRotation(slug: string): number {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = slug.charCodeAt(i) + ((hash << 5) - hash);
  }
  return (hash % 9) - 4;
}

interface ArticleRowProps {
  article: ArticleFrontmatter;
  isActive: boolean;
  onActivate: () => void;
}

function ArticleRow({ article, isActive, onActivate }: ArticleRowProps) {
  const formatDate = (dateStr: string): string => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <Link
      href={`/insights/${article.slug}`}
      className="group flex flex-col gap-3 p-5 sm:p-6 rounded-[18px] transition-all duration-300 ease-out hover:translate-x-2"
      style={{
        background: isActive
          ? 'linear-gradient(135deg, rgba(255, 90, 54, 0.12) 0%, var(--bg-2) 70%)'
          : 'transparent',
        border: isActive ? '1px solid rgba(255, 90, 54, 0.35)' : '1px solid var(--line)',
      }}
      onMouseEnter={onActivate}
      onFocus={onActivate}
      data-cursor="view"
      data-article-row
    >
      <div className="flex items-baseline gap-3">
        <time className="font-mono text-xs uppercase tracking-wider whitespace-nowrap shrink-0 text-[var(--accent)]">
          {formatDate(article.date)}
        </time>
        <h3
          className="text-h3 font-medium leading-[1.1] flex-1 min-w-0 transition-colors duration-300"
          style={{
            color: isActive ? 'var(--accent)' : 'var(--ink)',
            fontFamily: 'var(--font-display)',
          }}
        >
          {article.title}
        </h3>
      </div>

      <p className="text-body leading-relaxed line-clamp-2" style={{ color: 'var(--ink-2)' }}>
        {article.excerpt}
      </p>

      <div className="flex items-center gap-2 flex-wrap">
        {article.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="font-mono text-xs uppercase tracking-wider px-2.5 py-0.5 rounded-full"
            style={{
              backgroundColor: 'rgba(255, 90, 54, 0.14)',
              color: 'var(--accent)',
              border: '1px solid rgba(255, 90, 54, 0.3)',
            }}
          >
            {tag}
          </span>
        ))}
        {article.readTime && (
          <span className="font-mono text-xs ml-1" style={{ color: 'var(--ink-2)' }}>
            {article.readTime}
          </span>
        )}
      </div>
    </Link>
  );
}

interface InsightsPreviewProps {
  articles: ArticleFrontmatter[];
}

export function InsightsPreview({ articles }: InsightsPreviewProps) {
  const reducedMotion = useReducedMotion();
  const t = useTranslations();

  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const posterWrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const handleActivate = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const handlePosterMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || !posterWrapRef.current) return;
      const rect = posterWrapRef.current.getBoundingClientRect();
      const rx = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * -12;
      const ry = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 14;
      gsap.to(posterWrapRef.current, {
        rotationX: rx,
        rotationY: ry,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    },
    [reducedMotion]
  );

  const handlePosterLeave = useCallback(() => {
    if (reducedMotion || !posterWrapRef.current) return;
    gsap.to(posterWrapRef.current, {
      rotationX: 0,
      rotationY: 0,
      duration: 0.7,
      ease: 'elastic.out(1, 0.5)',
      overwrite: 'auto',
    });
  }, [reducedMotion]);

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 90%',
              end: 'bottom 10%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      }

      if (posterWrapRef.current) {
        gsap.fromTo(
          posterWrapRef.current,
          { y: 90, scale: 0.88, opacity: 0.1, clipPath: 'inset(18% 0% 0% 0% round 20px)' },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 20px)',
            ease: 'none',
            scrollTrigger: {
              trigger: posterWrapRef.current,
              start: 'top 95%',
              end: 'top 40%',
              scrub: 0.7,
            },
          }
        );
      }

      const rows = listRef.current?.querySelectorAll('[data-article-row]');
      if (rows && rows.length > 0) {
        gsap.fromTo(
          rows,
          { y: 48, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: listRef.current,
              start: 'top 86%',
              end: 'bottom 10%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [articles.length, reducedMotion]);

  const stackArticles = articles.slice(0, 5);

  if (articles.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      id="insights"
      className="py-24 lg:py-32 border-t section-warm-glow bg-translucent"
      style={{ borderColor: 'var(--line)' }}
      aria-labelledby="insights-heading"
    >
      <div className="container-portfolio w-full">
        <div ref={headerRef} className="mb-12 lg:mb-16">
          <span className="font-mono text-xs uppercase tracking-widest mb-3 block" style={{ color: 'var(--accent)' }}>
            {t('insights.title')}
          </span>
          <h2 id="insights-heading" className="text-h2 font-medium leading-[1.1] max-w-3xl" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
            {t('insights.subtitle')}
          </h2>
        </div>

        <div className="grid lg:grid-cols-[40%_1fr] gap-12 lg:gap-16">
          <div className="hidden lg:block" style={{ perspective: '1200px' }}>
            <div
              ref={posterWrapRef}
              onPointerMove={handlePosterMove}
              onPointerLeave={handlePosterLeave}
              className="sticky top-[18vh] w-full"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div
                className="relative aspect-[4/5] w-full rounded-[20px] overflow-hidden border"
                style={{
                  borderColor: 'rgba(255, 90, 54, 0.32)',
                  boxShadow: '0 24px 60px -18px rgba(255, 90, 54, 0.22)',
                }}
              >
                <div className="absolute top-4 left-4 z-20 pointer-events-none px-3 py-1 rounded-full font-mono text-[11px] uppercase tracking-widest bg-black/55 border border-[rgba(255,90,54,0.45)] text-[#FAF5EE]">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(stackArticles.length).padStart(2, '0')}
                </div>
                {stackArticles.map((article, index) => {
                  const rotation = getArticleRotation(article.slug);
                  const isActive = index === activeIndex;

                  return (
                    <Link
                      key={article.slug}
                      href={`/insights/${article.slug}`}
                      className="absolute inset-0 block rounded-[20px] overflow-hidden transition-all duration-500 ease-out"
                      style={{
                        zIndex: isActive ? 10 : 9 - index,
                        opacity: isActive ? 1 : 0,
                        transform: isActive ? 'rotate(0deg) scale(1)' : `rotate(${rotation}deg) scale(0.94)`,
                        pointerEvents: isActive ? 'auto' : 'none',
                      }}
                      data-cursor="view"
                    >
                      {article.coverImage ? (
                        <Image
                          src={article.coverImage}
                          alt={article.title}
                          fill
                          sizes="40vw"
                          className="object-cover"
                          loading={index === 0 ? 'eager' : 'lazy'}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: 'var(--bg-2)', color: 'var(--ink-3)' }}>
                          {article.title}
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <div ref={listRef} className="space-y-4">
            {stackArticles.map((article, index) => (
              <ArticleRow
                key={article.slug}
                article={article}
                isActive={index === activeIndex}
                onActivate={() => handleActivate(index)}
              />
            ))}
          </div>
        </div>

        <div className="lg:hidden mt-10 space-y-10">
          {articles.map((article) => (
            <Link
              key={article.slug}
              href={`/insights/${article.slug}`}
              className="block group p-4 rounded-[20px] surface-tinted"
              data-cursor="view"
            >
              {article.coverImage && (
                <div className="relative aspect-video rounded-[14px] overflow-hidden mb-4" style={{ backgroundColor: 'var(--bg-2)' }}>
                  <Image
                    src={article.coverImage}
                    alt={article.title}
                    fill
                    sizes="100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
              )}
              <div className="space-y-2">
                <div className="flex items-baseline gap-3">
                  <time className="font-mono text-xs uppercase tracking-wider whitespace-nowrap shrink-0 text-[var(--accent)]">
                    {new Date(article.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </time>
                  <h3 className="text-h3 font-medium leading-[1.1]" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
                    {article.title}
                  </h3>
                </div>
                <p className="text-body leading-relaxed line-clamp-2" style={{ color: 'var(--ink-2)' }}>
                  {article.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
