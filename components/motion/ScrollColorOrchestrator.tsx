'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface PaletteStop {
  at: number;
  accent: [number, number, number];
  accent2: [number, number, number];
  glow: [number, number, number];
  hueDeg: number;
}

const PALETTE_STOPS: PaletteStop[] = [
  { at: 0.0,  accent: [255, 90, 54],  accent2: [255, 135, 84], glow: [255, 90, 54],  hueDeg: 0 },
  { at: 0.22, accent: [255, 64, 48],  accent2: [255, 122, 89], glow: [255, 58, 42],  hueDeg: -8 },
  { at: 0.45, accent: [255, 118, 46], accent2: [255, 178, 92], glow: [255, 136, 54], hueDeg: 14 },
  { at: 0.68, accent: [255, 78, 92],  accent2: [255, 142, 98], glow: [255, 74, 108], hueDeg: -16 },
  { at: 0.86, accent: [255, 102, 58], accent2: [255, 160, 82], glow: [255, 108, 60], hueDeg: 8 },
  { at: 1.0,  accent: [255, 90, 54],  accent2: [255, 142, 83], glow: [255, 90, 54],  hueDeg: 0 },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function samplePalette(progress: number) {
  const p = Math.min(1, Math.max(0, progress));
  let i = 0;
  while (i < PALETTE_STOPS.length - 2 && p > PALETTE_STOPS[i + 1].at) {
    i++;
  }
  const s0 = PALETTE_STOPS[i];
  const s1 = PALETTE_STOPS[i + 1];
  const span = Math.max(0.0001, s1.at - s0.at);
  const t = Math.min(1, Math.max(0, (p - s0.at) / span));

  const accR = Math.round(lerp(s0.accent[0], s1.accent[0], t));
  const accG = Math.round(lerp(s0.accent[1], s1.accent[1], t));
  const accB = Math.round(lerp(s0.accent[2], s1.accent[2], t));

  const a2R = Math.round(lerp(s0.accent2[0], s1.accent2[0], t));
  const a2G = Math.round(lerp(s0.accent2[1], s1.accent2[1], t));
  const a2B = Math.round(lerp(s0.accent2[2], s1.accent2[2], t));

  const gR = Math.round(lerp(s0.glow[0], s1.glow[0], t));
  const gG = Math.round(lerp(s0.glow[1], s1.glow[1], t));
  const gB = Math.round(lerp(s0.glow[2], s1.glow[2], t));

  const hueDeg = lerp(s0.hueDeg, s1.hueDeg, t);

  return {
    accent: `rgb(${accR}, ${accG}, ${accB})`,
    accent2: `rgb(${a2R}, ${a2G}, ${a2B})`,
    accentSoft: `rgba(${accR}, ${accG}, ${accB}, 0.16)`,
    line: `rgba(${gR}, ${gG}, ${gB}, 0.24)`,
    rgbTriple: `${accR}, ${accG}, ${accB}`,
    hueDeg,
  };
}

/**
 * Orchestrates scroll-synced chromatic color morphing + interactive component
 * pointer twitch / color-burst ripples across the entire portfolio.
 */
export function ScrollColorOrchestrator() {
  const reducedMotion = useReducedMotion();
  const pulseLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;

    const root = document.documentElement;
    let rafId = 0;
    let currentScroll = 0;
    let lastScrollY = window.scrollY;
    let smoothVel = 0;
    let hoverBoost = 0;
    let lastX = window.innerWidth * 0.5;
    let lastY = window.innerHeight * 0.5;

    const tick = () => {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const targetRatio = window.scrollY / docH;
      currentScroll += (targetRatio - currentScroll) * 0.12;

      const deltaY = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      smoothVel += (Math.min(1, Math.abs(deltaY) / 48) - smoothVel) * 0.15;
      hoverBoost *= 0.92;

      // Subtle velocity + interaction hue twist layered over base scroll color wave
      const sampled = samplePalette(currentScroll);
      const twistDeg = sampled.hueDeg + (deltaY > 0 ? smoothVel * 18 : -smoothVel * 18) + hoverBoost * 16;

      root.style.setProperty('--accent', sampled.accent);
      root.style.setProperty('--accent-2', sampled.accent2);
      root.style.setProperty('--color-accent', sampled.accent);
      root.style.setProperty('--accent-soft', sampled.accentSoft);
      root.style.setProperty('--line', sampled.line);
      root.style.setProperty('--accent-rgb', sampled.rgbTriple);
      root.style.setProperty('--color-twist', `${twistDeg.toFixed(1)}deg`);
      root.style.setProperty('--scroll-energy', Math.min(1, smoothVel + hoverBoost * 0.5).toFixed(3));
      root.style.setProperty('--pointer-x', `${lastX}px`);
      root.style.setProperty('--pointer-y', `${lastY}px`);

      rafId = requestAnimationFrame(tick);
    };

    const spawnColorRipple = (x: number, y: number, intensity = 1) => {
      const container = pulseLayerRef.current;
      if (!container) return;

      const ring = document.createElement('span');
      const size = Math.round(130 + intensity * 110);
      ring.style.position = 'fixed';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      ring.style.width = `${size}px`;
      ring.style.height = `${size}px`;
      ring.style.borderRadius = '999px';
      ring.style.pointerEvents = 'none';
      ring.style.transform = 'translate(-50%, -50%) scale(0.15) rotate(0deg)';
      ring.style.opacity = '0.75';
      ring.style.border = '1.5px solid var(--accent)';
      ring.style.background =
        'radial-gradient(circle, rgba(var(--accent-rgb, 255, 90, 54), 0.24) 0%, rgba(255, 160, 82, 0.12) 45%, transparent 72%)';
      ring.style.filter = 'hue-rotate(var(--color-twist, 0deg))';
      ring.style.transition = 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.65s ease';
      container.appendChild(ring);

      requestAnimationFrame(() => {
        ring.style.transform = `translate(-50%, -50%) scale(${(1.1 + intensity * 0.55).toFixed(2)}) rotate(48deg)`;
        ring.style.opacity = '0';
      });

      setTimeout(() => {
        ring.remove();
      }, 680);
    };

    const handlePointerMove = (e: PointerEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      const interactive = target.closest('a, button, [data-cursor], .surface-tinted, [data-poster-card]');
      if (interactive) {
        hoverBoost = 0.85;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      hoverBoost = 1;
      spawnColorRipple(e.clientX, e.clientY, 1.1);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('mouseover', handleMouseOver, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <>
      {/* Subtle scroll-velocity chromatic ambient veil */}
      <div
        className="fixed inset-0 pointer-events-none z-[4] no-print chromatic-scroll-veil"
        aria-hidden="true"
      />
      {/* Ephemeral click/tap color-twist ripple container */}
      <div
        ref={pulseLayerRef}
        className="fixed inset-0 pointer-events-none z-[9990] overflow-hidden no-print"
        aria-hidden="true"
      />
    </>
  );
}
