'use client';

import { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/lib/i18n';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { SiteConfig } from '@/lib/schema';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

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
    const blink = setInterval(() => setColonVisible((v) => !v), 1000);
    return () => clearInterval(blink);
  }, [reducedMotion]);

  const [hours, minutes] = time.split(':');

  return (
    <div
      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider surface-tinted"
      style={{ color: 'var(--ink)' }}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
      <span className="tabular-nums">
        {hours}
        <span style={{ opacity: colonVisible ? 1 : 0.25 }}>:</span>
        {minutes}
      </span>
      <span className="opacity-70">
        {city}, {country}
      </span>
    </div>
  );
}

function AvailabilityBadge({ text }: { text: string }) {
  const reducedMotion = useReducedMotion();
  const pulseRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion || !pulseRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(pulseRef.current, {
        scale: 2.3,
        opacity: 0,
        duration: 1.8,
        repeat: -1,
        ease: 'power2.out',
      });
    }, pulseRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider surface-tinted"
      style={{ color: 'var(--ink)' }}
    >
      <span className="relative flex h-2 w-2">
        <span ref={pulseRef} className="absolute inline-flex h-full w-full rounded-full bg-[var(--accent)] opacity-80" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent)]" />
      </span>
      <span>{text}</span>
    </div>
  );
}

function ScrollCue() {
  const reducedMotion = useReducedMotion();
  const dropRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion || !dropRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        dropRef.current,
        { yPercent: -100 },
        { yPercent: 200, duration: 1.35, repeat: -1, ease: 'power2.inOut' }
      );
    }, dropRef);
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
      data-cursor="link"
      className="group inline-flex items-center gap-3 font-mono text-xs uppercase tracking-widest cursor-pointer transition-colors hover:text-[var(--accent)]"
      style={{ color: 'var(--ink)' }}
      aria-label="Scroll to explore work"
    >
      <span className="relative w-px h-8 bg-[var(--line)] overflow-hidden block">
        <span ref={dropRef} className="absolute inset-x-0 top-0 h-1/2 bg-[var(--accent)] block" />
      </span>
      <span>Scroll</span>
    </button>
  );
}

interface HeroProps {
  siteConfig: SiteConfig;
}

const FIRST_NAME = 'VATSAL'.split('');
const LAST_NAME = 'CHAUHAN'.split('');

