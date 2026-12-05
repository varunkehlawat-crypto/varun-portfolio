/**
 * Centralized configuration for the Dark Editorial 3D Particle Morphing Engine.
 * Tune particle budgets, obsidian/ember palette, morph speed, pointer forces,
 * camera framing, and per-shape geometry offsets here without touching shaders.
 */

export type ParticleShapeId = 'sphere' | 'laptop' | 'play' | 'phone' | 'code' | 'orbit';

export const PARTICLE_COUNTS = {
  /** Desktop particle count (wide fine-pointer screens) */
  desktop: 4800,
  /** Tablet / mid-tier particle count */
  tablet: 2800,
  /** Mobile particle count (narrow or coarse-pointer devices) */
  mobile: 1600,
} as const;

export const RENDER = {
  /** Base particle point size multiplier on desktop */
  pointSizeDesktop: 24,
  /** Base particle point size multiplier on mobile */
  pointSizeMobile: 18,
  /** DPR cap for desktop */
  dprMaxDesktop: 2,
  /** DPR cap for mobile/tablet */
  dprMaxMobile: 1.5,
  /** Perspective vertical field of view in degrees */
  fov: 46,
  /** Camera Z distance on desktop */
  cameraZDesktop: 7.4,
  /** Camera Z distance on mobile/portrait */
  cameraZMobile: 9.2,
  /** Load delay (ms) after idle on desktop */
  loadDelayDesktopMs: 0,
  /** RequestIdleCallback timeout (ms) */
  idleTimeoutMs: 1600,
} as const;

export const COLORS = {
  /** Deep obsidian canvas clear color */
  bg: '#070707',
  /** Signature ember vermilion core accent */
  emberCore: '#E8552E',
  /** Warm ember highlight */
  emberHot: '#FF7849',
  /** Warm editorial cream for structural outlines */
  warmCream: '#F4F1EA',
  /** Muted warm stone for ambient halo particles */
  warmStone: '#8E8880',
  /** Dim ash particles for subtle depth contrast */
  ashDim: '#4A433D',
} as const;

export const MOTION = {
  /** Exponential interpolation speed when morphing between 3D shapes */
  morphSpeed: 3.4,
  /** Subtle continuous rotation speed (rad/s) */
  idleRotateSpeed: 0.08,
  /** Maximum camera parallax offset in world units */
  pointerParallaxPos: 0.42,
  /** Maximum group tilt from cursor in radians */
  pointerParallaxRot: 0.1,
  /** Damping lambda for cursor parallax */
  pointerDamp: 3.8,
  /** World-space radius around pointer ray where particles gently repel */
  repulsionRadius: 1.4,
  /** Repulsion displacement strength in world units */
  repulsionStrength: 0.45,
  /** Maximum frame delta clamp in seconds */
  maxDeltaS: 0.05,
} as const;

export const PRELOADER = {
  /** Duration of the 00 -> 100 ember counter animation in ms */
  durationMs: 1050,
  /** SessionStorage key ensuring preloader runs once per browser session */
  sessionKey: 'vk_editorial_intro_seen',
} as const;

export interface ShapeTransformConfig {
  readonly scale: number;
  readonly offsetXDesktop: number;
  readonly offsetYDesktop: number;
  readonly offsetXMobile: number;
  readonly offsetYMobile: number;
  readonly baseTiltX: number;
  readonly baseTiltY: number;
  readonly emberRatio: number;
}

export const SHAPES: Record<ParticleShapeId, ShapeTransformConfig> = {
  sphere: {
    scale: 1.0,
    offsetXDesktop: 1.85,
    offsetYDesktop: 0.05,
    offsetXMobile: 0.0,
    offsetYMobile: -1.45,
    baseTiltX: 0.12,
    baseTiltY: 0.0,
    emberRatio: 0.52,
  },
  laptop: {
    scale: 1.05,
    offsetXDesktop: 1.95,
    offsetYDesktop: 0.0,
    offsetXMobile: 0.0,
    offsetYMobile: -1.4,
    baseTiltX: 0.22,
    baseTiltY: -0.38,
    emberRatio: 0.34,
  },
  play: {
    scale: 1.0,
    offsetXDesktop: 1.95,
    offsetYDesktop: 0.0,
    offsetXMobile: 0.0,
    offsetYMobile: -1.4,
    baseTiltX: 0.14,
    baseTiltY: -0.24,
    emberRatio: 0.44,
  },
  phone: {
    scale: 1.02,
    offsetXDesktop: 1.95,
    offsetYDesktop: 0.0,
    offsetXMobile: 0.0,
    offsetYMobile: -1.4,
    baseTiltX: 0.16,
    baseTiltY: -0.34,
    emberRatio: 0.36,
  },
  code: {
    scale: 1.05,
    offsetXDesktop: 1.95,
    offsetYDesktop: 0.0,
    offsetXMobile: 0.0,
    offsetYMobile: -1.4,
    baseTiltX: 0.1,
    baseTiltY: -0.2,
    emberRatio: 0.4,
  },
  orbit: {
    scale: 1.04,
    offsetXDesktop: 1.95,
    offsetYDesktop: 0.0,
    offsetXMobile: 0.0,
    offsetYMobile: -1.4,
    baseTiltX: 0.28,
    baseTiltY: -0.22,
    emberRatio: 0.46,
  },
} as const;
