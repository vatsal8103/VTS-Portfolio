'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useLenis } from '@/lib/lenis';
import { getClients } from '@/lib/content';
import type { Client } from '@/lib/schema';
import { useTranslations } from 'next-intl';
import { getEase } from '@/lib/motion';
import Image from 'next/image';

gsap.registerPlugin(ScrollTrigger);

interface ClientsPreviewProps {
  variant?: 'grid' | 'marquee';
}

function ClientCell({
  client,
  index,
  total,
  isCTA = false,
  activeIndex,
  setActiveIndex,
  variant
}: {
  client: Client;
  index: number;
  total: number;
  isCTA?: boolean;
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  variant: 'grid' | 'marquee';
}) {
  const reducedMotion = useReducedMotion();
  const cellRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersFinePointer, setPrefersFinePointer] = useState(false);

  const hasCaseStudy = !!client.project && variant === 'grid';

  // Check for fine pointer (mouse) vs touch
  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: fine)');
    setPrefersFinePointer(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersFinePointer(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Entry animation for grid variant
  useEffect(() => {
    if (reducedMotion || variant !== 'grid') return;
    if (!cellRef.current) return;

    const ctx = gsap.context(() => {
      gsap.set(cellRef.current, { y: 20, opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: cellRef.current,
          start: 'top 85%',
          once: true,
        },
      });

      // Diagonal stagger: each: .04, grid: 'auto', from: 'start'
      tl.to(cellRef.current, {
        y: 0,
        opacity: 1,
        duration: 0.6,
        ease: getEase('outExpo', false),
      }, index * 0.04);

      return () => tl.kill();
    }, cellRef);

    return () => ctx.revert();
  }, [index, reducedMotion, variant]);

  // Hover animations for grid variant
  const handleMouseEnter = () => {
    if (reducedMotion || variant !== 'grid' || isCTA) return;
    if (!prefersFinePointer) return;
    setIsHovered(true);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { duration: 0.4, ease: getEase('soft', false) } });

      // Cell bg --bg-2
      if (cellRef.current) {
        tl.to(cellRef.current, { backgroundColor: 'var(--bg-2)' }, 0);
      }

      // Logo scale 1.06
      if (logoRef.current) {
        tl.to(logoRef.current, { scale: 1.06 }, 0);
      }

      // Badge fade in
      if (hasCaseStudy && badgeRef.current) {
        tl.to(badgeRef.current, { opacity: 1, y: 0 }, 0);
      }
    }, cellRef);

    return () => ctx.revert();
  };

  const handleMouseLeave = () => {
    if (reducedMotion || variant !== 'grid' || isCTA) return;
    if (!prefersFinePointer) return;
    setIsHovered(false);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { duration: 0.4, ease: getEase('soft', false) } });

      // Cell bg back to transparent
      if (cellRef.current) {
        tl.to(cellRef.current, { backgroundColor: 'transparent' }, 0);
      }

      // Logo scale back to 1
      if (logoRef.current) {
        tl.to(logoRef.current, { scale: 1 }, 0);
      }

      // Badge fade out
      if (hasCaseStudy && badgeRef.current) {
        tl.to(badgeRef.current, { opacity: 0, y: -8 }, 0);
      }
    }, cellRef);

    return () => ctx.revert();
  };

  // For CTA cell hover
  const handleCTAMouseEnter = () => {
    if (reducedMotion || !isCTA) return;
    if (!prefersFinePointer) return;

    const ctx = gsap.context(() => {
      if (cellRef.current) {
        gsap.to(cellRef.current, {
          backgroundColor: 'var(--ink)',
          color: 'var(--bg)',
          duration: 0.4,
          ease: getEase('soft', false),
        });
      }
      if (logoRef.current) {
        gsap.to(logoRef.current, { scale: 1.06, duration: 0.4, ease: getEase('soft', false) });
      }
    }, cellRef);

    return () => ctx.revert();
  };

  const handleCTAMouseLeave = () => {
    if (reducedMotion || !isCTA) return;
    if (!prefersFinePointer) return;

    const ctx = gsap.context(() => {
      if (cellRef.current) {
        gsap.to(cellRef.current, {
          backgroundColor: 'var(--accent)',
          color: 'var(--accent-ink)',
          duration: 0.4,
          ease: getEase('soft', false),
        });
      }
      if (logoRef.current) {
        gsap.to(logoRef.current, { scale: 1, duration: 0.4, ease: getEase('soft', false) });
      }
    }, cellRef);

    return () => ctx.revert();
  };

  if (isCTA) {
    const ctaRef = useRef<HTMLAnchorElement>(null);

    return (
      <Link
        ref={ctaRef}
        href="/contact"
        className="relative flex flex-col items-center justify-center p-6 gap-4 text-center"
        style={{
          backgroundColor: 'var(--accent)',
          color: 'var(--accent-ink)',
          border: '1px solid var(--line)',
          borderRadius: '12px',
          minHeight: '160px',
          cursor: 'pointer',
          transition: 'background-color 0.4s, color 0.4s',
        }}
        data-cursor="link"
        onMouseEnter={handleCTAMouseEnter}
        onMouseLeave={handleCTAMouseLeave}
      >
        <span className="font-mono text-sm leading-snug" style={{ fontFamily: 'var(--font-mono)' }}>
          This spot&apos;s open.
        </span>
        <span className="font-mono text-xs uppercase tracking-wider underline underline-offset-2">
          Let&apos;s talk
        </span>
      </Link>
    );
  }

  // Determine the href for case study link
  const caseStudyHref = hasCaseStudy && client.project
    ? `/work/${client.project.toLowerCase().replace(/\s+/g, '-')}`
    : '#';

  return (
    <div
      ref={cellRef}
      className="relative flex items-center justify-center p-4 min-h-[160px]"
      style={{
        border: '1px solid var(--line)',
        borderRadius: '12px',
        backgroundColor: 'transparent',
        cursor: hasCaseStudy ? 'pointer' : 'default',
        transition: 'background-color 0.4s',
        overflow: 'hidden',
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {hasCaseStudy && (
        <Link
          href={caseStudyHref}
          className="absolute inset-0 z-10"
          data-cursor="view"
          aria-label={`Case study: ${client.name}`}
        />
      )}

      {/* Case study badge */}
      {hasCaseStudy && (
        <span
          ref={badgeRef}
          className="absolute top-3 right-3 font-mono text-xs uppercase tracking-wider px-2 py-1 rounded-pill"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-ink)',
            opacity: 0,
            transform: 'translateY(-8px)',
            transition: 'opacity 0.4s, transform 0.4s',
            zIndex: 5,
          }}
        >
          Case study
        </span>
      )}

      {/* Logo */}
      <div className="relative z-2 flex items-center justify-center w-full" style={{ filter: 'grayscale(1)', opacity: 0.55, transition: 'filter 0.4s, opacity 0.4s' }}>
        {client.logo ? (
          <Image
            ref={logoRef}
            src={client.logo}
            alt={client.name}
            width={128}
            height={64}
            className="max-h-[64px] object-contain"
            style={{
              transformOrigin: 'center center',
              transition: 'transform 0.4s',
            }}
            loading="lazy"
          />
        ) : (
          <span className="font-mono text-lg uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
            {client.name.charAt(0)}
          </span>
        )}
      </div>
    </div>
  );
}

