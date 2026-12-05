/**
 * Central tuning configuration for the "Neural Orbit" 3D background.
 * Adjust visual intensity, speeds, particle budgets, camera path, and runtime
 * quality thresholds here without touching WebGL or shader code.
 */

export const COLORS = {
  /** CSS variable name for primary accent color read from :root */
  accentVar: '--cyan',
  /** CSS variable name for secondary accent color read from :root */
  secondaryVar: '--violet',
  /** CSS variable name for page background color read from :root */
  bgVar: '--bg',
  /** Fallback primary accent hex if CSS variable lookup fails */
  accentFallback: '#35E4FF',
  /** Fallback secondary accent hex if CSS variable lookup fails */
  secondaryFallback: '#A277FF',
  /** Fallback background hex matching globals.css --bg */
  bgFallback: '#070A14',
} as const;

export const CORE = {
  /** Base radius of the glowing Fresnel core sphere */
  radius: 1.1,
  /** Icosahedron subdivision detail; 3 gives smooth Fresnel shading at low poly cost */
  detail: 3,
  /** Rim falloff exponent; higher values concentrate glow strictly at grazing angles */
  fresnelPower: 2.4,
  /** Subtle center opacity so the core looks volumetric without washing out text */
  innerAlpha: 0.18,
  /** Edge glow opacity at grazing angles */
  rimAlpha: 0.85,
  /** Outer wireframe shell radius enclosing the Fresnel core */
  shellRadius: 1.5,
  /** Low subdivision for a clean geometric geodesic cage */
  shellDetail: 1,
  /** Subtle wireframe opacity so the cage frames the core without competing with UI */
  shellOpacity: 0.22,
  /** Seconds per full shell rotation; slow (>= 40s) for calm ambient motion */
  shellPeriodS: 90,
  /** World-space size of the additive radial glow billboard behind the core */
  glowSize: 5,
  /** Peak opacity of the fake-glow halo plane (replaces expensive post-process bloom) */
  glowIntensity: 0.38,
  /** Breathing cycle duration in seconds for gentle organic scale modulation */
  breathePeriodS: 8,
  /** Relative scale amplitude (+/- 3%) so the core stays calm */
  breatheAmount: 0.03,
} as const;

export interface OrbitRingConfig {
  readonly radius: number;
  readonly tiltXDeg: number;
  readonly tiltZDeg: number;
  /** Seconds per full revolution; negative values orbit in reverse */
  readonly periodS: number;
}

export const ORBIT = {
  /** Three tilted orbital rings distributing Primary tech nodes in 3D space */
  rings: [
    { radius: 2.6, tiltXDeg: 72, tiltZDeg: 12, periodS: 48 },
    { radius: 3.3, tiltXDeg: 60, tiltZDeg: -28, periodS: -64 },
    { radius: 4.0, tiltXDeg: 82, tiltZDeg: 40, periodS: 80 },
  ] as readonly OrbitRingConfig[],
  /** Faint orbital guide-ring opacity so orbits read as structure, not clutter */
  ringOpacity: 0.16,
  /** Smooth circle segments for each orbit ring */
  ringSegments: 96,
  /** World-space size of each billboarded tech icon node */
  nodeSize: 0.58,
  /** Node brightness multipliers for idle, project-focused, and dimmed states */
  nodeIntensity: {
    idle: 0.88,
    focused: 1.0,
    dimmed: 0.22,
  },
  /** Core-to-node link opacity across focus states */
  lineOpacity: {
    idle: 0.18,
    focused: 0.75,
    dimmed: 0.03,
  },
  /** Damping speed for focus/unfocus transitions (higher = snappier highlight) */
  focusDampLambda: 6,
  /** Signal pulse traveling from core to node along active links */
  pulse: {
    /** Seconds for one pulse to travel from core to node */
    periodS: 3.2,
    /** Point size in CSS pixels before DPR scaling */
    sizePx: 8,
    /** Peak pulse opacity on active links */
    opacity: 0.85,
  },
} as const;

