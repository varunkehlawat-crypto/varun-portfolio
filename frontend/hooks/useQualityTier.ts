'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

export type QualityTier = 'A' | 'B' | 'C';

interface NavigatorCapabilities {
  deviceMemory?: number;
  hardwareConcurrency?: number;
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
}

function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    // Release the probe context immediately so we do not hold extra WebGL slots.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function getTierOverride(): QualityTier | null {
  try {
    const param = new URLSearchParams(window.location.search).get('tier')?.toLowerCase();
    if (param === 'a') return 'A';
    if (param === 'b') return 'B';
    if (param === 'c') return 'C';
    return null;
  } catch {
    return null;
  }
}

/**
 * Picks runtime 3D tier (A full desktop, B mobile/mid-range, C static CSS poster).
 * Missing browser capability APIs are treated as unknown, never as low-end.
 */
export function useQualityTier(): QualityTier | null {
  const reducedMotion = useReducedMotion();
  const [tier, setTier] = useState<QualityTier | null>(null);

  useEffect(() => {
    if (reducedMotion === null) return;

    const override = getTierOverride();
    if (override) {
      setTier(override);
      return;
    }

    const nav = navigator as unknown as NavigatorCapabilities;
    if (reducedMotion || nav.connection?.saveData === true || !hasWebGLSupport()) {
      setTier('C');
      return;
    }

    const isCoarsePointer =
      typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const isNarrowViewport = window.innerWidth < 768;
    const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
    const lowCpu = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
    const slowNetwork =
      nav.connection?.effectiveType === 'slow-2g' ||
      nav.connection?.effectiveType === '2g' ||
      nav.connection?.effectiveType === '3g';

    if (isCoarsePointer || isNarrowViewport || lowMemory || lowCpu || slowNetwork) {
      setTier('B');
      return;
    }

    setTier('A');
  }, [reducedMotion]);

  return tier;
}
