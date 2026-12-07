'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type DinoPhase = 'hidden' | 'peeking' | 'zapping' | 'reeling' | 'eating' | 'burping';

/**
 * Shy dinosaur peeking from the left edge of the viewport.
 * Occasionally slides out slightly, whips a stretchy tongue across the screen
 * to catch and reel in the user's cursor, chews it while keeping the cursor
 * hidden for ~3s, spits it back out, and slips back behind the side edge.
 */
export function DinoBuddy() {
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [phase, setPhase] = useState<DinoPhase>('hidden');
  const [bubble, setBubble] = useState('');
  const [anchorY, setAnchorY] = useState(420);
  const [aimDeg, setAimDeg] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);
  const [tongueLine, setTongueLine] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    showCapturedCursor: boolean;
  } | null>(null);

  const phaseRef = useRef<DinoPhase>('hidden');
  const mouseRef = useRef({ x: -100, y: -100, moved: false });
  const anchorYRef = useRef(420);
  const rafRef = useRef<number>(0);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearAllTimeouts = useCallback(() => {
    timeoutsRef.current.forEach((t) => clearTimeout(t));
    timeoutsRef.current = [];
  }, []);

  const addTimeout = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const emitCursorState = useCallback((eaten: boolean) => {
    window.dispatchEvent(
      new CustomEvent('vts-dino-cursor', {
        detail: { eaten },
      })
    );
  }, []);

  const setDinoPhase = useCallback((next: DinoPhase, nextBubble = '') => {
    phaseRef.current = next;
    setPhase(next);
    setBubble(nextBubble);
  }, []);

  // Enable only on fine-pointer devices without reduced motion
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }

    const hoverMq = window.matchMedia('(hover: hover)');
    const pointerMq = window.matchMedia('(pointer: fine)');
    const update = () => {
      setEnabled(hoverMq.matches && pointerMq.matches);
    };

    update();
    hoverMq.addEventListener('change', update);
    pointerMq.addEventListener('change', update);

    return () => {
      hoverMq.removeEventListener('change', update);
      pointerMq.removeEventListener('change', update);
    };
  }, [reducedMotion]);

  const startTongueAmbush = useCallback(() => {
    if (phaseRef.current !== 'hidden') return;
    if (!mouseRef.current.moved || mouseRef.current.x < 0) return;

    clearAllTimeouts();

    // Clamp dino side vertical anchor comfortably within viewport bounds near cursor Y
    const targetAnchorY = Math.round(
      Math.max(150, Math.min(window.innerHeight - 130, mouseRef.current.y))
    );
    anchorYRef.current = targetAnchorY;
    setAnchorY(targetAnchorY);

    // 1. Peek out from side edge & lock eye aim onto cursor
    setDinoPhase('peeking', 'rawr?');

    addTimeout(() => {
      if (phaseRef.current !== 'peeking') return;

      const mouthX = 54;
      const mouthY = anchorYRef.current - 5;
      const targetX = Math.max(90, mouseRef.current.x);
      const targetY = mouseRef.current.y;

      const deg = Math.max(-34, Math.min(34, (Math.atan2(targetY - mouthY, targetX - mouthX) * 180) / Math.PI));
      setAimDeg(deg);
      setDinoPhase('zapping', '');

      // 2. Shoot sticky tongue out to cursor (~210ms)
      const zapDuration = 210;
      const zapStart = performance.now();

      const animateZap = (now: number) => {
        if (phaseRef.current !== 'zapping') return;
        const rawT = Math.min(1, (now - zapStart) / zapDuration);
        const easeOut = 1 - Math.pow(1 - rawT, 3);

        const curTargetX = Math.max(90, mouseRef.current.x);
        const curTargetY = mouseRef.current.y;
        const tx = mouthX + (curTargetX - mouthX) * easeOut;
        const ty = mouthY + (curTargetY - mouthY) * easeOut;

        setTongueLine({
          x1: mouthX,
          y1: mouthY,
          x2: tx,
          y2: ty,
          showCapturedCursor: false,
        });

        if (rawT < 1) {
          rafRef.current = requestAnimationFrame(animateZap);
        } else {
          // 3. Latch! Hide real cursor immediately and reel captured pointer back into Dino's mouth
          emitCursorState(true);
          setDinoPhase('reeling', 'gotcha!');

          const grabX = curTargetX;
          const grabY = curTargetY;
          const reelDuration = 340;
          const reelStart = performance.now();

          const animateReel = (rNow: number) => {
            if (phaseRef.current !== 'reeling') return;
            const rRaw = Math.min(1, (rNow - reelStart) / reelDuration);
            const rEase = rRaw * rRaw; // snap faster as it enters mouth

            const rx = grabX + (mouthX - grabX) * rEase;
            const ry = grabY + (mouthY - grabY) * rEase;

            setTongueLine({
              x1: mouthX,
              y1: mouthY,
              x2: rx,
              y2: ry,
              showCapturedCursor: true,
            });

            if (rRaw < 1) {
              rafRef.current = requestAnimationFrame(animateReel);
            } else {
              // 4. Swallowed! Chew happily at the side while cursor stays invisible
              setTongueLine(null);
              setAimDeg(0);
              setDinoPhase('eating', 'nom nom nom!');

              addTimeout(() => {
                if (phaseRef.current !== 'eating') return;
                // 5. Burp & spit cursor back out!
                emitCursorState(false);
                setDinoPhase('burping', 'burp! :3');

                addTimeout(() => {
                  if (phaseRef.current !== 'burping') return;
                  setDinoPhase('hidden', '');
                }, 1100);
              }, 3100);
            }
          };

          rafRef.current = requestAnimationFrame(animateReel);
        }
      };

      rafRef.current = requestAnimationFrame(animateZap);
    }, 520);
  }, [addTimeout, clearAllTimeouts, emitCursorState, setDinoPhase]);

  useEffect(() => {
    if (!enabled) return;

    const initialY = Math.round(window.innerHeight * 0.56);
    anchorYRef.current = initialY;
    setAnchorY(initialY);

    const onPointerMove = (e: PointerEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY, moved: true };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const MAX_AUTO_AMBUSHES = 2;
    const STORAGE_KEY = 'vts_dino_auto_count';

    const getAutoCount = () => {
      try {
        return Number(sessionStorage.getItem(STORAGE_KEY) || '0');
      } catch {
        return 0;
      }
    };

    const setAutoCount = (val: number) => {
      try {
        sessionStorage.setItem(STORAGE_KEY, String(val));
      } catch {
        // Ignore storage errors
      }
    };

    let cycleTimer: ReturnType<typeof setTimeout> | null = null;
    const scheduleNext = (delayMs: number) => {
      if (cycleTimer) clearTimeout(cycleTimer);
      if (getAutoCount() >= MAX_AUTO_AMBUSHES) return;

      cycleTimer = setTimeout(() => {
        const count = getAutoCount();
        if (count >= MAX_AUTO_AMBUSHES) return;

        if (phaseRef.current === 'hidden' && mouseRef.current.moved) {
          setAutoCount(count + 1);
          startTongueAmbush();
          if (count + 1 < MAX_AUTO_AMBUSHES) {
            scheduleNext(85000);
          }
        } else {
          scheduleNext(15000);
        }
      }, delayMs);
    };

    // Rare surprise visit: up to 2 automatic tongue catches total per browser session
    // First ambush ~18s after arrival, second ~85s later; clicking his peeking snout still wakes him anytime
    if (getAutoCount() < MAX_AUTO_AMBUSHES) {
      scheduleNext(18000);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phaseRef.current !== 'hidden') {
        cancelAnimationFrame(rafRef.current);
        clearAllTimeouts();
        setTongueLine(null);
        setAimDeg(0);
        emitCursorState(false);
        setDinoPhase('hidden', '');
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Occasional soft idle blink while peeking from the left edge
    let blinkReset: ReturnType<typeof setTimeout> | null = null;
    const blinkInterval = setInterval(() => {
      if (phaseRef.current !== 'hidden') return;
      setIsBlinking(true);
      blinkReset = setTimeout(() => setIsBlinking(false), 150);
    }, 4200);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      clearInterval(blinkInterval);
      if (blinkReset) clearTimeout(blinkReset);
      if (cycleTimer) clearTimeout(cycleTimer);
      cancelAnimationFrame(rafRef.current);
      clearAllTimeouts();
      emitCursorState(false);
    };
}, [clearAllTimeouts, emitCursorState, enabled, setDinoPhase, startTongueAmbush]);

