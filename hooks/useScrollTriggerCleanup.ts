'use client';

import { useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLenis } from '@/lib/lenis';

// Global registry for all ScrollTrigger instances
const scrollTriggerRegistry = new Set<ScrollTrigger>();
const contextRegistry = new Set<gsap.Context>();

/**
 * Register a ScrollTrigger instance for global cleanup
 */
export function registerScrollTrigger(trigger: ScrollTrigger) {
  scrollTriggerRegistry.add(trigger);
}

/**
 * Register a GSAP context for global cleanup
 */
export function registerGSAPContext(ctx: gsap.Context) {
  contextRegistry.add(ctx);
}

/**
 * Unregister a ScrollTrigger instance
 */
export function unregisterScrollTrigger(trigger: ScrollTrigger) {
  scrollTriggerRegistry.delete(trigger);
}

/**
 * Unregister a GSAP context
 */
export function unregisterGSAPContext(ctx: gsap.Context) {
  contextRegistry.delete(ctx);
}

/**
 * Kill all registered ScrollTriggers and GSAP contexts
 */
export function killAllScrollTriggers() {
  scrollTriggerRegistry.forEach((trigger) => {
    try {
      trigger.kill();
    } catch (e) {
      console.warn('Failed to kill ScrollTrigger:', e);
    }
  });
  scrollTriggerRegistry.clear();

  contextRegistry.forEach((ctx) => {
    try {
      ctx.revert();
    } catch (e) {
      console.warn('Failed to revert GSAP context:', e);
    }
  });
  contextRegistry.clear();
}

/**
 * Hook for ScrollTrigger cleanup on unmount and route changes
 */
export function useScrollTriggerCleanup() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { start: startLenis } = useLenis();
  const initializedRef = useRef(false);
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const contextRef = useRef<gsap.Context | null>(null);

  // Cleanup function
  const cleanup = useCallback(() => {
    killAllScrollTriggers();
    ScrollTrigger.clearMatchMedia();
  }, []);

  // Refresh ScrollTrigger after fonts/images settle
  const refreshScrollTrigger = useCallback(() => {
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }
    refreshTimeoutRef.current = setTimeout(() => {
      ScrollTrigger.refresh();
      startLenis();
    }, 100);
  }, [startLenis]);

  // Initialize context
  useEffect(() => {
    if (!contextRef.current) {
      const ctx = gsap.context(() => {});
      contextRef.current = ctx;
      registerGSAPContext(ctx);
    }
    return () => {
      if (contextRef.current) {
        contextRef.current.revert();
        unregisterGSAPContext(contextRef.current);
        contextRef.current = null;
      }
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, [cleanup]);

  // Refresh on route change
  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      return;
    }

    // Clean up previous page's ScrollTriggers
    cleanup();

    // Wait for next paint, then refresh
    requestAnimationFrame(() => {
      refreshScrollTrigger();
    });
  }, [pathname, searchParams?.toString(), cleanup, refreshScrollTrigger]);

  return { cleanup, refreshScrollTrigger, context: contextRef.current };
}

/**
 * Hook to create a managed GSAP context that auto-cleans up
 */
export function useGSAPContext(dependencies: React.DependencyList = []) {
  const ctxRef = useRef<gsap.Context | null>(null);
  const { cleanup, refreshScrollTrigger } = useScrollTriggerCleanup();

  useEffect(() => {
    // Create new context
    const ctx = gsap.context(() => {});
    ctxRef.current = ctx;
    registerGSAPContext(ctx);

    return () => {
      if (ctxRef.current) {
        ctxRef.current.revert();
        unregisterGSAPContext(ctxRef.current);
        ctxRef.current = null;
      }
    };
  }, dependencies);

  return {
    context: ctxRef.current!,
    add: (fn: () => void) => ctxRef.current?.add(fn),
    refresh: refreshScrollTrigger,
  };
}