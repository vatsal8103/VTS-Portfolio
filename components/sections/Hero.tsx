'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSplitText } from '@/lib/split-text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTranslations } from 'next-intl';
import { getSiteConfig } from '@/lib/content';
import { motionTokens, getEase, getDuration, getStagger } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

// Live Clock Component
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

    // Initial update
    updateTime();

    // Calculate delay to next minute boundary
    const now = new Date();
    const secondsUntilNextMinute = 60 - now.getSeconds();
    const delayMs = secondsUntilNextMinute * 1000;

    // First update at minute boundary
    const initialTimeout = setTimeout(() => {
      updateTime();
      // Then update every minute
      const interval = setInterval(updateTime, 60000);
      return () => clearInterval(interval);
    }, delayMs);

    // Colon blink (every 1s)
    const blinkInterval = setInterval(() => {
      if (!reducedMotion) {
        setColonVisible(prev => !prev);
      }
    }, 1000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(blinkInterval);
    };
  }, [timeZone, reducedMotion]);

  const [hours, minutes] = time.split(':');

  return (
    <span className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--ink-2)' }}>
      <span>{hours}</span>
      <span
        style={{
          opacity: colonVisible ? 1 : 0.2,
          transition: 'opacity 0.5s ease',
        }}
        aria-hidden="true"
      >
        :
      </span>
      <span>{minutes}</span>
      <span className="ml-2">{city}</span>
      <span className="ml-1 opacity-50">{country}</span>
    </span>
  );
}

// Availability Dot Component
function AvailabilityDot({ text }: { text: string }) {
  const reducedMotion = useReducedMotion();
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const dot = dotRef.current;
    if (!dot) return;

    const ctx = gsap.context(() => {
      gsap.to(dot, {
        scale: 2.4,
        opacity: 0,
        duration: 1.8,
        ease: 'power2.out',
        repeat: -1,
        repeatDelay: 0,
      });
    }, dot);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <span className="inline-flex items-center gap-2" style={{ color: 'var(--ink-2)' }}>
      <span
        ref={dotRef}
        className="relative w-2 h-2 rounded-full"
        style={{
          backgroundColor: 'var(--accent)',
          transformOrigin: 'center',
        }}
        aria-hidden="true"
      >
        <span
          className="absolute inset-0 rounded-full"
          style={{
            backgroundColor: 'var(--accent)',
            opacity: 0.4,
            transformOrigin: 'center',
          }}
          aria-hidden="true"
        />
      </span>
      <span className="font-mono text-xs uppercase tracking-wider">
        {text}
      </span>
    </span>
  );
}

// Scroll Cue Component
function ScrollCue() {
  const reducedMotion = useReducedMotion();
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const line = lineRef.current;
    if (!line) return;

    const ctx = gsap.context(() => {
      gsap.to(line, {
        scaleY: 1,
        duration: 0.8,
        ease: 'power2.inOut',
        yoyo: true,
        repeat: -1,
        repeatDelay: 0,
      });
    }, line);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={lineRef}
      className="absolute bottom-8 left-1/2 -translate-x-1/2 w-px h-10 origin-bottom"
      style={{
        backgroundColor: 'var(--accent)',
        transformOrigin: 'bottom center',
        opacity: reducedMotion ? 1 : 0,
      }}
      aria-hidden="true"
    />
  );
}

