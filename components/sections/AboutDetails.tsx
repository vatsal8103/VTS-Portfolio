'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function AboutDetails({ skills }: { skills: string[] }) {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.skill-pill',
        { y: 24, scale: 0.9, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.65,
          stagger: 0.03,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 86%',
            end: 'bottom 10%',
            toggleActions: 'play reverse play reverse',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="py-20 lg:py-28 border-t section-warm-glow"
      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--line)' }}
    >
      <div className="container-portfolio grid lg:grid-cols-12 gap-10 lg:gap-16">
        <div className="lg:col-span-5">
          <span className="font-mono text-xs uppercase tracking-widest block mb-3" style={{ color: 'var(--accent)' }}>
            Education
          </span>
          <h2 className="text-h3 font-medium mb-6" style={{ color: 'var(--ink)' }}>
            Academic Foundation
          </h2>
          <div className="space-y-4">
            <div className="p-6 rounded-[20px] surface-tinted">
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
                  B.Tech CSE (AI)
                </span>
                <span className="font-mono text-xs" style={{ color: 'var(--ink-2)' }}>
                  2024 – 2028 • CPI: 8.0
                </span>
              </div>
              <h3 className="text-lg font-medium mb-1" style={{ color: 'var(--ink)' }}>
                SSIPMT, Raipur
              </h3>
              <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
                Shri Shankaracharya Institute of Professional Management and Technology (Affiliated with CSVTU)
              </p>
            </div>

            <div className="p-5 rounded-[18px] surface-tinted">
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
                  Higher Secondary (XII)
                </span>
                <span className="font-mono text-xs" style={{ color: 'var(--ink-2)' }}>
                  2023 • 80%
                </span>
              </div>
              <h3 className="text-base font-medium" style={{ color: 'var(--ink)' }}>
                Holy Cross Sr. Sec. School
              </h3>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <span className="font-mono text-xs uppercase tracking-widest block mb-3" style={{ color: 'var(--accent)' }}>
            Technical Stack
          </span>
          <h2 className="text-h3 font-medium mb-6" style={{ color: 'var(--ink)' }}>
            Tools &amp; Technologies
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {skills.map((skill) => (
              <span
                key={skill}
                className="skill-pill font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-full surface-tinted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{ color: 'var(--ink)' }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
