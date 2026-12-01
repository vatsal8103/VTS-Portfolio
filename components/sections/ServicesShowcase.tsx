'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/i18n';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { Service } from '@/lib/schema';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function ServicesShowcase({ services }: { services: Service[] }) {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.srv-head',
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'expo.out' }
      );

      gsap.utils.toArray<HTMLElement>('[data-service-card]').forEach((card, idx) => {
        gsap.fromTo(
          card,
          { y: 70, scale: 0.94, opacity: 0.15 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top 95%',
              end: 'top 50%',
              scrub: 0.65,
            },
            delay: idx * 0.05,
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={rootRef} className="pt-28 lg:pt-36 pb-24 section-warm-glow" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="container-portfolio">
        <div className="max-w-3xl mb-14 lg:mb-20">
          <span className="srv-head font-mono text-xs uppercase tracking-widest block mb-3" style={{ color: 'var(--accent)' }}>
            Capabilities
          </span>
          <h1
            className="srv-head text-hero font-semibold leading-[0.95] mb-6"
            style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
          >
            Services &amp; Craft
          </h1>
          <p className="srv-head text-lg leading-relaxed" style={{ color: 'var(--ink-2)' }}>
            End-to-end engineering from interactive animated interfaces to full-stack platforms and intelligent Python systems.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {services.map((service, index) => (
            <Link
              key={service.id}
              href={`/services/${service.slug}`}
              data-service-card
              data-cursor="view"
              className="group relative flex flex-col justify-between p-8 rounded-[24px] overflow-hidden surface-tinted transition-colors duration-500"
            >
              <div
                className="absolute inset-0 bg-[var(--accent)] translate-y-[102%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 z-0 pointer-events-none"
                aria-hidden="true"
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                  <span className="font-mono text-3xl font-bold poster-index-stroke">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="w-9 h-9 rounded-full border border-[var(--accent)]/40 flex items-center justify-center text-[var(--accent)] group-hover:border-black group-hover:text-black transition-colors">
                    ↗
                  </span>
                </div>

                <h2
                  className="text-2xl sm:text-3xl font-semibold mb-4 transition-colors duration-500 group-hover:text-[#0B0605]"
                  style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
                >
                  {service.title}
                </h2>

                <p className="text-body leading-relaxed mb-8 transition-colors duration-500 group-hover:text-[#1C110C]" style={{ color: 'var(--ink-2)' }}>
                  {service.description}
                </p>
              </div>

              <div className="relative z-10 flex flex-wrap gap-2 pt-4 border-t border-[var(--line)] group-hover:border-black/20">
                {service.features?.slice(0, 3).map((feat) => (
                  <span
                    key={feat}
                    className="font-mono text-[11px] px-2.5 py-1 rounded-full transition-colors duration-500 group-hover:bg-black/15 group-hover:text-black"
                    style={{
                      backgroundColor: 'rgba(255, 90, 54, 0.14)',
                      color: 'var(--accent)',
                    }}
                  >
                    {feat}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ServiceDetailView({ service }: { service: Service }) {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.sd-item',
        { y: 36, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, stagger: 0.08, ease: 'expo.out' }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [reducedMotion, service.slug]);

  return (
    <section ref={rootRef} className="pt-28 lg:pt-36 pb-24 section-warm-glow" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="container-portfolio max-w-4xl mx-auto">
        <div className="sd-item mb-8">
          <Link
            href="/services"
            data-cursor="link"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-full surface-tinted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            style={{ color: 'var(--ink-2)' }}
          >
            <span>←</span>
            <span>All Services</span>
          </Link>
        </div>

        <span className="sd-item font-mono text-xs uppercase tracking-widest block mb-3" style={{ color: 'var(--accent)' }}>
          Service Offering
        </span>

        <h1 className="sd-item text-hero font-semibold leading-[0.95] mb-6" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
          {service.title}
        </h1>

        <p className="sd-item text-lg sm:text-xl leading-relaxed mb-12" style={{ color: 'var(--ink-2)' }}>
          {service.description}
        </p>

        {service.features && service.features.length > 0 && (
          <div className="sd-item mb-14">
            <h2 className="font-mono text-xs uppercase tracking-widest mb-6" style={{ color: 'var(--accent)' }}>
              Key Deliverables &amp; Scope
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {service.features.map((feat, i) => (
                <div
                  key={feat}
                  className="p-5 rounded-[16px] surface-tinted flex items-center gap-4 transition-transform duration-300 hover:translate-x-1"
                >
                  <span className="font-mono text-sm font-bold text-[var(--accent)]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-body" style={{ color: 'var(--ink)' }}>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="sd-item p-8 rounded-[24px] surface-tinted flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-semibold mb-1" style={{ color: 'var(--ink)' }}>
              Have a project in mind?
            </h3>
            <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
              Let&apos;s discuss scope, architecture, and timeline.
            </p>
          </div>
          <Link
            href="/contact"
            data-cursor="link"
            className="px-6 py-3 rounded-full font-mono text-xs uppercase tracking-wider transition-transform duration-300 hover:scale-105"
            style={{ backgroundColor: 'var(--accent)', color: '#FFFFFF' }}
          >
            Start a Project →
          </Link>
        </div>
      </div>
    </section>
  );
}
