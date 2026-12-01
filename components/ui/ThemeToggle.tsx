'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useTheme as useBaseTheme } from '@/hooks/useReducedMotion';

interface ThemeToggleProps {
  className?: string;
  style?: React.CSSProperties;
  'aria-label'?: string;
}

/**
 * Enhanced theme toggle with CSS-based circle-wipe animation
 * Creates a full-screen overlay that expands from the click position
 * Falls back to instant switch for reduced motion or if animation fails
 */
export function ThemeToggle({ className = '', style, 'aria-label': ariaLabel }: ThemeToggleProps) {
  const { theme, setTheme } = useBaseTheme();
  const [mounted, setMounted] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleThemeWithTransition = useCallback(async (event: React.MouseEvent<HTMLButtonElement>) => {
    const button = buttonRef.current;
    if (!button) return;

    // Get click position relative to viewport
    const rect = button.getBoundingClientRect();
    const x = event.clientX;
    const y = event.clientY;

    const newTheme = theme === 'light' ? 'dark' : 'light';

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setTheme(newTheme);
      return;
    }

    setIsTransitioning(true);

    try {
      // Create or get the overlay element
      let overlay = overlayRef.current;
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'theme-transition-overlay';
        overlay.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          pointer-events: none;
          z-index: 9999;
          background-color: var(--color-bg);
          clip-path: circle(0 at ${x}px ${y}px);
          transition: clip-path 1s cubic-bezier(0.16, 1, 0.3, 1);
          will-change: clip-path;
        `;
        document.body.appendChild(overlay);
        overlayRef.current = overlay;

        // Force reflow to ensure initial state is applied
        overlay.getBoundingClientRect();
      }

      // Set the click position
      overlay.style.setProperty('--clip-x', `${x}px`);
      overlay.style.setProperty('--clip-y', `${y}px`);
      overlay.style.setProperty('--clip-radius', '0');

      // Activate the overlay (expand)
      overlay.classList.add('active');

      // Wait for half the animation duration, then switch theme
      await new Promise(resolve => setTimeout(resolve, 500));
      setTheme(newTheme);

      // Wait for the rest of the animation
      await new Promise(resolve => setTimeout(resolve, 500));

      // Remove the overlay
      overlay.classList.remove('active');
      overlay.style.transition = 'clip-path 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      overlay.style.clipPath = `circle(0 at ${x}px ${y}px)`;

      // Wait for reverse animation and cleanup
      await new Promise(resolve => setTimeout(resolve, 500));
      if (overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
      overlayRef.current = null;
    } catch (error) {
      // Fallback if something goes wrong
      console.warn('Theme transition failed:', error);
      setTheme(newTheme);
      if (overlayRef.current?.parentNode) {
        overlayRef.current.parentNode.removeChild(overlayRef.current);
        overlayRef.current = null;
      }
    } finally {
      setIsTransitioning(false);
    }
  }, [theme, setTheme]);

  if (!mounted) {
    // Return a placeholder to avoid hydration mismatch
    return (
      <button
        ref={buttonRef}
        className={`p-2 rounded-full transition-colors ${className}`}
        style={{ color: 'var(--bg)', backgroundColor: 'rgba(255,255,255,0.1)', ...style }}
        aria-label={ariaLabel || (theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode')}
        aria-pressed={theme === 'dark'}
        disabled
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      </button>
    );
  }

  return (
    <button
      ref={buttonRef}
      onClick={toggleThemeWithTransition}
      data-cursor="link"
      className={`p-2 rounded-full transition-colors ${isTransitioning ? 'pointer-events-none' : ''} ${className}`}
      style={{ color: 'var(--bg)', backgroundColor: 'rgba(255,255,255,0.1)', ...style }}
      aria-label={ariaLabel || (theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode')}
      aria-pressed={theme === 'dark'}
      disabled={isTransitioning}
    >
      {theme === 'light' ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      )}
    </button>
  );
}