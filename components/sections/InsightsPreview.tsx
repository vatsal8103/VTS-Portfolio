'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { getArticles } from '@/lib/content';
import { useTranslations } from 'next-intl';
import { motionTokens, getEase } from '@/lib/motion';
import Image from 'next/image';

gsap.registerPlugin(ScrollTrigger);

// Deterministic pseudo-random rotation based on article slug
function getArticleRotation(slug: string): number {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = slug.charCodeAt(i) + ((hash << 5) - hash);
  }
  // Map to -6 to 6 degrees
  return ((hash % 13) - 6);
}

interface ArticleRowProps {
  article: {
    slug: string;
    title: string;
    date: string;
    excerpt: string;
    coverImage?: string;
    tags: string[];
    readTime?: string;
  };
  index: number;
  isActive: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
}

function ArticleRow({ article, index, isActive, onActivate, onDeactivate }: ArticleRowProps) {
  const reducedMotion = useReducedMotion();
  const rowRef = useRef<HTMLAnchorElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [prefersFinePointer, setPrefersFinePointer] = useState(false);

  // Check for fine pointer (mouse) vs touch
  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: fine)');
    setPrefersFinePointer(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersFinePointer(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Format date as "Oct 7"
  const formatDate = (dateStr: string): string => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // Handle mouse enter
  const handleMouseEnter = useCallback(() => {
    onActivate();
  }, [onActivate]);

  // Handle mouse leave
  const handleMouseLeave = useCallback(() => {
    // Don't deactivate on mouse leave - keep last active
    // Only deactivate if we're not the active one and not focused
  }, []);

  // Handle focus
  const handleFocus = useCallback(() => {
    setIsFocused(true);
    onActivate();
  }, [onActivate]);

  // Handle blur
  const handleBlur = useCallback(() => {
    setIsFocused(false);
    // Don't deactivate on blur - keep last active
  }, []);

  // Hover/focus animation for row
  useEffect(() => {
    if (reducedMotion) return;
    if (!rowRef.current || !titleRef.current) return;

    if (isActive || isFocused) {
      const ctx = gsap.context(() => {
        gsap.to(rowRef.current, {
          x: 10,
          duration: 0.4,
          ease: getEase('soft', false),
        });
        gsap.to(titleRef.current, {
          color: 'var(--accent)',
          duration: 0.4,
          ease: getEase('soft', false),
        });
      }, rowRef);
      return () => ctx.revert();
    } else {
      const ctx = gsap.context(() => {
        gsap.to(rowRef.current, {
          x: 0,
          duration: 0.4,
          ease: getEase('soft', false),
        });
        gsap.to(titleRef.current, {
          color: 'var(--ink)',
          duration: 0.4,
          ease: getEase('soft', false),
        });
      }, rowRef);
      return () => ctx.revert();
    }
  }, [isActive, isFocused, reducedMotion]);

  return (
    <Link
      ref={rowRef}
      href={`/insights/${article.slug}`}
      className="group flex flex-col gap-3 py-4 cursor-pointer"
      style={{ willChange: 'transform, opacity' }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      data-cursor="view"
      data-article-slug={article.slug}
    >
      <div className="flex items-baseline gap-3">
        {/* Mono date */}
        <time className="font-mono text-xs uppercase tracking-wider whitespace-nowrap shrink-0" style={{ color: 'var(--ink-3)' }}>
          {formatDate(article.date)}
        </time>
        {/* Title (--fs-h3) */}
        <h3
          ref={titleRef}
          className="text-h3 font-medium leading-[1.1] flex-1 min-w-0 transition-colors duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            color: isActive || isFocused ? 'var(--accent)' : 'var(--ink)',
            fontFamily: 'var(--font-display)',
          }}
        >
          {article.title}
        </h3>
      </div>

      {/* Excerpt (--ink-2, 2 lines clamp) */}
      <p className="text-body leading-relaxed line-clamp-2" style={{ color: 'var(--ink-2)' }}>
        {article.excerpt}
      </p>

      {/* Meta pills: tag, read time */}
      <div className="flex items-center gap-2 flex-wrap">
        {article.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="font-mono text-xs uppercase tracking-wider px-2 py-1 rounded-pill"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            {tag}
          </span>
        ))}
        {article.readTime && (
          <span className="font-mono text-xs" style={{ color: 'var(--ink-2)' }}>
            {article.readTime}
          </span>
        )}
      </div>
    </Link>
  );
}

