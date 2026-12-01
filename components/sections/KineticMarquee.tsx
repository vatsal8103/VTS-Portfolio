'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const items = [
  'Full Stack Engineering',
  'AI & Computer Vision',
  'Kinetic Motion Design',
  'Next.js 15 & React 19',
  'Python & Machine Learning',
  'Problem Solving & C++',
];

export function KineticMarquee() {
  const reducedMotion = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const track1Ref = useRef<HTMLDivElement>(null);
  const track2Ref = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !wrapRef.current) return;

    const ctx = gsap.context(() => {
      if (track1Ref.current) {
        gsap.fromTo(
          track1Ref.current,
          { xPercent: 0 },
          {
            xPercent: -25,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          }
        );
      }

      if (track2Ref.current) {
        gsap.fromTo(
          track2Ref.current,
          { xPercent: -20 },
          {
            xPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          }
        );
      }
    }, wrapRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={wrapRef}
      className="relative py-6 lg:py-8 overflow-hidden border-y select-none"
      style={{
        backgroundColor: 'var(--bg-2)',
        borderColor: 'var(--line)',
        backgroundImage: 'linear-gradient(90deg, rgba(255,90,54,0.08) 0%, rgba(255,90,54,0.02) 50%, rgba(255,90,54,0.08) 100%)',
      }}
      aria-hidden="true"
    >
      {/* Row 1 */}
      <div ref={track1Ref} className="flex whitespace-nowrap gap-8 mb-3 will-change-transform">
        {[...items, ...items, ...items].map((item, idx) => (
          <div key={`r1-${idx}`} className="inline-flex items-center gap-8">
            <span
              className="font-display font-semibold text-xl sm:text-2xl lg:text-3xl uppercase tracking-tight"
              style={{ color: idx % 2 === 0 ? 'var(--ink)' : 'var(--accent)' }}
            >
              {item}
            </span>
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] opacity-75" />
          </div>
        ))}
      </div>

      {/* Row 2 (opposite direction) */}
      <div ref={track2Ref} className="flex whitespace-nowrap gap-8 will-change-transform">
        {[...items.slice().reverse(), ...items.slice().reverse(), ...items.slice().reverse()].map((item, idx) => (
          <div key={`r2-${idx}`} className="inline-flex items-center gap-8">
            <span
              className="font-mono text-xs sm:text-sm uppercase tracking-[0.22em]"
              style={{ color: 'var(--ink-2)' }}
            >
              {item}
            </span>
            <span className="text-[var(--accent)] font-mono text-xs">✦</span>
          </div>
        ))}
      </div>
    </div>
  );
}
