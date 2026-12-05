'use client';

import { useEffect, useRef, useState } from 'react';

interface ThreeSceneProps {
  className?: string;
}

/**
 * Hero 3D scene with dynamic Three.js imports and automatic lightweight fallback
 * for mobile viewports, low-power devices, prefers-reduced-motion, or missing WebGL.
 */
export default function ThreeScene({ className }: ThreeSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmallScreen = window.innerWidth < 768;
    const isLowPower =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 2;

    if (reduceMotion || isSmallScreen || isLowPower) {
      setUseFallback(true);
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    async function initThree() {
      try {
        const [
          THREE,
          { OrbitControls },
          { EffectComposer },
          { RenderPass },
          { UnrealBloomPass },
          { OutputPass },
        ] = await Promise.all([
          import('three'),
          import('three/examples/jsm/controls/OrbitControls.js'),
          import('three/examples/jsm/postprocessing/EffectComposer.js'),
          import('three/examples/jsm/postprocessing/RenderPass.js'),
          import('three/examples/jsm/postprocessing/UnrealBloomPass.js'),
          import('three/examples/jsm/postprocessing/OutputPass.js'),
        ]);

        if (cancelled || !mount) return;

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: false,
          powerPreference: 'default',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setSize(mount.clientWidth, mount.clientHeight);
        renderer.setClearColor(0x070a14, 1);
        mount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x070a14, 0.11);

        const camera = new THREE.PerspectiveCamera(
          52,
          mount.clientWidth / Math.max(1, mount.clientHeight),
          0.1,
          100
        );
        camera.position.set(0, 0, 4.4);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableZoom = false;
        controls.enablePan = false;
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.rotateSpeed = 0.6;
        controls.minPolarAngle = Math.PI * 0.28;
        controls.maxPolarAngle = Math.PI * 0.72;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.9;

        const group = new THREE.Group();
        scene.add(group);

        const geo = new THREE.IcosahedronGeometry(1.25, 1);
        const wireGeo = new THREE.WireframeGeometry(geo);
        const wireMat = new THREE.LineBasicMaterial({
          color: 0x35e4ff,
          transparent: true,
          opacity: 0.55,
        });
        group.add(new THREE.LineSegments(wireGeo, wireMat));

        const nodesMat = new THREE.PointsMaterial({
          color: 0xa277ff,
          size: 0.085,
          sizeAttenuation: true,
        });
        group.add(new THREE.Points(geo, nodesMat));

        const coreGeo = new THREE.IcosahedronGeometry(1.1, 1);
        const coreMat = new THREE.MeshBasicMaterial({
          color: 0x0e1b3a,
          transparent: true,
          opacity: 0.5,
        });
        group.add(new THREE.Mesh(coreGeo, coreMat));

        const haloGeo = new THREE.IcosahedronGeometry(1.6, 1);
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0x112233,
          transparent: true,
          opacity: 0.12,
          wireframe: true,
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        group.add(halo);

        const STAR_COUNT = 1200;
        const sGeo = new THREE.BufferGeometry();
        const pos = new Float32Array(STAR_COUNT * 3);
        const col = new Float32Array(STAR_COUNT * 3);
        const cA = new THREE.Color(0x35e4ff);
        const cB = new THREE.Color(0xa277ff);
        const cW = new THREE.Color(0xdfe8ff);

        for (let i = 0; i < STAR_COUNT; i++) {
          const r = THREE.MathUtils.randFloat(6, 26);
          const t = Math.random() * Math.PI * 2;
          const ph = Math.acos(2 * Math.random() - 1);
          pos[i * 3] = r * Math.sin(ph) * Math.cos(t);
          pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(t);
          pos[i * 3 + 2] = r * Math.cos(ph);

          const c = Math.random() < 0.5 ? cW : Math.random() < 0.5 ? cA : cB;
          col[i * 3] = c.r;
          col[i * 3 + 1] = c.g;
          col[i * 3 + 2] = c.b;
        }
        sGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        sGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));

        const starsMat = new THREE.PointsMaterial({
          size: 0.06,
          sizeAttenuation: true,
          vertexColors: true,
          transparent: true,
          opacity: 0.9,
        });
        const stars = new THREE.Points(sGeo, starsMat);
        scene.add(stars);

        const composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        const bloom = new UnrealBloomPass(
          new THREE.Vector2(mount.clientWidth, mount.clientHeight),
          0.85,
          0.5,
          0.2
        );
        composer.addPass(bloom);
        composer.addPass(new OutputPass());

        const mouse = { x: 0, y: 0 };
        const onMouse = (e: MouseEvent) => {
          mouse.x = e.clientX / window.innerWidth - 0.5;
          mouse.y = e.clientY / window.innerHeight - 0.5;
        };
        window.addEventListener('pointermove', onMouse, { passive: true });

        let scrollN = 0;
        const onScroll = () => {
          scrollN =
            window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
        };
        window.addEventListener('scroll', onScroll, { passive: true });

        const onResize = () => {
          if (!mount) return;
          camera.aspect = mount.clientWidth / Math.max(1, mount.clientHeight);
          camera.updateProjectionMatrix();
          renderer.setSize(mount.clientWidth, mount.clientHeight);
          composer.setSize(mount.clientWidth, mount.clientHeight);
        };
        window.addEventListener('resize', onResize);

        const clock = new THREE.Clock();
        let animId = 0;
        let running = true;

        const onVisibility = () => {
          running = !document.hidden;
          if (running) tick();
        };
        document.addEventListener('visibilitychange', onVisibility);

        const tick = () => {
          if (!running || cancelled) return;
          animId = requestAnimationFrame(tick);
          const t = clock.getElapsedTime();

          group.rotation.y += 0.0016 + scrollN * 0.005;
          group.rotation.x = Math.sin(t * 0.25) * 0.14 + mouse.y * 0.3;
          group.rotation.z = mouse.x * 0.1;
          group.position.y = Math.sin(t * 0.5) * 0.06 - scrollN * 0.5;
          group.scale.setScalar(1 - scrollN * 0.16);
          halo.rotation.y -= 0.002;
          stars.rotation.y = t * 0.01 + mouse.x * 0.06;
          stars.rotation.x = mouse.y * 0.05;
          bloom.strength = 0.85 + Math.sin(t * 0.8) * 0.1;

          controls.update();
          composer.render();
        };
        tick();

        cleanup = () => {
          cancelAnimationFrame(animId);
          window.removeEventListener('pointermove', onMouse);
          window.removeEventListener('scroll', onScroll);
          window.removeEventListener('resize', onResize);
          document.removeEventListener('visibilitychange', onVisibility);
          controls.dispose();
          geo.dispose();
          wireGeo.dispose();
          wireMat.dispose();
          nodesMat.dispose();
          coreGeo.dispose();
          coreMat.dispose();
          haloGeo.dispose();
          haloMat.dispose();
          sGeo.dispose();
          starsMat.dispose();
          composer.dispose();
          renderer.dispose();
          if (mount.contains(renderer.domElement)) {
            mount.removeChild(renderer.domElement);
          }
        };
      } catch {
        if (!cancelled) setUseFallback(true);
      }
    }

    initThree();

    return () => {
      cancelled = true;
      if (cleanup) cleanup();
    };
  }, []);

  if (useFallback) {
    return (
      <div
        className={className}
        aria-hidden="true"
        style={{
          width: '100%',
          height: '100%',
          background:
            'radial-gradient(circle at 50% 42%, rgba(53,228,255,0.16) 0%, rgba(162,119,255,0.10) 32%, rgba(7,10,20,1) 72%)',
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className={className}
      aria-hidden="true"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
