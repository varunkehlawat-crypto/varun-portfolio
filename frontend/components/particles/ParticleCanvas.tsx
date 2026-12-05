'use client';

import { useEffect, useRef } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  MathUtils,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import {
  COLORS,
  MOTION,
  PARTICLE_COUNTS,
  RENDER,
  SHAPES,
  type ParticleShapeId,
} from '@/src/config/particleScene.config';
import {
  getParticleShapeSnapshot,
  subscribeParticleStore,
} from '@/frontend/lib/particleShapeStore';
import { generateAllShapeBuffers } from './shapes';

import type { ParticleDensityPreset } from '@/backend/lib/portfolio-types';

export interface ParticleCanvasProps {
  tier: 'desktop' | 'tablet' | 'mobile';
  reducedMotion: boolean;
  densityPreset?: ParticleDensityPreset;
  onReady: () => void;
  onFallback: () => void;
}

interface ParticleEngineDebugHandle {
  renderer: WebGLRenderer;
  scene: Scene;
  points: Points;
  getShape: () => ParticleShapeId;
  setShape: (shape: ParticleShapeId) => void;
  particleCount: number;
}

declare global {
  interface Window {
    __PARTICLE_ENGINE__?: ParticleEngineDebugHandle;
  }
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 color;
  attribute float aSize;
  attribute float aSeed;

  // Renderer pixel ratio for consistent point sizing across displays
  uniform float uPixelRatio;
  // Base world point size tuned per viewport tier
  uniform float uPointSize;
  // Elapsed scene time for gentle organic shimmer
  uniform float uTime;
  // Entrance reveal multiplier (0..1)
  uniform float uReveal;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float depth = max(1.0, -mvPosition.z);
    gl_PointSize = clamp((aSize * uPointSize * uPixelRatio) / depth, 1.5, 28.0);

    float pulse = 0.88 + 0.12 * sin(uTime * 0.9 + aSeed * 6.2831853);
    float depthFade = clamp(1.18 - (depth - 4.0) * 0.065, 0.32, 1.0);

    vColor = color;
    vAlpha = pulse * depthFade * uReveal;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - 0.5);
    if (dist > 0.5) discard;

    float soft = smoothstep(0.5, 0.04, dist);
    float glow = pow(soft, 1.55);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

