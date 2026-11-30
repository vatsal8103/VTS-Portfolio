'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTranslations } from 'next-intl';
import { getEase } from '@/lib/motion';
import type { SiteConfig } from '@/lib/schema';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// Live Local Clock
function LiveClock({ timeZone, city, country }: { timeZone: string; city: string; country: string }) {
  const [time, setTime] = useState('--:--');
  const [colonVisible, setColonVisible] = useState(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone,
      });
      setTime(formatter.format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [timeZone]);

  useEffect(() => {
    if (reducedMotion) return;
    const blink = setInterval(() => setColonVisible(v => !v), 1000);
    return () => clearInterval(blink);
  }, [reducedMotion]);

  const [hours, minutes] = time.split(':');

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider backdrop-blur-md"
      style={{ backgroundColor: 'var(--bg-2)', color: 'var(--ink-2)', border: '1px solid var(--line)' }}>
      <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
      <span>{hours}</span>
      <span style={{ opacity: colonVisible ? 1 : 0.2, transition: 'opacity 0.3s' }}>:</span>
      <span>{minutes}</span>
      <span className="opacity-60">• {city}, {country}</span>
    </div>
  );
}

// Availability Status Badge
function AvailabilityBadge({ text }: { text: string }) {
  const reducedMotion = useReducedMotion();
  const pulseRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const el = pulseRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.to(el, {
        scale: 2.2,
        opacity: 0,
        duration: 2,
        repeat: -1,
        ease: 'power2.out',
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider backdrop-blur-md"
      style={{ backgroundColor: 'var(--bg-2)', color: 'var(--ink-2)', border: '1px solid var(--line)' }}>
      <span className="relative flex h-2 w-2">
        <span ref={pulseRef} className="absolute inline-flex h-full w-full rounded-full bg-[var(--accent)] opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent)]" />
      </span>
      <span>{text}</span>
    </div>
  );
}

// Animated Scroll Mouse Cue
function ScrollExploreCue() {
  const reducedMotion = useReducedMotion();
  const wheelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const wheel = wheelRef.current;
    if (!wheel) return;

    const ctx = gsap.context(() => {
      gsap.to(wheel, {
        y: 6,
        opacity: 0,
        duration: 1.4,
        repeat: -1,
        ease: 'power2.inOut',
      });
    }, wheel);

    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollToWork = () => {
    const workSection = document.getElementById('work');
    if (workSection) {
      workSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <button
      onClick={scrollToWork}
      className="group inline-flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-left cursor-pointer transition-opacity hover:opacity-100"
      style={{ color: 'var(--ink-2)' }}
      aria-label="Scroll to explore work"
    >
      <div className="w-5 h-8 rounded-full border-2 border-current flex justify-center pt-1.5 transition-colors group-hover:border-[var(--accent)]">
        <span ref={wheelRef} className="w-1 h-1.5 rounded-full bg-current group-hover:bg-[var(--accent)]" />
      </div>
      <span className="group-hover:text-[var(--accent)] transition-colors">Scroll to explore</span>
    </button>
  );
}

interface HeroProps {
  siteConfig: SiteConfig;
}

export function Hero({ siteConfig }: HeroProps) {
  const reducedMotion = useReducedMotion();
  const t = useTranslations();

  const heroRef = useRef<HTMLElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const visualCardRef = useRef<HTMLDivElement>(null);
  const glowOrbRef = useRef<HTMLDivElement>(null);
  const floatingBadge1Ref = useRef<HTMLDivElement>(null);
  const floatingBadge2Ref = useRef<HTMLDivElement>(null);

  const name = siteConfig?.name || 'Vatsal Chauhan';
  const role = siteConfig?.role || 'Full Stack Developer | AI/ML Enthusiast';
  const availability = 'Available for internships & collaborations';
  const timezone = siteConfig?.timezone || 'Asia/Kolkata';
  const city = siteConfig?.location?.split(',')[0] || 'Raipur';
  const country = siteConfig?.location?.split(',')[1]?.trim() || 'India';

  // 3D Parallax Tilt Effect on Mouse Move
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !visualCardRef.current) return;
    const card = visualCardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    gsap.to(card, {
      rotationY: x * 0.04,
      rotationX: -y * 0.04,
      transformPerspective: 1000,
      ease: 'power1.out',
      duration: 0.5,
    });

    if (floatingBadge1Ref.current) {
      gsap.to(floatingBadge1Ref.current, {
        x: x * 0.06,
        y: y * 0.06,
        duration: 0.6,
        ease: 'power1.out',
      });
    }

    if (floatingBadge2Ref.current) {
      gsap.to(floatingBadge2Ref.current, {
        x: -x * 0.05,
        y: -y * 0.05,
        duration: 0.6,
        ease: 'power1.out',
      });
    }
  }, [reducedMotion]);

  const handleMouseLeave = useCallback(() => {
    if (reducedMotion || !visualCardRef.current) return;
    gsap.to(visualCardRef.current, {
      rotationY: 0,
      rotationX: 0,
      duration: 0.8,
      ease: 'elastic.out(1, 0.4)',
    });
    if (floatingBadge1Ref.current) {
      gsap.to(floatingBadge1Ref.current, { x: 0, y: 0, duration: 0.8, ease: 'power2.out' });
    }
    if (floatingBadge2Ref.current) {
      gsap.to(floatingBadge2Ref.current, { x: 0, y: 0, duration: 0.8, ease: 'power2.out' });
    }
  }, [reducedMotion]);

  // Entrance & Scroll Animation Timeline
  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // Entrance animation
      const tl = gsap.timeline({
        defaults: { ease: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      });

      tl.fromTo(
        '.hero-stagger-item',
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, stagger: 0.08, delay: 0.2 }
      );

      if (visualCardRef.current) {
        tl.fromTo(
          visualCardRef.current,
          { scale: 0.92, opacity: 0, y: 40 },
          { scale: 1, opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' },
          '-=0.8'
        );
      }

      if (glowOrbRef.current) {
        tl.fromTo(
          glowOrbRef.current,
          { scale: 0.5, opacity: 0 },
          { scale: 1, opacity: 0.85, duration: 1.5, ease: 'power2.out' },
          '-=1.2'
        );
      }

      // Scroll Parallax Scrub
      if (heroRef.current && visualCardRef.current) {
        gsap.to(visualCardRef.current, {
          y: -80,
          scale: 0.96,
          opacity: 0.85,
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.2,
          },
        });

        if (leftColRef.current) {
          gsap.to(leftColRef.current, {
            y: -40,
            opacity: 0.6,
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          });
        }
      }
    }, heroRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative flex flex-col justify-between overflow-hidden min-h-[100svh]"
      style={{
        paddingTop: 'clamp(90px, 14vh, 140px)',
        paddingBottom: 'clamp(32px, 5vh, 60px)',
        backgroundColor: 'var(--bg)',
      }}
      aria-label="Hero Introduction"
    >
      {/* Background ambient orange glow orb */}
      <div
        ref={glowOrbRef}
        className="absolute top-1/4 right-[5%] w-[450px] lg:w-[650px] h-[450px] lg:h-[650px] rounded-full pointer-events-none blur-[120px] -z-0"
        style={{
          background: 'radial-gradient(circle, rgba(255, 90, 54, 0.28) 0%, rgba(255, 87, 34, 0.08) 50%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Decorative vector background curves inspired by uploaded banner */}
      <svg
        className="absolute top-10 right-0 w-[55%] h-[90%] pointer-events-none opacity-20 -z-0 hidden md:block"
        viewBox="0 0 700 700"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="450" cy="350" r="280" stroke="var(--accent)" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="450" cy="350" r="380" stroke="var(--accent)" strokeWidth="0.75" />
        <circle cx="450" cy="350" r="480" stroke="var(--accent)" strokeWidth="0.5" />
      </svg>

      <div className="container-portfolio relative z-10 w-full my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Typography & Badges */}
          <div ref={leftColRef} className="lg:col-span-7 flex flex-col justify-center">
            
            {/* Top Tag & Connect CTA */}
            <div className="hero-stagger-item flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-3.5 py-1.5 rounded-full"
                style={{ backgroundColor: 'var(--bg-2)', color: 'var(--ink)', border: '1px solid var(--line)' }}>
                <span className="text-[var(--accent)] font-bold text-sm leading-none">&lt;/&gt;</span>
                <span>Full Stack Developer</span>
              </div>

              <Link
                href="/contact"
                className="group relative inline-flex items-center gap-2 px-5 py-2 rounded-full font-mono text-xs uppercase tracking-wider overflow-hidden transition-all duration-300 hover:shadow-lg"
                style={{
                  backgroundColor: 'var(--ink)',
                  color: 'var(--bg)',
                  border: '1px solid var(--ink)',
                }}
                data-cursor="link"
              >
                <span className="relative z-10 transition-transform duration-300 group-hover:translate-x-0.5">Let&apos;s Connect</span>
                <span className="relative z-10 transition-transform duration-300 group-hover:translate-x-1">→</span>
                <span
                  className="absolute inset-0 bg-[var(--accent)] translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0"
                  aria-hidden="true"
                />
              </Link>
            </div>

            {/* Greeting */}
            <div className="hero-stagger-item flex items-center gap-3 mb-3">
              <span className="font-mono text-xs md:text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                HELLO, I&apos;M
              </span>
              <span className="h-[1.5px] w-12 bg-[var(--accent)] opacity-80" />
            </div>

            {/* Main Name Heading with Melon-style Monumental Typography */}
            <h1
              id="hero-heading"
              className="hero-stagger-item font-semibold tracking-tight text-[clamp(2.75rem,7.5vw,7.5rem)] leading-[0.92] mb-6"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
            >
              <span className="block">Vatsal</span>
              <span className="block text-[var(--accent)] relative inline-block">
                Chauhan
                <span className="inline-block w-3 h-[0.14em] ml-1 bg-[var(--accent)] align-baseline animate-pulse" />
              </span>
            </h1>

            {/* Subtitle / Core Strengths */}
            <p
              className="hero-stagger-item text-base sm:text-lg md:text-xl font-normal leading-relaxed max-w-xl mb-8"
              style={{ color: 'var(--ink-2)' }}
            >
              Full Stack Developer &bull; C++ Enthusiast &bull; Problem Solver specializing in intelligent, motion-driven web applications and scalable modern systems.
            </p>

            {/* Status Pills */}
            <div className="hero-stagger-item flex flex-wrap items-center gap-3">
              <AvailabilityBadge text={availability} />
              <LiveClock timeZone={timezone} city={city} country={country} />
            </div>
          </div>

          {/* Right Column: Visual Portrait Card with 3D Tilt & Badges */}
          <div
            className="lg:col-span-5 relative flex justify-center lg:justify-end"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            {/* Card Container */}
            <div
              ref={visualCardRef}
              className="relative w-full max-w-[420px] aspect-[4/5] rounded-[32px] p-2.5 shadow-2xl transition-shadow duration-500 hover:shadow-orange-500/20"
              style={{
                backgroundColor: 'var(--bg-2)',
                border: '1px solid var(--line)',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Inner clipping container */}
              <div className="relative w-full h-full rounded-[24px] overflow-hidden bg-gradient-to-b from-[#1b1b1d] to-[#0d0d0f]">
                {/* Ambient orange glow in card */}
                <div
                  className="absolute bottom-[-10%] right-[-10%] w-[260px] h-[260px] rounded-full blur-[70px] pointer-events-none"
                  style={{ background: 'radial-gradient(circle, #FF5A36 0%, transparent 70%)' }}
                />

                {/* Portrait Image */}
                <Image
                  src="/media/hero/vatsal-portrait.jpg"
                  alt="Vatsal Chauhan portrait"
                  fill
                  priority
                  sizes="(max-width: 768px) 90vw, 420px"
                  className="object-cover object-top transition-transform duration-700 hover:scale-105"
                />

                {/* Subtle vignette gradient overlay */}
                <div
                  className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/80 via-transparent to-black/10"
                  aria-hidden="true"
                />

                {/* Bottom glassmorphic name strip */}
                <div className="absolute bottom-4 left-4 right-4 p-3 rounded-[16px] backdrop-blur-md bg-black/40 border border-white/10 flex items-center justify-between text-white">
                  <div>
                    <p className="font-semibold text-sm leading-tight">Vatsal Chauhan</p>
                    <p className="font-mono text-[10px] text-[var(--accent)] tracking-wider uppercase">AI/ML & Full Stack</p>
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" title="Active Developer" />
                </div>
              </div>

              {/* Floating Badge 1: Next.js & React 19 */}
              <div
                ref={floatingBadge1Ref}
                className="absolute -top-4 -left-4 sm:-left-6 px-4 py-2 rounded-2xl backdrop-blur-xl bg-white/90 dark:bg-black/80 shadow-xl border border-black/10 dark:border-white/15 flex items-center gap-2.5 pointer-events-none"
                style={{ color: 'var(--ink)' }}
              >
                <div className="w-7 h-7 rounded-xl bg-[var(--accent)] flex items-center justify-center text-white font-bold text-xs">
                  ⚡
                </div>
                <div>
                  <p className="font-semibold text-xs leading-none">Next.js 15 & React 19</p>
                  <p className="font-mono text-[9px] text-[var(--ink-2)] mt-0.5">High Performance</p>
                </div>
              </div>

              {/* Floating Badge 2: SIH 2026 / AI Project */}
              <div
                ref={floatingBadge2Ref}
                className="absolute -bottom-4 -right-2 sm:-right-4 px-4 py-2 rounded-2xl backdrop-blur-xl bg-white/90 dark:bg-black/80 shadow-xl border border-black/10 dark:border-white/15 flex items-center gap-2.5 pointer-events-none"
                style={{ color: 'var(--ink)' }}
              >
                <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-xs">
                  🛰️
                </div>
                <div>
                  <p className="font-semibold text-xs leading-none">SatQuery AI</p>
                  <p className="font-mono text-[9px] text-[var(--ink-2)] mt-0.5">Vision-Language Model</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Row: Scroll Explore Cue */}
      <div className="container-portfolio relative z-10 w-full pt-8 lg:pt-12">
        <div className="flex items-center justify-between border-t border-[var(--line)] pt-5">
          <ScrollExploreCue />
          <div className="font-mono text-xs uppercase tracking-wider hidden sm:block" style={{ color: 'var(--ink-2)' }}>
            PORTFOLIO 2026 // SCROLL DRIVEN
          </div>
        </div>
      </div>
    </section>
  );
}
