import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Euler,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  PlaneGeometry,
  Points,
  Quaternion,
  ShaderMaterial,
  Vector3,
  type Texture,
} from 'three';
import { PRIMARY_SKILLS } from '@/data/skills';
import { ORBIT, PARTICLES } from './scene.config';
import type { IconAtlasResult } from './iconAtlas';
import { linesFragmentShader, linesVertexShader } from './shaders/lines';
import { nodesFragmentShader, nodesVertexShader } from './shaders/nodes';
import { pulsesFragmentShader, pulsesVertexShader } from './shaders/pulses';

export interface TechOrbitOptions {
  accentColor: string;
  atlas: IconAtlasResult;
}

export interface TechOrbitModule {
  readonly object: Group;
  setFocus: (skillIds: ReadonlySet<string> | null) => void;
  setPixelRatio: (dpr: number) => void;
  update: (dt: number, intensity: number) => void;
  dispose: () => void;
}

interface OrbitNodeMeta {
  readonly skillId: string;
  readonly ringIndex: number;
  readonly baseAngle: number;
}

const TWO_PI = Math.PI * 2;
const DEG_TO_RAD = Math.PI / 180;
const scratchPos = new Vector3();

export function createTechOrbit({ accentColor, atlas }: TechOrbitOptions): TechOrbitModule {
  const group = new Group();
  group.name = 'NeuralOrbit/TechOrbit';

  const skills = PRIMARY_SKILLS;
  const count = skills.length;

  // Precompute per-ring tilt quaternions so frame updates allocate zero objects
  const ringQuats = ORBIT.rings.map((ring) =>
    new Quaternion().setFromEuler(
      new Euler(ring.tiltXDeg * DEG_TO_RAD, 0, ring.tiltZDeg * DEG_TO_RAD, 'XYZ')
    )
  );
  const ringAngles = new Float32Array(ORBIT.rings.length);

  // Count how many skills sit on each ring to space initial phases evenly
  const ringCounts = new Array<number>(ORBIT.rings.length).fill(0);
  skills.forEach((_, idx) => {
    ringCounts[idx % ORBIT.rings.length] += 1;
  });
  const ringSeen = new Array<number>(ORBIT.rings.length).fill(0);

  const nodeMeta: OrbitNodeMeta[] = skills.map((skill, idx) => {
    const ringIndex = idx % ORBIT.rings.length;
    const slot = ringSeen[ringIndex]++;
    const totalOnRing = Math.max(1, ringCounts[ringIndex]);
    return {
      skillId: skill.id,
      ringIndex,
      baseAngle: (slot / totalOnRing) * TWO_PI,
    };
  });

  // 1. Orbital guide rings (single LineSegments draw call)
  const ringPositions = new Float32Array(ORBIT.rings.length * ORBIT.ringSegments * 2 * 3);
  let ringPtr = 0;
  ORBIT.rings.forEach((ring, rIdx) => {
    const quat = ringQuats[rIdx];
    for (let s = 0; s < ORBIT.ringSegments; s++) {
      const a0 = (s / ORBIT.ringSegments) * TWO_PI;
      const a1 = ((s + 1) / ORBIT.ringSegments) * TWO_PI;

      scratchPos.set(Math.cos(a0) * ring.radius, 0, Math.sin(a0) * ring.radius).applyQuaternion(quat);
      ringPositions[ringPtr++] = scratchPos.x;
      ringPositions[ringPtr++] = scratchPos.y;
      ringPositions[ringPtr++] = scratchPos.z;

      scratchPos.set(Math.cos(a1) * ring.radius, 0, Math.sin(a1) * ring.radius).applyQuaternion(quat);
      ringPositions[ringPtr++] = scratchPos.x;
      ringPositions[ringPtr++] = scratchPos.y;
      ringPositions[ringPtr++] = scratchPos.z;
    }
  });
  const ringsGeo = new BufferGeometry();
  ringsGeo.setAttribute('position', new BufferAttribute(ringPositions, 3));
  const ringsMat = new LineBasicMaterial({
    color: new Color(accentColor),
    transparent: true,
    opacity: ORBIT.ringOpacity,
    fog: true,
  });
  const ringsObj = new LineSegments(ringsGeo, ringsMat);
  ringsObj.name = 'NeuralOrbit/TechOrbit/Rings';
  group.add(ringsObj);

  // 2. Instanced tech icon nodes
  const baseQuad = new PlaneGeometry(1, 1);
  const nodesGeo = new InstancedBufferGeometry();
  nodesGeo.instanceCount = count;
  nodesGeo.setAttribute('position', baseQuad.getAttribute('position'));
  nodesGeo.setAttribute('uv', baseQuad.getAttribute('uv'));
  if (baseQuad.index) nodesGeo.setIndex(baseQuad.index);

  const nodeCenters = new Float32Array(count * 3);
  const nodeUvOffsets = new Float32Array(count * 2);
  const nodeIntensities = new Float32Array(count);
  const nodeAccents = new Float32Array(count * 3);
  const tmpColor = new Color();

  skills.forEach((skill, idx) => {
    const offset = atlas.uvOffsets.get(skill.id) ?? [0, 0];
    nodeUvOffsets[idx * 2] = offset[0];
    nodeUvOffsets[idx * 2 + 1] = offset[1];
    nodeIntensities[idx] = ORBIT.nodeIntensity.idle;

    tmpColor.set(skill.color);
    nodeAccents[idx * 3] = tmpColor.r;
    nodeAccents[idx * 3 + 1] = tmpColor.g;
    nodeAccents[idx * 3 + 2] = tmpColor.b;
  });

  const aCenterAttr = new InstancedBufferAttribute(nodeCenters, 3);
  const aIntensityAttr = new InstancedBufferAttribute(nodeIntensities, 1);
  nodesGeo.setAttribute('aCenter', aCenterAttr);
  nodesGeo.setAttribute('aUvOffset', new InstancedBufferAttribute(nodeUvOffsets, 2));
  nodesGeo.setAttribute('aIntensity', aIntensityAttr);
  nodesGeo.setAttribute('aAccent', new InstancedBufferAttribute(nodeAccents, 3));

  const nodesMat = new ShaderMaterial({
    vertexShader: nodesVertexShader,
    fragmentShader: nodesFragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uAtlas: { value: atlas.texture as Texture | null },
      uCellSize: { value: 0.25 },
      uSize: { value: ORBIT.nodeSize },
      uHasAtlas: { value: atlas.texture ? 1 : 0 },
      uIntensity: { value: 1 },
      uFogNear: { value: PARTICLES.fogNear },
      uFogFar: { value: PARTICLES.fogFar },
    },
  });
  const nodesMesh = new Mesh(nodesGeo, nodesMat);
  nodesMesh.name = 'NeuralOrbit/TechOrbit/Nodes';
  nodesMesh.frustumCulled = false;
  group.add(nodesMesh);

  // 3. Core-to-node links
  const linkPositions = new Float32Array(count * 2 * 3);
  const linkIntensities = new Float32Array(count * 2);
  const linkT = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    linkT[i * 2] = 0;
    linkT[i * 2 + 1] = 1;
    linkIntensities[i * 2] = ORBIT.lineOpacity.idle;
    linkIntensities[i * 2 + 1] = ORBIT.lineOpacity.idle;
  }
  const linksGeo = new BufferGeometry();
  const linkPosAttr = new BufferAttribute(linkPositions, 3);
  const linkIntAttr = new BufferAttribute(linkIntensities, 1);
  linksGeo.setAttribute('position', linkPosAttr);
  linksGeo.setAttribute('aIntensity', linkIntAttr);
  linksGeo.setAttribute('aT', new BufferAttribute(linkT, 1));

  const linksMat = new ShaderMaterial({
    vertexShader: linesVertexShader,
    fragmentShader: linesFragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new Color(accentColor) },
      uIntensity: { value: 1 },
      uFogNear: { value: PARTICLES.fogNear },
      uFogFar: { value: PARTICLES.fogFar },
    },
  });
  const linksObj = new LineSegments(linksGeo, linksMat);
  linksObj.name = 'NeuralOrbit/TechOrbit/Links';
  linksObj.frustumCulled = false;
  group.add(linksObj);

  // 4. Signal pulses traveling outward along links
  const pulsePositions = new Float32Array(count * 3);
  const pulseIntensities = new Float32Array(count);
  const pulsesGeo = new BufferGeometry();
  const pulsePosAttr = new BufferAttribute(pulsePositions, 3);
  const pulseIntAttr = new BufferAttribute(pulseIntensities, 1);
  pulsesGeo.setAttribute('position', pulsePosAttr);
  pulsesGeo.setAttribute('aIntensity', pulseIntAttr);

  const pulsesMat = new ShaderMaterial({
    vertexShader: pulsesVertexShader,
    fragmentShader: pulsesFragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new Color(accentColor) },
      uSize: { value: ORBIT.pulse.sizePx },
      uPixelRatio: { value: 1 },
      uOpacity: { value: ORBIT.pulse.opacity },
      uIntensity: { value: 1 },
    },
  });
  const pulsesObj = new Points(pulsesGeo, pulsesMat);
  pulsesObj.name = 'NeuralOrbit/TechOrbit/Pulses';
  pulsesObj.frustumCulled = false;
  group.add(pulsesObj);

  let focusedIds: ReadonlySet<string> | null = null;
  let elapsed = 0;

  return {
    object: group,
    setFocus(skillIds) {
      focusedIds = skillIds;
    },
    setPixelRatio(dpr) {
      pulsesMat.uniforms.uPixelRatio.value = dpr;
    },
    update(dt, intensity) {
      elapsed += dt;

      for (let r = 0; r < ORBIT.rings.length; r++) {
        ringAngles[r] += (dt * TWO_PI) / ORBIT.rings[r].periodS;
      }

      for (let i = 0; i < count; i++) {
        const meta = nodeMeta[i];
        const ring = ORBIT.rings[meta.ringIndex];
        const angle = meta.baseAngle + ringAngles[meta.ringIndex];

        scratchPos
          .set(Math.cos(angle) * ring.radius, 0, Math.sin(angle) * ring.radius)
          .applyQuaternion(ringQuats[meta.ringIndex]);

        nodeCenters[i * 3] = scratchPos.x;
        nodeCenters[i * 3 + 1] = scratchPos.y;
        nodeCenters[i * 3 + 2] = scratchPos.z;

        // Core end stays at (0,0,0), outer end tracks node center
        const lineEndOffset = (i * 2 + 1) * 3;
        linkPositions[lineEndOffset] = scratchPos.x;
        linkPositions[lineEndOffset + 1] = scratchPos.y;
        linkPositions[lineEndOffset + 2] = scratchPos.z;

        const isFocused = focusedIds ? focusedIds.has(meta.skillId) : false;
        const targetNodeInt = focusedIds
          ? isFocused
            ? ORBIT.nodeIntensity.focused
            : ORBIT.nodeIntensity.dimmed
          : ORBIT.nodeIntensity.idle;
        const targetLinkInt = focusedIds
          ? isFocused
            ? ORBIT.lineOpacity.focused
            : ORBIT.lineOpacity.dimmed
          : ORBIT.lineOpacity.idle;

        nodeIntensities[i] = MathUtils.damp(
          nodeIntensities[i],
          targetNodeInt,
          ORBIT.focusDampLambda,
          dt
        );
        const dampedLink = MathUtils.damp(
          linkIntensities[i * 2],
          targetLinkInt,
          ORBIT.focusDampLambda,
          dt
        );
        linkIntensities[i * 2] = dampedLink;
        linkIntensities[i * 2 + 1] = dampedLink;

        const pulsePhase = (elapsed / ORBIT.pulse.periodS + i * 0.137) % 1;
        pulsePositions[i * 3] = scratchPos.x * pulsePhase;
        pulsePositions[i * 3 + 1] = scratchPos.y * pulsePhase;
        pulsePositions[i * 3 + 2] = scratchPos.z * pulsePhase;

        pulseIntensities[i] =
          dampedLink > ORBIT.lineOpacity.idle * 0.5 ? Math.min(1, dampedLink / ORBIT.lineOpacity.focused) : 0;
      }

      aCenterAttr.needsUpdate = true;
      aIntensityAttr.needsUpdate = true;
      linkPosAttr.needsUpdate = true;
      linkIntAttr.needsUpdate = true;
      pulsePosAttr.needsUpdate = true;
      pulseIntAttr.needsUpdate = true;

      nodesMat.uniforms.uIntensity.value = intensity;
      linksMat.uniforms.uIntensity.value = intensity;
      pulsesMat.uniforms.uIntensity.value = intensity;
      ringsMat.opacity = ORBIT.ringOpacity * intensity;
    },
    dispose() {
      baseQuad.dispose();
      ringsGeo.dispose();
      ringsMat.dispose();
      nodesGeo.dispose();
      nodesMat.dispose();
      linksGeo.dispose();
      linksMat.dispose();
      pulsesGeo.dispose();
      pulsesMat.dispose();
      atlas.texture?.dispose();
    },
  };
}
