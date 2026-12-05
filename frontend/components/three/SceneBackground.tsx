'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useQualityTier, type QualityTier } from '@/frontend/hooks/useQualityTier';
import { useScrollProgress } from '@/frontend/hooks/useScrollProgress';
import { setFocusedProject } from '@/frontend/lib/projectFocusStore';
import { PERF } from './scene.config';
import type { FallbackReason } from './Scene';

const Scene = dynamic(() => import('./Scene'), {
  ssr: false,
  loading: () => null,
});

export function SceneBackground() {
  const detectedTier = useQualityTier();
  const scrollProgress = useScrollProgress();

  const [shouldLoad, setShouldLoad] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const activeTier: 'A' | 'B' | null =
    !disabled && (detectedTier === 'A' || detectedTier === 'B') ? detectedTier : null;

  // Clear touch/keyboard project focus when the Projects section scrolls out of view
  useEffect(() => {
    const projectsEl = document.getElementById('projects');
    if (!projectsEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && !entry.isIntersecting) {
          setFocusedProject(null);
        }
      },
      { threshold: 0 }
    );
    observer.observe(projectsEl);
    return () => observer.disconnect();
  }, []);

  // Gate 3D bundle load until after window load + browser idle + tier delay
  useEffect(() => {
    if (!activeTier || shouldLoad) return;

    let cancelled = false;
    let idleHandle: number | null = null;
    let delayTimer: ReturnType<typeof setTimeout> | null = null;
    let earlyInteractCleanup: (() => void) | null = null;

    const triggerMount = () => {
      if (cancelled) return;
      setShouldLoad(true);
    };

    const scheduleIdleAndDelay = (tier: Exclude<QualityTier, 'C'>) => {
      if (cancelled) return;

      // Tier B mounts on first user interaction (scroll/pointer/key) so mobile LCP/TBT stay fast
      if (tier === 'B') {
        const onFirstInteract = () => {
          triggerMount();
        };
        window.addEventListener('scroll', onFirstInteract, { passive: true, once: true });
        window.addEventListener('pointerdown', onFirstInteract, { passive: true, once: true });
        window.addEventListener('keydown', onFirstInteract, { passive: true, once: true });
        earlyInteractCleanup = () => {
          window.removeEventListener('scroll', onFirstInteract);
          window.removeEventListener('pointerdown', onFirstInteract);
          window.removeEventListener('keydown', onFirstInteract);
        };
        return;
      }

      const startDelay = () => {
        if (cancelled) return;
        const delayMs = PERF.loadDelayMsA;
        if (delayMs <= 0) {
          triggerMount();
        } else {
          delayTimer = setTimeout(triggerMount, delayMs);
        }
      };

      if (typeof window.requestIdleCallback === 'function') {
        idleHandle = window.requestIdleCallback(startDelay, { timeout: PERF.idleTimeoutMs });
      } else {
        delayTimer = setTimeout(startDelay, 200);
      }
    };

    if (document.readyState === 'complete') {
      scheduleIdleAndDelay(activeTier);
    } else {
      const onLoad = () => scheduleIdleAndDelay(activeTier);
      window.addEventListener('load', onLoad, { once: true });
      return () => {
        cancelled = true;
        window.removeEventListener('load', onLoad);
        if (idleHandle !== null && typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(idleHandle);
        }
        if (delayTimer) clearTimeout(delayTimer);
        earlyInteractCleanup?.();
      };
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
      }
      if (delayTimer) clearTimeout(delayTimer);
      earlyInteractCleanup?.();
    };
  }, [activeTier, shouldLoad, retryCount]);

  // If the user enables reduced motion mid-session, immediately tear down the canvas
  useEffect(() => {
    if (detectedTier === 'C') {
      setShouldLoad(false);
      setIsReady(false);
    }
  }, [detectedTier]);

  const handleFallback = useCallback(
    (reason: FallbackReason) => {
      setIsReady(false);
      setShouldLoad(false);

      if (reason === 'context-lost' && retryCount === 0) {
        setTimeout(() => {
          setRetryCount(1);
        }, 3000);
      } else {
        setDisabled(true);
      }
    },
    [retryCount]
  );

  const handleReady = useCallback(() => {
    setIsReady(true);
  }, []);

  const getScroll = useCallback(() => scrollProgress.current, [scrollProgress]);

  return (
    <>
      <div className="scene-poster" aria-hidden="true" />
      {activeTier && shouldLoad && (
        <div
          className={`scene-canvas-wrap${isReady ? ' is-ready' : ''}`}
          aria-hidden="true"
        >
          <Scene
            key={retryCount}
            initialTier={activeTier}
            onFallback={handleFallback}
            getScroll={getScroll}
            onReady={handleReady}
          />
        </div>
      )}
      <div className="scene-scrim" aria-hidden="true" />
    </>
  );
}
