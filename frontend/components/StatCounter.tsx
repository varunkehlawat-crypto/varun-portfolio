'use client';

import { useEffect, useRef, useState } from 'react';
import { animate } from 'motion/react';

interface StatCounterProps {
  to: number;
  suffix?: string;
}

/**
 * Renders the final value immediately during SSR, initial paint, slow JS, or
 * prefers-reduced-motion so stats never get stuck on "0+" or "0%".
 * When motion is allowed and the element enters the viewport, runs a brief
 * count-up animation to `to`.
 */
export function StatCounter({ to, suffix = '' }: StatCounterProps) {
  const [display, setDisplay] = useState<number>(to);
  const ref = useRef<HTMLSpanElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    setDisplay(to);
  }, [to]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || to <= 0) {
      setDisplay(to);
      return;
    }

    let controls: { stop: () => void } | null = null;

    const runAnimation = () => {
      if (animatedRef.current) return;
      animatedRef.current = true;
      controls = animate(0, to, {
        duration: 1.1,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (v) => setDisplay(Math.round(v)),
        onComplete: () => setDisplay(to),
      });
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          runAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      observer.disconnect();
      if (controls) controls.stop();
    };
  }, [to]);

  return (
    <span ref={ref}>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}
