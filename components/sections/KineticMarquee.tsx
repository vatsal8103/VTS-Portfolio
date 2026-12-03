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
      const skew1 = track1Ref.current
        ? gsap.quickTo(track1Ref.current, 'skewX', { duration: 0.35, ease: 'power3.out' })
        : null;
      const skew2 = track2Ref.current
        ? gsap.quickTo(track2Ref.current, 'skewX', { duration: 0.35, ease: 'power3.out' })
        : null;

      ScrollTrigger.create({
        trigger: wrapRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const vel = gsap.utils.clamp(-14, 14, self.getVelocity() / 160);
          skew1?.(-vel);
          skew2?.(vel);
        },
        onLeave: () => {
          skew1?.(0);
          skew2?.(0);
        },
        onLeaveBack: () => {
          skew1?.(0);
          skew2?.(0);
        },
      });

      if (track1Ref.current) {
        gsap.fromTo(
          track1Ref.current,
          { xPercent: 0 },
          {
            xPercent: -28,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.65,
            },
          }
        );
      }

      if (track2Ref.current) {
        gsap.fromTo(
          track2Ref.current,
          { xPercent: -24 },
          {
            xPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.65,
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
        backgroundImage:
          'linear-gradient(90deg, rgba(var(--accent-rgb, 255, 90, 54), 0.14) 0%, rgba(var(--accent-rgb, 255, 90, 54), 0.03) 50%, rgba(var(--accent-rgb, 255, 90, 54), 0.14) 100%)',
        filter: 'hue-rotate(var(--color-twist, 0deg))',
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