export function Hero({ siteConfig }: HeroProps) {
  const reducedMotion = useReducedMotion();

  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const firstLineRef = useRef<HTMLSpanElement>(null);
  const secondLineRef = useRef<HTMLSpanElement>(null);
  const portraitScrollRef = useRef<HTMLDivElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const orbitOuterRef = useRef<SVGSVGElement>(null);
  const orbitInnerRef = useRef<SVGSVGElement>(null);
  const metaScrollRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const topCornerRef = useRef<HTMLDivElement>(null);
  const magBtnRef = useRef<HTMLAnchorElement>(null);
  const portalRingRef = useRef<HTMLDivElement>(null);
  const pageCurlRef = useRef<HTMLDivElement>(null);

  const timezone = siteConfig?.timezone || 'Asia/Kolkata';
  const city = siteConfig?.location?.split(',')[0] || 'Raipur';
  const country = siteConfig?.location?.split(',')[1]?.trim() || 'India';
  const shortBio =
    siteConfig?.shortBio ||
    'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, building fast & intelligent applications.';

  // Interactive Kinetic Dot-Matrix Field + Ember Canvas (reacts to pointer smoothly)
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const canvas = canvasRef.current;
    const section = heroRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    interface DotNode {
      bx: number;
      by: number;
      x: number;
      y: number;
      phase: number;
      isAccent: boolean;
    }

    let nodes: DotNode[] = [];

    const setupGrid = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = section.clientWidth;
      height = section.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const spacing = width < 768 ? 38 : 44;
      nodes = [];
      for (let x = spacing * 0.5; x < width; x += spacing) {
        for (let y = spacing * 0.5; y < height; y += spacing) {
          nodes.push({
            bx: x,
            by: y,
            x,
            y,
            phase: (x + y) * 0.012,
            isAccent: (Math.round(x / spacing) + Math.round(y / spacing)) % 5 === 0,
          });
        }
      }
    };

    setupGrid();

    const onMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    let t = 0;
    const render = () => {
      t += 0.02;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const wave = Math.sin(t + n.phase) * 1.4;
        let tx = n.bx + wave;
        let ty = n.by + Math.cos(t + n.phase) * 1.4;
        let radius = n.isAccent ? 1.5 : 1.0;
        let alpha = n.isAccent ? 0.24 : 0.1;

        if (pointer.active) {
          const dx = tx - pointer.x;
          const dy = ty - pointer.y;
          const dist = Math.hypot(dx, dy);
          const maxDist = 170;
          if (dist < maxDist && dist > 0) {
            const strength = 1 - dist / maxDist;
            tx += (dx / dist) * strength * 16;
            ty += (dy / dist) * strength * 16;
            radius += strength * 2.2;
            alpha = Math.min(0.88, alpha + strength * 0.62);
          }
        }

        n.x += (tx - n.x) * 0.16;
        n.y += (ty - n.y) * 0.16;

        ctx.beginPath();
        ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = n.isAccent
          ? `rgba(255, 90, 54, ${alpha})`
          : `rgba(255, 160, 120, ${alpha})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', setupGrid);

    return () => {
      cancelAnimationFrame(animId);
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', setupGrid);
    };
  }, [reducedMotion]);

  // Multi-layer 3D Mouse Depth Parallax across Portrait, Aura, and Orbit Rings
  const handleStageMouseMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (reducedMotion || !heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      if (portraitWrapRef.current) {
        gsap.to(portraitWrapRef.current, {
          x: nx * 24,
          y: ny * 18,
          rotationY: nx * 7,
          rotationX: -ny * 5,
          transformPerspective: 1200,
          duration: 0.65,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }

      if (auraRef.current) {
        gsap.to(auraRef.current, {
          x: -nx * 36,
          y: -ny * 28,
          duration: 0.85,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }

      if (orbitOuterRef.current) {
        gsap.to(orbitOuterRef.current, {
          x: nx * 14,
          y: ny * 14,
          duration: 0.8,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    },
    [reducedMotion]
  );

  const handleStageMouseLeave = useCallback(() => {
    if (reducedMotion) return;
    if (portraitWrapRef.current) {
      gsap.to(portraitWrapRef.current, {
        x: 0,
        y: 0,
        rotationY: 0,
        rotationX: 0,
        duration: 0.9,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
    if (auraRef.current) {
      gsap.to(auraRef.current, { x: 0, y: 0, duration: 1.0, ease: 'power3.out', overwrite: 'auto' });
    }
  }, [reducedMotion]);

  // Magnetic pull on Connect CTA
  const handleMagMove = useCallback(
    (e: React.PointerEvent<HTMLAnchorElement>) => {
      if (reducedMotion || !magBtnRef.current) return;
      const rect = magBtnRef.current.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * 0.35;
      const dy = (e.clientY - rect.top - rect.height / 2) * 0.35;
      gsap.to(magBtnRef.current, { x: dx, y: dy, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
    },
    [reducedMotion]
  );

  const handleMagLeave = useCallback(() => {
    if (reducedMotion || !magBtnRef.current) return;
    gsap.to(magBtnRef.current, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
  }, [reducedMotion]);

  // Heavy Entrance & Bidirectional Scroll Scrub Choreography
  useIsomorphicLayoutEffect(() => {
    if (reducedMotion || !heroRef.current) return;

    const ctx = gsap.context(() => {
      // 1. Continuous orbital ring rotation
      if (orbitOuterRef.current) {
        gsap.to(orbitOuterRef.current, {
          rotation: 360,
          duration: 42,
          repeat: -1,
          ease: 'none',
        });
      }
      if (orbitInnerRef.current) {
        gsap.to(orbitInnerRef.current, {
          rotation: -360,
          duration: 28,
          repeat: -1,
          ease: 'none',
        });
      }

      // 2. Monumental Entrance Timeline
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      if (topCornerRef.current) {
        tl.fromTo(
          topCornerRef.current,
          { y: -24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, delay: 0.1 }
        );
      }

      tl.fromTo(
        '.hero-kicker',
        { x: -30, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.8 },
        '-=0.6'
      );

      tl.fromTo(
        '.hero-char',
        { yPercent: 125, rotateX: -40, scale: 0.84, opacity: 0 },
        {
          yPercent: 0,
          rotateX: 0,
          scale: 1,
          opacity: 1,
          duration: 1.05,
          stagger: 0.04,
          ease: 'expo.out',
        },
        '-=0.65'
      );

      if (portraitWrapRef.current) {
        tl.fromTo(
          portraitWrapRef.current,
          { scale: 1.14, y: 36, opacity: 0.25 },
          { scale: 1, y: 0, opacity: 1, duration: 1.25, ease: 'expo.out' },
          '-=1.0'
        );
      }

      if (auraRef.current) {
        tl.fromTo(
          auraRef.current,
          { scale: 0.7, opacity: 0.2 },
          { scale: 1, opacity: 1, duration: 1.3, ease: 'power3.out' },
          '-=1.2'
        );
      }

      if (metaRef.current) {
        tl.fromTo(
          metaRef.current.children,
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, stagger: 0.08 },
          '-=0.9'
        );
      }

      // 3. Bidirectional Scroll Scrub on SEPARATE outer scroll wrappers (zero conflict with entrance tweens!)
      if (firstLineRef.current) {
        gsap.fromTo(
          firstLineRef.current,
          { xPercent: 0 },
          {
            xPercent: -8,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.65,
            },
          }
        );
      }

      if (secondLineRef.current) {
        gsap.fromTo(
          secondLineRef.current,
          { xPercent: 0 },
          {
            xPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.65,
            },
          }
        );
      }

      if (portraitScrollRef.current) {
        gsap.fromTo(
          portraitScrollRef.current,
          { yPercent: 0, scale: 1, opacity: 1 },
          {
            yPercent: -12,
            scale: 1.06,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      }

      if (metaScrollRef.current) {
        gsap.fromTo(
          metaScrollRef.current,
          { y: 0, opacity: 1 },
          {
            y: -30,
            opacity: 0.2,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.5,
            },
          }
        );
      }

      // 4. Danilo-style Portal Aperture Expansion + Sagar-style 3D Page-Curl Peel on Hero exit
      if (portalRingRef.current) {
        gsap.fromTo(
          portalRingRef.current,
          { scale: 0.92, rotation: 0, opacity: 0.32 },
          {
            scale: 2.85,
            rotation: 42,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.7,
            },
          }
        );
      }

      if (pageCurlRef.current) {
        gsap.fromTo(
          pageCurlRef.current,
          { scale: 0.02, opacity: 0, rotate: 0 },
          {
            scale: 1,
            opacity: 0.96,
            rotate: -4,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: '35% top',
              end: 'bottom top',
              scrub: 0.65,
            },
          }
        );
      }
    }, heroRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleLetterHover = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (reducedMotion) return;
    gsap.to(e.currentTarget, {
      y: -14,
      scale: 1.12,
      filter: 'hue-rotate(34deg) saturate(1.35) brightness(1.12)',
      duration: 0.26,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleLetterLeave = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (reducedMotion) return;
    gsap.to(e.currentTarget, {
      y: 0,
      scale: 1,
      filter: 'hue-rotate(0deg) saturate(1) brightness(1)',
      duration: 0.65,
      ease: 'elastic.out(1, 0.45)',
      overwrite: 'auto',
    });
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      onPointerMove={handleStageMouseMove}
      onPointerLeave={handleStageMouseLeave}
      className="relative w-full min-h-[100svh] flex flex-col justify-between overflow-hidden"
      style={{
        backgroundColor: 'transparent',
        backgroundImage:
          'radial-gradient(ellipse 68% 62% at 76% 46%, rgba(255, 90, 54, 0.24) 0%, rgba(168, 42, 14, 0.12) 42%, transparent 74%)',
      }}
      aria-label="Hero Showcase"
    >
      {/* Interactive Kinetic Dot-Matrix Background Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
        aria-hidden="true"
      />

      {/* CodeofSagar-inspired 3D Corner Page-Curl Transition Sheet on Scroll Exit */}
      <div
        ref={pageCurlRef}
        className="pointer-events-none fixed sm:absolute bottom-0 right-0 z-[22] w-[420px] h-[420px] lg:w-[580px] lg:h-[580px] origin-bottom-right opacity-0"
        style={{
          background:
            'linear-gradient(135deg, transparent 48%, rgba(255, 90, 54, 0.22) 50%, #26140E 52%, #130907 78%, #0B0605 100%)',
          boxShadow: '-18px -18px 48px rgba(0, 0, 0, 0.55)',
          borderTopLeftRadius: '100% 35%',
          willChange: 'transform, opacity',
        }}
        aria-hidden="true"
      />

      {/* Top Strip (below fixed Header) */}
      <div className="container-portfolio relative z-10 w-full pt-24 lg:pt-28">
        <div ref={topCornerRef} className="flex items-center justify-between gap-4">
          <div
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest px-3.5 py-1.5 rounded-full surface-tinted"
            style={{ color: 'var(--ink)' }}
          >
            <span className="text-[var(--accent)] font-bold">&lt;/&gt;</span>
            <span>Full Stack &amp; AI Engineer</span>
          </div>

          <Link
            ref={magBtnRef}
            href="/contact"
            data-cursor="link"
            onPointerMove={handleMagMove}
            onPointerLeave={handleMagLeave}
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2 rounded-full font-mono text-xs uppercase tracking-wider shadow-[0_8px_24px_rgba(255,90,54,0.3)] transition-colors"
            style={{
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
            }}
          >
            <span>Let&apos;s Connect</span>
            <span>→</span>
          </Link>
        </div>
      </div>

      {/* Main Monumental Split Stage: Animated Dot-Matrix Name + Feathered Studio Portrait */}
      <div className="container-portfolio relative z-10 w-full my-auto py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center">
          {/* Left: Kinetic Dot-Matrix Display Typography */}
          <div className="lg:col-span-7 flex flex-col justify-center" style={{ perspective: '1000px' }}>
            <div className="hero-kicker flex items-center gap-3 mb-4">
              <span className="font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.26em] text-[var(--accent)]">
                HELLO, I&apos;M
              </span>
              <span className="h-[1.5px] w-14 bg-[var(--accent)]" />
            </div>

            <h1
              className="font-black uppercase tracking-[-0.02em] leading-[0.88] select-none"
              style={{ fontFamily: 'var(--font-display)' }}
              aria-label="Vatsal Chauhan"
            >
              {/* Line 1: VATSAL (Ivory / Ink Halftone Dot Matrix) */}
              <span
                ref={firstLineRef}
                className="block overflow-hidden py-1"
                style={{ fontSize: 'clamp(3.3rem, 8.6vw, 8.2rem)' }}
              >
                {FIRST_NAME.map((char, idx) => (
                  <span
                    key={`fn-${idx}`}
                    onMouseEnter={handleLetterHover}
                    onMouseLeave={handleLetterLeave}
                    className="hero-char inline-block cursor-default"
                    style={{
                      backgroundImage: 'radial-gradient(circle, var(--ink) 43%, transparent 48%)',
                      backgroundSize: '7px 7px',
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                      color: 'transparent',
                      WebkitTextStroke: '0.4px rgba(255, 255, 255, 0.14)',
                    }}
                  >
                    {char}
                  </span>
                ))}
              </span>

              {/* Line 2: CHAUHAN (Vibrant Burnt Orange Halftone Dot Matrix) */}
              <span
                ref={secondLineRef}
                className="block overflow-hidden py-1"
                style={{ fontSize: 'clamp(3.3rem, 8.6vw, 8.2rem)' }}
              >
                {LAST_NAME.map((char, idx) => (
                  <span
                    key={`ln-${idx}`}
                    onMouseEnter={handleLetterHover}
                    onMouseLeave={handleLetterLeave}
                    className="hero-char inline-block cursor-default"
                    style={{
                      backgroundImage: 'radial-gradient(circle, var(--accent) 45%, transparent 50%)',
                      backgroundSize: '7px 7px',
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                      color: 'transparent',
                      filter: 'drop-shadow(0 0 18px rgba(var(--accent-rgb, 255, 90, 54), 0.28)) hue-rotate(var(--color-twist, 0deg))',
                    }}
                  >
                    {char}
                  </span>
                ))}
              </span>
            </h1>

            <div className="hero-kicker flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-5 font-mono text-xs sm:text-sm uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              <span>Full Stack Developer</span>
              <span aria-hidden="true">•</span>
              <span>C++ Enthusiast</span>
              <span aria-hidden="true">•</span>
              <span>Problem Solver</span>
            </div>
          </div>

          {/* Right: Feathered Seamless Studio Portrait + Rotating Orbital Rings */}
          <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end" data-cursor="code" data-cursor-label="STUDIO">
            <div
              ref={portraitScrollRef}
              className="relative w-full max-w-[440px] lg:max-w-[490px] aspect-[5/6] min-h-[340px] sm:min-h-[420px] flex items-center justify-center"
            >
              {/* Danilo-inspired Scroll Portal Iris Ring */}
              <div
                ref={portalRingRef}
                className="absolute inset-2 rounded-full pointer-events-none"
                style={{
                  border: '1.5px solid rgba(255, 90, 54, 0.42)',
                  boxShadow:
                    'inset 0 0 60px rgba(255, 90, 54, 0.2), 0 0 80px rgba(255, 90, 54, 0.16)',
                  willChange: 'transform, opacity',
                }}
                aria-hidden="true"
              />

              {/* Studio Orange Glow Aura */}
              <div
                ref={auraRef}
                className="absolute inset-4 rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255, 90, 54, 0.45) 0%, rgba(215, 58, 22, 0.18) 45%, transparent 72%)',
                }}
                aria-hidden="true"
              />

              {/* Rotating Outer Dashed Orbital Ring */}
              <svg
                ref={orbitOuterRef}
                viewBox="0 0 400 400"
                className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
                aria-hidden="true"
              >
                <circle
                  cx="200"
                  cy="200"
                  r="188"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1"
                  strokeDasharray="6 10"
                />
                <circle cx="200" cy="12" r="3" fill="var(--accent)" />
                <circle cx="200" cy="388" r="3" fill="var(--accent)" />
              </svg>

              {/* Counter-Rotating Inner Geometric Arc */}
              <svg
                ref={orbitInnerRef}
                viewBox="0 0 400 400"
                className="absolute inset-6 w-[calc(100%-3rem)] h-[calc(100%-3rem)] pointer-events-none opacity-35"
                aria-hidden="true"
              >
                <circle
                  cx="200"
                  cy="200"
                  r="175"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.2"
                  strokeDasharray="90 220"
                  strokeLinecap="round"
                />
              </svg>

              {/* Feathered Studio Portrait PNG (zero rectangle seam!) */}
              <div
                ref={portraitWrapRef}
                className="relative w-full h-full pointer-events-none"
                style={{ willChange: 'transform, opacity' }}
              >
                <Image
                  src="/media/hero/vatsal-portrait-stage.png"
                  alt="Vatsal Chauhan studio portrait"
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 490px"
                  className="object-contain object-center drop-shadow-[0_24px_45px_rgba(255,90,54,0.22)]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Editorial Details Bar integrated smoothly with page */}
      <div ref={metaScrollRef} className="container-portfolio relative z-10 w-full pb-8 lg:pb-10">
        <div
          ref={metaRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pt-5 border-t"
          style={{ borderColor: 'var(--line)' }}
        >
          <div className="lg:col-span-7 flex flex-col gap-4">
            <p className="text-base sm:text-lg leading-relaxed max-w-2xl" style={{ color: 'var(--ink-2)' }}>
              {shortBio}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/work"
                data-cursor="view"
                data-cursor-label="ORBIT"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-mono text-xs uppercase tracking-wider transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: '#FFFFFF',
                }}
              >
                <span>Explore Work</span>
                <span>↗</span>
              </Link>
              <Link
                href="/resume"
                data-cursor="link"
                data-cursor-label="RESUME"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-mono text-xs uppercase tracking-wider surface-tinted transition-all duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{ color: 'var(--ink)' }}
              >
                <span>Resume</span>
                <span>↗</span>
              </Link>
              <Link
                href="/about"
                data-cursor="link"
                className="font-mono text-xs uppercase tracking-wider underline underline-offset-4 transition-colors hover:text-[var(--accent)]"
                style={{ color: 'var(--ink)' }}
              >
                About Me
              </Link>
              <Link
                href="/services"
                data-cursor="link"
                className="font-mono text-xs uppercase tracking-wider underline underline-offset-4 transition-colors hover:text-[var(--accent)]"
                style={{ color: 'var(--ink-2)' }}
              >
                Services
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
              <AvailabilityBadge text="Open to opportunities" />
              <LiveClock timeZone={timezone} city={city} country={country} />
            </div>
            <ScrollCue />
          </div>
        </div>
      </div>
    </section>
  );
}
