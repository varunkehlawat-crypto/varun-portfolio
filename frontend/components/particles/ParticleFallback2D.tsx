'use client';

import { useEffect, useRef } from 'react';
import { COLORS } from '@/src/config/particleScene.config';

interface ParticleFallback2DProps {
  reducedMotion: boolean;
}

interface EmberDot {
  angle: number;
  radius: number;
  size: number;
  speed: number;
  isEmber: boolean;
}

/**
 * Lightweight 2D Canvas ember particle fallback when WebGL is unavailable or context is lost.
 */
export function ParticleFallback2D({ reducedMotion }: ParticleFallback2DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = 90;
    const dots: EmberDot[] = Array.from({ length: count }, (_, i) => {
      const seed = ((i * 2654435761) >>> 0) / 4294967296;
      return {
        angle: seed * Math.PI * 2,
        radius: 0.25 + ((i * 7) % 19) / 22,
        size: 1.2 + seed * 1.8,
        speed: (0.04 + seed * 0.08) * (i % 2 === 0 ? 1 : -1),
        isEmber: i % 2 === 0,
      };
    });

    let rafId = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w >= 768 ? w * 0.72 : w * 0.5;
      const cy = w >= 768 ? h * 0.48 : h * 0.72;
      const scale = Math.min(w, h) * 0.24;

      for (const dot of dots) {
        if (!reducedMotion) {
          dot.angle += dot.speed * dt;
        }
        const x = cx + Math.cos(dot.angle) * dot.radius * scale;
        const y = cy + Math.sin(dot.angle) * dot.radius * scale;
        ctx.beginPath();
        ctx.arc(x, y, dot.size, 0, Math.PI * 2);
        ctx.fillStyle = dot.isEmber ? 'rgba(232, 85, 46, 0.75)' : 'rgba(244, 241, 234, 0.4)';
        ctx.fill();
      }

      if (!reducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onVisibility = () => {
      if (!reducedMotion && !document.hidden && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    };

    const onResize = () => {
      draw(performance.now());
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize, { passive: true });
    draw(performance.now());

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      tabIndex={-1}
      className="fixed inset-0 z-0 w-full h-full pointer-events-none"
    />
  );
}
