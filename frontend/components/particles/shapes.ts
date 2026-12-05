import { Color } from 'three';
import { COLORS, type ParticleShapeId } from '@/src/config/particleScene.config';

export interface ShapeBuffers {
  readonly positions: Float32Array;
  readonly colors: Float32Array;
}

export type ShapeBufferMap = Record<ParticleShapeId, ShapeBuffers>;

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

function setPoint(
  positions: Float32Array,
  colors: Float32Array,
  index: number,
  x: number,
  y: number,
  z: number,
  color: Color
): void {
  const p = index * 3;
  positions[p] = x;
  positions[p + 1] = y;
  positions[p + 2] = z;
  colors[p] = color.r;
  colors[p + 1] = color.g;
  colors[p + 2] = color.b;
}

function sampleSegment(
  rng: () => number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  jitter: number
): [number, number, number] {
  const t = rng();
  return [
    ax + (bx - ax) * t + (rng() - 0.5) * jitter,
    ay + (by - ay) * t + (rng() - 0.5) * jitter,
    az + (bz - az) * t + (rng() - 0.5) * jitter,
  ];
}

function sampleRectPerimeter(
  rng: () => number,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  jitter: number
): [number, number, number] {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const edge = Math.floor(rng() * 4);
  const t = rng() * 2 - 1;
  const jx = (rng() - 0.5) * jitter;
  const jy = (rng() - 0.5) * jitter;
  const jz = (rng() - 0.5) * jitter;

  if (edge === 0) return [cx + t * hw + jx, cy + hh + jy, cz + jz];
  if (edge === 1) return [cx + t * hw + jx, cy - hh + jy, cz + jz];
  if (edge === 2) return [cx - hw + jx, cy + t * hh + jy, cz + jz];
  return [cx + hw + jx, cy + t * hh + jy, cz + jz];
}

/**
 * Generates and pre-allocates 6 distinct 3D point-cloud targets for all particles once.
 * Zero allocations occur during animation or morphing.
 */
