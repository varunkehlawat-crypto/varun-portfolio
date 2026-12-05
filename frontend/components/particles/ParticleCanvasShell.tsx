'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import type { ParticleDensityPreset } from '@/backend/lib/portfolio-types';
import { RENDER } from '@/src/config/particleScene.config';
import { useReducedMotion } from '@/frontend/hooks/useReducedMotion';
import { ParticleErrorBoundary } from './ParticleErrorBoundary';
import { ParticleFallback2D } from './ParticleFallback2D';

const ParticleCanvas = dynamic(() => import('./ParticleCanvas'), {
  ssr: false,
  loading: () => null,
});

type EngineTier = 'desktop' | 'tablet' | 'mobile';

function detectTier(): EngineTier | null {
  if (typeof window === 'undefined') return null;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return null;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    return null;
  }

  const isCoarse =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  if (isCoarse || window.innerWidth < 768) return 'mobile';
  if (window.innerWidth < 1100) return 'tablet';
  return 'desktop';
}

export function ParticleCanvasShell({
  densityPreset = 'balanced',
}: {
  densityPreset?: ParticleDensityPreset;
}) {
  const reducedMotion = useReducedMotion();
  const [tier, setTier] = useState<EngineTier | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [useFallback2D, setUseFallback2D] = useState(false);

  useEffect(() => {
    if (reducedMotion === null) return;
    const detected = detectTier();
    if (!detected) {
      setUseFallback2D(true);
      return;
    }
    setTier(detected);
  }, [reducedMotion]);

  useEffect(() => {
    if (!tier || shouldLoad || useFallback2D) return;

    let cancelled = false;
    let idleHandle: number | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let cleanupInteract: (() => void) | null = null;

    const mountNow = () => {
      if (!cancelled) setShouldLoad(true);
    };

    const startGatedLoad = () => {
      if (cancelled) return;
      // Mobile mounts on first interaction so initial mobile LCP/TBT remain fast
      if (tier === 'mobile') {
        const onInteract = () => mountNow();
        window.addEventListener('scroll', onInteract, { passive: true, once: true });
        window.addEventListener('pointerdown', onInteract, { passive: true, once: true });
        window.addEventListener('keydown', onInteract, { passive: true, once: true });
        cleanupInteract = () => {
          window.removeEventListener('scroll', onInteract);
          window.removeEventListener('pointerdown', onInteract);
          window.removeEventListener('keydown', onInteract);
        };
        return;
      }

      const scheduleMount = () => {
        if (cancelled) return;
        if (RENDER.loadDelayDesktopMs <= 0) {
          mountNow();
        } else {
          timer = setTimeout(mountNow, RENDER.loadDelayDesktopMs);
        }
      };

      if (typeof window.requestIdleCallback === 'function') {
        idleHandle = window.requestIdleCallback(scheduleMount, {
          timeout: RENDER.idleTimeoutMs,
        });
      } else {
        timer = setTimeout(scheduleMount, 150);
      }
    };

    if (document.readyState === 'complete') {
      startGatedLoad();
    } else {
      window.addEventListener('load', startGatedLoad, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', startGatedLoad);
      if (idleHandle !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
      }
      if (timer) clearTimeout(timer);
      cleanupInteract?.();
    };
  }, [tier, shouldLoad, useFallback2D]);

  const handleReady = useCallback(() => {
    setIsReady(true);
  }, []);

  const handleFallback = useCallback(() => {
    setUseFallback2D(true);
  }, []);

  const fallbackNode = <ParticleFallback2D reducedMotion={Boolean(reducedMotion)} />;

  return (
    <>
      <div className="particle-poster" aria-hidden="true" />
      {useFallback2D ? (
        fallbackNode
      ) : (
        tier &&
        shouldLoad && (
          <ParticleErrorBoundary fallback={fallbackNode}>
            <div
              className={`particle-canvas-wrap${isReady ? ' is-ready' : ''}`}
              aria-hidden="true"
            >
              <ParticleCanvas
                tier={tier}
                reducedMotion={Boolean(reducedMotion)}
                densityPreset={densityPreset}
                onReady={handleReady}
                onFallback={handleFallback}
              />
            </div>
          </ParticleErrorBoundary>
        )
      )}
      <div className="particle-scrim" aria-hidden="true" />
    </>
  );
}
