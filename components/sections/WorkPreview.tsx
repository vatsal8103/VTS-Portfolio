'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSplitText } from '@/lib/split-text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTranslations } from 'next-intl';
import { getProjects } from '@/lib/content';
import { motionTokens, getEase, getDuration } from '@/lib/motion';
import Image from 'next/image';

gsap.registerPlugin(ScrollTrigger);

interface ProjectCardProps {
  project: {
    id: string;
    slug: string;
    title: string;
    type: string;
    year?: string;
    thumbnail?: string;
  };
  index: number;
  isEven: boolean;
}

function ProjectCard({ project, index, isEven }: ProjectCardProps) {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLAnchorElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const innerImageRef = useRef<HTMLImageElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const underlineRef = useRef<HTMLSpanElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersFinePointer, setPrefersFinePointer] = useState(false);

  // Split title into lines for reveal animation
  const { elementRef: titleElementRef, lines: titleLines } = useSplitText({
    type: 'lines',
    lineClass: 'split-line',
    ariaLabel: project.title,
  });

  // Cast the ref to HTMLHeadingElement
  const titleElementRefTyped = titleElementRef as React.RefObject<HTMLHeadingElement | null>;

  // Combined ref for title element
  const combinedTitleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    combinedTitleRef.current = titleElementRefTyped.current || titleRef.current;
  }, [titleElementRefTyped.current, titleRef.current]);

  // Entry animation
  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // Initial states
      gsap.set(imageRef.current, { scale: 1.15 });
      gsap.set(titleLines, { yPercent: 110, opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: cardRef.current,
          start: 'top 85%',
          once: true,
        },
      });

      // Image mask-image reveal (using Reveal component pattern)
      tl.to(imageRef.current, {
        scale: 1,
        duration: 1.2,
        ease: getEase('outExpo', false),
      });

      // Title lines reveal 0.15s after image starts
      tl.to(titleLines, {
        yPercent: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.05,
        ease: getEase('outExpo', false),
      }, '-=0.15');

      return () => tl.kill();
    }, cardRef);

    return () => ctx.revert();
  }, [titleLines, reducedMotion]);

  // Parallax effect on inner image
  useEffect(() => {
    if (reducedMotion) return;
    if (!cardRef.current || !innerImageRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: cardRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const progress = self.progress;
          const yPercent = gsap.utils.interpolate(-7.5, 7.5, progress);
          gsap.set(innerImageRef.current, { yPercent });
        },
      });
    }, cardRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Check for fine pointer (mouse) vs touch
  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: fine)');
    setPrefersFinePointer(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersFinePointer(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Hover animations
  const handleMouseEnter = () => {
    if (reducedMotion || !prefersFinePointer) return;
    setIsHovered(true);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { duration: 0.6, ease: getEase('soft', false) } });

      // Image scale
      if (innerImageRef.current) {
        tl.to(innerImageRef.current, { scale: 1.06 }, 0);
      }

      // Title shift
      if (combinedTitleRef.current) {
        tl.to(combinedTitleRef.current, { x: 8 }, 0);
      }

      // Underline grow
      if (underlineRef.current) {
        tl.to(underlineRef.current, { scaleX: 1 }, 0);
      }

      // Sibling cards dim - find all project cards and dim siblings
      const allCards = document.querySelectorAll('[data-project-card]');
      allCards.forEach((card) => {
        if (card !== cardRef.current) {
          tl.to(card, { opacity: 0.5 }, 0);
        }
      });
    }, cardRef);

    return () => ctx.revert();
  };

  const handleMouseLeave = () => {
    if (reducedMotion || !prefersFinePointer) return;
    setIsHovered(false);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { duration: 0.6, ease: getEase('soft', false) } });

      // Image scale back
      if (innerImageRef.current) {
        tl.to(innerImageRef.current, { scale: 1 }, 0);
      }

      // Title shift back
      if (combinedTitleRef.current) {
        tl.to(combinedTitleRef.current, { x: 0 }, 0);
      }

      // Underline shrink
      if (underlineRef.current) {
        tl.to(underlineRef.current, { scaleX: 0 }, 0);
      }

      // Sibling cards restore
      const allCards = document.querySelectorAll('[data-project-card]');
      allCards.forEach((card) => {
        if (card !== cardRef.current) {
          tl.to(card, { opacity: 1 }, 0);
        }
      });
    }, cardRef);

    return () => ctx.revert();
  };

  // Touch handling - just navigate on tap
  const handleTouchStart = () => {
    // On touch, we don't apply hover effects, just allow navigation
    // The link will handle navigation naturally
  };

  return (
    <Link
      ref={cardRef}
      href={`/work/${project.slug}`}
      className="group block relative"
      data-cursor="view"
      data-project-card
      aria-label={`${project.title}. ${project.type}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      style={{
        opacity: 1,
        willChange: 'transform, opacity',
        marginTop: isEven ? '12vw' : 0,
      }}
    >
      {/* Image Container */}
      <div
        ref={imageRef}
        className="relative aspect-[4/3] rounded-[16px] overflow-hidden"
        style={{ backgroundColor: 'var(--bg-2)' }}
        aria-hidden="true"
      >
        {project.thumbnail ? (
          <Image
            ref={innerImageRef}
            src={project.thumbnail}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transformOrigin: 'center center',
              height: '115%',
              width: '115%',
              top: '-7.5%',
              left: '-7.5%',
            }}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ color: 'var(--ink-3)' }}>
            {project.title}
          </div>
        )}
      </div>

      {/* Title & Year Row */}
      <div className="flex items-baseline justify-between gap-4 mt-4 pt-4 border-t" style={{ borderColor: 'var(--line)' }}>
        <h3
          ref={(el) => {
            titleRef.current = el;
            // titleElementRef is typed as HTMLElement, but we receive HTMLHeadingElement
            // We don't need to assign it back since combinedTitleRef handles it
          }}
          className="font-mono text-base leading-snug relative"
          style={{
            color: 'var(--ink)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <span ref={combinedTitleRef}>{project.title}</span>
          {/* Accent underline */}
          <span
            ref={underlineRef}
            className="absolute bottom-0 left-0 h-px w-full origin-left"
            style={{
              backgroundColor: 'var(--accent)',
              transform: 'scaleX(0)',
              transformOrigin: 'left center',
            }}
            aria-hidden="true"
          />
        </h3>
        <time className="font-mono text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: 'var(--ink-2)' }}>
          {project.year}
        </time>
      </div>
    </Link>
  );
}

export function WorkPreview() {
  const reducedMotion = useReducedMotion();
  const t = useTranslations('common');
  const projects = getProjects();

  // Get 7 most recent projects (sorted by order, then take first 7)
  const recentProjects = projects.slice(0, 7);

  // Header H2 split into words
  const { elementRef: h2Ref, words: h2Words } = useSplitText({
    type: 'words',
    wordClass: 'split-word',
    ariaLabel: t('work.latestWork') || 'Latest Work',
  });

  // Cast the ref to HTMLHeadingElement for the h2 element ref
  const h2RefTyped = h2Ref as React.RefObject<HTMLHeadingElement | null>;

  // Header entry animation
  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.set(h2Words, { yPercent: 110, opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: h2RefTyped.current,
          start: 'top 85%',
          once: true,
        },
      });

      tl.to(h2Words, {
        yPercent: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.05,
        ease: getEase('outExpo', false),
      });

      return () => tl.kill();
    }, h2Ref);

    return () => ctx.revert();
  }, [h2Words, h2Ref, reducedMotion]);

  return (
    <section id="work" className="py-20 lg:py-32" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="container-portfolio w-full">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-4 mb-12 lg:mb-16">
          <h2
            ref={h2RefTyped}
            className="text-h2 font-medium leading-[1.1]"
            style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
          >
            {t('work.latestWork') || 'Latest Work'}
          </h2>

          {/* Show All Link with text-roll hover */}
          <Link
            href="/work"
            className="relative inline-flex items-center gap-2 text-sm font-medium uppercase tracking-wider"
            style={{ color: 'var(--ink-2)' }}
            data-cursor="link"
          >
            <span className="relative overflow-hidden">
              <span className="block transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-[-100%]">
                {t('work.showAll') || 'Show all'}
              </span>
              <span className="absolute top-full left-0 block transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)]">
                {t('work.showAll') || 'Show all'}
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

        {/* Grid */}
        <div
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12"
          style={{ alignItems: 'start' }}
        >
          {recentProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              isEven={index % 2 === 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}