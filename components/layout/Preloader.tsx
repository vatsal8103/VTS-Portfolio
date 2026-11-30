'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { useLenis } from '@/lib/lenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { motionTokens, getEase, getDuration } from '@/lib/motion';

interface PreloaderProps {
  name: string;
  city: string;
  onComplete?: () => void;
}

export function Preloader({ name, city, onComplete = () => {} }: PreloaderProps) {
  const reducedMotion = useReducedMotion();
  const { stop, start } = useLenis();
  const [progress, setProgress] = useState(0);
  const [label, setLabel] = useState('Loading');
  const [showReady, setShowReady] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [mounted, setMounted] = useState(false);

  const progressRef = useRef({ value: 0 });
  const animationRef = useRef<gsap.core.Timeline | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const heroImagesLoadedRef = useRef(false);
  const fontsReadyRef = useRef(false);
  const hydrationCompleteRef = useRef(false);

  // Check if preloader should be skipped
  const shouldSkip = useCallback(() => {
    if (typeof window === 'undefined') return false;
    if (reducedMotion) return true;
    if (sessionStorage.getItem('preloaded') === '1') return true;
    return false;
  }, [reducedMotion]);

  // Format counter as 000%
  const formatCounter = (value: number): string => {
    const padded = Math.round(value).toString().padStart(3, '0');
    return `${padded}%`;
  };

  // Update progress with smooth tween
  const updateProgress = useCallback((target: number, duration = 0.6) => {
    if (reducedMotion) {
      progressRef.current.value = target;
      setProgress(target);
      return;
    }

    gsap.to(progressRef.current, {
      value: target,
      duration,
      ease: 'power2.out',
      onUpdate: () => {
        setProgress(progressRef.current.value);
      },
    });
  }, [reducedMotion]);

  // Load hero/critical images
  const loadHeroImages = useCallback(async (): Promise<void> => {
    // Critical images to preload - these would be the hero background, etc.
    const criticalImages: string[] = [
      // Add your critical image paths here
      // '/media/hero-bg.jpg',
      // '/media/hero-image.jpg',
    ];

    if (criticalImages.length === 0) {
      heroImagesLoadedRef.current = true;
      return;
    }

    try {
      await Promise.all(
        criticalImages.map(src => {
          return new Promise<void>((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve();
            img.onerror = () => resolve(); // Don't block on image errors
            img.src = src;
          });
        })
      );
    } catch {
      // Ignore image load errors
    } finally {
      heroImagesLoadedRef.current = true;
    }
  }, []);

  // Calculate weighted progress
  const calculateProgress = useCallback(() => {
    let total = 0;
    if (fontsReadyRef.current) total += 30;
    if (heroImagesLoadedRef.current) total += 60;
    if (hydrationCompleteRef.current) total += 10;
    return Math.min(total, 100);
  }, []);

  // Main initialization effect
  useEffect(() => {
    // Check skip conditions immediately
    if (shouldSkip()) {
      // Skip preloader entirely
      setMounted(true);
      setProgress(100);
      setLabel('Ready');
      // Start hero intro directly
      requestAnimationFrame(() => {
        onComplete();
      });
      return;
    }

    // Mount preloader
    setMounted(true);
    document.documentElement.setAttribute('data-loading', 'true');
    stop();

    // Minimum duration enforcement
    const minDuration = 1.4;
    const maxDuration = 6.0;
    const startTime = performance.now();

    // Force complete after max duration
    timeoutRef.current = setTimeout(() => {
      forceComplete();
    }, maxDuration * 1000);

    // Wait for fonts
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        fontsReadyRef.current = true;
        updateProgress(calculateProgress());
      });
    } else {
      fontsReadyRef.current = true;
      updateProgress(calculateProgress());
    }

    // Load hero images
    loadHeroImages().then(() => {
      updateProgress(calculateProgress());
    });

    // Mark hydration complete after a brief moment
    requestAnimationFrame(() => {
      hydrationCompleteRef.current = true;
      updateProgress(calculateProgress());
    });

    // Progress checker interval
    const progressInterval = setInterval(() => {
      const currentProgress = calculateProgress();
      updateProgress(currentProgress);

      if (currentProgress >= 100) {
        clearInterval(progressInterval);
        // Ensure minimum duration
        const elapsed = (performance.now() - startTime) / 1000;
        const remaining = Math.max(0, minDuration - elapsed);
        setTimeout(() => {
          forceComplete();
        }, remaining * 1000);
      }
    }, 100);

    function forceComplete() {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      clearInterval(progressInterval);
      startExitSequence();
    }

    function startExitSequence() {
      setExiting(true);

      // Label roll: Loading -> Ready
      const labelEl = document.querySelector('.preloader-label');
      if (labelEl && !reducedMotion) {
        gsap.to(labelEl, {
          yPercent: -100,
          duration: 0.3,
          ease: 'power2.inOut',
          onComplete: () => {
            setLabel('Ready');
            setShowReady(true);
            // Animate new label in
            gsap.fromTo(
              labelEl,
              { yPercent: 100 },
              { yPercent: 0, duration: 0.3, ease: 'power2.inOut' }
            );
          },
        });
      } else {
        setLabel('Ready');
        setShowReady(true);
      }

      // Hold briefly then start exit animation
      setTimeout(() => {
        runExitAnimation();
      }, reducedMotion ? 0 : 350);
    }

    function runExitAnimation() {
      const overlay = document.querySelector('.preloader-overlay');
      const counter = document.querySelector('.preloader-counter');
      const labelEl = document.querySelector('.preloader-label');
      const wordmark = document.querySelector('.preloader-wordmark');
      const clock = document.querySelector('.preloader-clock');
      const progressLine = document.querySelector('.preloader-progress-line');

      const tl = gsap.timeline({
        onComplete: () => {
          cleanup();
        },
      });

      if (reducedMotion) {
        tl.to([overlay, counter, labelEl, wordmark, clock, progressLine], {
          opacity: 0,
          duration: 0.2,
          ease: 'none',
        });
      } else {
        // Fade out counter and labels
        tl.to([counter, labelEl, wordmark, clock], {
          y: -20,
          opacity: 0,
          duration: 0.4,
          ease: 'power2.in',
          stagger: 0.05,
        });

        // Curtain lift (clip-path inset)
        tl.to(
          overlay,
          {
            clipPath: 'inset(0 0 100% 0)',
            duration: 1.0,
            ease: getEase('inOutQuart', false),
          },
          '<0.2' // Start 0.2s after labels start fading
        );

        // Progress line scales down
        tl.to(
          progressLine,
          {
            scaleX: 0,
            duration: 0.5,
            ease: 'power2.in',
          },
          '<0.2'
        );
      }

      animationRef.current = tl;
    }

    function cleanup() {
      document.documentElement.removeAttribute('data-loading');
      start();
      sessionStorage.setItem('preloaded', '1');
      onComplete();
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      clearInterval(progressInterval);
      if (animationRef.current) animationRef.current.kill();
      document.documentElement.removeAttribute('data-loading');
      start();
    };
  }, [shouldSkip, reducedMotion, stop, start, onComplete, loadHeroImages, calculateProgress, updateProgress]);

  // Render nothing if not mounted or skipped
  if (!mounted) {
    return null;
  }

  if (shouldSkip()) {
    return null;
  }

  return (
    <div
      className="preloader-overlay fixed inset-0 z-[9999] flex flex-col"
      style={{
        backgroundColor: 'var(--ink)',
        color: 'var(--bg)',
        clipPath: 'inset(0 0 0 0)',
        transformOrigin: 'left center',
      }}
      aria-hidden="true"
      role="status"
      aria-live="polite"
    >
      {/* Top-left: Wordmark */}
      <div className="preloader-wordmark absolute top-8 left-8 font-mono text-xs uppercase tracking-wider opacity-60">
        {name}
      </div>

      {/* Top-right: City + Clock placeholder */}
      <div className="preloader-clock absolute top-8 right-8 font-mono text-xs tabular-nums opacity-60">
        {city} <span className="text-accent">--:--</span>
      </div>

      {/* Center: Progress line */}
      <div
        className="preloader-progress-line absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] max-w-[600px] h-px"
        style={{
          backgroundColor: 'var(--accent)',
          transformOrigin: 'left center',
          transform: `scaleX(${progress / 100})`,
        }}
        aria-hidden="true"
      />

      {/* Bottom-left: Label (Loading/Ready) */}
      <div
        className="preloader-label absolute bottom-8 left-8 font-mono text-xs uppercase tracking-wider"
        style={{
          willChange: 'transform, opacity',
        }}
      >
        <span style={{ display: 'block', overflow: 'hidden' }}>{label}</span>
      </div>

      {/* Bottom-right: Counter */}
      <div
        className="preloader-counter absolute bottom-8 right-8 font-display tabular-nums"
        style={{
          fontSize: 'clamp(3rem, 9vw, 9rem)',
          lineHeight: 0.95,
          fontWeight: 400,
          willChange: 'transform, opacity',
        }}
      >
        {formatCounter(progress)}
      </div>

      {/* No-script fallback */}
      <noscript>
        <style dangerouslySetInnerHTML={{
          __html: `
            .preloader-overlay { display: none !important; }
            html[data-loading] { overflow: hidden; }
          `
        }} />
      </noscript>
    </div>
  );
}