if (!enabled) return null;

const isHidden = phase === 'hidden';
const mouthOpen = phase === 'peeking' || phase === 'zapping' || phase === 'reeling' || phase === 'burping';
const isEating = phase === 'eating';
const isBurping = phase === 'burping';

return (
  <>
    {/* Stretchy Sticky Tongue Layer Reaching From Side Edge to Cursor */}
    {tongueLine && (
      <svg
        className="fixed inset-0 w-full h-full pointer-events-none z-[9996] no-print"
        aria-hidden="true"
      >
        {/* Glowing Outer Tongue Aura */}
        <line
          x1={tongueLine.x1}
          y1={tongueLine.y1}
          x2={tongueLine.x2}
          y2={tongueLine.y2}
          stroke="rgba(255, 112, 138, 0.35)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Crisp Stretchy Pink/Coral Tongue */}
        <line
          x1={tongueLine.x1}
          y1={tongueLine.y1}
          x2={tongueLine.x2}
          y2={tongueLine.y2}
          stroke="#FF6B8B"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        {/* Rounded Sticky Tip */}
        <circle
          cx={tongueLine.x2}
          cy={tongueLine.y2}
          r="7.5"
          fill="#FF6B8B"
          stroke="#160D09"
          strokeWidth="1.5"
        />
        {/* Reeling-In Captured Orange Cursor Tip */}
        {tongueLine.showCapturedCursor && (
          <g transform={`translate(${tongueLine.x2 - 8}, ${tongueLine.y2 - 8}) rotate(-18)`}>
            <path
              d="M4 3L20 11L12.6 13.4L9.8 20.6L4 3Z"
              fill="#FF5A36"
              stroke="#FAF5EE"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
    )}

    {/* Shy Side-Edge Peeking Dino Container (Never Roams Across Page) */}
    <div
      className="fixed left-0 z-[9995] no-print select-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
      style={{
        top: `${anchorY}px`,
        transform: isHidden
          ? 'translate3d(-38px, -50%, 0)'
          : 'translate3d(-2px, -50%, 0)',
        pointerEvents: isHidden ? 'auto' : 'none',
      }}
    >
      {/* Playful Speech Bubble Next to Side Edge */}
      {bubble && (
        <div
          className="absolute -top-8 left-3 whitespace-nowrap px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold uppercase tracking-wider shadow-xl border"
          style={{
            backgroundColor: 'rgba(11, 6, 5, 0.94)',
            borderColor: 'var(--accent)',
            color: '#FAF5EE',
          }}
        >
          {bubble}
        </div>
      )}

      {/* Chomp Crumbs Sparkle while Eating */}
      {isEating && (
        <span className="pointer-events-none absolute right-0 top-2 flex gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-ping" />
          <span className="w-1 h-1 rounded-full bg-[#FAF5EE] animate-bounce" />
        </span>
      )}

      <button
        type="button"
        onClick={() => {
          if (!isHidden) return;
          mouseRef.current.moved = true;
          if (mouseRef.current.x < 120) {
            mouseRef.current.x = Math.round(window.innerWidth * 0.52);
            mouseRef.current.y = Math.round(window.innerHeight * 0.52);
          }
          startTongueAmbush();
        }}
        data-cursor={isHidden ? 'link' : undefined}
        data-cursor-label={isHidden ? 'PEEK?' : undefined}
        aria-label="Shy side dinosaur mascot"
        className="group block focus:outline-none transition-transform duration-200 hover:translate-x-2"
        style={{
          transform: `rotate(${aimDeg}deg)`,
        }}
      >
        <svg
          width="66"
          height="64"
          viewBox="0 0 66 64"
          fill="none"
          className={isEating ? 'vts-dino-chomp-body' : ''}
          style={{ filter: 'drop-shadow(4px 6px 14px rgba(0,0,0,0.5))' }}
        >
          {/* Spikes along back edge */}
          <path d="M16 14L10 9L19 11Z" fill="#FF8E53" stroke="#160D09" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 24L5 20L14 20Z" fill="#FF8E53" stroke="#160D09" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M11 35L4 33L12 31Z" fill="#FF8E53" stroke="#160D09" strokeWidth="1.5" strokeLinejoin="round" />

          {/* Side-peeking Torso */}
          <path
            d="M0 18C9 15 24 16 32 22C38 27 40 42 36 52C30 58 14 59 0 58Z"
            fill="#FF5A36"
            stroke="#160D09"
            strokeWidth="2.2"
          />
          <path
            d="M19 30C27 30 33 36 33 44C33 52 27 56 18 56C10 56 6 51 6 44C6 36 11 30 19 30Z"
            fill="#FAF5EE"
          />

          {/* Tiny T-Rex Paw Gripping Edge */}
          <path
            d="M32 36H41C43 36 43.5 38 42 39.5L39 41"
            stroke="#160D09"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Upper Head & Snout */}
          <path
            d="M14 23C14 11 24 6 38 6H49C55 6 58 10 58 15V20C58 23 55 25 51 25H32"
            fill="#FF5A36"
            stroke="#160D09"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Cute Upper Teeth */}
          {(mouthOpen || isEating) && (
            <path
              d="M39 25L41.5 28.5L44 25L46.5 28.5L49 25L51.5 28.5L54 25"
              fill="#FAF5EE"
              stroke="#160D09"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
          )}

          {/* Animated Lower Jaw */}
          <g className={isEating ? 'vts-dino-jaw-chomp' : mouthOpen ? 'vts-dino-jaw-open' : ''}>
            <path
              d="M32 26H53C56 26 57 29 54 31C50 33.5 40 33.5 32 31Z"
              fill="#E24220"
              stroke="#160D09"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>

          {/* Peeking Eye */}
          {isHidden ? (
              isBlinking ? (
          <path d="M42.5 14Q46 16.5 49.5 14" stroke="#160D09" strokeWidth="2" strokeLinecap="round" />
          ) : (
          <>
            <circle cx="46" cy="14" r="3.4" fill="#FAF5EE" stroke="#160D09" strokeWidth="1.5" />
            <circle cx="47.2" cy="14" r="1.7" fill="#160D09" />
          </>
          )
          ) : isBurping ? (
          <path d="M42 15Q46 11 50 15" stroke="#160D09" strokeWidth="2.2" strokeLinecap="round" />
          ) : (
          <>
            <circle cx="46" cy="14" r="3.8" fill="#FAF5EE" stroke="#160D09" strokeWidth="1.6" />
            <circle cx="47.4" cy="14" r="1.9" fill="#160D09" />
          </>
            )}

          {/* Cheek Blush */}
          <circle cx="38" cy="19" r="2.4" fill="#FFB096" opacity="0.8" />
        </svg>
      </button>
    </div>
  </>
);
}
