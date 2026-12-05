import { CatmullRomCurve3, MathUtils, Vector3, type Group, type PerspectiveCamera } from 'three';
import { CAMERA, type CameraKeyframe } from './scene.config';

export interface CameraRigModule {
  setAspect: (aspect: number) => void;
  snap: (scrollProgress: number, camera: PerspectiveCamera, coreGroup: Group) => number;
  update: (
    dt: number,
    scrollProgress: number,
    camera: PerspectiveCamera,
    coreGroup: Group
  ) => number;
  dispose: () => void;
}

interface CurvePair {
  readonly posCurve: CatmullRomCurve3;
  readonly targetCurve: CatmullRomCurve3;
  readonly keyframes: readonly CameraKeyframe[];
}

function buildCurvePair(keyframes: readonly CameraKeyframe[]): CurvePair {
  return {
    posCurve: new CatmullRomCurve3(
      keyframes.map((k) => new Vector3(k.position[0], k.position[1], k.position[2]))
    ),
    targetCurve: new CatmullRomCurve3(
      keyframes.map((k) => new Vector3(k.target[0], k.target[1], k.target[2]))
    ),
    keyframes,
  };
}

function sampleIntensity(keyframes: readonly CameraKeyframe[], s: number): number {
  const maxIdx = keyframes.length - 1;
  const clamped = Math.max(0, Math.min(maxIdx, s));
  const i0 = Math.floor(clamped);
  const i1 = Math.min(maxIdx, i0 + 1);
  const frac = clamped - i0;
  return MathUtils.lerp(keyframes[i0].intensity, keyframes[i1].intensity, frac);
}

const scratchCurvePos = new Vector3();
const scratchDesiredPos = new Vector3();
const scratchCurveTarget = new Vector3();

export function createCameraRig(initialAspect: number): CameraRigModule {
  const wide = buildCurvePair(CAMERA.keyframesWide);
  const narrow = buildCurvePair(CAMERA.keyframesNarrow);
  let active: CurvePair = initialAspect >= 1 ? wide : narrow;

  const currentLook = new Vector3();
  const pointer = { x: 0, y: 0 };
  const isCoarsePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  const onPointerMove = (e: PointerEvent) => {
    if (isCoarsePointer || window.innerWidth === 0 || window.innerHeight === 0) return;
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  };

  if (typeof window !== 'undefined' && !isCoarsePointer) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
  }

  let currentIntensity = active.keyframes[0].intensity;

  return {
    setAspect(aspect) {
      active = aspect >= 1 ? wide : narrow;
    },
    snap(scrollProgress, camera, coreGroup) {
      const maxSeg = Math.max(1, active.keyframes.length - 1);
      const t = Math.max(0, Math.min(1, scrollProgress / maxSeg));
      active.posCurve.getPoint(t, scratchCurvePos);
      active.targetCurve.getPoint(t, scratchCurveTarget);

      camera.position.copy(scratchCurvePos);
      currentLook.copy(scratchCurveTarget);
      camera.lookAt(currentLook);
      coreGroup.rotation.set(0, 0, 0);

      currentIntensity = sampleIntensity(active.keyframes, scrollProgress);
      return currentIntensity;
    },
    update(dt, scrollProgress, camera, coreGroup) {
      const maxSeg = Math.max(1, active.keyframes.length - 1);
      const t = Math.max(0, Math.min(1, scrollProgress / maxSeg));

      active.posCurve.getPoint(t, scratchCurvePos);
      active.targetCurve.getPoint(t, scratchCurveTarget);

      scratchDesiredPos.set(
        scratchCurvePos.x + pointer.x * CAMERA.parallaxPos,
        scratchCurvePos.y - pointer.y * CAMERA.parallaxPos,
        scratchCurvePos.z
      );

      camera.position.x = MathUtils.damp(
        camera.position.x,
        scratchDesiredPos.x,
        CAMERA.dampLambda,
        dt
      );
      camera.position.y = MathUtils.damp(
        camera.position.y,
        scratchDesiredPos.y,
        CAMERA.dampLambda,
        dt
      );
      camera.position.z = MathUtils.damp(
        camera.position.z,
        scratchDesiredPos.z,
        CAMERA.dampLambda,
        dt
      );

      currentLook.x = MathUtils.damp(currentLook.x, scratchCurveTarget.x, CAMERA.dampLambda, dt);
      currentLook.y = MathUtils.damp(currentLook.y, scratchCurveTarget.y, CAMERA.dampLambda, dt);
      currentLook.z = MathUtils.damp(currentLook.z, scratchCurveTarget.z, CAMERA.dampLambda, dt);
      camera.lookAt(currentLook);

      const targetTiltX = MathUtils.clamp(
        pointer.y * CAMERA.parallaxMaxRad * 2,
        -CAMERA.parallaxMaxRad,
        CAMERA.parallaxMaxRad
      );
      const targetTiltY = MathUtils.clamp(
        pointer.x * CAMERA.parallaxMaxRad * 2,
        -CAMERA.parallaxMaxRad,
        CAMERA.parallaxMaxRad
      );

      coreGroup.rotation.x = MathUtils.damp(
        coreGroup.rotation.x,
        targetTiltX,
        CAMERA.dampLambda,
        dt
      );
      coreGroup.rotation.y = MathUtils.damp(
        coreGroup.rotation.y,
        targetTiltY,
        CAMERA.dampLambda,
        dt
      );

      const desiredIntensity = sampleIntensity(active.keyframes, scrollProgress);
      currentIntensity = MathUtils.damp(currentIntensity, desiredIntensity, CAMERA.dampLambda, dt);
      return currentIntensity;
    },
    dispose() {
      if (typeof window !== 'undefined' && !isCoarsePointer) {
        window.removeEventListener('pointermove', onPointerMove);
      }
    },
  };
}
