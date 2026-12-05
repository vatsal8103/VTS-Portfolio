'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type CursorMode = 'default' | 'link' | 'view' | 'drag' | 'code';

export function CustomCursor() {
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [cursorLabel, setCursorLabel] = useState<string>('');
  const [isPressed, setIsPressed] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  const [isHiddenOnInput, setIsHiddenOnInput] = useState(false);
  const [isEaten, setIsEaten] = useState(false);

  const arrowRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const lastModeRef = useRef<CursorMode>('default');
  const lastLabelRef = useRef<string>('');
  const lastPosRef = useRef({ x: -100, y: -100 });

  // Detect fine pointer capability
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      document.documentElement.classList.remove('has-custom-cursor');
      return;
    }

    const hoverMq = window.matchMedia('(hover: hover)');
    const pointerMq = window.matchMedia('(pointer: fine)');

    const update = () => {
      const active = hoverMq.matches && pointerMq.matches;
      setEnabled(active);
      if (active) {
        document.documentElement.classList.add('has-custom-cursor');
      } else {
        document.documentElement.classList.remove('has-custom-cursor');
      }
    };

    update();
    hoverMq.addEventListener('change', update);
    pointerMq.addEventListener('change', update);

    return () => {
      hoverMq.removeEventListener('change', update);
      pointerMq.removeEventListener('change', update);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [reducedMotion]);

  // Attach GSAP quickTo and global pointer listeners AFTER elements are rendered (enabled === true)
  useEffect(() => {
    if (!enabled) return;

    const arrowEl = arrowRef.current;
    const badgeEl = badgeRef.current;
    if (!arrowEl || !badgeEl) return;

    // Position both layers at last known coordinate immediately
    gsap.set(arrowEl, { x: lastPosRef.current.x, y: lastPosRef.current.y });
    gsap.set(badgeEl, { x: lastPosRef.current.x, y: lastPosRef.current.y });

    // Near-zero-lag precision tip + smooth elastic trailing halo
    const arrowX = gsap.quickTo(arrowEl, 'x', { duration: 0.04, ease: 'none' });
    const arrowY = gsap.quickTo(arrowEl, 'y', { duration: 0.04, ease: 'none' });
    const badgeX = gsap.quickTo(badgeEl, 'x', { duration: 0.24, ease: 'power3.out' });
    const badgeY = gsap.quickTo(badgeEl, 'y', { duration: 0.24, ease: 'power3.out' });

    const resolveCursorMode = (
      target: EventTarget | null
    ): { mode: CursorMode; isInput: boolean; label: string } => {
      if (!(target instanceof HTMLElement)) {
        return { mode: 'default', isInput: false, label: '' };
      }

      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
      ) {
        return { mode: 'default', isInput: true, label: '' };
      }

      const labelled = target.closest('[data-cursor-label]')?.getAttribute('data-cursor-label') || '';
      const customAttr = target.closest('[data-cursor]')?.getAttribute('data-cursor') as CursorMode | null;
      if (customAttr && ['view', 'drag', 'code', 'link', 'default'].includes(customAttr)) {
        return { mode: customAttr, isInput: false, label: labelled };
      }

      if (target.closest('a, button, [role="button"]')) {
        return { mode: 'link', isInput: false, label: labelled };
      }

      return { mode: 'default', isInput: false, label: labelled };
    };

    const syncUnderPointer = (target: EventTarget | null) => {
      const { mode: nextMode, isInput, label } = resolveCursorMode(target);
      setIsHiddenOnInput(isInput);

      if (nextMode !== lastModeRef.current) {
        lastModeRef.current = nextMode;
        setMode(nextMode);
      }
      if (label !== lastLabelRef.current) {
        lastLabelRef.current = label;
        setCursorLabel(label);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      lastPosRef.current = { x: e.clientX, y: e.clientY };
      setHasMoved(true);

      arrowX(e.clientX);
      arrowY(e.clientY);
      badgeX(e.clientX);
      badgeY(e.clientY);

      syncUnderPointer(e.target);
    };

    const handleScrollSync = () => {
      const { x, y } = lastPosRef.current;
      if (x >= 0 && y >= 0) {
        syncUnderPointer(document.elementFromPoint(x, y));
      }
    };

    const handleMouseLeave = () => setHasMoved(false);
    const handleMouseEnter = () => setHasMoved(true);
    const handlePointerDown = () => setIsPressed(true);
    const handlePointerUp = () => setIsPressed(false);
    const handleDinoCursor = (e: Event) => {
      const detail = (e as CustomEvent<{ eaten?: boolean }>).detail;
      const eaten = Boolean(detail?.eaten);
      setIsEaten(eaten);
      if (!eaten && arrowEl && badgeEl) {
        gsap.fromTo(
          [arrowEl, badgeEl],
          { scale: 0.25 },
          { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' }
        );
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScrollSync, { passive: true });
    window.addEventListener('vts-dino-cursor', handleDinoCursor);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScrollSync);
      window.removeEventListener('vts-dino-cursor', handleDinoCursor);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isVisible = hasMoved && !isHiddenOnInput && !isEaten;
  const isPillMode = mode === 'view' || mode === 'drag' || mode === 'code';
  const isLinkMode = mode === 'link';

  return (
    <>
      {/* Layer 1: High-Contrast Precision Geometric Pointer Tip */}
      <div
        ref={arrowRef}
        className="fixed top-0 left-0 pointer-events-none z-[10000]"
        style={{
          opacity: isVisible && !isPillMode ? 1 : 0,
          transition: 'opacity 0.15s ease',
          willChange: 'transform',
        }}
        aria-hidden="true"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          style={{
            transform: `translate(-2px, -2px) scale(${isPressed ? 0.84 : 1})`,
            transition: 'transform 0.12s ease',
            filter: 'drop-shadow(0 2px 8px rgba(0, 0, 0, 0.5))',
          }}
        >
          {/* Outer crisp light edge for visibility on dark backgrounds */}
          <path
            d="M4 3L20 11L12.6 13.4L9.8 20.6L4 3Z"
            fill="#FF5A36"
            stroke="#F4F1EA"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Layer 2: Trailing Context Icon Ring / Action Pill */}
      <div
        ref={badgeRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999]"
        style={{
          opacity: isVisible ? 1 : 0,
          filter: 'hue-rotate(var(--color-twist, 0deg))',
          transition: 'opacity 0.2s ease',
          willChange: 'transform',
        }}
        aria-hidden="true"
      >
        <div
          style={{
            transform: isPillMode
              ? `translate(12px, 12px) scale(${isPressed ? 0.92 : 1})`
              : `translate(-50%, -50%) scale(${isPressed ? 0.85 : 1})`,
            transition: 'transform 0.16s ease',
          }}
        >
          {mode === 'default' && (
            <div
              className="w-10 h-10 rounded-full border border-dashed flex items-center justify-center animate-spin-slow"
              style={{
                borderColor: 'rgba(255, 90, 54, 0.58)',
                backgroundColor: 'rgba(255, 90, 54, 0.05)',
              }}
            >
              <span className="w-1 h-1 rounded-full bg-[var(--accent)] opacity-75" />
            </div>
          )}

          {mode === 'link' && (
            <div className="flex items-center gap-2">
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center shadow-xl"
                style={{
                  backgroundColor: 'rgba(11, 6, 5, 0.92)',
                  border: '1.5px solid #FF5A36',
                  color: '#FF5A36',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </div>
              {cursorLabel && (
                <span
                  className="px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold uppercase tracking-widest shadow-lg"
                  style={{
                    backgroundColor: 'rgba(11, 6, 5, 0.92)',
                    border: '1px solid rgba(255, 90, 54, 0.45)',
                    color: '#FAF5EE',
                  }}
                >
                  {cursorLabel}
                </span>
              )}
            </div>
          )}

          {mode === 'view' && (
            <div
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full shadow-2xl font-mono text-[11px] font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: '#FF5A36',
                color: '#FFFFFF',
                border: '1px solid rgba(255, 255, 255, 0.25)',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span>{cursorLabel || 'View'}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </div>
          )}

          {mode === 'code' && (
            <div
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full shadow-2xl font-mono text-[11px] font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'rgba(9, 9, 10, 0.92)',
                border: '1.5px solid #FF5A36',
                color: '#F4F1EA',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF5A36" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
              <span>{cursorLabel || 'Explore'}</span>
            </div>
          )}

          {mode === 'drag' && (
            <div
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full shadow-2xl font-mono text-[11px] font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: '#FF5A36',
                color: '#FFFFFF',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              <span>{cursorLabel || 'Orbit'}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
