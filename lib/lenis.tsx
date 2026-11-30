'use client';

import { useEffect, useRef, useCallback, createContext, useContext, ReactNode } from 'react';
import Lenis, { type LenisOptions, type ScrollToOptions } from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Only register ScrollTrigger on client side
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface LenisContextValue {
  lenis: Lenis | null;
  stop: () => void;
  start: () => void;
  scrollTo: (target: string | number | HTMLElement, options?: ScrollToOptions) => void;
}

const LenisContext = createContext<LenisContextValue | null>(null);

const defaultLenisContext: LenisContextValue = {
  lenis: null,
  stop: () => {},
  start: () => {},
  scrollTo: () => {},
};

export function useLenis(): LenisContextValue {
  const context = useContext(LenisContext);
  return context || defaultLenisContext;
}

interface LenisProviderProps {
  children: ReactNode;
  options?: LenisOptions;
}

export function LenisProvider({ children, options = {} }: LenisProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const rafRef = useRef<number | null>(null);
  const isStoppedRef = useRef(false);

  // Check for reduced motion preference
  const prefersReducedMotion = typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.stop();
      isStoppedRef.current = true;
    }
  }, []);

  const start = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.start();
      isStoppedRef.current = false;
    }
  }, []);

  const scrollTo = useCallback((target: string | number | HTMLElement, scrollOptions?: ScrollToOptions) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, scrollOptions);
    }
  }, []);

  useEffect(() => {
    // Don't initialize Lenis if reduced motion is preferred
    if (prefersReducedMotion) {
      return;
    }

    // Initialize Lenis
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 2,
      ...options,
    });

    lenisRef.current = lenis;

    // Connect Lenis to GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    // Use GSAP ticker for the render loop
    const updateTicker = (time: number) => {
      if (!isStoppedRef.current) {
        lenis.raf(time * 1000); // GSAP time is in seconds, Lenis expects milliseconds
      }
    };

    gsap.ticker.add(updateTicker);

    // Cleanup
    return () => {
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion, options]);

  const value: LenisContextValue = {
    lenis: lenisRef.current,
    stop,
    start,
    scrollTo,
  };

  return (
    <LenisContext.Provider value={value}>
      {children}
    </LenisContext.Provider>
  );
}