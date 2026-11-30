'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface LiveClockProps {
  timeZone: string;
  city: string;
  country: string;
  className?: string;
  style?: React.CSSProperties;
}

export function LiveClock({ timeZone, city, country, className, style }: LiveClockProps) {
  const [time, setTime] = useState('--:--');
  const [colonVisible, setColonVisible] = useState(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone,
      });
      setTime(formatter.format(now));
    };

    // Initial update
    updateTime();

    // Calculate delay to next minute boundary
    const now = new Date();
    const secondsUntilNextMinute = 60 - now.getSeconds();
    const delayMs = secondsUntilNextMinute * 1000;

    // First update at minute boundary
    const initialTimeout = setTimeout(() => {
      updateTime();
      // Then update every minute
      const interval = setInterval(updateTime, 60000);
      return () => clearInterval(interval);
    }, delayMs);

    // Colon blink (every 1s)
    const blinkInterval = setInterval(() => {
      if (!reducedMotion) {
        setColonVisible((prev) => !prev);
      }
    }, 1000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(blinkInterval);
    };
  }, [timeZone, reducedMotion]);

  const [hours, minutes] = time.split(':');

  return (
    <span className={`font-mono text-xs uppercase tracking-wider ${className || ''}`} style={{ color: 'var(--ink-2)', ...style }}>
      <span>{hours}</span>
      <span
        style={{
          opacity: colonVisible ? 1 : 0.2,
          transition: 'opacity 0.5s ease',
        }}
        aria-hidden="true"
      >
        :
      </span>
      <span>{minutes}</span>
      <span className="ml-2">{city}</span>
      <span className="ml-1 opacity-50">{country}</span>
    </span>
  );
}