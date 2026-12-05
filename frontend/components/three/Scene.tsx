'use client';

import { useEffect, useRef } from 'react';
import { Color, FogExp2, PerspectiveCamera, Scene as ThreeSceneGraph, WebGLRenderer } from 'three';
import { PRIMARY_SKILLS } from '@/data/skills';
import { subscribeFocusedProject, getFocusedProject } from '@/frontend/lib/projectFocusStore';
import { getPrimarySkillIdsForProject } from '@/frontend/lib/techMapping';
import { createCameraRig } from './CameraRig';
import { createCore } from './Core';
import { buildIconAtlas } from './iconAtlas';
import { createParticleField } from './ParticleField';
import { createTechOrbit } from './TechOrbit';
import { CAMERA, COLORS, ENTRANCE, PARTICLES, PERF } from './scene.config';

export type FallbackReason = 'perf' | 'context-lost';

export interface SceneProps {
  initialTier: 'A' | 'B';
  onFallback: (reason: FallbackReason) => void;
  getScroll: () => number;
  onReady: () => void;
}

interface NeuralOrbitDebugHandle {
  renderer: WebGLRenderer;
  scene: ThreeSceneGraph;
  tier: () => 'A' | 'B';
}

declare global {
  interface Window {
    __NEURAL_ORBIT__?: NeuralOrbitDebugHandle;
  }
}

function readThemeColor(varName: string, fallback: string): string {
  try {
    const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    return val || fallback;
  } catch {
    return fallback;
  }
}

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