export function ClientsPreview({ variant = 'grid' }: ClientsPreviewProps) {
  const reducedMotion = useReducedMotion();
  const t = useTranslations('common');
  const clients = getClients();
  const lenis = useLenis();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // For marquee variant
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollSpeed, setScrollSpeed] = useState(40); // px/s
  const [isPaused, setIsPaused] = useState(false);

  // Entry animation for grid variant header
  useEffect(() => {
    if (reducedMotion || variant !== 'grid') return;
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const headerElements = sectionRef.current?.querySelectorAll('[data-header]');
      if (!headerElements || headerElements.length === 0) return;

      gsap.set(headerElements, { y: 30, opacity: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          once: true,
        },
      });

      tl.to(headerElements, {
        y: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: getEase('outExpo', false),
      });

      return () => tl.kill();
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, variant]);

  // Marquee animation
  useEffect(() => {
    if (reducedMotion || variant !== 'marquee') return;
    if (!trackRef.current) return;

    const track = trackRef.current;
    const trackWidth = track.scrollWidth / 2; // Since we duplicate the track
    let animationId: number;
    let lastTime = 0;

    const animate = (currentTime: number) => {
      if (isPaused) {
        lastTime = currentTime;
        animationId = requestAnimationFrame(animate);
        return;
      }

      const deltaTime = (currentTime - lastTime) / 1000; // seconds
      lastTime = currentTime;

      // Base speed + Lenis velocity boost
      const lenisVelocity = lenis.lenis?.velocity || 0;
      const boostedSpeed = scrollSpeed + Math.abs(lenisVelocity) * 0.2;

      const currentTransform = parseFloat(track.style.transform.replace('translateX(', '').replace('px)', '') || '0');
      const newTransform = currentTransform - boostedSpeed * deltaTime;

      // Reset when we've scrolled one full track width
      if (Math.abs(newTransform) >= trackWidth) {
        track.style.transform = `translateX(${newTransform + trackWidth}px)`;
      } else {
        track.style.transform = `translateX(${newTransform}px)`;
      }

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [reducedMotion, variant, isPaused, lenis.lenis?.velocity, scrollSpeed]);

  if (variant === 'marquee') {
    return (
      <section
        ref={sectionRef}
        id="clients"
        className="py-20 lg:py-32 overflow-hidden"
        style={{ backgroundColor: 'var(--bg)' }}
        aria-labelledby="clients-heading"
      >
        <div className="container-portfolio w-full">
          {/* Header */}
          <div className="mb-12 lg:mb-16" data-header>
            <span className="font-mono text-xs uppercase tracking-wider mb-4 block" style={{ color: 'var(--accent)' }}>
              {t('clients.title') || 'Clients'}
            </span>
            <h2 id="clients-heading" className="text-h2 font-medium leading-[1.1] mb-4 max-w-3xl" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
              {t('clients.subtitle') || 'Trusted by amazing teams and individuals'}
            </h2>
          </div>

          {/* Two rows scrolling in opposite directions */}
          <div className="flex flex-col gap-8">
            {[0, 1].map((rowIndex) => (
              <div
                key={rowIndex}
                className="relative overflow-hidden"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              >
                <div
                  ref={trackRef}
                  className="flex gap-8 animate-marquee"
                  style={{
                    width: 'max-content',
                    animationDirection: rowIndex === 0 ? 'normal' : 'reverse',
                    willChange: 'transform',
                  }}
                >
                  {/* Duplicate track for infinite scroll */}
                  {[...clients, ...clients].map((client, index) => (
                    <div
                      key={`${rowIndex}-${index}`}
                      className="flex-shrink-0 flex items-center justify-center min-w-[180px] px-6 py-4"
                      style={{ filter: 'grayscale(1)', opacity: 0.55 }}
                    >
                      {client.logo ? (
                        <Image
                          src={client.logo}
                          alt={client.name}
                          width={128}
                          height={64}
                          className="max-h-[48px] object-contain"
                          loading="lazy"
                        />
                      ) : (
                        <span className="font-mono text-lg uppercase tracking-wider" style={{ color: 'var(--ink-3)' }}>
                          {client.name.charAt(0)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Grid variant (default)
  return (
    <section
      ref={sectionRef}
      id="clients"
      className="py-20 lg:py-32"
      style={{ backgroundColor: 'var(--bg)' }}
      aria-labelledby="clients-heading"
    >
      <div className="container-portfolio w-full">
        {/* Header */}
        <div className="mb-12 lg:mb-16" data-header>
          <span className="font-mono text-xs uppercase tracking-wider mb-4 block" style={{ color: 'var(--accent)' }}>
            {t('clients.title') || 'Clients'}
          </span>
          <h2 id="clients-heading" className="text-h2 font-medium leading-[1.1] mb-4 max-w-3xl" style={{ color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
            {t('clients.subtitle') || 'Trusted by amazing teams and individuals'}
          </h2>
        </div>

        {/* Logo wall grid */}
        <div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-0"
          style={{
            border: '1px solid var(--line)',
            borderRadius: '12px',
            overflow: 'hidden',
          }}
        >
          {/* Client cells */}
          {clients.map((client, index) => (
            <ClientCell
              key={client.id}
              client={client}
              index={index}
              total={clients.length}
              activeIndex={activeIndex}
              setActiveIndex={setActiveIndex}
              variant={variant}
            />
          ))}

          {/* CTA cell - last cell */}
          <ClientCell
            key="cta"
            client={{ id: 'cta', name: '', logo: '', order: clients.length + 1 }}
            index={clients.length}
            total={clients.length + 1}
            isCTA={true}
            activeIndex={activeIndex}
            setActiveIndex={setActiveIndex}
            variant={variant}
          />
        </div>
      </div>
    </section>
  );
}