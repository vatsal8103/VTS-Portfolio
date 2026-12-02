'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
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

interface AboutPreviewProps {
  siteConfig: SiteConfig;
}

export function AboutPreview({ siteConfig }: AboutPreviewProps) {
  const reducedMotion = useReducedMotion();
  const t = useTranslations();

  const sectionRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const bioContainerRef = useRef<HTMLParagraphElement>(null);
  const inlineImageRef = useRef<HTMLSpanElement>(null);
  const longBioRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  const shortBio =
    siteConfig?.shortBio ||
    'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.';
  const longBio =
    siteConfig?.longBio ||
    'I am a Computer Science and Engineering student specializing in AI at SSIPMT, affiliated with CSVTU. I enjoy building full-stack applications and exploring technologies to solve real-world problems.';

  const words = shortBio.split(' ');
  const highlightKeywords = ['React.js,', 'Next.js,', 'Node.js,', 'Python,', 'AI/ML', 'Full', 'Stack'];

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (labelRef.current) {
        gsap.fromTo(
          labelRef.current,
          { x: -40, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 84%',
              end: 'bottom 15%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      }

      const wordEls = bioContainerRef.current?.querySelectorAll('.about-word');
      if (wordEls && wordEls.length > 0) {
        gsap.set(wordEls, { opacity: 0.35 });
        gsap.to(wordEls, {
          opacity: 1,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: bioContainerRef.current,
            start: 'top 95%',
            end: 'bottom 86%',
            scrub: 0.4,
          },
        });
      }

      if (inlineImageRef.current && bioContainerRef.current) {
        gsap.fromTo(
          inlineImageRef.current,
          { rotation: -18, scale: 0.82 },
          {
            rotation: 18,
            scale: 1.16,
            ease: 'none',
            scrollTrigger: {
              trigger: bioContainerRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5,
            },
          }
        );
      }

      if (longBioRef.current) {
        gsap.fromTo(
          longBioRef.current,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: longBioRef.current,
              start: 'top 88%',
              end: 'bottom 10%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      }

      if (ctaRef.current) {
        gsap.fromTo(
          ctaRef.current,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: ctaRef.current,
              start: 'top 92%',
              end: 'bottom 10%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="py-24 lg:py-32 border-t section-warm-glow bg-translucent"
      style={{ borderColor: 'var(--line)' }}
      aria-labelledby="about-heading"
    >
      <div className="container-portfolio w-full">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left: Label + Warm Status Card */}
          <div ref={labelRef} className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest block mb-3" style={{ color: 'var(--accent)' }}>
                {t('about.aboutMe') || 'About me'}
              </span>
              <h2 id="about-heading" className="font-mono text-sm uppercase tracking-wider" style={{ color: 'var(--ink-2)' }}>
                Engineering &amp; Craft
              </h2>
            </div>

            <div className="p-5 rounded-[18px] surface-tinted max-w-xs">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)] block mb-1.5">
                Focus
              </span>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
                Full Stack Architecture, AI Integrations &amp; Motion-Driven Web Experiences.
              </p>
            </div>
          </div>

          {/* Right: Copy */}
          <div className="lg:col-span-8">
            <p
              ref={bioContainerRef}
              className="text-h2 font-medium leading-[1.18] mb-8 max-w-2xl"
              style={{
                color: 'var(--ink)',
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
              }}
            >
              {words.map((word, index) => {
                const isHighlight = highlightKeywords.includes(word);
                return (
                  <span
                    key={index}
                    className="about-word inline-block mr-[0.25em]"
                    style={{ color: isHighlight ? 'var(--accent)' : undefined }}
                  >
                    {word}
                  </span>
                );
              })}
              {/* Inline circular portrait with rotating ember halo */}
              <span
                ref={inlineImageRef}
                className="relative inline-flex items-center justify-center align-middle ml-1.5 rounded-full p-[2px]"
                style={{
                  width: '1.16em',
                  height: '1.16em',
                  verticalAlign: 'middle',
                  background: 'conic-gradient(from 0deg, #FF5A36, #FF9E6D, transparent, #FF5A36)',
                }}
              >
                <span className="w-full h-full rounded-full overflow-hidden block bg-[#0B0605]">
                  <Image
                    src="/media/about/avatar.jpg"
                    alt="Vatsal Chauhan"
                    width={64}
                    height={64}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </span>
              </span>
            </p>

            <p
              ref={longBioRef}
              className="text-body leading-relaxed mb-8 max-w-2xl"
              style={{ color: 'var(--ink-2)' }}
            >
              {longBio}
            </p>

            <div ref={ctaRef} className="flex flex-wrap items-center gap-4">
              <Link
                href="/about"
                className="group relative inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider px-5 py-2.5 rounded-full surface-tinted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{ color: 'var(--ink)' }}
                data-cursor="link"
              >
                <span>{t('about.moreAbout') || 'More about me'}</span>
                <svg
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>

              <Link
                href="/services"
                className="font-mono text-xs uppercase tracking-wider text-[var(--accent)] underline underline-offset-4 hover:opacity-80"
                data-cursor="link"
              >
                Explore Services ↗
              </Link>

              <Link
                href="/resume"
                className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-full surface-tinted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{ color: 'var(--ink)' }}
                data-cursor="link"
                data-cursor-label="RESUME"
              >
                <span>Resume</span>
                <span>↗</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
