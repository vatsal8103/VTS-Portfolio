'use client';

import { useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { motionTokens, getEase, getDuration, getStagger } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

export type RevealType = 'fade-up' | 'lines' | 'words' | 'mask-image';

interface RevealProps {
  children: React.ReactNode;
  type?: RevealType;
  delay?: number;
  stagger?: number;
  once?: boolean;
  className?: string;
  style?: React.CSSProperties;
  // For mask-image type
  imageSrc?: string;
  imageAlt?: string;
}

export function Reveal({
  children,
  type = 'fade-up',
  delay = 0,
  stagger,
  once = true,
  className = '',
  style,
  imageSrc,
  imageAlt,
}: RevealProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<gsap.core.Timeline | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const reducedMotion = useReducedMotion();

  const staggerValue = stagger ?? motionTokens.stagger.lines;

  const animate = useCallback(() => {
    const element = elementRef.current;
    if (!element) return;

    // Kill existing animation
    if (animationRef.current) {
      animationRef.current.kill();
    }
    if (scrollTriggerRef.current) {
      scrollTriggerRef.current.kill();
    }

    // If reduced motion, show immediately
    if (reducedMotion) {
      gsap.set(element, { opacity: 1, y: 0, clearProps: 'all' });
      const masks = element.querySelectorAll('.split-mask');
      masks.forEach(mask => {
        gsap.set(mask, { clipPath: 'inset(0)', clearProps: 'all' });
      });
      const innerImages = element.querySelectorAll('.reveal-image-inner');
      innerImages.forEach(img => {
        gsap.set(img, { scale: 1, clearProps: 'all' });
      });
      return;
    }

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: element,
        start: 'top 85%',
        end: 'bottom 15%',
        toggleActions: once ? 'play none none none' : 'play none none reverse',
        onEnter: () => tl.play(),
        onLeaveBack: () => once ? undefined : tl.reverse(),
      },
    });

    animationRef.current = tl;
    scrollTriggerRef.current = tl.scrollTrigger!;

    switch (type) {
      case 'fade-up': {
        tl.fromTo(
          element,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: getDuration('reveal', reducedMotion),
            ease: getEase('outExpo', reducedMotion),
            delay,
          }
        );
        break;
      }

      case 'lines': {
        const lines = element.querySelectorAll('.split-line');
        if (lines.length === 0) {
          // Fallback: treat as fade-up
          tl.fromTo(
            element,
            { y: 40, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: getDuration('reveal', reducedMotion),
              ease: getEase('outExpo', reducedMotion),
              delay,
            }
          );
        } else {
          tl.fromTo(
            lines,
            { yPercent: 110 },
            {
              yPercent: 0,
              duration: getDuration('reveal', reducedMotion),
              ease: getEase('outExpo', reducedMotion),
              stagger: getStagger('lines', reducedMotion) || staggerValue,
              delay,
            }
          );
        }
        break;
      }

      case 'words': {
        const words = element.querySelectorAll('.split-word');
        if (words.length === 0) {
          // Fallback
          tl.fromTo(
            element,
            { y: 40, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: getDuration('reveal', reducedMotion),
              ease: getEase('outExpo', reducedMotion),
              delay,
            }
          );
        } else {
          tl.fromTo(
            words,
            { yPercent: 110 },
            {
              yPercent: 0,
              duration: getDuration('reveal', reducedMotion),
              ease: getEase('outExpo', reducedMotion),
              stagger: getStagger('words', reducedMotion) || staggerValue,
              delay,
            }
          );
        }
        break;
      }

      case 'mask-image': {
        const mask = element.querySelector('.reveal-mask');
        const innerImage = element.querySelector('.reveal-image-inner');

        if (mask && innerImage) {
          tl.fromTo(
            mask,
            { clipPath: 'inset(0 0 100% 0)' },
            {
              clipPath: 'inset(0)',
              duration: getDuration('section', reducedMotion) * 1.2, // 1.1s
              ease: getEase('inOutQuart', reducedMotion),
              delay,
            }
          ).fromTo(
            innerImage,
            { scale: 1.25 },
            {
              scale: 1,
              duration: getDuration('section', reducedMotion) * 1.55, // 1.4s
              ease: getEase('outExpo', reducedMotion),
            },
            '<' // Start at same time as mask
          );
        } else {
          // Fallback
          tl.fromTo(
            element,
            { y: 40, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: getDuration('reveal', reducedMotion),
              ease: getEase('outExpo', reducedMotion),
              delay,
            }
          );
        }
        break;
      }
    }
  }, [type, delay, staggerValue, once, reducedMotion]);

  useEffect(() => {
    animate();

    return () => {
      if (animationRef.current) {
        animationRef.current.kill();
      }
      if (scrollTriggerRef.current) {
        scrollTriggerRef.current.kill();
      }
    };
  }, [animate]);

  // Render children with appropriate wrapper structure
  const renderContent = () => {
    if (type === 'mask-image' && imageSrc) {
      return (
        <div className="relative overflow-hidden reveal-mask" style={{ borderRadius: 'var(--radius-card)' }}>
          <div
            className="reveal-image-inner"
            style={{
              width: '100%',
              height: '100%',
              backgroundImage: `url(${imageSrc})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              willChange: 'transform',
            }}
            aria-hidden="true"
          />
          {typeof children === 'string' && imageAlt && (
            <div className="sr-only">{imageAlt}</div>
          )}
        </div>
      );
    }

    return <div>{children}</div>;
  };

  return (
    <div
      ref={elementRef}
      className={className}
      style={{
        willChange: type === 'fade-up' ? 'transform, opacity' : 'transform',
        ...style,
      }}
    >
      {renderContent()}
    </div>
  );
}

// Re-export for convenience
export { ScrollTrigger } from 'gsap/ScrollTrigger';