export function Hero() {
  const reducedMotion = useReducedMotion();
  const t = useTranslations('common');
  const siteConfig = getSiteConfig();

  const name = siteConfig?.name || 'Vatsal Chauhan';
  const role = siteConfig?.role || 'Full Stack Developer | AI/ML Enthusiast';
  const tagline = siteConfig?.shortBio || 'Full Stack Developer skilled in React.js, Next.js, Node.js, and Python, with an interest in AI/ML and building practical applications.';
  const availability = siteConfig?.availability || 'Open to internships, collaborations, networking, and software engineering opportunities.';
  const timezone = siteConfig?.timezone || 'Asia/Kolkata';
  const city = siteConfig?.location?.split(',')[0] || 'Raipur';
  const country = siteConfig?.location?.split(',')[1]?.trim() || 'India';

  // Split h1 into lines
  const { elementRef: h1Ref, lines: h1Lines } = useSplitText({
    type: 'lines',
    lineClass: 'split-line',
    ariaLabel: `${name}. ${role}`,
  });

  // Split subline into words
  const { elementRef: sublineRef, words: sublineWords } = useSplitText({
    type: 'words',
    wordClass: 'split-word',
    ariaLabel: tagline,
  });

  // Cast refs for specific element types
  const h1RefTyped = h1Ref as React.RefObject<HTMLHeadingElement | null>;
  const sublineRefTyped = sublineRef as React.RefObject<HTMLParagraphElement | null>;

  // Meta row ref
  const metaRef = useRef<HTMLDivElement>(null);

  // Hero intro animation
  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // Initial states
      gsap.set(h1Lines, { yPercent: 110 });
      gsap.set(sublineWords, { yPercent: 110, opacity: 0 });
      gsap.set(metaRef.current, { y: 20, opacity: 0 });
      gsap.set('header', { yPercent: -100 });

      const tl = gsap.timeline({
        defaults: {
          ease: getEase('outExpo', false),
        },
      });

      // 1. h1 lines yPercent 110 → 0, .95s, stagger .1, ease-out-expo
      tl.to(h1Lines, {
        yPercent: 0,
        duration: 0.95,
        stagger: 0.1,
      });

      // 2. Subline words reveal, stagger .03, delayed by .35s
      tl.to(sublineWords, {
        yPercent: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.03,
      }, '-=0.35');

      // 3. Meta row fades up (y 20 → 0, opacity), delayed by .7s
      tl.to(metaRef.current, {
        y: 0,
        opacity: 1,
        duration: 0.6,
      }, '-=0.7');

      // 4. Header fades in from y -100% → 0 at 1.0s
      tl.to('header', {
        yPercent: 0,
        duration: 0.7,
        ease: getEase('soft', false),
      }, '1.0');

      return () => tl.kill();
    }, h1RefTyped.current ?? undefined);

    return () => ctx.revert();
  }, [h1Lines, sublineWords, reducedMotion]);

  return (
    <section
      id="hero"
      className="relative flex items-end"
      style={{
        minHeight: '100svh',
        paddingTop: '18vh',
        backgroundColor: 'var(--bg)',
      }}
      aria-labelledby="hero-heading"
    >
      <div className="container-portfolio w-full">
        <div className="flex flex-col h-full justify-between">
          {/* Main Content */}
          <div className="mb-12 lg:mb-16">
            {/* H1: Name + Role */}
            <h1
              ref={h1RefTyped}
              id="hero-heading"
              className="text-hero font-medium leading-[0.95] max-w-[90%] mb-6"
              style={{
                color: 'var(--ink)',
                fontFamily: 'var(--font-display)',
              }}
            >
              {name}
              <br />
              <span className="font-normal text-[0.7em]">{role}</span>
            </h1>

            {/* Subline */}
            <p
              ref={sublineRefTyped}
              className="text-h3 leading-[1.0] max-w-2xl"
              style={{ color: 'var(--ink-2)' }}
            >
              {tagline}
            </p>
          </div>

          {/* Meta Row */}
          <div
            ref={metaRef}
            className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-8 lg:pb-12"
            style={{ willChange: 'transform, opacity' }}
          >
            {/* Live Clock */}
            <LiveClock
              timeZone={timezone}
              city={city}
              country={country}
            />

            {/* Availability */}
            <AvailabilityDot text={availability} />
          </div>

          {/* Scroll Cue */}
          <ScrollCue />
        </div>
      </div>
    </section>
  );
}