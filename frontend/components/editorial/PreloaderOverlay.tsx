'use client';

import { useEffect, useState, useCallback } from 'react';
import { PRELOADER } from '@/src/config/particleScene.config';
import { useReducedMotion } from '@/frontend/hooks/useReducedMotion';
import { useIntroReplayToken } from '@/frontend/lib/particleShapeStore';

/**
 * Signature 00 -> 100 Ember Preloader.
 * - Never blocks SSR HTML from crawlers or screen readers.
 * - Runs once per browser session (re-playable via Footer "Replay Intro").
 * - Skips immediately on prefers-reduced-motion, click, or Escape.
 */
export function PreloaderOverlay({ enabled = true }: { enabled?: boolean }) {
  const reducedMotion = useReducedMotion();
  const replayToken = useIntroReplayToken();

  const [visible, setVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [progress, setProgress] = useState(0);

  const dismiss = useCallback(() => {
    setFadingOut(true);
    try {
      sessionStorage.setItem(PRELOADER.sessionKey, '1');
    } catch {
      // Ignore private-browsing storage restrictions
    }
    setTimeout(() => {
      setVisible(false);
      setFadingOut(false);
    }, 360);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      return;
    }
    if (reducedMotion === null) return;
    if (reducedMotion) {
      setVisible(false);
      return;
    }

    const isReplay = replayToken > 0;
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(PRELOADER.sessionKey) === '1';
    } catch {
      alreadySeen = false;
    }

    // Do not delay mobile first paint on initial visit; still allow manual Replay Intro
    const isNarrowMobile = window.innerWidth < 768;
    if (!isReplay && (alreadySeen || isNarrowMobile)) {
      try {
        sessionStorage.setItem(PRELOADER.sessionKey, '1');
      } catch {
        // Ignore
      }
      return;
    }

    setVisible(true);
    setFadingOut(false);
    setProgress(0);

    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / PRELOADER.durationMs);
      // Weighted editorial easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(eased * 100);
      setProgress(val);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(dismiss, 140);
      }
    };

    rafId = requestAnimationFrame(tick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [enabled, reducedMotion, replayToken, dismiss]);

  if (!visible) return null;

  const formatted = String(progress).padStart(2, '0');

  return (
    <div
      role="status"
      aria-label="Loading portfolio experience"
      onClick={dismiss}
      className={`fixed inset-0 z-50 bg-[#070707] flex items-center justify-center cursor-pointer select-none transition-opacity duration-300 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Pulsing centered ember core dot expanding into Hero sphere on completion */}
      <div
        className="relative flex items-center justify-center transition-transform duration-500"
        style={{
          transform: fadingOut ? 'scale(4.2)' : `scale(${0.85 + (progress / 100) * 0.45})`,
        }}
      >
        <span
          className="w-3.5 h-3.5 rounded-full bg-[#E8552E] shadow-[0_0_40px_14px_rgba(232,85,46,0.55)]"
          aria-hidden="true"
        />
        <span
          className="absolute w-12 h-12 rounded-full border border-[#E8552E]/30 animate-ping"
          aria-hidden="true"
        />
      </div>

      {/* Bottom-left oversized JetBrains Mono tabular counter */}
      <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 flex items-baseline gap-3">
        <span className="font-mono tabular-nums text-5xl sm:text-7xl font-medium tracking-tighter text-[#F4F1EA]">
          {formatted}
        </span>
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#8E8880]">
          / 100 · Click or Esc to skip
        </span>
      </div>
    </div>
  );
}
