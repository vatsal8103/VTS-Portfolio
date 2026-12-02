'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * CodeofSagar-inspired Web Audio tactile sound & ambient warm pad toggle.
 * Remains silent until the user clicks it; safely degrades if AudioContext is unavailable.
 */
export function SoundToggle({ style }: { style?: React.CSSProperties }) {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  const playTick = (freq = 520, dur = 0.045, gainVal = 0.03) => {
    const ctx = ctxRef.current;
    if (!ctx || ctx.state !== 'running') return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, ctx.currentTime + dur);

      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(gainVal, ctx.currentTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur + 0.02);
    } catch {
      // Ignore WebAudio transient errors
    }
  };

  useEffect(() => {
    if (!active || reducedMotion) return;

    const handleInteractiveHover = (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.closest('[data-cursor="view"]')) {
        playTick(660, 0.05, 0.022);
      } else if (target.closest('a, button')) {
        playTick(440, 0.035, 0.015);
      }
    };

    window.addEventListener('mouseover', handleInteractiveHover, { passive: true });
    return () => window.removeEventListener('mouseover', handleInteractiveHover);
  }, [active, reducedMotion]);

  useEffect(() => {
    return () => {
      try {
        oscNodesRef.current.forEach((o) => o.stop());
        ctxRef.current?.close();
      } catch {
        // Ignore teardown errors
      }
    };
  }, []);

  const toggleSound = async () => {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!active) {
      try {
        if (!ctxRef.current) {
          const ctx = new AudioCtx();
          const master = ctx.createGain();
          master.gain.value = 0.0001;

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 340;

          // Warm subtle studio harmonic pad (A2 + E3 + B3)
          const freqs = [110, 164.81, 246.94];
          const oscs: OscillatorNode[] = [];
          freqs.forEach((f, idx) => {
            const osc = ctx.createOscillator();
            const oGain = ctx.createGain();
            osc.type = idx === 0 ? 'sine' : 'triangle';
            osc.frequency.value = f;
            oGain.gain.value = idx === 0 ? 0.45 : 0.2;
            osc.connect(oGain);
            oGain.connect(filter);
            osc.start();
            oscs.push(osc);
          });

          filter.connect(master);
          master.connect(ctx.destination);

          ctxRef.current = ctx;
          masterGainRef.current = master;
          oscNodesRef.current = oscs;
        }

        if (ctxRef.current.state === 'suspended') {
          await ctxRef.current.resume();
        }

        const master = masterGainRef.current;
        if (master && ctxRef.current) {
          master.gain.cancelScheduledValues(ctxRef.current.currentTime);
          master.gain.exponentialRampToValueAtTime(0.032, ctxRef.current.currentTime + 0.65);
        }

        setActive(true);
        playTick(740, 0.07, 0.03);
      } catch {
        setActive(false);
      }
    } else {
      const master = masterGainRef.current;
      const ctx = ctxRef.current;
      if (master && ctx) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      }
      setActive(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggleSound}
      data-cursor="link"
      data-cursor-label={active ? 'MUTE' : 'AUDIO'}
      className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider transition-colors"
      style={style}
      aria-pressed={active}
      aria-label={active ? 'Mute ambient studio sound' : 'Enable ambient studio sound'}
    >
      <span>Sound</span>
      <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
        {[0, 1, 2, 3].map((bar) => (
          <span
            key={bar}
            className="w-[2px] rounded-full transition-all duration-300"
            style={{
              backgroundColor: active ? 'var(--accent)' : 'currentColor',
              opacity: active ? 1 : 0.45,
              height: active ? `${5 + ((bar * 3) % 7)}px` : '4px',
              animation: active && !reducedMotion ? `vts-eq 0.9s ${bar * 0.14}s ease-in-out infinite alternate` : 'none',
            }}
          />
        ))}
      </span>
    </button>
  );
}
