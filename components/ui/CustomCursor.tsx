'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useLenis } from '@/lib/lenis';

interface CursorState {
  type: 'default' | 'view' | 'drag' | 'link';
  label?: string;
  scale: number;
  mixBlendMode: string;
}

const defaultCursorState: CursorState = {
  type: 'default',
  scale: 12,
  mixBlendMode: 'normal',
};

const cursorStates: Record<string, CursorState> = {
  view: {
    type: 'view',
    label: 'View',
    scale: 88,
    mixBlendMode: 'normal',
  },
  drag: {
    type: 'drag',
    label: 'Drag',
    scale: 88,
    mixBlendMode: 'normal',
  },
  link: {
    type: 'link',
    scale: 40,
    mixBlendMode: 'difference',
  },
  default: defaultCursorState,
};

export function CustomCursor() {
  const reducedMotion = useReducedMotion();
  const { lenis } = useLenis();
  const [isVisible, setIsVisible] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [cursorState, setCursorState] = useState<CursorState>(defaultCursorState);

  const cursorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const mousePosRef = useRef({ x: 0, y: 0 });
  const cursorPosRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const quickToRef = useRef<gsap.QuickToFunc | null>(null);

  // Check if we should show custom cursor (hover capable, fine pointer, not reduced motion)
  const shouldShowCursor = useCallback(() => {
    if (reducedMotion) return false;
    if (typeof window === 'undefined') return false;

    // Check for hover and fine pointer capability
    const hoverMediaQuery = window.matchMedia('(hover: hover)');
    const pointerMediaQuery = window.matchMedia('(pointer: fine)');

    return hoverMediaQuery.matches && pointerMediaQuery.matches;
  }, [reducedMotion]);

  // Initialize cursor
  useEffect(() => {
    const show = shouldShowCursor();
    setIsVisible(show);

    if (!show) return;

    // Hide native cursor on body
    document.body.style.cursor = 'none';

    // Create GSAP quickTo for smooth following
    const cursorEl = cursorRef.current;
    if (cursorEl) {
      quickToRef.current = gsap.quickTo(cursorEl, 'x,y', {
        duration: 0.35,
        ease: 'power3.out',
      });
    }

    // Start animation loop
    animateCursor();

    // Event listeners
    const handleMouseMove = (e: MouseEvent) => {
      mousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseEnter = () => setIsHovering(true);
    const handleMouseLeave = () => {
      setIsHovering(false);
      setCursorState(defaultCursorState);
    };

    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    // Delegate event listeners for cursor state changes
    const handleDelegateMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const cursorType = target.closest('[data-cursor]')?.getAttribute('data-cursor');
      if (cursorType && cursorStates[cursorType]) {
        setCursorState(cursorStates[cursorType]);
      }
    };

    const handleDelegateMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const relatedTarget = e.relatedTarget as HTMLElement | null;
      // Only reset if leaving the element entirely (not entering a child)
      if (target.hasAttribute('data-cursor') && relatedTarget && !target.contains(relatedTarget)) {
        setCursorState(defaultCursorState);
      }
    };

    document.addEventListener('mouseover', handleDelegateMouseOver);
    document.addEventListener('mouseout', handleDelegateMouseOut);

    return () => {
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseover', handleDelegateMouseOver);
      document.removeEventListener('mouseout', handleDelegateMouseOut);

      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [shouldShowCursor, reducedMotion]);

  // Animation loop for cursor following
  const animateCursor = useCallback(() => {
    if (!isVisible) return;

    const cursorEl = cursorRef.current;
    const quickTo = quickToRef.current;

    if (cursorEl && quickTo) {
      // Smooth follow using quickTo
      const dx = mousePosRef.current.x - cursorPosRef.current.x;
      const dy = mousePosRef.current.y - cursorPosRef.current.y;

      cursorPosRef.current.x += dx * 0.3;
      cursorPosRef.current.y += dy * 0.3;

      quickTo(cursorPosRef.current.x, cursorPosRef.current.y);
    }

    rafRef.current = requestAnimationFrame(animateCursor);
  }, [isVisible]);

  // Restore native cursor on form fields
  useEffect(() => {
    if (!isVisible) return;

    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable) {
        document.body.style.cursor = '';
        setIsVisible(false);
      }
    };

    const handleFocusOut = () => {
      if (shouldShowCursor()) {
        document.body.style.cursor = 'none';
        setIsVisible(true);
      }
    };

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);

    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, [isVisible, shouldShowCursor]);

  if (!isVisible) return null;

  const { scale, mixBlendMode, label } = cursorState;
  const isLink = cursorState.type === 'link';
  const isViewOrDrag = cursorState.type === 'view' || cursorState.type === 'drag';

  return (
    <div
      ref={cursorRef}
      className="fixed top-0 left-0 pointer-events-none z-[9999] transition-transform duration-75"
      style={{
        transform: `translate(${cursorPosRef.current.x}px, ${cursorPosRef.current.y}px) translate(-50%, -50%) scale(${isPressed ? 0.85 : 1})`,
        mixBlendMode: mixBlendMode as React.CSSProperties['mixBlendMode'],
        willChange: 'transform',
        transition: 'transform 0.05s linear, width 0.35s ease, height 0.35s ease, border-radius 0.35s ease',
      }}
      aria-hidden="true"
    >
      <div
        className="relative flex items-center justify-center"
        style={{
          width: `${scale}px`,
          height: `${scale}px`,
          borderRadius: '50%',
          backgroundColor: isViewOrDrag ? 'var(--accent)' : (isLink ? 'transparent' : 'var(--accent)'),
          border: isLink ? '2px solid var(--accent)' : 'none',
          transition: 'width 0.35s ease, height 0.35s ease, background-color 0.35s ease, border-color 0.35s ease',
        }}
      >
        {label && (
          <span
            ref={labelRef}
            className="font-mono text-xs uppercase tracking-wider"
            style={{
              color: isViewOrDrag ? 'var(--accent-ink)' : 'var(--accent)',
              opacity: isViewOrDrag ? 1 : 0,
              transform: isViewOrDrag ? 'scale(1)' : 'scale(0.5)',
              transition: 'opacity 0.2s ease, transform 0.2s ease',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            {label}
          </span>
        )}
      </div>
    </div>
  );
}