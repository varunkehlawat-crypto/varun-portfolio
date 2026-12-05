import {
  AdditiveBlending,
  Color,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  WireframeGeometry,
  type PerspectiveCamera,
} from 'three';
import { CORE } from './scene.config';
import { coreFragmentShader, coreVertexShader } from './shaders/core';
import { glowFragmentShader, glowVertexShader } from './shaders/glow';

export interface CoreOptions {
  accentColor: string;
  secondaryColor: string;
}

export interface CoreModule {
  readonly object: Group;
  update: (dt: number, camera: PerspectiveCamera, intensity: number, entranceScale: number) => void;
  dispose: () => void;
}

const TWO_PI = Math.PI * 2;
const scratchQuat = new Quaternion();

export function createCore({ accentColor, secondaryColor }: CoreOptions): CoreModule {
  const group = new Group();
  group.name = 'NeuralOrbit/Core';

  const sphereGeo = new IcosahedronGeometry(CORE.radius, CORE.detail);
  const sphereMat = new ShaderMaterial({
    vertexShader: coreVertexShader,
    fragmentShader: coreFragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColorA: { value: new Color(accentColor) },
      uColorB: { value: new Color(secondaryColor) },
      uFresnelPower: { value: CORE.fresnelPower },
      uInnerAlpha: { value: CORE.innerAlpha },
      uRimAlpha: { value: CORE.rimAlpha },
      uIntensity: { value: 1 },
    },
  });
  const sphereMesh = new Mesh(sphereGeo, sphereMat);
  sphereMesh.name = 'NeuralOrbit/Core/Sphere';
  group.add(sphereMesh);

  const shellSourceGeo = new IcosahedronGeometry(CORE.shellRadius, CORE.shellDetail);
  const shellWireGeo = new WireframeGeometry(shellSourceGeo);
  shellSourceGeo.dispose();
  const shellMat = new LineBasicMaterial({
    color: new Color(accentColor),
    transparent: true,
    opacity: CORE.shellOpacity,
    fog: true,
  });
  const shellLines = new LineSegments(shellWireGeo, shellMat);
  shellLines.name = 'NeuralOrbit/Core/Shell';
  group.add(shellLines);

  const glowGeo = new PlaneGeometry(CORE.glowSize, CORE.glowSize);
  const glowMat = new ShaderMaterial({
    vertexShader: glowVertexShader,
    fragmentShader: glowFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uColor: { value: new Color(accentColor) },
      uIntensity: { value: CORE.glowIntensity },
    },
  });
  const glowMesh = new Mesh(glowGeo, glowMat);
  glowMesh.name = 'NeuralOrbit/Core/Glow';
  group.add(glowMesh);

  let elapsed = 0;

  return {
    object: group,
    update(dt, camera, intensity, entranceScale) {
      elapsed += dt;

      shellLines.rotation.y += (dt * TWO_PI) / CORE.shellPeriodS;

      const breathe =
        1 + Math.sin((elapsed * TWO_PI) / CORE.breathePeriodS) * CORE.breatheAmount;
      group.scale.setScalar(breathe * entranceScale);

      // Cancel parent group tilt so the radial glow plane always faces the camera cleanly
      scratchQuat.copy(group.quaternion).invert().multiply(camera.quaternion);
      glowMesh.quaternion.copy(scratchQuat);

      sphereMat.uniforms.uIntensity.value = intensity;
      glowMat.uniforms.uIntensity.value = CORE.glowIntensity * intensity;
      shellMat.opacity = CORE.shellOpacity * intensity;
    },
    dispose() {
      sphereGeo.dispose();
      sphereMat.dispose();
      shellWireGeo.dispose();
      shellMat.dispose();
      glowGeo.dispose();
      glowMat.dispose();
    },
  };
}
