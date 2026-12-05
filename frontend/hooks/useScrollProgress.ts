'use client';

import { useEffect, useRef } from 'react';
import { SCROLL } from '@/frontend/components/three/scene.config';

function smoothstep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

/**
 * Tracks native page scroll progress across configured section anchors without
 * hijacking scroll or triggering React re-renders.
 */
export function useScrollProgress(): { readonly current: number } {
  const progressRef = useRef(0);

  useEffect(() => {
    let anchorOffsets: number[] = [];
    let rafId = 0;
    let scheduled = false;

    const measureAnchors = () => {
      const next: number[] = [];
      for (let i = 0; i < SCROLL.anchorIds.length; i++) {
        const el = document.getElementById(SCROLL.anchorIds[i]);
        if (el) {
          next.push(el.getBoundingClientRect().top + window.scrollY);
        } else {
          // Preserve monotonic ordering even if an anchor element is missing.
          next.push(next.length > 0 ? next[next.length - 1] + window.innerHeight : 0);
        }
      }
      anchorOffsets = next;
    };

    const computeProgress = () => {
      scheduled = false;
      if (anchorOffsets.length < 2) {
        progressRef.current = 0;
        return;
      }

      const focusY = window.scrollY + window.innerHeight * SCROLL.viewportFocus;
      const lastIdx = anchorOffsets.length - 1;

      if (focusY <= anchorOffsets[0]) {
        progressRef.current = 0;
        return;
      }
      if (focusY >= anchorOffsets[lastIdx]) {
        progressRef.current = lastIdx;
        return;
      }

      for (let i = 0; i < lastIdx; i++) {
        const start = anchorOffsets[i];
        const end = anchorOffsets[i + 1];
        if (focusY >= start && focusY <= end) {
          const span = Math.max(1, end - start);
          progressRef.current = i + smoothstep((focusY - start) / span);
          return;
        }
      }
    };

    const scheduleUpdate = () => {
      if (scheduled) return;
      scheduled = true;
      rafId = requestAnimationFrame(computeProgress);
    };

    const onResize = () => {
      measureAnchors();
      scheduleUpdate();
    };

    measureAnchors();
    computeProgress();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(document.body);
    }

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return progressRef;
}