export default function ParticleCanvas({
  tier,
  reducedMotion,
  densityPreset = 'balanced',
  onReady,
  onFallback,
}: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const densityScale =
      densityPreset === 'low' ? 0.6 : densityPreset === 'high' ? 1.25 : 1;
    const particleCount = Math.max(400, Math.round(PARTICLE_COUNTS[tier] * densityScale));
    const isMobileLike = tier === 'mobile';
    const dprCap = isMobileLike ? RENDER.dprMaxMobile : RENDER.dprMaxDesktop;
    const activeDpr = Math.min(window.devicePixelRatio || 1, dprCap);

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        antialias: tier === 'desktop',
        alpha: false,
        powerPreference: 'default',
      });
    } catch {
      onFallback();
      return;
    }

    renderer.setPixelRatio(activeDpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(new Color(COLORS.bg), 1);

    const scene = new Scene();
    scene.name = 'EditorialParticleScene';

    const rootGroup = new Group();
    rootGroup.name = 'EditorialParticleRoot';
    scene.add(rootGroup);

    const isPortrait = () => window.innerWidth < 768 || window.innerWidth < window.innerHeight;
    const camera = new PerspectiveCamera(
      RENDER.fov,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      50
    );
    camera.position.set(0, 0, isPortrait() ? RENDER.cameraZMobile : RENDER.cameraZDesktop);

    const shapeBuffers = generateAllShapeBuffers(particleCount);
    let activeShape: ParticleShapeId = reducedMotion ? 'sphere' : getParticleShapeSnapshot();

    const positions = new Float32Array(shapeBuffers[activeShape].positions);
    const colors = new Float32Array(shapeBuffers[activeShape].colors);
    const sizes = new Float32Array(particleCount);
    const seeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const s = ((i * 2654435761) >>> 0) / 4294967296;
      seeds[i] = s;
      sizes[i] = 0.72 + (s * 0.68);
    }

    const geometry = new BufferGeometry();
    const posAttr = new BufferAttribute(positions, 3);
    const colAttr = new BufferAttribute(colors, 3);
    geometry.setAttribute('position', posAttr);
    geometry.setAttribute('color', colAttr);
    geometry.setAttribute('aSize', new BufferAttribute(sizes, 1));
    geometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));

    const material = new ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexColors: false,
      uniforms: {
        uPixelRatio: { value: activeDpr },
        uPointSize: { value: isMobileLike ? RENDER.pointSizeMobile : RENDER.pointSizeDesktop },
        uTime: { value: 0 },
        uReveal: { value: reducedMotion ? 1 : 0 },
      },
    });

    const points = new Points(geometry, material);
    points.name = 'EditorialParticleCloud';
    points.frustumCulled = false;
    rootGroup.add(points);

    const initialMeta = SHAPES[activeShape];
    rootGroup.position.set(
      isPortrait() ? initialMeta.offsetXMobile : initialMeta.offsetXDesktop,
      isPortrait() ? initialMeta.offsetYMobile : initialMeta.offsetYDesktop,
      0
    );
    rootGroup.rotation.set(initialMeta.baseTiltX, initialMeta.baseTiltY, 0);
    rootGroup.scale.setScalar(initialMeta.scale);

    // Preallocated scratch objects for zero allocations in rAF
    const pointerNdc = { x: 0, y: 0, active: false };
    const scratchPointerWorld = new Vector3();
    const scratchRayDir = new Vector3();

    const isCoarsePointer =
      typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

    const onPointerMove = (event: PointerEvent) => {
      if (isCoarsePointer || reducedMotion || window.innerWidth === 0 || window.innerHeight === 0) {
        return;
      }
      pointerNdc.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(event.clientY / window.innerHeight) * 2 + 1;
      pointerNdc.active = true;
    };

    const onPointerLeave = () => {
      pointerNdc.active = false;
    };

    if (!isCoarsePointer && !reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    const isDebug = new URLSearchParams(window.location.search).get('debug3d') === '1';
    if (isDebug) {
      window.__PARTICLE_ENGINE__ = {
        renderer,
        scene,
        points,
        getShape: () => activeShape,
        setShape: (shape) => {
          activeShape = shape;
        },
        particleCount,
      };
    }

    const unsubscribeStore = subscribeParticleStore(() => {
      if (!reducedMotion) {
        activeShape = getParticleShapeSnapshot();
      }
    });

    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    let firstFrameSent = false;
    let cancelled = false;

    const renderStaticFrame = () => {
      renderer.render(scene, camera);
      if (!firstFrameSent) {
        firstFrameSent = true;
        onReady();
      }
    };

    const tick = (now: number) => {
      if (cancelled || document.hidden) {
        rafId = 0;
        return;
      }

      const rawDt = (now - lastNow) / 1000;
      lastNow = now;
      const dt = Math.max(0, Math.min(rawDt, MOTION.maxDeltaS));
      elapsed += dt;

      material.uniforms.uTime.value = elapsed;
      material.uniforms.uReveal.value = Math.min(1, elapsed / 0.85);

      const meta = SHAPES[activeShape];
      const portrait = isPortrait();
      const targetX = portrait ? meta.offsetXMobile : meta.offsetXDesktop;
      const targetY = portrait ? meta.offsetYMobile : meta.offsetYDesktop;

      rootGroup.position.x = MathUtils.damp(rootGroup.position.x, targetX, 3.2, dt);
      rootGroup.position.y = MathUtils.damp(rootGroup.position.y, targetY, 3.2, dt);
      rootGroup.scale.setScalar(MathUtils.damp(rootGroup.scale.x, meta.scale, 3.2, dt));

      const px = pointerNdc.active ? pointerNdc.x * 0.5 : 0;
      const py = pointerNdc.active ? pointerNdc.y * 0.5 : 0;

      const camZ = portrait ? RENDER.cameraZMobile : RENDER.cameraZDesktop;
      camera.position.x = MathUtils.damp(
        camera.position.x,
        px * MOTION.pointerParallaxPos,
        MOTION.pointerDamp,
        dt
      );
      camera.position.y = MathUtils.damp(
        camera.position.y,
        py * MOTION.pointerParallaxPos,
        MOTION.pointerDamp,
        dt
      );
      camera.position.z = MathUtils.damp(camera.position.z, camZ, 3.2, dt);
      camera.lookAt(0, 0, 0);

      const desiredRotX = meta.baseTiltX - py * MOTION.pointerParallaxRot;
      const desiredRotY =
        meta.baseTiltY +
        Math.sin(elapsed * MOTION.idleRotateSpeed) * 0.24 +
        px * MOTION.pointerParallaxRot;
      rootGroup.rotation.x = MathUtils.damp(rootGroup.rotation.x, desiredRotX, MOTION.pointerDamp, dt);
      rootGroup.rotation.y = MathUtils.damp(rootGroup.rotation.y, desiredRotY, MOTION.pointerDamp, dt);

      // Compute pointer position in rootGroup local space for subtle repulsion on desktop
      let hasRepulsion = false;
      if (pointerNdc.active && !isCoarsePointer) {
        scratchRayDir.set(pointerNdc.x, pointerNdc.y, 0.5).unproject(camera).sub(camera.position).normalize();
        const tPlane = (0 - camera.position.z) / (scratchRayDir.z || -1);
        scratchPointerWorld.copy(camera.position).addScaledVector(scratchRayDir, tPlane);
        rootGroup.worldToLocal(scratchPointerWorld);
        hasRepulsion = true;
      }

      const morphAlpha = 1 - Math.exp(-MOTION.morphSpeed * dt);
      const targetPos = shapeBuffers[activeShape].positions;
      const targetCol = shapeBuffers[activeShape].colors;
      const repRadiusSq = MOTION.repulsionRadius * MOTION.repulsionRadius;

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        let nx = positions[i3] + (targetPos[i3] - positions[i3]) * morphAlpha;
        let ny = positions[i3 + 1] + (targetPos[i3 + 1] - positions[i3 + 1]) * morphAlpha;
        const nz = positions[i3 + 2] + (targetPos[i3 + 2] - positions[i3 + 2]) * morphAlpha;

        if (hasRepulsion) {
          const dx = nx - scratchPointerWorld.x;
          const dy = ny - scratchPointerWorld.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < repRadiusSq && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / MOTION.repulsionRadius) * MOTION.repulsionStrength * dt * 10;
            nx += (dx / dist) * push;
            ny += (dy / dist) * push;
          }
        }

        positions[i3] = nx;
        positions[i3 + 1] = ny;
        positions[i3 + 2] = nz;

        colors[i3] += (targetCol[i3] - colors[i3]) * morphAlpha;
        colors[i3 + 1] += (targetCol[i3 + 1] - colors[i3 + 1]) * morphAlpha;
        colors[i3 + 2] += (targetCol[i3 + 2] - colors[i3 + 2]) * morphAlpha;
      }

      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      renderer.render(scene, camera);
      if (!firstFrameSent) {
        firstFrameSent = true;
        onReady();
      }

      rafId = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (reducedMotion) return;
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId && !cancelled) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, dprCap);
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      material.uniforms.uPixelRatio.value = nextDpr;
      if (reducedMotion) {
        renderStaticFrame();
      }
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      onFallback();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost);

    if (reducedMotion) {
      renderStaticFrame();
    } else {
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      unsubscribeStore();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (!isCoarsePointer && !reducedMotion) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerleave', onPointerLeave);
      }

      geometry.dispose();
      material.dispose();
      renderer.dispose();

      if (isDebug && window.__PARTICLE_ENGINE__) {
        delete window.__PARTICLE_ENGINE__;
      }
    };
  }, [tier, reducedMotion, densityPreset, onReady, onFallback]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      tabIndex={-1}
      className="block w-full h-full pointer-events-none"
    />
  );
}
