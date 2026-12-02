'use client';

import { useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/i18n';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTranslations } from 'next-intl';
import type { SiteConfig } from '@/lib/schema';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface ContactCTAProps {
  siteConfig?: SiteConfig;
}

export function ContactCTA({ siteConfig }: ContactCTAProps) {
  const t = useTranslations();
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const magBtnRef = useRef<HTMLAnchorElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !contentRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current?.children || [],
        { y: 56, scale: 0.96, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.95,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Magnetic pull effect inspired by leandropuca.it
  const handleMagMove = useCallback(
    (e: React.PointerEvent<HTMLAnchorElement>) => {
      if (reducedMotion || !magBtnRef.current) return;
      const rect = magBtnRef.current.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * 0.32;
      const dy = (e.clientY - rect.top - rect.height / 2) * 0.32;
      gsap.to(magBtnRef.current, {
        x: dx,
        y: dy,
        duration: 0.35,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    },
    [reducedMotion]
  );

  const handleMagLeave = useCallback(() => {
    if (reducedMotion || !magBtnRef.current) return;
    gsap.to(magBtnRef.current, {
      x: 0,
      y: 0,
      duration: 0.65,
      ease: 'elastic.out(1, 0.4)',
      overwrite: 'auto',
    });
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="py-28 lg:py-36 relative overflow-hidden border-t"
      aria-labelledby="contact-heading"
      style={{
        backgroundColor: '#120906',
        backgroundImage: 'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(255, 90, 54, 0.2), transparent 72%)',
        color: '#FAF5EE',
        borderColor: 'rgba(255, 108, 64, 0.2)',
      }}
    >
      {/* Architectural dot grid + rotating orbital emblem */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 90, 54, 0.85) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,720px)] h-[min(92vw,720px)] opacity-25"
        aria-hidden="true"
      >
        <svg viewBox="0 0 600 600" className="w-full h-full animate-spin-slow">
          <circle cx="300" cy="300" r="280" fill="none" stroke="#FF5A36" strokeWidth="1" strokeDasharray="8 14" />
          <circle cx="300" cy="300" r="210" fill="none" stroke="rgba(255,142,83,0.45)" strokeWidth="1" />
        </svg>
      </div>

      <div className="container-portfolio relative z-10">
        <div ref={contentRef} className="max-w-3xl mx-auto text-center">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest mb-4 block" style={{ color: 'var(--accent)' }}>
              {t('contact.title')}
            </span>
            <h2 id="contact-heading" className="text-h2 font-medium leading-[1.05] mb-6" style={{ color: '#F4F1EA' }}>
              {t('contact.subtitle')}
            </h2>
          </div>

          <p className="text-body mb-10 max-w-xl mx-auto" style={{ color: '#A29E94' }}>
            {siteConfig?.availability || 'Open to internships, collaborations, networking, and software engineering opportunities.'}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Link
              ref={magBtnRef}
              href="/contact"
              data-cursor="link"
              onPointerMove={handleMagMove}
              onPointerLeave={handleMagLeave}
              className="inline-flex items-center justify-center px-8 py-4 rounded-full font-mono text-sm uppercase tracking-wider transition-shadow duration-300 w-full sm:w-auto hover:shadow-[0_10px_30px_rgba(255,90,54,0.35)]"
              style={{
                backgroundColor: 'var(--accent)',
                color: '#FFFFFF',
                border: '2px solid var(--accent)',
              }}
            >
              {t('contact.formTitle')}
            </Link>
            <a
              href={`mailto:${siteConfig?.email || 'vatsalchauhan8103@gmail.com'}`}
              data-cursor="link"
              className="inline-flex items-center justify-center px-8 py-4 rounded-full font-mono text-sm uppercase tracking-wider border transition-colors duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)] w-full sm:w-auto"
              style={{ color: '#F4F1EA', borderColor: 'rgba(244, 241, 234, 0.25)' }}
            >
              {t('contact.emailDirectly')}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </a>
            <Link
              href="/resume"
              data-cursor="link"
              data-cursor-label="RESUME"
              className="inline-flex items-center justify-center px-7 py-4 rounded-full font-mono text-sm uppercase tracking-wider border transition-colors duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)] w-full sm:w-auto"
              style={{ color: '#FAF5EE', borderColor: 'rgba(255, 90, 54, 0.4)', backgroundColor: 'rgba(255, 90, 54, 0.1)' }}
            >
              <span>Resume</span>
              <span className="ml-2">↗</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left max-w-2xl mx-auto">
            <div className="p-4 rounded-[16px] border" style={{ borderColor: 'rgba(255, 108, 64, 0.25)', backgroundColor: 'rgba(255, 90, 54, 0.06)' }}>
              <div className="font-mono text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
                {t('common.email')}
              </div>
              <a href={`mailto:${siteConfig?.email || 'vatsalchauhan8103@gmail.com'}`} data-cursor="link" className="text-sm hover:text-[var(--accent)] transition-colors break-all" style={{ color: '#FAF5EE' }}>
                {siteConfig?.email || 'vatsalchauhan8103@gmail.com'}
              </a>
            </div>
            <div className="p-4 rounded-[16px] border" style={{ borderColor: 'rgba(255, 108, 64, 0.25)', backgroundColor: 'rgba(255, 90, 54, 0.06)' }}>
              <div className="font-mono text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
                {t('common.location')}
              </div>
              <span className="text-sm" style={{ color: '#BFB0A4' }}>
                {siteConfig?.location || 'Raipur, India'}
              </span>
            </div>
            <div className="p-4 rounded-[16px] border" style={{ borderColor: 'rgba(255, 108, 64, 0.25)', backgroundColor: 'rgba(255, 90, 54, 0.06)' }}>
              <div className="font-mono text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
                {t('common.timezone')}
              </div>
              <span className="text-sm" style={{ color: '#BFB0A4' }}>
                {siteConfig?.timezone || 'Asia/Kolkata'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
