'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/i18n';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { Project } from '@/lib/schema';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface ProjectCaseStudyProps {
  project: Project;
  nextProject?: Project;
}

const caseStudyHighlights: Record<string, { overview: string; architecture: string[]; impact: string }> = {
  'satquery-ai': {
    overview:
      'Built for rapid analysis of multi-spectral satellite imagery, combining automated feature extraction, natural-language querying, and visual change-detection pipelines inside a responsive Next.js workspace.',
    architecture: [
      'Interactive region-of-interest viewer with multi-layer imagery overlay',
      'Conversational query pipeline for spatial reasoning and change inspection',
      'Modular Python inference service coupled with Next.js frontend',
      'Real-time visual feedback and annotated coordinate reporting',
    ],
    impact: 'Transforms raw satellite feeds into actionable visual intelligence in seconds.',
  },
  schedulo: {
    overview:
      'A full-stack activity & time management platform built with Next.js, TypeScript, and Prisma, focused on frictionless daily scheduling, priority tagging, and responsive team coordination.',
    architecture: [
      'Type-safe Next.js App Router workflows with Prisma & relational schemas',
      'Fluid drag-and-adjust timeline slots and conflict-aware scheduling',
      'Clean Tailwind UI system with responsive desktop and mobile boards',
      'Instant optimistic updates and server-validated persistence',
    ],
    impact: 'Delivers fast, structured scheduling with clean UI transitions.',
  },
  'mental-health-score': {
    overview:
      'A predictive assessment application combining structured intake workflows with machine learning scoring pipelines in Python & FastAPI to surface clear, interpretable wellness metrics.',
    architecture: [
      'Guided multi-step user assessment form with client & server validation',
      'FastAPI scoring backend powered by trained scikit-learn pipelines',
      'Instant breakdown charts and personalized next-step recommendations',
      'Privacy-conscious stateless scoring flow with clean Next.js presentation',
    ],
    impact: 'Bridges approachable frontend UX with reliable real-time prediction APIs.',
  },
  'spotify-clone': {
    overview:
      'A responsive, studio-grade web audio player recreating smooth playlist browsing, custom playback scrubbing, track queues, and reactive UI micro-interactions.',
    architecture: [
      'Custom HTML5 Web Audio playback controller with live seek & volume state',
      'Responsive multi-pane grid adapting cleanly from desktop to mobile',
      'Smooth CSS/JS animations across track cards, player controls, and lists',
      'Modular React component architecture for playlists and track rows',
    ],
    impact: 'Demonstrates high-craft frontend engineering and interactive media state management.',
  },
};

