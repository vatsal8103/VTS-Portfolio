'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Reveal } from '@/components/motion/Reveal';
import { useTranslations } from 'next-intl';
import type { SiteConfig } from '@/lib/schema';

gsap.registerPlugin(ScrollTrigger);

interface ContactCTAProps {
  siteConfig?: SiteConfig;
}

export function ContactCTA({ siteConfig }: ContactCTAProps) {
  const t = useTranslations();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: element,
        start: 'top 80%',
        onEnter: () => {
          element.classList.add('visible');
        },
        once: true,
      });
    }, element);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="section-padding relative overflow-hidden"
      aria-labelledby="contact-heading"
      style={{ backgroundColor: 'var(--ink)', color: 'var(--bg)' }}
    >
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5" aria-hidden="true">
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="container-portfolio relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <Reveal type="fade-up">
            <span className="font-mono text-xs uppercase tracking-wider mb-4 block" style={{ color: 'var(--accent)' }}>
              {t('contact.title')}
            </span>
            <h2 id="contact-heading" className="text-h2 font-medium leading-[1.0] mb-6" style={{ color: 'var(--bg)' }}>
              {t('contact.subtitle')}
            </h2>
          </Reveal>

          <Reveal type="fade-up" delay={0.1}>
            <p className="text-body mb-10 max-w-xl mx-auto" style={{ color: 'var(--ink-2)' }}>
              {siteConfig?.availability || 'Open to internships, collaborations, networking, and software engineering opportunities.'}
            </p>
          </Reveal>

          <Reveal type="fade-up" delay={0.2}>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Link
                href="/contact"
                data-cursor="link"
                className="inline-flex items-center justify-center px-8 py-4 rounded-pill font-mono text-sm uppercase tracking-wider transition-all duration-300 w-full sm:w-auto"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                  border: '2px solid var(--accent)',
                }}
                onMouseEnter={(e) => {
                  gsap.to(e.currentTarget, {
                    scale: 1.02,
                    boxShadow: '0 10px 30px rgba(255, 90, 54, 0.4)',
                    duration: 0.3,
                    ease: 'power2.out',
                  });
                }}
                onMouseLeave={(e) => {
                  gsap.to(e.currentTarget, {
                    scale: 1,
                    boxShadow: 'none',
                    duration: 0.3,
                    ease: 'power2.out',
                  });
                }}
              >
                {t('contact.formTitle')}
              </Link>
              <a
                href={`mailto:${siteConfig?.email || 'vatsalchauhan8103@gmail.com'}`}
                data-cursor="link"
                className="inline-flex items-center justify-center px-8 py-4 rounded-pill font-mono text-sm uppercase tracking-wider border-2 border-line transition-all duration-300 hover:border-accent hover:text-accent w-full sm:w-auto"
                style={{ color: 'var(--bg)' }}
              >
                {t('contact.emailDirectly')}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </a>
            </div>
          </Reveal>

          {/* Contact info */}
          <Reveal type="fade-up" delay={0.3}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-2xl mx-auto">
              <div className="p-4 rounded-card border border-line/50" style={{ borderColor: 'var(--line)' }}>
                <div className="font-mono text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
                  {t('common.email')}
                </div>
                <a href={`mailto:${siteConfig?.email || 'vatsalchauhan8103@gmail.com'}`} data-cursor="link" className="text-body hover:text-accent transition-colors" style={{ color: 'var(--bg)' }}>
                  {siteConfig?.email || 'vatsalchauhan8103@gmail.com'}
                </a>
              </div>
              <div className="p-4 rounded-card border border-line/50" style={{ borderColor: 'var(--line)' }}>
                <div className="font-mono text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
                  {t('common.location')}
                </div>
                <span className="text-body" style={{ color: 'var(--ink-2)' }}>
                  {siteConfig?.location || 'Raipur, India'}
                </span>
              </div>
              <div className="p-4 rounded-card border border-line/50" style={{ borderColor: 'var(--line)' }}>
                <div className="font-mono text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
                  {t('common.timezone')}
                </div>
                <span className="text-body" style={{ color: 'var(--ink-2)' }}>
                  {siteConfig?.timezone || 'Asia/Kolkata'}
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}