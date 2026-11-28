'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { getExperience, getClients } from '@/lib/content';
import { useTranslations } from 'next-intl';
import { motionTokens, getEase } from '@/lib/motion';
import Image from 'next/image';

gsap.registerPlugin(ScrollTrigger);

interface ExperienceRowProps {
  experience: {
    id: string;
    company: string;
    role: string;
    startDate: string;
    endDate?: string;
    logo?: string;
  };
  index: number;
  total: number;
}

function ExperienceRow({ experience, index, total }: ExperienceRowProps) {
  const reducedMotion = useReducedMotion();
  const rowRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const companyRef = useRef<HTMLSpanElement>(null);
  const borderRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersFinePointer, setPrefersFinePointer] = useState(false);

  // Format date range
  const formatDate = (dateStr: string): string => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const yearsText = experience.endDate
    ? `${formatDate(experience.startDate)} – ${formatDate(experience.endDate)}`
    : `${formatDate(experience.startDate)} – Present`;

  // Check for fine pointer (mouse) vs touch
  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: fine)');
    setPrefersFinePointer(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersFinePointer(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Entry animation
  useEffect(() => {
    if (reducedMotion) return;
    if (!rowRef.current) return;

    const ctx = gsap.context(() => {
      gsap.set(rowRef.current, { y: 30, opacity: 0 });
      gsap.set(borderRef.current, { scaleX: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rowRef.current,
          start: 'top 85%',
          once: true,
        },
      });

      // Row entry: y 30 → 0 + fade, stagger .06
      tl.to(rowRef.current, {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: getEase('outExpo', false),
      }, index * 0.06);

      // Border draw: scaleX 0 → 1, .9s ease-out-expo
      tl.to(borderRef.current, {
        scaleX: 1,
        duration: 0.9,
        ease: getEase('outExpo', false),
      }, index * 0.06 + 0.1);

      return () => tl.kill();
    }, rowRef);

    return () => ctx.revert();
  }, [index, reducedMotion]);

  // Hover animations
  const handleMouseEnter = () => {
    if (reducedMotion || !prefersFinePointer) return;
    setIsHovered(true);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { duration: 0.4, ease: getEase('soft', false) } });

      // Hovered row x: 12
      if (rowRef.current) {
        tl.to(rowRef.current, { x: 12 }, 0);
      }

      // Company color → accent
      if (companyRef.current) {
        tl.to(companyRef.current, { color: 'var(--accent)' }, 0);
      }

      // Logo tile rotates -6° (.5s ease-soft)
      if (logoRef.current) {
        tl.to(logoRef.current, { rotation: -6, duration: 0.5, ease: getEase('soft', false) }, 0);
      }
    }, rowRef);

    return () => ctx.revert();
  };

  const handleMouseLeave = () => {
    if (reducedMotion || !prefersFinePointer) return;
    setIsHovered(false);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { duration: 0.4, ease: getEase('soft', false) } });

      // Row back to x: 0
      if (rowRef.current) {
        tl.to(rowRef.current, { x: 0 }, 0);
      }

      // Company color back to original
      if (companyRef.current) {
        tl.to(companyRef.current, { color: 'var(--ink)' }, 0);
      }

      // Logo tile back to 0°
      if (logoRef.current) {
        tl.to(logoRef.current, { rotation: 0, duration: 0.5, ease: getEase('soft', false) }, 0);
      }
    }, rowRef);

    return () => ctx.revert();
  };

  return (
    <div
      ref={rowRef}
      className="flex items-center gap-4 py-4 relative"
      style={{ willChange: 'transform, opacity' }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Logo tile (56px, radius 12px, bg --bg-2) */}
      <div
        ref={logoRef}
        className="flex-shrink-0 w-[56px] h-[56px] rounded-[12px] flex items-center justify-center overflow-hidden"
        style={{ backgroundColor: 'var(--bg-2)', transformOrigin: 'center center' }}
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
          <span className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
            {experience.company.charAt(0)}
          </span>
        )}
      </div>

      {/* Company (--fs-h3) */}
      <span
        ref={companyRef}
        className="text-h3 font-medium flex-1 min-w-0"
        style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
      >
        {experience.company}
      </span>

      {/* Role (--ink-2) */}
      <span className="flex-1 min-w-0" style={{ color: 'var(--ink-2)' }}>
        {experience.role}
      </span>

      {/* Years mono right-aligned */}
      <time className="font-mono text-sm whitespace-nowrap text-right" style={{ color: 'var(--ink-2)' }}>
        {yearsText}
      </time>

      {/* Bottom border that draws in */}
      <div
        ref={borderRef}
        className="absolute bottom-0 left-0 right-0 h-px origin-left"
        style={{
          backgroundColor: 'var(--line)',
          transform: 'scaleX(0)',
          transformOrigin: 'left center',
        }}
        aria-hidden="true"
      />
    </div>
  );
}

export function ExperiencePreview() {
  const reducedMotion = useReducedMotion();
  const t = useTranslations('common');
  const experience = getExperience();
  const clients = getClients();

  const sectionRef = useRef<HTMLDivElement>(null);

  // Entry animation for client names
  useEffect(() => {
    if (reducedMotion) return;
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const clientNameElements = sectionRef.current?.querySelectorAll('[data-client-name]');
      if (!clientNameElements || clientNameElements.length === 0) return;

      gsap.set(clientNameElements, { opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          once: true,
        },
      });

      tl.to(clientNameElements, {
        opacity: 1,
        duration: 0.6,
        stagger: 0.05,
        ease: getEase('outExpo', false),
      });

      return () => tl.kill();
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="py-20 lg:py-32"
      style={{ backgroundColor: 'var(--bg)' }}
      aria-labelledby="experience-heading"
    >
      <div className="container-portfolio w-full">
        {/* H2 Experience */}
        <h2
          id="experience-heading"
          className="text-h2 font-medium leading-[1.1] mb-12 lg:mb-16"
          style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
        >
          {t('about.experience') || 'Experience'}
        </h2>

        {/* List of rows */}
        <div className="mb-12 lg:mb-16">
          {experience.map((exp, index) => (
            <ExperienceRow
              key={exp.id}
              experience={exp}
              index={index}
              total={experience.length}
            />
          ))}
        </div>

        {/* Client names inline */}
        {clients.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 font-mono text-sm" style={{ color: 'var(--ink-2)' }}>
            <span className="whitespace-nowrap" style={{ color: 'var(--ink)' }}>
              {t('about.asFreelancer') || 'As a freelancer I worked with'}
            </span>
            {clients.map((client, index) => (
              <span key={client.id} data-client-name className="whitespace-nowrap transition-opacity duration-600 ease-[cubic-bezier(0.16,1,0.3,1)]">
                {client.name}
                {index < clients.length - 1 && <span className="mx-2" aria-hidden="true">·</span>}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}