export const PARTICLES = {
  /** Particle count for Tier A (capable desktop) */
  countA: 2500,
  /** Particle count for Tier B (mobile or stepped-down mid-range) */
  countB: 800,
  /** Inner radius of starfield shell (kept outside the orbit rings to avoid clutter) */
  radiusMin: 6,
  /** Outer radius of starfield shell for parallax depth */
  radiusMax: 26,
  /** Base sprite size multiplier in shader */
  sizePx: 28,
  /** Slow twinkle period in seconds (kept well below 3 Hz flash limit) */
  twinklePeriodS: 9,
  /** Twinkle opacity modulation depth */
  twinkleAmount: 0.25,
  /** Distance where fog fade begins */
  fogNear: 6,
  /** Distance where distant particles fade to zero */
  fogFar: 28,
} as const;

export interface CameraKeyframe {
  readonly position: readonly [number, number, number];
  readonly target: readonly [number, number, number];
  /** Overall scene intensity multiplier (0..1) so text-heavy sections stay darker */
  readonly intensity: number;
}

export const CAMERA = {
  /** Perspective vertical FOV in degrees */
  fov: 50,
  /** Maximum pointer-driven core tilt in radians (~4.6 deg) */
  parallaxMaxRad: 0.08,
  /** Maximum pointer-driven camera offset in world units */
  parallaxPos: 0.35,
  /** Damping lambda for camera and pointer smoothing */
  dampLambda: 3.5,
  /** Camera keyframes for landscape viewports (aspect >= 1): frames core beside hero text */
  keyframesWide: [
    { position: [0, 0.2, 8.5], target: [-2.4, 0.2, 0], intensity: 0.9 },
    { position: [-3.5, 1.2, 7.5], target: [1.2, 0, 0], intensity: 0.7 },
    { position: [3.8, -1, 8], target: [-0.8, 0, 0], intensity: 0.5 },
    { position: [0, 2.2, 11], target: [0, 0, 0], intensity: 0.4 },
  ] as readonly CameraKeyframe[],
  /** Camera keyframes for portrait viewports (aspect < 1): places core below hero CTAs */
  keyframesNarrow: [
    { position: [0, 0, 10.5], target: [0, 2.0, 0], intensity: 0.78 },
    { position: [0, 0.5, 11], target: [0, 0, 0], intensity: 0.55 },
    { position: [1.5, -1, 11.5], target: [0, 0.5, 0], intensity: 0.45 },
    { position: [0, 1.5, 13], target: [0, 0, 0], intensity: 0.35 },
  ] as readonly CameraKeyframe[],
} as const;

export const SCROLL = {
  /** DOM section IDs aligned with CAMERA keyframes */
  anchorIds: ['top', 'projects', 'skills', 'contact'] as const,
  /** Viewport height fraction used as the scroll focal line (0.4 = 40% down) */
  viewportFocus: 0.4,
} as const;

export const ENTRANCE = {
  /** Duration in ms of the post-paint reveal and scale-in */
  durationMs: 1200,
  /** Starting scale of the core/orbit group during entrance */
  startScale: 0.85,
} as const;

export const PERF = {
  /** DPR cap for Tier A desktop */
  dprA: 2,
  /** DPR cap for Tier B mobile/mid-range */
  dprB: 1.5,
  /** Floor DPR when Tier B experiences frame drops */
  dprBMin: 1,
  /** Sampling window duration in seconds for adaptive FPS monitoring */
  monitorWindowS: 2,
  /** Average FPS threshold below which Tier A steps down to Tier B */
  fpsFloorA: 45,
  /** Average FPS threshold below which Tier B reduces DPR or falls back to Tier C */
  fpsFloorB: 26,
  /** Consecutive low-FPS windows required before stepping down */
  strikes: 2,
  /** Extra delay after idle callback before mounting 3D on Tier A */
  loadDelayMsA: 0,
  /** Delay (ms) before mounting Tier B if manual delay mode is re-enabled (currently interaction-gated) */
  loadDelayMsB: 3000,
  /** Maximum timeout for requestIdleCallback before mounting */
  idleTimeoutMs: 2000,
  /** Frame delta clamp in seconds to prevent huge jumps after tab switch */
  maxDeltaS: 0.1,
} as const;