export function generateAllShapeBuffers(count: number): ShapeBufferMap {
  const rng = createSeededRng(20260707);

  const ember = new Color(COLORS.emberCore);
  const emberHot = new Color(COLORS.emberHot);
  const cream = new Color(COLORS.warmCream);
  const stone = new Color(COLORS.warmStone);
  const ash = new Color(COLORS.ashDim);

  // 1. SPHERE — Glowing Ember Core Sphere + Ambient Halo
  const spherePos = new Float32Array(count * 3);
  const sphereCol = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const isCore = i < count * 0.58;
    const u = rng();
    const v = rng();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const radius = isCore
      ? 0.92 + Math.pow(rng(), 0.65) * 0.55
      : 1.52 + rng() * 0.68;

    const x = radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.sin(phi) * Math.sin(theta);
    const z = radius * Math.cos(phi);

    const col = isCore
      ? rng() < 0.35
        ? emberHot
        : ember
      : rng() < 0.55
        ? cream
        : rng() < 0.75
          ? stone
          : ash;
    setPoint(spherePos, sphereCol, i, x, y, z, col);
  }

  // 2. LAPTOP — Tilted Laptop / Web Architecture
  const laptopPos = new Float32Array(count * 3);
  const laptopCol = new Float32Array(count * 3);
  const screenTilt = -0.22;
  const cosS = Math.cos(screenTilt);
  const sinS = Math.sin(screenTilt);
  for (let i = 0; i < count; i++) {
    const r = rng();
    let x = 0;
    let y = 0;
    let z = 0;
    let col = cream;

    if (r < 0.42) {
      // Screen outer bezel
      const [sx, sy, sz] = sampleRectPerimeter(rng, 0, 0.95, -0.35, 2.85, 1.85, 0.05);
      x = sx;
      y = sy * cosS - sz * sinS;
      z = sy * sinS + sz * cosS;
      col = rng() < 0.75 ? cream : stone;
    } else if (r < 0.6) {
      // Ember architectural UI blocks inside screen
      const block = i % 3;
      const bx = block === 0 ? -0.75 : block === 1 ? 0.35 : 0.35;
      const by = block === 0 ? 0.95 : block === 1 ? 1.28 : 0.64;
      const bw = block === 0 ? 0.78 : 1.15;
      const bh = block === 0 ? 1.32 : 0.5;
      const [sx, sy, sz] = sampleRectPerimeter(rng, bx, by, -0.32, bw, bh, 0.04);
      x = sx;
      y = sy * cosS - sz * sinS;
      z = sy * sinS + sz * cosS;
      col = rng() < 0.4 ? emberHot : ember;
    } else if (r < 0.85) {
      // Keyboard deck (angled forward on Z)
      const [kx, , kz] = sampleRectPerimeter(rng, 0, 0, 0.45, 2.95, 1.55, 0.05);
      x = kx;
      y = -0.05 - (rng() - 0.5) * 0.04;
      z = -0.35 + ((kz + 0.775) / 1.55) * 1.55;
      col = rng() < 0.65 ? cream : stone;
    } else {
      // Keycap grid + ember trackpad
      if (rng() < 0.3) {
        const [tx, ty, tz] = sampleRectPerimeter(rng, 0, -0.03, 0.88, 0.78, 0.42, 0.03);
        x = tx;
        y = ty;
        z = tz;
        col = ember;
      } else {
        const row = Math.floor(rng() * 4);
        const colIdx = Math.floor(rng() * 11);
        x = -1.15 + colIdx * 0.23 + (rng() - 0.5) * 0.04;
        y = -0.02;
        z = -0.15 + row * 0.21 + (rng() - 0.5) * 0.04;
        col = stone;
      }
    }
    setPoint(laptopPos, laptopCol, i, x, y, z, col);
  }

  // 3. PLAY — Play Circle / Interactive UI & Motion
  const playPos = new Float32Array(count * 3);
  const playCol = new Float32Array(count * 3);
  const triA: [number, number] = [-0.48, 0.74];
  const triB: [number, number] = [-0.48, -0.74];
  const triC: [number, number] = [0.84, 0.0];
  for (let i = 0; i < count; i++) {
    const r = rng();
    if (r < 0.56) {
      const angle = rng() * Math.PI * 2;
      const ringR = rng() < 0.6 ? 1.65 + (rng() - 0.5) * 0.08 : 1.44 + (rng() - 0.5) * 0.06;
      const x = Math.cos(angle) * ringR;
      const y = Math.sin(angle) * ringR;
      const z = (rng() - 0.5) * 0.22;
      setPoint(playPos, playCol, i, x, y, z, rng() < 0.7 ? cream : stone);
    } else {
      const seg = i % 3;
      const p0 = seg === 0 ? triA : seg === 1 ? triB : triC;
      const p1 = seg === 0 ? triB : seg === 1 ? triC : triA;
      const [x, y, z] = sampleSegment(rng, p0[0], p0[1], 0, p1[0], p1[1], 0, 0.07);
      // Slight Z extrusion for 3D depth
      const zDepth = z + (rng() - 0.5) * 0.28;
      setPoint(playPos, playCol, i, x, y, zDepth, rng() < 0.4 ? emberHot : ember);
    }
  }

  // 4. PHONE — Smartphone / Responsive Experience
  const phonePos = new Float32Array(count * 3);
  const phoneCol = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = rng();
    let x = 0;
    let y = 0;
    let z = 0;
    let col = cream;

    if (r < 0.52) {
      // Outer chassis front & back bevel
      [x, y, z] = sampleRectPerimeter(rng, 0, 0, rng() < 0.5 ? 0.1 : -0.1, 1.62, 3.05, 0.05);
      col = rng() < 0.7 ? cream : stone;
    } else if (r < 0.68) {
      // Top dynamic pill + screen frame
      [x, y, z] = sampleRectPerimeter(rng, 0, 1.24, 0.18, 0.52, 0.14, 0.02);
      col = stone;
    } else {
      // Floating ember UI cards lifted along Z
      const card = i % 3;
      const cy = card === 0 ? 0.58 : card === 1 ? -0.18 : -0.88;
      const ch = card === 0 ? 0.68 : 0.48;
      [x, y, z] = sampleRectPerimeter(rng, 0, cy, 0.22 + card * 0.05, 1.22, ch, 0.04);
      col = card === 0 ? (rng() < 0.5 ? emberHot : ember) : ember;
    }
    setPoint(phonePos, phoneCol, i, x, y, z, col);
  }

  // 5. CODE — 3D </> Code Brackets
  const codePos = new Float32Array(count * 3);
  const codeCol = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = rng();
    let pt: [number, number, number];
    let col = cream;

    if (r < 0.34) {
      // Left '<' bracket
      pt =
        rng() < 0.5
          ? sampleSegment(rng, -0.78, 0.88, 0, -1.62, 0, 0, 0.09)
          : sampleSegment(rng, -1.62, 0, 0, -0.78, -0.88, 0, 0.09);
      col = rng() < 0.75 ? cream : stone;
    } else if (r < 0.68) {
      // Right '>' bracket
      pt =
        rng() < 0.5
          ? sampleSegment(rng, 0.78, 0.88, 0, 1.62, 0, 0, 0.09)
          : sampleSegment(rng, 1.62, 0, 0, 0.78, -0.88, 0, 0.09);
      col = rng() < 0.75 ? cream : stone;
    } else {
      // Glowing ember center '/' slash
      pt = sampleSegment(rng, -0.36, -1.18, 0, 0.36, 1.18, 0, 0.11);
      col = rng() < 0.4 ? emberHot : ember;
    }
    setPoint(codePos, codeCol, i, pt[0], pt[1], pt[2] + (rng() - 0.5) * 0.28, col);
  }

  // 6. ORBIT — Atomic Orbit / AI, Data Science & Systems
  const orbitPos = new Float32Array(count * 3);
  const orbitCol = new Float32Array(count * 3);
  const tilts = [0, Math.PI / 3, (Math.PI * 2) / 3];
  for (let i = 0; i < count; i++) {
    const r = rng();
    if (r < 0.26) {
      // Ember nucleus
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      const rad = 0.25 + rng() * 0.36;
      setPoint(
        orbitPos,
        orbitCol,
        i,
        rad * Math.sin(phi) * Math.cos(theta),
        rad * Math.sin(phi) * Math.sin(theta),
        rad * Math.cos(phi),
        rng() < 0.45 ? emberHot : ember
      );
    } else {
      // 3 tilted orbital ellipses
      const ringIdx = i % 3;
      const tilt = tilts[ringIdx];
      const a = rng() * Math.PI * 2;
      const ex = Math.cos(a) * 1.98;
      const ey = Math.sin(a) * 0.74;
      const ez = Math.sin(a * 2) * 0.22;

      const rx = ex * Math.cos(tilt) - ey * Math.sin(tilt);
      const ry = ex * Math.sin(tilt) + ey * Math.cos(tilt);
      const rz = ez + (rng() - 0.5) * 0.08;

      const isNode = rng() < 0.14;
      const col = isNode ? emberHot : rng() < 0.68 ? cream : stone;
      setPoint(orbitPos, orbitCol, i, rx, ry, rz, col);
    }
  }

  return {
    sphere: { positions: spherePos, colors: sphereCol },
    laptop: { positions: laptopPos, colors: laptopCol },
    play: { positions: playPos, colors: playCol },
    phone: { positions: phonePos, colors: phoneCol },
    code: { positions: codePos, colors: codeCol },
    orbit: { positions: orbitPos, colors: orbitCol },
  };
}