export default function Scene({ initialTier, onFallback, getScroll, onReady }: SceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let activeTier: 'A' | 'B' = initialTier;
    let activeDpr = Math.min(
      window.devicePixelRatio || 1,
      activeTier === 'A' ? PERF.dprA : PERF.dprB
    );

    const accentColor = readThemeColor(COLORS.accentVar, COLORS.accentFallback);
    const secondaryColor = readThemeColor(COLORS.secondaryVar, COLORS.secondaryFallback);
    const bgColor = readThemeColor(COLORS.bgVar, COLORS.bgFallback);

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        antialias: activeTier === 'A',
        alpha: false,
        powerPreference: 'default',
      });
    } catch {
      onFallback('context-lost');
      return;
    }

    renderer.setPixelRatio(activeDpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(new Color(bgColor), 1);

    const scene = new ThreeSceneGraph();
    scene.fog = new FogExp2(new Color(bgColor).getHex(), 0.045);

    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const camera = new PerspectiveCamera(CAMERA.fov, aspect, 0.1, 100);
    const rig = createCameraRig(aspect);

    const core = createCore({ accentColor, secondaryColor });
    const particleField = createParticleField({
      accentColor,
      secondaryColor,
      initialCount: activeTier === 'A' ? PARTICLES.countA : PARTICLES.countB,
    });
    particleField.setPixelRatio(activeDpr);

    scene.add(core.object);
    scene.add(particleField.object);

    let techOrbit: ReturnType<typeof createTechOrbit> | null = null;
    let rafId = 0;
    let isVisible = !document.hidden;
    let isIntersecting = true;
    let firstFrameDone = false;
    let lastNow = performance.now();
    let entranceStart = performance.now();

    // Adaptive performance monitoring state (skips first window after start/resume)
    let monitorFrames = 0;
    let monitorElapsed = 0;
    let skipMonitorWindow = true;
    let lowFpsStrikes = 0;

    const isDebug =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('debug3d') === '1';

    if (isDebug) {
      window.__NEURAL_ORBIT__ = {
        renderer,
        scene,
        tier: () => activeTier,
      };
    }

    const stepDownQuality = (avgFps: number): boolean => {
      if (activeTier === 'A' && avgFps < PERF.fpsFloorA) {
        lowFpsStrikes += 1;
        if (lowFpsStrikes >= PERF.strikes) {
          activeTier = 'B';
          activeDpr = Math.min(window.devicePixelRatio || 1, PERF.dprB);
          renderer.setPixelRatio(activeDpr);
          renderer.setSize(window.innerWidth, window.innerHeight, false);
          particleField.setCount(PARTICLES.countB);
          particleField.setPixelRatio(activeDpr);
          techOrbit?.setPixelRatio(activeDpr);
          lowFpsStrikes = 0;
          skipMonitorWindow = true;
        }
        return false;
      }

      if (activeTier === 'B' && avgFps < PERF.fpsFloorB) {
        lowFpsStrikes += 1;
        if (lowFpsStrikes >= PERF.strikes) {
          if (activeDpr > PERF.dprBMin) {
            activeDpr = PERF.dprBMin;
            renderer.setPixelRatio(activeDpr);
            renderer.setSize(window.innerWidth, window.innerHeight, false);
            particleField.setPixelRatio(activeDpr);
            techOrbit?.setPixelRatio(activeDpr);
            lowFpsStrikes = 0;
            skipMonitorWindow = true;
          } else {
            onFallback('perf');
            return true;
          }
        }
        return false;
      }

      lowFpsStrikes = 0;
      return false;
    };

    const tick = (now: number) => {
      if (cancelled || !isVisible || !isIntersecting) {
        rafId = 0;
        return;
      }

      const rawDt = (now - lastNow) / 1000;
      lastNow = now;
      const dt = Math.max(0, Math.min(rawDt, PERF.maxDeltaS));

      // Ignore single-frame browser stalls (e.g. screenshot capture or tab thaw > 1s)
      if (rawDt > 1.0) {
        monitorFrames = 0;
        monitorElapsed = 0;
        skipMonitorWindow = true;
      } else {
        // Adaptive FPS monitor
        monitorFrames += 1;
        monitorElapsed += rawDt;
        if (monitorElapsed >= PERF.monitorWindowS) {
          const avgFps = monitorFrames / monitorElapsed;
          monitorFrames = 0;
          monitorElapsed = 0;
          if (skipMonitorWindow) {
            skipMonitorWindow = false;
          } else if (stepDownQuality(avgFps)) {
            return;
          }
        }
      }

      const entranceT = easeOutCubic((now - entranceStart) / ENTRANCE.durationMs);
      const entranceScale = ENTRANCE.startScale + (1 - ENTRANCE.startScale) * entranceT;

      const sectionIntensity = rig.update(dt, getScroll(), camera, core.object);
      const combinedIntensity = sectionIntensity * entranceT;

      core.update(dt, camera, combinedIntensity, entranceScale);
      techOrbit?.update(dt, combinedIntensity);
      particleField.update(dt, combinedIntensity);

      renderer.render(scene, camera);

      if (!firstFrameDone) {
        firstFrameDone = true;
        onReady();
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (cancelled || rafId !== 0 || !isVisible || !isIntersecting) return;
      lastNow = performance.now();
      monitorFrames = 0;
      monitorElapsed = 0;
      skipMonitorWindow = true;
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      if (isVisible) startLoop();
      else stopLoop();
    };

    const onResize = () => {
      const nextAspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      rig.setAspect(nextAspect);

      const cap = activeTier === 'A' ? PERF.dprA : activeDpr;
      activeDpr = Math.min(window.devicePixelRatio || 1, cap);
      renderer.setPixelRatio(activeDpr);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      particleField.setPixelRatio(activeDpr);
      techOrbit?.setPixelRatio(activeDpr);
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      stopLoop();
      onFallback('context-lost');
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = entry?.isIntersecting ?? true;
        if (isIntersecting) startLoop();
        else stopLoop();
      },
      { threshold: 0 }
    );
    observer.observe(canvas);

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost);

    const unsubscribeFocus = subscribeFocusedProject(() => {
      const projectId = getFocusedProject();
      techOrbit?.setFocus(projectId ? getPrimarySkillIdsForProject(projectId) : null);
    });

    // Snap initial camera before first frame so there is no sweep jump on load
    rig.snap(getScroll(), camera, core.object);

    buildIconAtlas(PRIMARY_SKILLS).then((atlas) => {
      if (cancelled) {
        atlas.texture?.dispose();
        return;
      }
      techOrbit = createTechOrbit({ accentColor, atlas });
      techOrbit.setPixelRatio(activeDpr);
      const initialFocus = getFocusedProject();
      if (initialFocus) {
        techOrbit.setFocus(getPrimarySkillIdsForProject(initialFocus));
      }
      scene.add(techOrbit.object);
      entranceStart = performance.now();
      startLoop();
    });

    return () => {
      cancelled = true;
      stopLoop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      unsubscribeFocus();

      rig.dispose();
      core.dispose();
      techOrbit?.dispose();
      particleField.dispose();
      renderer.dispose();

      if (isDebug && window.__NEURAL_ORBIT__) {
        delete window.__NEURAL_ORBIT__;
      }
    };
    // Initial tier only controls mount; runtime step-down happens internally
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      tabIndex={-1}
      className="block w-full h-full pointer-events-none"
    />
  );
}
