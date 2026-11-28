'use client';

import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(CustomEase);

  // Register custom eases (only once)
  try {
    CustomEase.create('ease-out-expo', '0.16, 1, 0.3, 1');
    CustomEase.create('ease-in-out-quart', '0.76, 0, 0.24, 1');
    CustomEase.create('ease-soft', '0.4, 0, 0.2, 1');
  } catch (e) {
    // Eases already registered
  }

  // Lag smoothing for smooth animations
  gsap.ticker.lagSmoothing(0);
}

// Motion tokens for consistent timing
export const motionTokens = {
  // Durations
  duration: {
    micro: 0.25,
    hover: 0.5,
    reveal: 0.9,
    section: 1.0,
    overlay: 1.0,
  },

  // Eases (matching CSS custom properties)
  ease: {
    outExpo: 'ease-out-expo',
    inOutQuart: 'ease-in-out-quart',
    soft: 'ease-soft',
    // Fallback standard eases
    outExpoFallback: 'power4.out',
    inOutQuartFallback: 'power3.inOut',
    softFallback: 'power2.out',
  },

  // Stagger delays
  stagger: {
    words: 0.04,
    lines: 0.08,
    cards: 0.1,
    rows: 0.06,
  },

  // ScrollTrigger defaults
  scrollTrigger: {
    start: 'top 85%',
    end: 'bottom 15%',
    toggleActions: 'play none none reverse',
  },
};

// Helper to get ease with fallback for reduced motion
export function getEase(easeName: keyof typeof motionTokens.ease, reducedMotion: boolean): string {
  if (reducedMotion) return 'none';
  return motionTokens.ease[easeName];
}

// Helper to get duration with fallback for reduced motion
export function getDuration(durationName: keyof typeof motionTokens.duration, reducedMotion: boolean): number {
  if (reducedMotion) return 0;
  return motionTokens.duration[durationName];
}

// Helper to get stagger with fallback for reduced motion
export function getStagger(staggerName: keyof typeof motionTokens.stagger, reducedMotion: boolean): number {
  if (reducedMotion) return 0;
  return motionTokens.stagger[staggerName];
}

// Export GSAP instance for direct usage
export { gsap };
export { ScrollTrigger } from 'gsap/ScrollTrigger';
export { Flip } from 'gsap/Flip';