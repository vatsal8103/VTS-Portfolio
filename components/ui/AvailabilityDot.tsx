'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface AvailabilityDotProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}

export function AvailabilityDot({ text, className, style }: AvailabilityDotProps) {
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
    <span className={`inline-flex items-center gap-2 ${className || ''}`} style={{ color: 'var(--ink-2)', ...style }}>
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