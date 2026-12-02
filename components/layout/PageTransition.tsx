'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenis } from '@/lib/lenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface PageTransitionProps {
  children: React.ReactNode;
}

const ROUTE_LABELS: Record<string, string> = {
  home: 'HOME',
  work: 'WORK ORBIT',
  services: 'SERVICES',
  insights: 'INSIGHTS',
  about: 'ABOUT',
  resume: 'RESUME',
  contact: 'CONTACT',
  privacy: 'PRIVACY',
  cookies: 'COOKIES',
  terms: 'TERMS',
};

function getPageLabel(path: string): string {
  const segments = path.split('/').filter(Boolean);
  const page = segments[1] || 'home';
  return ROUTE_LABELS[page] || page.toUpperCase();
}

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const { scrollTo } = useLenis();
  const reducedMotion = useReducedMotion();

  const [label, setLabel] = useState('');
  const prevPathRef = useRef<string | null>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Scroll reset + guaranteed non-blocking reveal whenever a new Next.js route mounts
  useIsomorphicLayoutEffect(() => {
    const isInitialMount = prevPathRef.current === null;
    const hasChanged = prevPathRef.current !== pathname;
    prevPathRef.current = pathname;

    if (isInitialMount || !hasChanged) return;

    // 1. Immediately reset scroll to top across both Lenis and native window
    scrollTo(0, { immediate: true });
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }

    // 2. Recalculate ScrollTriggers once the incoming route DOM has settled
    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh(true);
    }, 140);

    if (reducedMotion) {
      return () => clearTimeout(refreshTimer);
    }

    setLabel(getPageLabel(pathname));

    const ctx = gsap.context(() => {
      const curtain = curtainRef.current;
      const content = contentRef.current;

      if (curtain) {
        gsap.killTweensOf(curtain);
        gsap.set(curtain, {
          autoAlpha: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
        });
        gsap.to(curtain, {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.62,
          delay: 0.05,
          ease: 'power3.inOut',
          onComplete: () => {
            gsap.set(curtain, { autoAlpha: 0, clearProps: 'clipPath' });
          },
        });
      }

      if (content) {
        gsap.killTweensOf(content);
        gsap.fromTo(
          content,
          { y: 20, opacity: 0.6 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    });

    return () => {
      clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [pathname, reducedMotion, scrollTo]);

  return (
    <>
      {/* Non-blocking celebratory arrival curtain — auto-hides to visibility:hidden */}
      <div
        ref={curtainRef}
        className="fixed inset-0 z-[9998] flex items-center justify-center pointer-events-none no-print"
        style={{
          backgroundColor: '#120906',
          backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(255, 90, 54, 0.22), transparent 65%)',
          opacity: 0,
          visibility: 'hidden',
        }}
        aria-hidden="true"
      >
        <div
          className="font-mono text-xs sm:text-sm uppercase tracking-[0.28em] text-center px-4"
          style={{ color: 'var(--accent)' }}
        >
          {label}
        </div>
      </div>

      <div ref={contentRef}>{children}</div>
    </>
  );
}
