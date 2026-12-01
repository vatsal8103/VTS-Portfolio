'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/i18n';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTranslations } from 'next-intl';
import type { Project, SiteConfig } from '@/lib/schema';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface WorkPreviewProps {
  projects: Project[];
  siteConfig?: SiteConfig;
}

export function WorkPreview({ projects }: WorkPreviewProps) {
  const reducedMotion = useReducedMotion();
  const t = useTranslations('work');

  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [activeNum, setActiveNum] = useState(1);
  const recentProjects = projects.slice(0, 6);
  const totalCount = recentProjects.length;

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !sectionRef.current || !pinRef.current || !trackRef.current) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      // Desktop: Pinned horizontal scrubbed poster gallery (leandropuca.it style, fully bidirectional!)
      mm.add('(min-width: 768px)', () => {
        const pinEl = pinRef.current;
        const trackEl = trackRef.current;
        if (!pinEl || !trackEl) return;

        const getDist = () => Math.max(0, trackEl.scrollWidth - window.innerWidth + 64);

        if (headerRef.current) {
          gsap.fromTo(
            headerRef.current,
            { y: 70, opacity: 0.15 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top bottom',
                end: 'top 20%',
                scrub: 0.7,
              },
            }
          );
        }

        gsap.fromTo(
          trackEl,
          { y: 110, scale: 0.93, opacity: 0.15 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'top top',
              scrub: 0.75,
            },
          }
        );

        const horizontalTween = gsap.to(trackEl, {
          x: () => -getDist(),
          ease: 'none',
          scrollTrigger: {
            trigger: pinEl,
            start: 'top top',
            end: () => `+=${Math.max(getDist(), 600)}`,
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const next = Math.min(totalCount, 1 + Math.floor(self.progress * totalCount));
              setActiveNum((prev) => (prev !== next ? next : prev));
              if (progressBarRef.current) {
                gsap.set(progressBarRef.current, { scaleX: Math.max(0.08, self.progress) });
              }
            },
          },
        });

        const cards = gsap.utils.toArray<HTMLElement>('[data-poster-card]', trackEl);
        cards.forEach((card) => {
          const idxEl = card.querySelector('[data-poster-idx]');
          const imgEl = card.querySelector('[data-poster-img]');

          if (idxEl) {
            gsap.fromTo(
              idxEl,
              { xPercent: -18 },
              {
                xPercent: 18,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  containerAnimation: horizontalTween,
                  start: 'left right',
                  end: 'right left',
                  scrub: true,
                },
              }
            );
          }

          if (imgEl) {
            gsap.fromTo(
              imgEl,
              { scale: 1.16, xPercent: -6 },
              {
                scale: 1.02,
                xPercent: 6,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  containerAnimation: horizontalTween,
                  start: 'left right',
                  end: 'right left',
                  scrub: true,
                },
              }
            );
          }

          gsap.fromTo(
            card,
            { rotateY: 7, scale: 0.94 },
            {
              rotateY: -5,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                containerAnimation: horizontalTween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        });
      });

      // Mobile: Vertical scrubbed 3D poster unfold
      mm.add('(max-width: 767px)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('[data-poster-card-mobile]');
        cards.forEach((card) => {
          const imgEl = card.querySelector('[data-poster-img]');
          gsap.fromTo(
            card,
            {
              y: 100,
              scale: 0.88,
              opacity: 0.1,
              clipPath: 'inset(18% 0% 0% 0% round 20px)',
            },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              clipPath: 'inset(0% 0% 0% 0% round 20px)',
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 98%',
                end: 'top 42%',
                scrub: 0.75,
              },
            }
          );

          if (imgEl) {
            gsap.fromTo(
              imgEl,
              { scale: 1.22, yPercent: -6 },
              {
                scale: 1.0,
                yPercent: 6,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.6,
                },
              }
            );
          }
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [reducedMotion, totalCount]);

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative overflow-hidden section-warm-glow"
      style={{ backgroundColor: 'var(--bg)' }}
    >
      {/* Desktop Pinned Horizontal Showcase */}
      <div
        ref={pinRef}
        className="hidden md:flex flex-col justify-between h-[100svh] pt-24 pb-10 overflow-hidden"
      >
        <div ref={headerRef} className="container-portfolio w-full">
          <div className="flex items-end justify-between gap-6 mb-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest mb-2 block" style={{ color: 'var(--accent)' }}>
                Selected Showcase
              </span>
              <h2
                className="text-h2 font-medium leading-[1.0]"
                style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
              >
                {t('latestWork') || 'Latest Work'}
              </h2>
            </div>

            <div className="flex items-center gap-6">
              <div className="font-mono text-xl lg:text-2xl font-bold tabular-nums" style={{ color: 'var(--ink-2)' }}>
                <span style={{ color: 'var(--accent)' }}>
                  {String(activeNum).padStart(2, '0')}
                </span>
                <span className="mx-1.5 opacity-40">/</span>
                <span>{String(totalCount).padStart(2, '0')}</span>
              </div>

              <Link
                href="/work"
                data-cursor="link"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-full surface-tinted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{ color: 'var(--ink)' }}
              >
                <span>{t('showAll') || 'Show all'}</span>
                <span>→</span>
              </Link>
            </div>
          </div>

          <div className="w-full h-px bg-[var(--line)] overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full bg-[var(--accent)] origin-left"
              style={{ transform: 'scaleX(0.1)' }}
            />
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex items-center gap-6 lg:gap-8 pl-[clamp(16px,3vw,48px)] pr-16 my-auto"
          style={{ perspective: '1400px', willChange: 'transform' }}
        >
          {recentProjects.map((project, index) => {
            const numStr = String(index + 1).padStart(2, '0');

            return (
              <Link
                key={project.id}
                href={`/work/${project.slug}`}
                data-poster-card
                data-cursor="view"
                className="group relative flex-shrink-0 w-[44vw] min-w-[360px] max-w-[540px] h-[62svh] max-h-[600px] rounded-[20px] overflow-hidden p-6 lg:p-8 flex flex-col justify-between isolation-auto border transition-colors duration-500"
                style={{
                  backgroundColor: '#160D0A',
                  borderColor: 'rgba(255, 90, 54, 0.28)',
                  boxShadow: '0 24px 54px -20px rgba(255, 90, 54, 0.16)',
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Full-bleed Poster Artwork Layer (bright & colorful before hover) */}
                {project.thumbnail && (
                  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
                    <div data-poster-img className="relative w-full h-full">
                      <Image
                        src={project.thumbnail}
                        alt={project.title}
                        fill
                        sizes="(max-width: 1200px) 45vw, 540px"
                        className="object-cover opacity-80 transition-opacity duration-700 group-hover:opacity-20"
                        loading="lazy"
                      />
                    </div>
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(16,8,5,0.28) 0%, rgba(20,10,7,0.68) 55%, rgba(14,7,5,0.92) 100%)',
                      }}
                    />
                  </div>
                )}

                {/* Burnt Orange Flood-Up Hover Curtain */}
                <div
                  className="absolute inset-0 bg-[var(--accent)] translate-y-[102%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 z-[1] pointer-events-none"
                  aria-hidden="true"
                />

                {/* Top Meta */}
                <div className="relative z-10 flex items-start justify-between gap-4">
                  <span
                    className="font-mono text-xs uppercase tracking-widest px-3 py-1 rounded-full transition-colors duration-500 group-hover:bg-black/15 group-hover:text-black"
                    style={{
                      backgroundColor: 'rgba(255, 90, 54, 0.16)',
                      border: '1px solid rgba(255, 90, 54, 0.35)',
                      color: '#FFB096',
                    }}
                  >
                    {project.type}
                  </span>

                  <span
                    className="font-mono text-xs uppercase tracking-wider transition-colors duration-500 group-hover:text-black"
                    style={{ color: '#FFB096' }}
                  >
                    {project.year}
                  </span>
                </div>

                {/* Middle Giant Parallax Outlined Index */}
                <div
                  data-poster-idx
                  className="relative z-10 font-display font-black leading-none select-none pointer-events-none my-auto poster-index-stroke text-[clamp(100px,10vw,160px)]"
                >
                  {numStr}
                </div>

                {/* Bottom Title + Expanding Description + Tech Pills */}
                <div className="relative z-10">
                  <h3
                    className="font-display font-bold uppercase text-3xl lg:text-4xl leading-[0.95] mb-2 transition-colors duration-500 group-hover:text-[#0B0605]"
                    style={{ color: '#FAF5EE' }}
                  >
                    {project.title}
                  </h3>

                  <p className="text-sm leading-relaxed max-h-0 opacity-0 overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:max-h-32 group-hover:opacity-100 group-hover:mb-3 text-[#1A100C]">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {project.technologies?.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-[11px] px-2.5 py-1 rounded-full transition-colors duration-500 bg-[rgba(255,90,54,0.16)] border border-[rgba(255,90,54,0.32)] text-[#FFD8CA] group-hover:bg-black/15 group-hover:border-black/20 group-hover:text-[#0B0605]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Mobile Vertical Scrubbed Poster Stack */}
      <div className="md:hidden py-20 container-portfolio w-full">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest mb-2 block" style={{ color: 'var(--accent)' }}>
              Selected Showcase
            </span>
            <h2 className="text-h2 font-medium leading-[1.05]" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
              {t('latestWork') || 'Latest Work'}
            </h2>
          </div>
          <Link href="/work" className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
            {t('showAll') || 'Show all'} →
          </Link>
        </div>

        <div className="space-y-10" style={{ perspective: '1000px' }}>
          {recentProjects.map((project, index) => (
            <Link
              key={project.id}
              href={`/work/${project.slug}`}
              data-poster-card-mobile
              data-cursor="view"
              className="block rounded-[20px] overflow-hidden p-5 relative surface-tinted"
            >
              <div className="relative aspect-[16/10] rounded-[14px] overflow-hidden mb-4">
                {project.thumbnail && (
                  <div data-poster-img className="relative w-full h-full">
                    <Image
                      src={project.thumbnail}
                      alt={project.title}
                      fill
                      sizes="100vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-baseline justify-between gap-2 mb-1">
                <span className="font-mono text-xs text-[var(--accent)]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="font-mono text-xs" style={{ color: 'var(--ink-2)' }}>
                  {project.year}
                </span>
              </div>
              <h3 className="font-display font-semibold text-2xl mb-1" style={{ color: 'var(--ink)' }}>
                {project.title}
              </h3>
              <p className="text-sm line-clamp-2" style={{ color: 'var(--ink-2)' }}>
                {project.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