export function InsightsPreview() {
  const reducedMotion = useReducedMotion();
  const t = useTranslations('common');
  const articles = getArticles();

  const [activeIndex, setActiveIndex] = useState(0);
  const [lastHoveredIndex, setLastHoveredIndex] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Handle article activation
  const handleActivate = useCallback((index: number) => {
    setActiveIndex(index);
    setLastHoveredIndex(index);
  }, []);

  // Handle pointer leave from list - keep last active
  const handleListPointerLeave = useCallback(() => {
    // Keep the last active image - do nothing
  }, []);

  // Entry animation for article rows
  useEffect(() => {
    if (reducedMotion) return;
    if (!listRef.current) return;

    const ctx = gsap.context(() => {
      const rowElements = listRef.current?.querySelectorAll('[data-article-slug]');
      if (!rowElements || rowElements.length === 0) return;

      gsap.set(rowElements, { y: 30, opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: listRef.current,
          start: 'top 85%',
          once: true,
        },
      });

      tl.to(rowElements, {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.08,
        ease: getEase('outExpo', false),
      });

      return () => tl.kill();
    }, listRef);

    return () => ctx.revert();
  }, [articles.length, reducedMotion]);

  // Get first 5 articles for the stack
  const stackArticles = articles.slice(0, 5);

  if (articles.length === 0) {
    return (
      <section
        ref={sectionRef}
        id="insights"
        className="py-20 lg:py-32"
        style={{ backgroundColor: 'var(--bg)' }}
        aria-labelledby="insights-heading"
      >
        <div className="container-portfolio w-full text-center py-20">
          <span className="font-mono text-xs uppercase tracking-wider mb-4 block" style={{ color: 'var(--accent)' }}>
            {t('insights.title')}
          </span>
          <h2 id="insights-heading" className="text-h2 font-medium leading-[1.0] mb-6" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
            {t('insights.subtitle')}
          </h2>
          <p className="text-body max-w-2xl mx-auto mb-10" style={{ color: 'var(--ink-2)' }}>
            {t('insights.noArticles')}
          </p>
          <Link
            href="/insights"
            data-cursor="link"
            className="inline-flex items-center gap-2 text-sm font-medium uppercase tracking-wider"
            style={{ color: 'var(--ink-2)' }}
          >
            <span className="relative overflow-hidden">
              <span className="block transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-[-100%]">
                {t('common.readMore')}
              </span>
              <span className="absolute top-full left-0 block transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)]">
                {t('common.readMore')}
              </span>
            </span>
            <svg
              className="w-4 h-4 transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[6px]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4-4 4m-6-12l4 4-4 4" />
            </svg>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="insights"
      className="py-20 lg:py-32"
      style={{ backgroundColor: 'var(--bg)' }}
      aria-labelledby="insights-heading"
    >
      <div className="container-portfolio w-full">
        {/* Header */}
        <div className="mb-12 lg:mb-16">
          <span className="font-mono text-xs uppercase tracking-wider mb-4 block" style={{ color: 'var(--accent)' }}>
            {t('insights.title')}
          </span>
          <h2 id="insights-heading" className="text-h2 font-medium leading-[1.1] max-w-3xl" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
            {t('insights.subtitle')}
          </h2>
        </div>

        {/* Two-column desktop: left sticky image stack, right article list */}
        <div className="grid lg:grid-cols-[40%_1fr] gap-12 lg:gap-16">
          {/* Left: Sticky Image Stack */}
          <div className="hidden lg:block">
            <div
              className="sticky"
              style={{
                top: '20vh',
                height: 'auto',
                position: 'sticky',
                width: '100%',
              }}
            >
              <div
                className="relative"
                style={{
                  aspectRatio: '4/5',
                  width: '100%',
                  maxWidth: '100%',
                }}
              >
                {stackArticles.map((article, index) => {
                  const rotation = getArticleRotation(article.slug);
                  const isActive = index === activeIndex;

                  return (
                    <Link
                      key={article.slug}
                      href={`/insights/${article.slug}`}
                      className="absolute inset-0 block"
                      style={{
                        zIndex: isActive ? 10 : 9 - index,
                        opacity: isActive ? 1 : 0,
                        transform: isActive
                          ? 'rotate(0deg) scale(1)'
                          : `rotate(${rotation}deg) scale(0.94)`,
                        transformOrigin: 'center center',
                        transition: `all 0.7s ${getEase('outExpo', false)}`,
                        clipPath: isActive ? 'inset(0)' : 'inset(100% 0 0 0)',
                      }}
                      data-cursor="view"
                    >
                      {article.coverImage ? (
                        <Image
                          src={article.coverImage}
                          alt=""
                          fill
                          sizes="(max-width: 1024px) 40vw, 40vw"
                          className="object-cover w-full h-full"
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

          {/* Right: Article List */}
          <div
            ref={listRef}
            className="space-y-2"
            onPointerLeave={handleListPointerLeave}
          >
            {stackArticles.map((article, index) => (
              <ArticleRow
                key={article.slug}
                article={article}
                index={index}
                isActive={index === activeIndex}
                onActivate={() => handleActivate(index)}
                onDeactivate={() => {}}
              />
            ))}

            {/* Show more articles if there are more than 5 */}
            {articles.length > 5 && (
              <Link
                href="/insights"
                className="block mt-8 text-center"
                data-cursor="link"
              >
                <span className="relative inline-flex items-center gap-2 text-sm font-medium uppercase tracking-wider" style={{ color: 'var(--ink-2)' }}>
                  <span className="relative overflow-hidden">
                    <span className="block transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-[-100%]">
                      {t('common.readMore')}
                    </span>
                    <span className="absolute top-full left-0 block transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)]">
                      {t('common.readMore')}
                    </span>
                  </span>
                  <svg
                    className="w-4 h-4 transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[6px]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4-4 4m-6-12l4 4-4 4" />
                  </svg>
                </span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile: Stacked vertically, list only with cover images above each row */}
        <div className="lg:hidden mt-12 space-y-10">
          {articles.map((article, index) => (
            <Link
              key={article.slug}
              href={`/insights/${article.slug}`}
              className="block group"
              data-cursor="view"
            >
              {/* Cover image above */}
              {article.coverImage && (
                <div className="relative aspect-video rounded-[16px] overflow-hidden mb-4" style={{ backgroundColor: 'var(--bg-2)' }}>
                  <Image
                    src={article.coverImage}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
              )}

              {/* Article row content */}
              <div className="space-y-2">
                <div className="flex items-baseline gap-3">
                  <time className="font-mono text-xs uppercase tracking-wider whitespace-nowrap shrink-0" style={{ color: 'var(--ink-3)' }}>
                    {new Date(article.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </time>
                  <h3 className="text-h3 font-medium leading-[1.1] group-hover:text-accent transition-colors duration-300" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
                    {article.title}
                  </h3>
                </div>
                <p className="text-body leading-relaxed line-clamp-2" style={{ color: 'var(--ink-2)' }}>
                  {article.excerpt}
                </p>
                <div className="flex items-center gap-2 flex-wrap font-mono text-xs" style={{ color: 'var(--ink-2)' }}>
                  {article.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="uppercase tracking-wider px-2 py-1 rounded-pill"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      {tag}
                    </span>
                  ))}
                  {article.readTime && (
                    <span>{article.readTime}</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}