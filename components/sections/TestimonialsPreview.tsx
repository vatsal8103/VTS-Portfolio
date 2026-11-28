'use client';

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { gsap } from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { getTestimonials } from '@/lib/content';
import type { Testimonial } from '@/lib/schema';
import { useTranslations } from 'next-intl';
import { getEase } from '@/lib/motion';
import Link from 'next/link';

gsap.registerPlugin();

interface TestimonialsPreviewProps {
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

function TextRollCounter({ current, total }: { current: number; total: number }) {
  const currentStr = String(current).padStart(2, '0');
  const totalStr = String(total).padStart(2, '0');

  return (
    <span className="font-mono text-sm" style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink)' }}>
      <span
        className="inline-block overflow-hidden"
        style={{ width: '1.5em', height: '1.2em', verticalAlign: 'bottom' }}
      >
        <span
          className="block transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            transform: `translateY(-${(current - 1) * 100}%)`,
          }}
        >
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className="block h-[1.2em]" style={{ lineHeight: '1.2em' }}>
              {String(i + 1).padStart(2, '0')}
            </span>
          ))}
        </span>
      </span>
      <span className="ml-1 opacity-40">/ {totalStr}</span>
    </span>
  );
}

function QuoteLines({ text, isActive, direction = 'in' }: { text: string; isActive: boolean; direction?: 'in' | 'out' }) {
  const linesRef = useRef<HTMLSpanElement[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  // Split text into lines
  const lines = useMemo(() => {
    // Split by sentences or create artificial lines for animation
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';
    const maxWordsPerLine = 8;

    words.forEach((word, index) => {
      currentLine += (currentLine ? ' ' : '') + word;
      if ((index + 1) % maxWordsPerLine === 0 || index === words.length - 1) {
        lines.push(currentLine);
        currentLine = '';
      }
    });
    return lines.length > 0 ? lines : [text];
  }, [text]);

  // Animation effect
  useEffect(() => {
    if (reducedMotion) return;
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      const lineElements = containerRef.current?.querySelectorAll('[data-line]');
      if (!lineElements || lineElements.length === 0) return;

      if (isActive && direction === 'in') {
        // Incoming: 110% → 0
        gsap.set(lineElements, { yPercent: 110, opacity: 0 });
        gsap.to(lineElements, {
          yPercent: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.05,
          ease: getEase('outExpo', false),
        });
      } else if (!isActive && direction === 'out') {
        // Outgoing: 0 → -110%
        gsap.to(lineElements, {
          yPercent: -110,
          opacity: 0,
          duration: 0.7,
          stagger: 0.05,
          ease: getEase('inOutQuart', false),
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, [isActive, direction, reducedMotion, lines.length]);

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ willChange: 'transform, opacity' }}
      aria-hidden={!isActive}
    >
      {lines.map((line, index) => (
        <span
          key={index}
          data-line
          className="block leading-[1.2]"
          style={{ opacity: isActive ? 1 : 0 }}
        >
          {line}
        </span>
      ))}
    </div>
  );
}

function ArrowButton({
  onClick,
  disabled,
  ariaLabel,
  direction,
  className = ''
}: {
  onClick: () => void;
  disabled?: boolean;
  ariaLabel: string;
  direction: 'prev' | 'next';
  className?: string;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [prefersFinePointer, setPrefersFinePointer] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: fine)');
    setPrefersFinePointer(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersFinePointer(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (reducedMotion || !prefersFinePointer || !buttonRef.current) return;

    const ctx = gsap.context(() => {
      if (isHovered && !disabled) {
        gsap.to(buttonRef.current, {
          backgroundColor: 'var(--ink)',
          color: 'var(--bg)',
          duration: 0.3,
          ease: getEase('soft', false),
        });
      } else {
        gsap.to(buttonRef.current, {
          backgroundColor: 'transparent',
          color: 'var(--ink)',
          duration: 0.3,
          ease: getEase('soft', false),
        });
      }
    }, buttonRef);

    return () => ctx.revert();
  }, [isHovered, disabled, reducedMotion, prefersFinePointer]);

  return (
    <button
      ref={buttonRef}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`relative flex items-center justify-center rounded-full border transition-all duration-300 ${className}`}
      style={{
        width: '48px',
        height: '48px',
        borderColor: 'var(--line)',
        backgroundColor: 'transparent',
        color: 'var(--ink)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-cursor={disabled ? 'default' : 'link'}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ transform: direction === 'prev' ? 'rotate(180deg)' : 'rotate(0deg)' }}
      >
        <path d="M5 12h14M12 5l7 7-7 7" />
      </svg>
    </button>
  );
}

function TestimonialSlide({
  testimonial,
  isActive,
  onLinkClick,
}: {
  testimonial: Testimonial;
  isActive: boolean;
  onLinkClick?: (e: React.MouseEvent) => void;
}) {
  const reducedMotion = useReducedMotion();
  const slideRef = useRef<HTMLDivElement>(null);
  const authorRef = useRef<HTMLDivElement>(null);

  // Entry/exit animations
  useEffect(() => {
    if (reducedMotion) return;
    if (!slideRef.current || !authorRef.current) return;

    const ctx = gsap.context(() => {
      const quoteLines = slideRef.current?.querySelectorAll('[data-line]');
      const authorBlock = authorRef.current;

      if (isActive) {
        // Incoming quote lines: 110% → 0
        if (quoteLines && quoteLines.length > 0) {
          gsap.set(quoteLines, { yPercent: 110, opacity: 0 });
          gsap.to(quoteLines, {
            yPercent: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.05,
            ease: getEase('outExpo', false),
          });
        }

        // Author crossfade
        if (authorBlock) {
          gsap.set(authorBlock, { opacity: 0, y: 10 });
          gsap.to(authorBlock, {
            opacity: 1,
            y: 0,
            duration: 0.5,
            delay: 0.2,
            ease: getEase('soft', false),
          });
        }
      } else {
        // Outgoing quote lines: 0 → -110%
        if (quoteLines && quoteLines.length > 0) {
          gsap.to(quoteLines, {
            yPercent: -110,
            opacity: 0,
            duration: 0.7,
            stagger: 0.05,
            ease: getEase('inOutQuart', false),
          });
        }

        // Author crossfade out
        if (authorBlock) {
          gsap.to(authorBlock, {
            opacity: 0,
            y: -10,
            duration: 0.3,
            ease: getEase('soft', false),
          });
        }
      }
    }, slideRef);

    return () => ctx.revert();
  }, [isActive, reducedMotion]);

  return (
    <div
      ref={slideRef}
      role="group"
      aria-roledescription="slide"
      aria-label={`Testimonial ${testimonial.id}`}
      className="absolute inset-0 w-full"
      style={{
        opacity: isActive ? 1 : 0,
        pointerEvents: isActive ? 'auto' : 'none',
        position: isActive ? 'relative' : 'absolute',
        transition: 'opacity 0.3s',
        willChange: 'opacity',
      }}
      aria-hidden={!isActive}
    >
      {/* Opening quote mark */}
      <span
        className="block mb-4"
        style={{
          fontSize: 'var(--fs-hero)',
          lineHeight: 1,
          color: 'var(--accent)',
          fontFamily: 'Georgia, serif',
          fontWeight: 400,
        }}
        aria-hidden="true"
      >
        &ldquo;
      </span>

      {/* Quote text */}
      <div
        className="mb-8"
        style={{
          fontSize: 'var(--fs-h2)',
          fontWeight: 500,
          lineHeight: 1.2,
          color: 'var(--ink)',
          fontFamily: 'var(--font-display)',
        }}
        aria-live="polite"
      >
        <QuoteLines text={testimonial.content} isActive={isActive} direction="in" />
      </div>

      {/* Author block */}
      <div
        ref={authorRef}
        className="flex items-center gap-4"
        style={{ willChange: 'transform, opacity' }}
      >
        {testimonial.avatar && (
          <div className="flex-shrink-0 w-12 h-12 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-2)' }}>
            <img
              src={testimonial.avatar}
              alt=""
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        )}
        <div className="font-mono text-sm leading-snug" style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink)' }}>
          <div className="font-medium" style={{ fontWeight: 500 }}>{testimonial.name}</div>
          {testimonial.role && (
            <div style={{ color: 'var(--ink-2)', fontSize: '0.875rem' }}>
              {testimonial.role}
              {testimonial.company && `, ${testimonial.company}`}
            </div>
          )}
        </div>
      </div>

      {/* Optional case study link */}
      {testimonial.company && (
        <Link
          href={`/work/${testimonial.company.toLowerCase().replace(/\s+/g, '-')}`}
          className="inline-flex items-center gap-2 mt-6 font-mono text-xs uppercase tracking-wider"
          style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}
          onClick={onLinkClick}
          data-cursor="view"
        >
          <span className="relative overflow-hidden">
            <span className="block transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-[-100%]">
              Case study
            </span>
            <span className="absolute top-full left-0 block transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)]">
              Case study
            </span>
          </span>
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
      )}
    </div>
  );
}

export function TestimonialsPreview({ autoPlay = true, autoPlayInterval = 8000 }: TestimonialsPreviewProps) {
  const reducedMotion = useReducedMotion();
  const t = useTranslations('common');
  const testimonials = getTestimonials();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isInteracted, setIsInteracted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  const total = testimonials.length;

  // Auto-play logic
  useEffect(() => {
    if (!autoPlay || reducedMotion || total <= 1) return;

    const startAutoPlay = () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
      autoPlayRef.current = setInterval(() => {
        if (!isHovered && !isFocused && !isInteracted) {
          setCurrentIndex((prev) => (prev + 1) % total);
        }
      }, autoPlayInterval);
    };

    startAutoPlay();

    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [autoPlay, reducedMotion, total, autoPlayInterval, isHovered, isFocused, isInteracted]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isFocused) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIndex((prev) => (prev - 1 + total) % total);
        setIsInteracted(true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIndex((prev) => (prev + 1) % total);
        setIsInteracted(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocused, total]);

  // Touch swipe handling
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    setTouchStartX(e.clientX);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (touchStartX === null) return;
    const diff = e.clientX - touchStartX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        setCurrentIndex((prev) => (prev - 1 + total) % total);
      } else {
        setCurrentIndex((prev) => (prev + 1) % total);
      }
      setTouchStartX(null);
      setIsInteracted(true);
    }
  }, [touchStartX, total]);

  const handlePointerUp = useCallback(() => {
    setTouchStartX(null);
  }, []);

  // Handle navigation
  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
    setIsInteracted(true);
  }, [total]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
    setIsInteracted(true);
  }, [total]);

  // Calculate max height for layout stability
  const [maxHeight, setMaxHeight] = useState(0);

  useEffect(() => {
    if (!sliderRef.current) return;

    const observer = new ResizeObserver(() => {
      const slides = sliderRef.current?.querySelectorAll('[data-slide]');
      if (!slides || slides.length === 0) return;

      let maxH = 0;
      slides.forEach((slide) => {
        const rect = (slide as HTMLElement).getBoundingClientRect();
        if (rect.height > maxH) maxH = rect.height;
      });

      if (maxH > 0) setMaxHeight(maxH);
    });

    const slides = sliderRef.current?.querySelectorAll('[data-slide]');
    slides?.forEach((slide) => observer.observe(slide));

    return () => observer.disconnect();
  }, [currentIndex, testimonials.length]);

  if (testimonials.length === 0) {
    return (
      <section
        id="testimonials"
        className="py-20 lg:py-32"
        style={{ backgroundColor: 'var(--bg)' }}
        aria-labelledby="testimonials-heading"
      >
        <div className="container-portfolio w-full text-center py-20">
          <span className="font-mono text-xs uppercase tracking-wider mb-4 block" style={{ color: 'var(--accent)' }}>
            {t('testimonials.title') || 'What people say'}
          </span>
          <h2 id="testimonials-heading" className="text-h2 font-medium leading-[1.1] mb-6" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
            {t('testimonials.subtitle') || 'Testimonials from clients and colleagues'}
          </h2>
          <p className="text-body max-w-2xl mx-auto" style={{ color: 'var(--ink-2)' }}>
            No testimonials yet.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="testimonials"
      className="py-20 lg:py-32"
      style={{ backgroundColor: 'var(--bg)' }}
      aria-labelledby="testimonials-heading"
    >
      <div className="container-portfolio w-full">
        {/* Header */}
        <div className="mb-12 lg:mb-16">
          <span className="font-mono text-xs uppercase tracking-wider mb-4 block" style={{ color: 'var(--accent)' }}>
            {t('testimonials.title') || 'What people say'}
          </span>
          <h2 id="testimonials-heading" className="text-h2 font-medium leading-[1.1] max-w-3xl" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
            {t('testimonials.subtitle') || 'Testimonials from clients and colleagues'}
          </h2>
        </div>

        {/* Slider */}
        <div
          ref={sliderRef}
          className="relative"
          style={{
            minHeight: maxHeight > 0 ? `${maxHeight}px` : 'auto',
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          tabIndex={0}
          role="region"
          aria-label="Testimonials slider"
          data-cursor={touchStartX !== null ? 'drag' : 'default'}
        >
          {testimonials.map((testimonial, index) => (
            <TestimonialSlide
              key={testimonial.id}
              testimonial={testimonial}
              isActive={index === currentIndex}
              data-slide
            />
          ))}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6 mt-12">
          <ArrowButton
            onClick={goToPrev}
            ariaLabel={t('common.previous') || 'Previous testimonial'}
            direction="prev"
            disabled={total <= 1}
          />

          <TextRollCounter current={currentIndex + 1} total={total} />

          <ArrowButton
            onClick={goToNext}
            ariaLabel={t('common.next') || 'Next testimonial'}
            direction="next"
            disabled={total <= 1}
          />
        </div>
      </div>
    </section>
  );
}