'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Link } from '@/lib/i18n';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface LegalSection {
  title: string;
  body: string;
}

interface LegalPageViewProps {
  eyebrow: string;
  title: string;
  updated: string;
  sections: LegalSection[];
}

export function LegalPageView({ eyebrow, title, updated, sections }: LegalPageViewProps) {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.legal-item',
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.07, ease: 'expo.out' }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={rootRef} className="pt-28 lg:pt-36 pb-24 section-warm-glow" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="container-portfolio max-w-3xl mx-auto">
        <div className="legal-item mb-8">
          <Link
            href="/"
            data-cursor="link"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-full surface-tinted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            style={{ color: 'var(--ink-2)' }}
          >
            <span>←</span>
            <span>Home</span>
          </Link>
        </div>

        <span className="legal-item font-mono text-xs uppercase tracking-widest block mb-3" style={{ color: 'var(--accent)' }}>
          {eyebrow}
        </span>
        <h1 className="legal-item text-h2 font-semibold mb-3" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
          {title}
        </h1>
        <p className="legal-item font-mono text-xs mb-12" style={{ color: 'var(--ink-2)' }}>
          Last updated: {updated}
        </p>

        <div className="space-y-6">
          {sections.map((sec, idx) => (
            <div key={idx} className="legal-item p-6 rounded-[20px] surface-tinted">
              <h2 className="text-lg font-medium mb-2" style={{ color: 'var(--ink)' }}>
                {sec.title}
              </h2>
              <p className="text-body leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                {sec.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
