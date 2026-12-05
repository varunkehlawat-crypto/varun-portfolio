import { BufferAttribute, BufferGeometry, Color, Points, ShaderMaterial } from 'three';
import { PARTICLES } from './scene.config';
import { particlesFragmentShader, particlesVertexShader } from './shaders/particles';

export interface ParticleFieldOptions {
  accentColor: string;
  secondaryColor: string;
  initialCount: number;
}

export interface ParticleFieldModule {
  readonly object: Points;
  setCount: (count: number) => void;
  setPixelRatio: (dpr: number) => void;
  update: (dt: number, intensity: number) => void;
  dispose: () => void;
}

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createParticleField({
  accentColor,
  secondaryColor,
  initialCount,
}: ParticleFieldOptions): ParticleFieldModule {
  const maxCount = PARTICLES.countA;
  const positions = new Float32Array(maxCount * 3);
  const sizes = new Float32Array(maxCount);
  const seeds = new Float32Array(maxCount);
  const rng = createSeededRng(42071);

  for (let i = 0; i < maxCount; i++) {
    const r =
      PARTICLES.radiusMin + rng() * (PARTICLES.radiusMax - PARTICLES.radiusMin);
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    sizes[i] = 0.6 + rng() * 0.8;
    seeds[i] = rng();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aSize', new BufferAttribute(sizes, 1));
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));
  geometry.setDrawRange(0, Math.min(initialCount, maxCount));

  const material = new ShaderMaterial({
    vertexShader: particlesVertexShader,
    fragmentShader: particlesFragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uSize: { value: PARTICLES.sizePx },
      uColorA: { value: new Color(accentColor) },
      uColorB: { value: new Color(secondaryColor) },
      uFogNear: { value: PARTICLES.fogNear },
      uFogFar: { value: PARTICLES.fogFar },
      uTwinklePeriod: { value: PARTICLES.twinklePeriodS },
      uTwinkleAmount: { value: PARTICLES.twinkleAmount },
      uIntensity: { value: 1 },
    },
  });

  const points = new Points(geometry, material);
  points.name = 'NeuralOrbit/Particles';
  points.frustumCulled = false;

  return {
    object: points,
    setCount(count) {
      geometry.setDrawRange(0, Math.max(0, Math.min(count, maxCount)));
    },
    setPixelRatio(dpr) {
      material.uniforms.uPixelRatio.value = dpr;
    },
    update(dt, intensity) {
      material.uniforms.uTime.value += dt;
      material.uniforms.uIntensity.value = intensity;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
