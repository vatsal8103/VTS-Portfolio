'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { useLenis } from '@/lib/lenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface PageTransitionProps {
  children: React.ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { scrollTo } = useLenis();
  const reducedMotion = useReducedMotion();

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionLabel, setTransitionLabel] = useState('');
  const overlayRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  const getPageLabel = (path: string): string => {
    const segments = path.split('/').filter(Boolean);
    const page = segments[1] || 'home';
    const labels: Record<string, string> = {
      home: 'HOME',
      work: 'WORK',
      insights: 'INSIGHTS',
      about: 'ABOUT',
      contact: 'CONTACT',
    };
    return labels[page] || page.toUpperCase();
  };

  const startTransition = useCallback(
    (href: string) => {
      setIsTransitioning(true);
      const nextLabel = getPageLabel(href);
      setTransitionLabel(nextLabel);

      const overlay = overlayRef.current;
      const label = labelRef.current;

      if (!overlay || !label || reducedMotion) {
        router.push(href);
        scrollTo(0, { immediate: true });
        setIsTransitioning(false);
        return;
      }

      gsap.set(overlay, { yPercent: 100, opacity: 1 });
      gsap.set(label, { yPercent: 60, opacity: 0 });

      const tl = gsap.timeline();

      tl.to(overlay, {
        yPercent: 0,
        duration: 0.38,
        ease: 'power3.inOut',
      })
        .to(
          label,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.22,
            ease: 'power2.out',
          },
          '-=0.15'
        )
        .add(() => {
          // Navigate immediately while curtain covers screen
          router.push(href);
          scrollTo(0, { immediate: true });
        })
        .to(label, {
          yPercent: -60,
          opacity: 0,
          duration: 0.2,
          delay: 0.12,
          ease: 'power2.in',
        })
        .to(
          overlay,
          {
            yPercent: -100,
            duration: 0.45,
            ease: 'power3.inOut',
            onComplete: () => {
              setIsTransitioning(false);
            },
          },
          '-=0.1'
        );
    },
    [router, scrollTo, reducedMotion]
  );

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const link = target.closest('a[href]') as HTMLAnchorElement | null;
      if (!link) return;

      if (link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const href = link.getAttribute('href');
      if (!href) return;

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

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [pathname, isTransitioning, startTransition]);

  return (
    <>
      <div
        ref={overlayRef}
        className="fixed inset-0 z-[9998] flex items-center justify-center pointer-events-none"
        style={{
          backgroundColor: '#0D0D0C',
          transform: 'translateY(100%)',
          opacity: 0,
        }}
        aria-hidden="true"
      >
        <div
          ref={labelRef}
          className="font-mono text-sm uppercase tracking-[0.25em] text-center px-4"
          style={{
            color: 'var(--accent)',
            opacity: 0,
          }}
        >
          {transitionLabel}
        </div>
      </div>

      {children}
    </>
  );
}
