'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/i18n';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTranslations } from 'next-intl';
import type { Experience, Client, SiteConfig } from '@/lib/schema';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface ExperienceRowProps {
  experience: Experience;
  index: number;
}

function ExperienceRow({ experience, index }: ExperienceRowProps) {
  const reducedMotion = useReducedMotion();
  const rowRef = useRef<HTMLDivElement>(null);

  const formatDate = (dateStr: string): string => {
    try {
      const [year, month] = dateStr.split('-').map(Number);
      if (!year || !month) return dateStr;
      const date = new Date(year, month - 1);
      return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const yearsText = experience.endDate
    ? `${formatDate(experience.startDate)} – ${formatDate(experience.endDate)}`
    : `${formatDate(experience.startDate)} – Present`;

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !rowRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        rowRef.current,
        { y: 56, scale: 0.95, rotateX: 10, opacity: 0 },
        {
          y: 0,
          scale: 1,
          rotateX: 0,
          opacity: 1,
          duration: 0.9,
          delay: index * 0.08,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: rowRef.current,
            start: 'top 88%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, rowRef);

    return () => ctx.revert();
  }, [index, reducedMotion]);

  const handleRowPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = rowRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={rowRef}
      onPointerMove={handleRowPointerMove}
      className="group p-6 sm:p-8 rounded-[20px] surface-tinted relative overflow-hidden transition-all duration-300 ease-out hover:translate-x-2 hover:border-[var(--accent)]"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(255, 90, 54, 0.14), transparent 70%)',
        }}
        aria-hidden="true"
      />
      <div className="flex flex-col md:flex-row md:items-center gap-5">
        <div
          className="flex-shrink-0 w-[60px] h-[60px] rounded-[14px] flex items-center justify-center overflow-hidden transition-transform duration-500 ease-out group-hover:-rotate-6"
          style={{ backgroundColor: '#1E110C', border: '1px solid rgba(255, 90, 54, 0.35)' }}
          aria-hidden="true"
        >
          {experience.logo ? (
            <Image
              src={experience.logo}
              alt=""
              width={48}
              height={48}
              className="object-contain"
              loading="lazy"
            />
          ) : (
            <span className="font-mono text-sm uppercase tracking-wider text-[var(--accent)]">
              {experience.company.charAt(0)}
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
            <h3
              className="text-h3 font-medium transition-colors duration-300 group-hover:text-[var(--accent)]"
              style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
            >
              {experience.company}
            </h3>
            <time className="font-mono text-xs uppercase tracking-wider px-3 py-1 rounded-full" style={{ backgroundColor: 'rgba(255, 90, 54, 0.14)', color: 'var(--accent)' }}>
              {yearsText}
            </time>
          </div>

          <p className="font-mono text-xs uppercase tracking-wider mb-3" style={{ color: 'var(--accent)' }}>
            {experience.role} • {experience.location}
          </p>

          <p className="text-body leading-relaxed mb-4" style={{ color: 'var(--ink-2)' }}>
            {experience.description}
          </p>

          {experience.technologies && experience.technologies.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {experience.technologies.map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-[11px] px-2.5 py-1 rounded-full"
                  style={{
                    backgroundColor: 'rgba(255, 90, 54, 0.12)',
                    color: 'var(--ink)',
                    border: '1px solid rgba(255, 90, 54, 0.28)',
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ExperiencePreviewProps {
  experience: Experience[];
  clients?: Client[];
  siteConfig?: SiteConfig;
}

export function ExperiencePreview({ experience }: ExperiencePreviewProps) {
  const reducedMotion = useReducedMotion();
  const t = useTranslations();
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !headingRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: headingRef.current,
            start: 'top 90%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  if (!experience || experience.length === 0) return null;

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="py-24 lg:py-32 border-t section-warm-glow bg-translucent"
      style={{ borderColor: 'var(--line)' }}
      aria-labelledby="experience-heading"
    >
      <div className="container-portfolio w-full">
        <div ref={headingRef} className="mb-10 lg:mb-14 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest mb-3 block" style={{ color: 'var(--accent)' }}>
              Career
            </span>
            <h2
              id="experience-heading"
              className="text-h2 font-medium leading-[1.1]"
              style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
            >
              {t('about.experience') || 'Experience'}
            </h2>
          </div>

          <Link
            href="/resume"
            data-cursor="link"
            data-cursor-label="RESUME"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-5 py-2.5 rounded-full surface-tinted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            style={{ color: 'var(--ink)' }}
          >
            <span>View Full Resume</span>
            <span>↗</span>
          </Link>
        </div>

        <div className="space-y-6" style={{ perspective: '1000px' }}>
          {experience.map((exp, index) => (
            <ExperienceRow
              key={exp.id}
              experience={exp}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
