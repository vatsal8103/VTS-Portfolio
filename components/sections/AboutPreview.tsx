'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSplitText } from '@/lib/split-text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTranslations } from 'next-intl';
import { motionTokens, getEase, getDuration } from '@/lib/motion';
import Image from 'next/image';
import type { SiteConfig } from '@/lib/schema';

gsap.registerPlugin(ScrollTrigger);

interface AboutPreviewProps {
  siteConfig: SiteConfig;
}

export function AboutPreview({ siteConfig }: AboutPreviewProps) {
  const reducedMotion = useReducedMotion();
  const t = useTranslations();

  const shortBio = siteConfig?.shortBio || 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.';
  const longBio = siteConfig?.longBio || 'I am a Computer Science and Engineering student specializing in AI at SSIPMT, affiliated with CSVTU. I enjoy building full-stack applications and exploring AI/ML technologies to solve real-world problems. My interests include web development, machine learning, and data structures and algorithms.';

  // Split shortBio into words for scroll-scrub opacity animation
  const { elementRef: bioRef, words: bioWords } = useSplitText({
    type: 'words',
    wordClass: 'split-word',
    ariaLabel: shortBio,
  });

  // Cast refs to HTMLParagraphElement for p elements
  const bioRefTyped = bioRef as React.RefObject<HTMLParagraphElement | null>;

  // Split longBio into words for fade-up animation
  const { elementRef: longBioRef, words: longBioWords } = useSplitText({
    type: 'words',
    wordClass: 'split-word',
    ariaLabel: longBio,
  });

  const longBioRefTyped = longBioRef as React.RefObject<HTMLParagraphElement | null>;

  // Reference for the inline image
  const inlineImageRef = useRef<HTMLImageElement>(null);
  const [prefersFinePointer, setPrefersFinePointer] = useState(false);

  // Check for fine pointer (mouse) vs touch
  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: fine)');
    setPrefersFinePointer(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersFinePointer(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Scroll-scrub opacity animation for shortBio words
  useEffect(() => {
    if (reducedMotion) return;
    if (!bioRefTyped.current || bioWords.length === 0) return;

    const ctx = gsap.context(() => {
      // Set initial opacity to 0.18 for all words
      gsap.set(bioWords, { opacity: 0.18 });

      // Alternative approach: use a single timeline with stagger tied to scroll progress
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: bioRefTyped.current,
          start: 'top 80%',
          end: 'bottom 40%',
          scrub: true,
        },
      });

      gsap.set(bioWords, { opacity: 0.18 });

      tl.to(bioWords, {
        opacity: 1,
        stagger: {
          each: 0.02,
          from: 'start',
        },
        ease: 'none',
        duration: bioWords.length * 0.02, // approximate
      }, 0);

      return () => ctx.revert();
    }, bioRefTyped);

    return () => ctx.revert();
  }, [bioWords, bioRefTyped, reducedMotion]);

  // Scroll-scrub rotation animation for inline image
  useEffect(() => {
    if (reducedMotion) return;
    if (!inlineImageRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: bioRefTyped.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const progress = self.progress;
          const rotation = gsap.utils.interpolate(-8, 8, progress);
          gsap.set(inlineImageRef.current, { rotation });
        },
      });
    }, bioRefTyped);

    return () => ctx.revert();
  }, [bioRefTyped, reducedMotion]);

  // Fade-up animation for longBio words
  useEffect(() => {
    if (reducedMotion) return;
    if (!longBioRefTyped.current || longBioWords.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.set(longBioWords, { y: 20, opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: longBioRefTyped.current,
          start: 'top 85%',
          once: true,
        },
      });

      tl.to(longBioWords, {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.03,
        ease: getEase('outExpo', false),
      });

      return () => tl.kill();
    }, longBioRefTyped);

    return () => ctx.revert();
  }, [longBioWords, longBioRefTyped, reducedMotion]);

  // Hover animation for inline image
  const handleImageMouseEnter = () => {
    if (reducedMotion || !prefersFinePointer) return;
    if (!inlineImageRef.current) return;

    gsap.to(inlineImageRef.current, {
      scale: 1.15,
      duration: 0.8,
      ease: 'elastic.out(1, 0.5)',
    });
  };

  const handleImageMouseLeave = () => {
    if (reducedMotion || !prefersFinePointer) return;
    if (!inlineImageRef.current) return;

    gsap.to(inlineImageRef.current, {
      scale: 1,
      duration: 0.8,
      ease: 'elastic.out(1, 0.5)',
    });
  };

  return (
    <section
      id="about"
      className="py-20 lg:py-32"
      style={{ backgroundColor: 'var(--bg)' }}
      aria-labelledby="about-heading"
    >
      <div className="container-portfolio w-full">
        {/* Two-column on desktop: label left (About me mono), copy right */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Left: Label */}
          <div className="lg:pr-8">
            <span className="font-mono text-xs uppercase tracking-wider block mb-4" style={{ color: 'var(--accent)' }}>
              {t('about.aboutMe') || 'About me'}
            </span>
          </div>

          {/* Right: Copy */}
          <div>
            {/* Main paragraph with scroll-scrub word opacity */}
            <p
              ref={bioRefTyped}
              className="text-h2 font-medium leading-[1.2] mb-8 max-w-xl"
              style={{
                color: 'var(--ink)',
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
              }}
            >
              {shortBio.split(' ').map((word, index) => (
                <span key={index} className="split-word inline-block">
                  {word}
                  {index < shortBio.split(' ').length - 1 && ' '}
                </span>
              ))}
              {/* Inline media: small rounded image placed mid-sentence */}
              <span className="inline-block align-middle ml-1 mr-1" style={{ verticalAlign: 'middle' }}>
                <Image
                  ref={inlineImageRef}
                  src="/media/about/avatar.jpg"
                  alt=""
                  width={32}
                  height={32}
                  className="rounded-full inline-block"
                  style={{
                    width: '1em',
                    height: '1em',
                    objectFit: 'cover',
                    transformOrigin: 'center center',
                    verticalAlign: 'middle',
                  }}
                  loading="lazy"
                  onMouseEnter={handleImageMouseEnter}
                  onMouseLeave={handleImageMouseLeave}
                  aria-hidden="true"
                />
              </span>
            </p>

            {/* Secondary paragraph with fade-up */}
            <p
              ref={longBioRefTyped}
              className="text-body leading-relaxed mb-8 max-w-xl"
              style={{ color: 'var(--ink-2)' }}
            >
              {longBio}
            </p>

            {/* Link More about me → /about (same arrow link pattern) */}
            <Link
              href="/about"
              className="relative inline-flex items-center gap-2 text-sm font-medium uppercase tracking-wider"
              style={{ color: 'var(--ink-2)' }}
              data-cursor="link"
            >
              <span className="relative overflow-hidden">
                <span className="block transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-[-100%]">
                  {t('about.moreAbout') || 'More about me'}
                </span>
                <span className="absolute top-full left-0 block transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)]">
                  {t('about.moreAbout') || 'More about me'}
                </span>
              </span>
              {/* Arrow icon translates 6px on hover */}
              <svg
                className="w-4 h-4 transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[6px]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4-4 4m-6-12l4 4-4 4" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}