export function ProjectCaseStudy({ project, nextProject }: ProjectCaseStudyProps) {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const heroImgRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);

  const extra = caseStudyHighlights[project.slug] || {
    overview: project.description,
    architecture: project.technologies?.map((t) => `Engineered with ${t}`) || [],
    impact: 'Designed and shipped end-to-end with focus on speed, clarity, and polish.',
  };

  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cs-hero-item',
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'expo.out' }
      );

      if (heroImgRef.current) {
        gsap.fromTo(
          heroImgRef.current,
          { scale: 0.94, opacity: 0.2, clipPath: 'inset(10% 0% 10% 0% round 24px)' },
          {
            scale: 1,
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 24px)',
            duration: 1.15,
            ease: 'expo.out',
          }
        );

        gsap.to(heroImgRef.current, {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: heroImgRef.current,
            start: 'top 15%',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }

      const galleryCards = gsap.utils.toArray<HTMLElement>('[data-gallery-card]', galleryRef.current);
      galleryCards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 80, scale: 0.92, opacity: 0.15 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top 95%',
              end: 'top 45%',
              scrub: 0.7,
            },
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotion, project.slug]);

  return (
    <article ref={rootRef} className="pt-28 lg:pt-36 pb-24 section-warm-glow" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="container-portfolio">
        {/* Back Breadcrumb */}
        <div className="cs-hero-item mb-8">
          <Link
            href="/work"
            data-cursor="link"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-4 py-2 rounded-full surface-tinted transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            style={{ color: 'var(--ink-2)' }}
          >
            <span>←</span>
            <span>All Projects</span>
          </Link>
        </div>

        {/* Title & Metadata */}
        <div className="grid lg:grid-cols-12 gap-8 items-end mb-10">
          <div className="lg:col-span-8">
            <span className="cs-hero-item font-mono text-xs uppercase tracking-widest block mb-3" style={{ color: 'var(--accent)' }}>
              {project.type}
            </span>
            <h1
              className="cs-hero-item text-hero font-semibold tracking-tight leading-[0.95] mb-4"
              style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}
            >
              {project.title}
            </h1>
            <p className="cs-hero-item text-lg sm:text-xl leading-relaxed max-w-2xl" style={{ color: 'var(--ink-2)' }}>
              {project.description}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3 cs-hero-item">
            {project.repo && (
              <a
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="link"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-mono text-xs uppercase tracking-wider transition-transform duration-300 hover:scale-105"
                style={{ backgroundColor: 'var(--accent)', color: '#FFFFFF' }}
              >
                <span>Source Code</span>
                <span>↗</span>
              </a>
            )}
            {project.link && project.link !== project.repo && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="link"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-mono text-xs uppercase tracking-wider surface-tinted transition-colors hover:border-[var(--accent)]"
                style={{ color: 'var(--ink)' }}
              >
                <span>Live View</span>
                <span>↗</span>
              </a>
            )}
          </div>
        </div>

        {/* Key Specs Strip */}
        <div className="cs-hero-item grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <div className="p-4 rounded-[16px] surface-tinted">
            <span className="font-mono text-[11px] uppercase tracking-wider block mb-1" style={{ color: 'var(--accent)' }}>
              Role
            </span>
            <p className="font-medium text-sm" style={{ color: 'var(--ink)' }}>{project.role}</p>
          </div>
          <div className="p-4 rounded-[16px] surface-tinted">
            <span className="font-mono text-[11px] uppercase tracking-wider block mb-1" style={{ color: 'var(--accent)' }}>
              Year
            </span>
            <p className="font-medium text-sm" style={{ color: 'var(--ink)' }}>{project.year}</p>
          </div>
          <div className="p-4 rounded-[16px] surface-tinted col-span-2">
            <span className="font-mono text-[11px] uppercase tracking-wider block mb-2" style={{ color: 'var(--accent)' }}>
              Stack
            </span>
            <div className="flex flex-wrap gap-1.5">
              {project.technologies?.map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-[11px] px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: 'rgba(255, 90, 54, 0.14)',
                    color: 'var(--accent)',
                    border: '1px solid rgba(255, 90, 54, 0.28)',
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Hero Poster Banner */}
        {project.thumbnail && (
          <div
            ref={heroImgRef}
            className="relative aspect-[16/9] w-full rounded-[24px] overflow-hidden mb-16 border"
            style={{ borderColor: 'var(--line)', backgroundColor: 'var(--bg-2)' }}
          >
            <Image
              src={project.thumbnail}
              alt={project.title}
              fill
              priority
              sizes="95vw"
              className="object-cover"
            />
          </div>
        )}

        {/* Overview & Architecture */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 mb-20">
          <div className="lg:col-span-5">
            <span className="font-mono text-xs uppercase tracking-widest block mb-3" style={{ color: 'var(--accent)' }}>
              Overview
            </span>
            <h2 className="text-h3 font-medium mb-4" style={{ color: 'var(--ink)' }}>
              Problem &amp; Execution
            </h2>
            <p className="text-body leading-relaxed mb-6" style={{ color: 'var(--ink-2)' }}>
              {extra.overview}
            </p>
            <div className="p-5 rounded-[16px] surface-tinted">
              <span className="font-mono text-[11px] uppercase tracking-wider block mb-1" style={{ color: 'var(--accent)' }}>
                Outcome
              </span>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
                {extra.impact}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <span className="font-mono text-xs uppercase tracking-widest block mb-3" style={{ color: 'var(--accent)' }}>
              Architecture
            </span>
            <h2 className="text-h3 font-medium mb-6" style={{ color: 'var(--ink)' }}>
              Key Technical Highlights
            </h2>
            <div className="space-y-4">
              {extra.architecture.map((point, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-4 p-5 rounded-[16px] surface-tinted transition-transform duration-300 hover:translate-x-2"
                >
                  <span className="font-mono text-sm font-bold text-[var(--accent)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="text-body" style={{ color: 'var(--ink)' }}>{point}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Gallery Posters */}
        {project.images && project.images.length > 0 && (
          <div ref={galleryRef} className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24">
            {project.images.map((img, i) => (
              <div
                key={i}
                data-gallery-card
                className="relative aspect-[4/3] rounded-[20px] overflow-hidden border"
                style={{ borderColor: 'var(--line)', backgroundColor: 'var(--bg-2)' }}
              >
                <Image
                  src={img}
                  alt={`${project.title} preview ${i + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        )}

        {/* Next Project Poster Card */}
        {nextProject && (
          <div className="pt-14 border-t" style={{ borderColor: 'var(--line)' }}>
            <span className="font-mono text-xs uppercase tracking-widest block mb-4" style={{ color: 'var(--accent)' }}>
              Next Project
            </span>
            <Link
              href={`/work/${nextProject.slug}`}
              data-cursor="view"
              className="group relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-8 rounded-[24px] overflow-hidden surface-tinted transition-colors duration-500"
            >
              <div
                className="absolute inset-0 bg-[var(--accent)] translate-y-[102%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 z-0 pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative z-10">
                <p className="font-mono text-xs uppercase tracking-wider mb-1 text-[var(--accent)] group-hover:text-black transition-colors">
                  {nextProject.type} • {nextProject.year}
                </p>
                <h3 className="font-display text-3xl lg:text-5xl font-semibold group-hover:text-[#0B0605] transition-colors" style={{ color: 'var(--ink)' }}>
                  {nextProject.title}
                </h3>
              </div>
              <span className="relative z-10 font-mono text-sm uppercase tracking-wider px-5 py-2.5 rounded-full bg-[var(--accent)] text-white group-hover:bg-[#0B0605] transition-colors">
                Explore Case Study →
              </span>
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
