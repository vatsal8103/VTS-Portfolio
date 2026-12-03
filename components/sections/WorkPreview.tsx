'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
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

/**
 * Shortest wrapped modular difference in [-count/2, +count/2].
 */
function wrappedDelta(index: number, pos: number, count: number): number {
  let d = (((index - pos) % count) + count) % count;
  if (d > count / 2) d -= count;
  return d;
}

export function WorkPreview({ projects }: WorkPreviewProps) {
  const reducedMotion = useReducedMotion();
  const t = useTranslations('work');

  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const orbitDiskRef = useRef<SVGSVGElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const orbitStateRef = useRef({
    scrollPos: 0,
    manualOffset: 0,
    currentPos: 0,
    tiltX: 0,
    tiltY: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartOffset: 0,
    movedDist: 0,
  });

  const [activeIdx, setActiveIdx] = useState(0);
  const recentProjects = projects.slice(0, 6);
  const totalCount = recentProjects.length;

  const updateStageVisuals = useCallback(() => {
    const st = orbitStateRef.current;
    if (totalCount === 0) return;

    const targetPos = st.scrollPos + st.manualOffset;
    st.currentPos += (targetPos - st.currentPos) * 0.14;

    const wrappedActive = (((Math.round(st.currentPos) % totalCount) + totalCount) % totalCount);
    setActiveIdx((prev) => (prev === wrappedActive ? prev : wrappedActive));

    if (progressBarRef.current) {
      const ratio = ((st.currentPos % totalCount) + totalCount) % totalCount;
      gsap.set(progressBarRef.current, {
        scaleX: Math.max(0.08, (ratio + 1) / totalCount),
      });
    }

    if (watermarkRef.current) {
      gsap.set(watermarkRef.current, {
        xPercent: -st.currentPos * 6,
      });
    }

    if (orbitDiskRef.current) {
      gsap.set(orbitDiskRef.current, {
        rotation: st.currentPos * 36,
      });
    }

    const stageW = stageRef.current?.clientWidth || 1200;
    const spreadX = Math.min(460, Math.max(290, stageW * 0.31));

    cardRefs.current.forEach((el, idx) => {
      if (!el) return;
      const d = wrappedDelta(idx, st.currentPos, totalCount);
      const absD = Math.abs(d);
      const angleRad = d * (Math.PI / 2.8);

      const tx = Math.sin(angleRad) * spreadX * 1.12;
      const tz = (Math.cos(angleRad) - 1) * 340 + 160;
      const ty = Math.pow(absD, 1.35) * 28;
      const rotY = -d * 30 + (absD < 0.35 ? st.tiltY : 0);
      const rotX = absD < 0.35 ? st.tiltX : -absD * 3;
      const rotZ = d * 3.5;
      const sc = Math.max(0.58, 1 - absD * 0.2);
      const op =
        absD > 1.08
          ? Math.max(0, 0.72 - (absD - 1.08) * 1.55)
          : Math.max(0.55, 1 - absD * 0.24);
      const zIdx = Math.round(50 - absD * 14);
      const blurPx = absD > 0.9 ? (absD - 0.9) * 1.8 : 0;

      gsap.set(el, {
        x: tx,
        y: ty,
        z: tz,
        rotationY: rotY,
        rotationX: rotX,
        rotationZ: rotZ,
        scale: sc,
        opacity: op,
        zIndex: zIdx,
        filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px) brightness(0.75)` : 'none',
      });
    });
  }, [totalCount]);

  useIsomorphicLayoutEffect(() => {
    if (totalCount === 0) return;

    // Position cards right away even before GSAP ticker runs
    updateStageVisuals();

    if (reducedMotion || !sectionRef.current || !pinRef.current) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      // Desktop: Pinned 3D Orbital Showcase Stage
      mm.add('(min-width: 768px)', () => {
        const pinEl = pinRef.current;
        if (!pinEl) return;

        if (headerRef.current) {
          gsap.fromTo(
            headerRef.current,
            { y: 54, opacity: 0.15 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top bottom',
                end: 'top 18%',
                scrub: 0.7,
              },
            }
          );
        }

        if (stageRef.current) {
          gsap.fromTo(
            stageRef.current,
            { y: 90, scale: 0.9, opacity: 0.2 },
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
        }

        ScrollTrigger.create({
          trigger: pinEl,
          start: 'top top',
          end: () => `+=${Math.max(1800, totalCount * 620)}`,
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            orbitStateRef.current.scrollPos = self.progress * Math.max(1, totalCount - 1);
          },
        });

        gsap.ticker.add(updateStageVisuals);
        return () => {
          gsap.ticker.remove(updateStageVisuals);
        };
      });

      // Mobile: Vertical Scrubbed 3D Stacked Poster Reveal
      mm.add('(max-width: 767px)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('[data-poster-card-mobile]');
        cards.forEach((card) => {
          const imgEl = card.querySelector('[data-poster-img]');
          gsap.fromTo(
            card,
            {
              y: 90,
              scale: 0.9,
              opacity: 0.12,
              rotateX: 12,
              clipPath: 'inset(16% 0% 0% 0% round 20px)',
            },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              rotateX: 0,
              clipPath: 'inset(0% 0% 0% 0% round 20px)',
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 96%',
                end: 'top 40%',
                scrub: 0.75,
              },
            }
          );

          if (imgEl) {
            gsap.fromTo(
              imgEl,
              { scale: 1.2, yPercent: -6 },
              {
                scale: 1,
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
  }, [reducedMotion, totalCount, updateStageVisuals]);

  const stepOrbit = (delta: number) => {
    orbitStateRef.current.manualOffset += delta;
  };

  const focusIndex = (targetIdx: number) => {
    const st = orbitStateRef.current;
    const d = wrappedDelta(targetIdx, st.scrollPos + st.manualOffset, totalCount);
    st.manualOffset += d;
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    orbitStateRef.current.isDragging = true;
    orbitStateRef.current.dragStartX = e.clientX;
    orbitStateRef.current.dragStartOffset = orbitStateRef.current.manualOffset;
    orbitStateRef.current.movedDist = 0;
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = orbitStateRef.current;
    if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      st.tiltY = nx * 8;
      st.tiltX = -ny * 6;
    }

    if (!st.isDragging) return;
    const dx = e.clientX - st.dragStartX;
    st.movedDist = Math.max(st.movedDist, Math.abs(dx));
    st.manualOffset = st.dragStartOffset - dx / 240;
  };

  const handleStagePointerUp = () => {
    orbitStateRef.current.isDragging = false;
  };

  const handleStagePointerLeave = () => {
    orbitStateRef.current.isDragging = false;
    orbitStateRef.current.tiltX = 0;
    orbitStateRef.current.tiltY = 0;
  };

  const activeProject = recentProjects[activeIdx];

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative overflow-hidden section-warm-glow bg-translucent"
    >
      {/* Desktop Pinned 3D Orbital Poster Showcase */}
      <div
        ref={pinRef}
        className="hidden md:flex flex-col justify-between h-[100svh] pt-24 pb-7 overflow-hidden relative"
      >
        {/* Monumental Outlined Watermark Shifting Behind the Orbit */}
        <div
          ref={watermarkRef}
          className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center overflow-hidden opacity-[0.07] z-0"
          aria-hidden="true"
        >
          <span
            className="font-display font-black uppercase tracking-[-0.04em] whitespace-nowrap"
            style={{
              fontSize: 'clamp(120px, 22vw, 310px)',
              color: 'transparent',
              WebkitTextStroke: '1.5px #FF5A36',
            }}
          >
            {String(activeIdx + 1).padStart(2, '0')} • {activeProject?.title || 'WORK'}
          </span>
        </div>

        {/* Top Editorial Header + Orbital Counter */}
        <div ref={headerRef} className="container-portfolio w-full relative z-20">
          <div className="flex items-end justify-between gap-6 mb-3.5">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.22em] mb-1.5 block" style={{ color: 'var(--accent)' }}>
                01 / Selected Orbital Showcase
              </span>
              <h2
                className="text-h2 font-medium leading-[0.98]"
                style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
              >
                {t('latestWork') || 'Latest Work'}
              </h2>
            </div>

            <div className="flex items-center gap-3 lg:gap-5">
              {/* Orbit Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepOrbit(-1)}
                  data-cursor="link"
                  data-cursor-label="PREV"
                  aria-label="Rotate to previous project"
                  className="w-10 h-10 rounded-full surface-tinted flex items-center justify-center font-mono text-sm transition-all duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:scale-105"
                  style={{ color: 'var(--ink)' }}
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => stepOrbit(1)}
                  data-cursor="link"
                  data-cursor-label="NEXT"
                  aria-label="Rotate to next project"
                  className="w-10 h-10 rounded-full surface-tinted flex items-center justify-center font-mono text-sm transition-all duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:scale-105"
                  style={{ color: 'var(--ink)' }}
                >
                  →
                </button>
              </div>

              <div className="font-mono text-xl lg:text-2xl font-bold tabular-nums" style={{ color: 'var(--ink-2)' }}>
                <span style={{ color: 'var(--accent)' }}>
                  {String(activeIdx + 1).padStart(2, '0')}
                </span>
                <span className="mx-1.5 opacity-40">/</span>
                <span>{String(totalCount).padStart(2, '0')}</span>
              </div>

              <Link
                href="/work"
                data-cursor="link"
                data-cursor-label="ALL WORK"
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
              style={{ transform: 'scaleX(0.25)' }}
            />
          </div>
        </div>

        {/* Center 3D Orbital Stage */}
        <div
          ref={stageRef}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerLeave={handleStagePointerLeave}
          data-cursor="drag"
          data-cursor-label="ORBIT"
          className="relative flex-1 w-full flex items-center justify-center my-1 select-none"
          style={{
            perspective: '1600px',
            perspectiveOrigin: '50% 48%',
          }}
        >
          {/* Tilted Glowing Wireframe Orbital Equator Ring */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            style={{
              transform: 'rotateX(75deg) translateY(35px)',
              filter: 'hue-rotate(var(--color-twist, 0deg))',
            }}
            aria-hidden="true"
          >
            <svg
              ref={orbitDiskRef}
              viewBox="0 0 800 800"
              className="w-[min(86vw,960px)] h-[min(86vw,960px)] opacity-35"
            >
              <circle
                cx="400"
                cy="400"
                r="370"
                fill="none"
                stroke="#FF5A36"
                strokeWidth="1.5"
                strokeDasharray="10 16"
              />
              <circle
                cx="400"
                cy="400"
                r="310"
                fill="none"
                stroke="rgba(255, 142, 83, 0.35)"
                strokeWidth="1"
              />
              <circle cx="400" cy="30" r="6" fill="#FF5A36" />
              <circle cx="400" cy="770" r="6" fill="#FF5A36" />
              <circle cx="30" cy="400" r="5" fill="#FF8E53" />
              <circle cx="770" cy="400" r="5" fill="#FF8E53" />
            </svg>
          </div>

          {/* 3D Orbiting Poster Nodes */}
          <div
            className="relative w-full h-full flex items-center justify-center"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {recentProjects.map((project, index) => {
              const numStr = String(index + 1).padStart(2, '0');
              const isFocal = index === activeIdx;

              return (
                <div
                  key={project.id}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  data-poster-card
                  className="absolute w-[40vw] min-w-[330px] max-w-[490px] h-[54svh] max-h-[540px]"
                  style={{
                    transformStyle: 'preserve-3d',
                    willChange: 'transform, opacity',
                  }}
                >
                  <Link
                    href={`/work/${project.slug}`}
                    onClick={(e) => {
                      if (orbitStateRef.current.movedDist > 10) {
                        e.preventDefault();
                        return;
                      }
                      if (!isFocal) {
                        e.preventDefault();
                        focusIndex(index);
                      }
                    }}
                    data-cursor="view"
                    data-cursor-label={isFocal ? 'CASE STUDY' : 'FOCUS'}
                    className="group relative w-full h-full rounded-[22px] overflow-hidden p-6 lg:p-7 flex flex-col justify-between border transition-all duration-500"
                    style={{
                      backgroundColor: '#160D0A',
                      borderColor: isFocal
                        ? 'rgba(255, 90, 54, 0.65)'
                        : 'rgba(255, 90, 54, 0.22)',
                      boxShadow: isFocal
                        ? '0 34px 90px -18px rgba(255, 90, 54, 0.34), 0 0 0 1px rgba(255, 90, 54, 0.16)'
                        : '0 24px 48px -20px rgba(0, 0, 0, 0.72)',
                    }}
                  >
                    {/* Poster Abstract Background Art */}
                    {project.thumbnail && (
                      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
                        <Image
                          src={project.thumbnail}
                          alt={project.title}
                          fill
                          sizes="(max-width: 1200px) 42vw, 500px"
                          className="object-cover opacity-85 transition-all duration-700 group-hover:scale-105 group-hover:opacity-25"
                          loading="lazy"
                        />
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(16,8,5,0.22) 0%, rgba(18,9,6,0.62) 52%, rgba(11,6,5,0.92) 100%)',
                          }}
                        />
                      </div>
                    )}

                    {/* Burnt-Orange Chromatic Flood Curtain on Hover */}
                    <div
                      className="absolute inset-0 bg-[var(--accent)] translate-y-[102%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 z-[1] pointer-events-none"
                      style={{ filter: 'hue-rotate(var(--color-twist, 0deg))' }}
                      aria-hidden="true"
                    />

                    {/* Top Metadata */}
                    <div className="relative z-10 flex items-start justify-between gap-4">
                      <span
                        className="font-mono text-[11px] uppercase tracking-widest px-3 py-1 rounded-full transition-colors duration-500 group-hover:bg-black/15 group-hover:text-black group-hover:border-black/20"
                        style={{
                          backgroundColor: 'rgba(255, 90, 54, 0.16)',
                          border: '1px solid rgba(255, 90, 54, 0.38)',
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

                    {/* Center Monumental Index + Interactive Explore Pill */}
                    <div className="relative z-10 my-auto flex items-center justify-between gap-4">
                      <div className="font-display font-black leading-none select-none pointer-events-none poster-index-stroke text-[clamp(86px,8.5vw,138px)]">
                        {numStr}
                      </div>

                      {isFocal && (
                        <span className="hidden lg:inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-full bg-black/45 border border-[rgba(255,90,54,0.45)] text-[#FAF5EE] group-hover:bg-black/80 group-hover:text-white transition-all duration-300">
                          <span>Open</span>
                          <span>↗</span>
                        </span>
                      )}
                    </div>

                    {/* Bottom Title + Expandable Description + Tech Stack */}
                    <div className="relative z-10">
                      <h3
                        className="font-display font-bold uppercase text-2xl lg:text-3xl leading-[0.96] mb-1.5 transition-colors duration-500 group-hover:text-[#0B0605]"
                        style={{ color: '#FAF5EE' }}
                      >
                        {project.title}
                      </h3>

                      <p className="text-sm leading-relaxed max-h-0 opacity-0 overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:max-h-28 group-hover:opacity-100 group-hover:mb-2.5 text-[#1A100C]">
                        {project.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1.5">
                        {project.technologies?.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="font-mono text-[11px] px-2.5 py-0.5 rounded-full transition-colors duration-500 bg-[rgba(255,90,54,0.16)] border border-[rgba(255,90,54,0.34)] text-[#FFD8CA] group-hover:bg-black/15 group-hover:border-black/25 group-hover:text-[#0B0605]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Danilo-Inspired Editorial Chapter Index Bar */}
        <div className="container-portfolio w-full relative z-20">
          <div className="flex items-center justify-between gap-4 pt-3 border-t" style={{ borderColor: 'var(--line)' }}>
            <div className="flex items-center gap-2 lg:gap-4 overflow-x-auto no-scrollbar">
              {recentProjects.map((project, idx) => {
                const isAct = idx === activeIdx;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => focusIndex(idx)}
                    data-cursor="link"
                    data-cursor-label={project.title.toUpperCase()}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider whitespace-nowrap transition-all duration-300"
                    style={{
                      backgroundColor: isAct ? 'rgba(255, 90, 54, 0.18)' : 'transparent',
                      border: isAct ? '1px solid rgba(255, 90, 54, 0.5)' : '1px solid transparent',
                      color: isAct ? 'var(--accent)' : 'var(--ink-2)',
                    }}
                  >
                    <span className="opacity-70">{String(idx + 1).padStart(2, '0')}.</span>
                    <span>{project.title}</span>
                  </button>
                );
              })}
            </div>

            <span className="hidden lg:inline-block font-mono text-[11px] uppercase tracking-widest opacity-70 whitespace-nowrap" style={{ color: 'var(--ink-2)' }}>
              Scroll or drag to orbit
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Vertical 3D Unfolding Poster Deck */}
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
              data-cursor-label="VIEW"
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
