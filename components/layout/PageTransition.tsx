'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { useLenis } from '@/lib/lenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(Flip);

interface PageTransitionProps {
  children: React.ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { scrollTo } = useLenis();
  const reducedMotion = useReducedMotion();

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionPath, setTransitionPath] = useState<string>('');
  const [transitionLabel, setTransitionLabel] = useState('');
  const overlayRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const prevPageRef = useRef<HTMLElement | null>(null);
  const pendingNavigationRef = useRef<(() => void) | null>(null);

  // Get page label from pathname
  const getPageLabel = (path: string): string => {
    const segments = path.split('/').filter(Boolean);
    const locale = segments[0];
    const page = segments[1] || 'home';
    const labels: Record<string, string> = {
      home: 'HOME',
      work: 'WORK',
      insights: 'INSIGHTS',
      about: 'ABOUT',
      contact: 'CONTACT',
      services: 'SERVICES',
    };
    return labels[page] || page.toUpperCase();
  };

  // Handle link clicks
  const handleLinkClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
    const href = e.currentTarget.getAttribute('href');
    if (!href) return;

    // Skip external links, anchor links, and same page
    if (
      href.startsWith('http') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('#') ||
      href === pathname
    ) {
      return;
    }

    // Skip if already transitioning
    if (isTransitioning) return;

    e.preventDefault();

    // Start transition
    startTransition(href);
  }, [pathname, isTransitioning]);

  // Start page transition
  const startTransition = useCallback((href: string) => {
    setIsTransitioning(true);
    setTransitionPath(href);
    setTransitionLabel(getPageLabel(href));

    const overlay = overlayRef.current;
    const label = labelRef.current;
    if (!overlay || !label) return;

    // Store current page for potential Flip
    prevPageRef.current = document.querySelector('#main');

    const tl = gsap.timeline({
      onComplete: () => {
        // Navigate to new page
        router.push(href);
        scrollTo(0, { immediate: true });
      },
    });

    if (reducedMotion) {
      // Simple crossfade for reduced motion
      tl.to(overlay, { opacity: 1, duration: 0.2 })
        .set(label, { innerText: getPageLabel(href) })
        .to(overlay, { opacity: 0, duration: 0.2, onComplete: () => setIsTransitioning(false) });
    } else {
      // Full transition animation
      gsap.set(overlay, { yPercent: 100, opacity: 1 });
      gsap.set(label, { innerText: getPageLabel(href), yPercent: 100, opacity: 0 });

      tl.to(overlay, {
        yPercent: 0,
        duration: 0.7,
        ease: 'ease-in-out-quart',
      })
        .to(
          '#main',
          {
            y: -60,
            opacity: 0.5,
            duration: 0.7,
            ease: 'ease-in-out-quart',
          },
          '<'
        )
        .to(label, {
          yPercent: 0,
          opacity: 1,
          duration: 0.4,
          ease: 'power3.out',
        }, '-=0.3')
        .to(label, {
          yPercent: -100,
          opacity: 0,
          duration: 0.4,
          ease: 'power3.in',
          delay: 0.3,
        })
        .to(overlay, {
          yPercent: -100,
          duration: 0.9,
          ease: 'ease-in-out-quart',
          onComplete: () => {
            gsap.set('#main', { y: 0, opacity: 1 });
            setIsTransitioning(false);
          },
        }, '-=0.4');
    }
  }, [router, scrollTo, reducedMotion]);

  // Intercept all link clicks
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const link = target.closest('a[href]') as HTMLAnchorElement;
      if (!link) return;

      const href = link.getAttribute('href');
      if (!href) return;

      // Skip external, anchor, mailto, tel, same page
      if (
        href.startsWith('http') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('#') ||
        href === pathname
      ) {
        return;
      }

      if (isTransitioning) return;

      e.preventDefault();
      startTransition(href);
    };

    document.addEventListener('click', handleClick, true); // Capture phase
    return () => document.removeEventListener('click', handleClick, true);
  }, [pathname, isTransitioning, startTransition]);

  // Handle browser back/forward
  useEffect(() => {
    const handlePopState = () => {
      if (isTransitioning) return;
      // Let the normal navigation happen for back/forward
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isTransitioning]);

  // Flip animation for project card -> project page
  const handleFlipTransition = useCallback((fromElement: HTMLElement, toElement: HTMLElement) => {
    if (reducedMotion) return false;

    try {
      const flipState = Flip.getState(fromElement);
      // The new page will have the toElement rendered
      // We need to wait for the new page to render
      return true;
    } catch {
      return false;
    }
  }, [reducedMotion]);

  return (
    <>
      {/* Transition Overlay */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-[9998] flex items-center justify-center pointer-events-none"
        style={{
          backgroundColor: 'var(--ink)',
          transform: 'translateY(100%)',
          opacity: 0,
        }}
        aria-hidden="true"
      >
        <div
          ref={labelRef}
          className="font-mono text-xs uppercase tracking-wider text-center px-4"
          style={{
            color: 'var(--bg)',
            transform: 'translateY(100%)',
            opacity: 0,
          }}
          aria-hidden="true"
        >
          {transitionLabel}
        </div>
      </div>

      {/* Main content wrapper that receives transition effects */}
      <div
        id="main"
        style={{
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </div>
    </>
  );
}

// Wrapper component to add data-cursor attributes to links and interactive elements
export function withCursorSupport<P extends object>(
  Component: React.ComponentType<P>,
  cursorType: 'view' | 'drag' | 'link' = 'link'
) {
  return function WithCursorSupport(props: P) {
    return (
      <Component
        {...props}
        data-cursor={cursorType}
      />
    );
  };
}