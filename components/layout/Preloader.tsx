'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useLenis } from '@/lib/lenis';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface PreloaderProps {
  name: string;
  city: string;
  onComplete?: () => void;
}

export function Preloader({ name, city, onComplete }: PreloaderProps) {
  const reducedMotion = useReducedMotion();
  const { stop, start } = useLenis();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const overlayRef = useRef<HTMLDivElement>(null);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const stopRef = useRef(stop);
  stopRef.current = stop;
  const startRef = useRef(start);
  startRef.current = start;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (reducedMotion || sessionStorage.getItem('preloaded') === '1') {
      startRef.current();
      onCompleteRef.current?.();
      return;
    }

    setVisible(true);
    stopRef.current();
  }, [reducedMotion]);

  // Run curtain animation AFTER overlayRef mounts (when visible === true)
  useEffect(() => {
    if (!visible || !overlayRef.current) return;

    const counter = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        sessionStorage.setItem('preloaded', '1');
        setVisible(false);
        startRef.current();
        onCompleteRef.current?.();
      },
    });

    tl.to(counter, {
      value: 100,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => setProgress(Math.round(counter.value)),
    }).to(overlayRef.current, {
      clipPath: 'inset(0 0 100% 0)',
      duration: 0.55,
      ease: 'power3.inOut',
      onStart: () => {
        startRef.current();
      },
    });

    return () => {
      tl.kill();
      startRef.current();
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      className="preloader-overlay fixed inset-0 z-[9999] flex flex-col justify-between p-8"
      style={{
        backgroundColor: '#0B0605',
        color: '#FAF5EE',
        clipPath: 'inset(0 0 0 0)',
      }}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider opacity-70">
        <span>{name}</span>
        <span>{city}</span>
      </div>

      <div className="w-full max-w-[420px] mx-auto h-px bg-white/15 overflow-hidden">
        <div
          className="h-full bg-[var(--accent)] transition-all duration-75"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-end justify-between">
        <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
          {progress < 100 ? 'Loading' : 'Ready'}
        </span>
        <span className="font-display text-5xl sm:text-7xl tabular-nums font-medium leading-none">
          {String(progress).padStart(3, '0')}%
        </span>
      </div>
    </div>
  );
}
