'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Pin, PinOff, RotateCcw } from 'lucide-react';
import type { CmsProject, CmsSkill } from '@/backend/lib/portfolio-types';
import { TechIcon } from '@/frontend/components/TechIcon';
import { useReducedMotion } from '@/frontend/hooks/useReducedMotion';

/**
 * Centralized tuning config for the 3D Diagonal Smoked Frosted-Glass Wave.
 */
export const GLASS_WAVE_CONFIG = {
  perspectivePx: 1400,
  cardWidthDesktopPx: 268,
  cardHeightDesktopPx: 214,
  cardWidthMobilePx: 196,
  cardHeightMobilePx: 162,
  baseRotateYDeg: -48,
  peakRotateYDeg: -30,
  pinnedRotateYDeg: -10,
  baseRotateXDeg: 6,
  baseRotateZDeg: -4,
  liftHeightDesktopPx: 86,
  liftHeightMobilePx: 44,
  peakTranslateZPx: 42,
  pinnedTranslateZPx: 72,
  gaussianSpread: 1.45,
  idleSweepDurationMs: 5000,
  lerpLambda: 7.5,
  glassBlurPx: 12,
  glassSaturatePct: 145,
  glassTopOpacity: 0.88,
  glassBottomOpacity: 0.96,
  blurInfluenceThreshold: 0.28,
};

type DomainCategory = 'FRONTEND' | 'BACKEND' | 'DATABASE' | 'TOOLS';
type FilterMode = 'all' | 'primary' | 'familiar';

const DOMAIN_MAP: Record<string, DomainCategory> = {
  react: 'FRONTEND',
  nextjs: 'FRONTEND',
  'next.js': 'FRONTEND',
  typescript: 'FRONTEND',
  javascript: 'FRONTEND',
  tailwind: 'FRONTEND',
  'tailwind css': 'FRONTEND',
  vite: 'FRONTEND',
  threejs: 'FRONTEND',
  'three.js': 'FRONTEND',
  nodejs: 'BACKEND',
  'node.js': 'BACKEND',
  express: 'BACKEND',
  python: 'BACKEND',
  mongodb: 'DATABASE',
  postgresql: 'DATABASE',
  supabase: 'DATABASE',
  git: 'TOOLS',
};

const GLASS_TINTS = [
  `linear-gradient(145deg, rgba(30, 28, 26, ${GLASS_WAVE_CONFIG.glassTopOpacity}) 0%, rgba(18, 16, 15, 0.92) 52%, rgba(9, 8, 8, ${GLASS_WAVE_CONFIG.glassBottomOpacity}) 100%)`,
  `linear-gradient(145deg, rgba(34, 29, 25, ${GLASS_WAVE_CONFIG.glassTopOpacity}) 0%, rgba(21, 17, 15, 0.93) 52%, rgba(10, 9, 8, ${GLASS_WAVE_CONFIG.glassBottomOpacity}) 100%)`,
  `linear-gradient(145deg, rgba(26, 28, 32, ${GLASS_WAVE_CONFIG.glassTopOpacity}) 0%, rgba(15, 16, 19, 0.93) 52%, rgba(8, 9, 11, ${GLASS_WAVE_CONFIG.glassBottomOpacity + 0.01}) 100%)`,
];

function getSkillDomain(skill: CmsSkill): DomainCategory {
  const k = skill.iconKey.toLowerCase().trim();
  const n = skill.name.toLowerCase().trim();
  return DOMAIN_MAP[k] ?? DOMAIN_MAP[n] ?? 'TOOLS';
}

function getMatchedProjects(skill: CmsSkill, projects: CmsProject[]): CmsProject[] {
  const needle = skill.name.toLowerCase().trim();
  const keyNeedle = skill.iconKey.toLowerCase().trim();
  return projects.filter((p) =>
    p.techStack.some((t) => {
      const lower = t.toLowerCase().trim();
      return lower === needle || lower === keyNeedle || lower.includes(needle);
    }),
  );
}

interface TechStackGlassWave3DProps {
  skills: CmsSkill[];
  projects: CmsProject[];
}

export function TechStackGlassWave3D({ skills, projects }: TechStackGlassWave3DProps) {
  const reducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<FilterMode>('all');
  const [pinnedIndex, setPinnedIndex] = useState<number | null>(null);
  const [readoutIndex, setReadoutIndex] = useState<number>(0);
  const [stageWidth, setStageWidth] = useState<number>(1152);
  const [isDesktop, setIsDesktop] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const glassSurfaceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sheenRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rimGlowRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Mutable animation state inside refs so RAF loop executes at 60 FPS with 0 React re-renders
  const animRef = useRef({
    waveCenter: 0,
    targetCenter: 0,
    mode: 'idle' as 'idle' | 'scrub' | 'pinned' | 'keyboard',
    idlePhase: -Math.PI / 2,
    inView: true,
    pinnedIdx: null as number | null,
    readoutIdx: 0,
  });

  const visibleSkills = useMemo(() => {
    if (filter === 'primary') return skills.filter((s) => s.category === 'primary');
    if (filter === 'familiar') return skills.filter((s) => s.category === 'familiar');
    return skills;
  }, [skills, filter]);

  const primaryCount = useMemo(
    () => skills.filter((s) => s.category === 'primary').length,
    [skills],
  );
  const familiarCount = useMemo(
    () => skills.filter((s) => s.category === 'familiar').length,
    [skills],
  );

  // Sync pinnedIndex into animRef cleanly
  useEffect(() => {
    animRef.current.pinnedIdx = pinnedIndex;
    if (pinnedIndex !== null) {
      animRef.current.mode = 'pinned';
      animRef.current.targetCenter = pinnedIndex;
      animRef.current.readoutIdx = pinnedIndex;
      setReadoutIndex(pinnedIndex);
    } else if (animRef.current.mode === 'pinned') {
      const n = Math.max(2, visibleSkills.length);
      const ratio = Math.max(0, Math.min(1, animRef.current.waveCenter / (n - 1)));
      animRef.current.idlePhase = Math.asin(ratio * 2 - 1);
      animRef.current.mode = 'idle';
    }
  }, [pinnedIndex, visibleSkills.length]);

  // Measure stage dimensions safely via ResizeObserver
  useEffect(() => {
    setMounted(true);
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      setStageWidth(el.clientWidth || 1152);
      setIsDesktop(window.innerWidth >= 1024);
    };
    measure();

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Reset wave cleanly on filter change
  const handleFilterChange = (next: FilterMode) => {
    setFilter(next);
    setPinnedIndex(null);
    animRef.current.pinnedIdx = null;
    animRef.current.mode = 'idle';
    animRef.current.waveCenter = 0;
    animRef.current.targetCenter = 0;
    animRef.current.idlePhase = -Math.PI / 2;
    animRef.current.readoutIdx = 0;
    setReadoutIndex(0);
  };

  // Global Escape handler when a glass card is pinned
  useEffect(() => {
    if (pinnedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinnedIndex(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pinnedIndex]);

  // Precompute diagonal geometry per visible card
  const geometry = useMemo(() => {
    const n = visibleSkills.length;
    const desktop = isDesktop;
    const cardW = desktop
      ? GLASS_WAVE_CONFIG.cardWidthDesktopPx
      : GLASS_WAVE_CONFIG.cardWidthMobilePx;
    const cardH = desktop
      ? GLASS_WAVE_CONFIG.cardHeightDesktopPx
      : GLASS_WAVE_CONFIG.cardHeightMobilePx;

    const maxSpanX = desktop
      ? Math.max(180, stageWidth - 280)
      : Math.max(100, stageWidth - 170);
    const idealStepX = desktop ? (n <= 5 ? 120 : 64) : n <= 5 ? 56 : 15;
    const spanX = n > 1 ? Math.min(maxSpanX, (n - 1) * idealStepX) : 0;
    const maxSpanY = desktop ? 96 : 40;
    const spanY = n > 1 ? Math.min(maxSpanY, (n - 1) * (desktop ? 7.5 : 3.5)) : 0;
    const baseShiftY = desktop ? 52 : 20;

    const coords = visibleSkills.map((_, idx) => {
      const norm = n > 1 ? idx / (n - 1) - 0.5 : 0;
      return {
        x: norm * spanX,
        y: norm * spanY + baseShiftY,
      };
    });

    return { n, desktop, cardW, cardH, spanX, coords };
  }, [visibleSkills, isDesktop, stageWidth]);

  // Apply transforms purely via DOM refs (zero React allocations or state updates per frame)
  const paintFrame = useCallback(
    (center: number, pinned: number | null) => {
      const { n, desktop, coords } = geometry;
      const spread = GLASS_WAVE_CONFIG.gaussianSpread;
      const liftMax = desktop
        ? GLASS_WAVE_CONFIG.liftHeightDesktopPx
        : GLASS_WAVE_CONFIG.liftHeightMobilePx;

      for (let i = 0; i < n; i++) {
        const cardEl = cardRefs.current[i];
        const surfaceEl = glassSurfaceRefs.current[i];
        const sheenEl = sheenRefs.current[i];
        const glowEl = rimGlowRefs.current[i];
        const pos = coords[i];
        if (!cardEl || !pos) continue;

        const isPinned = pinned === i;
        const dist = i - center;
        const influence = Math.exp(-(dist * dist) / (2 * spread * spread));

        const lift = isPinned ? liftMax * 1.04 : influence * liftMax;
        const zOffset = isPinned
          ? GLASS_WAVE_CONFIG.pinnedTranslateZPx
          : influence * GLASS_WAVE_CONFIG.peakTranslateZPx;
        const rotY = isPinned
          ? GLASS_WAVE_CONFIG.pinnedRotateYDeg
          : GLASS_WAVE_CONFIG.baseRotateYDeg +
            influence *
              (GLASS_WAVE_CONFIG.peakRotateYDeg - GLASS_WAVE_CONFIG.baseRotateYDeg);
        const rotX = isPinned ? 2 : GLASS_WAVE_CONFIG.baseRotateXDeg * (1 - influence * 0.4);
        const rotZ = isPinned ? 0 : GLASS_WAVE_CONFIG.baseRotateZDeg * (1 - influence * 0.5);

        cardEl.style.transform = `perspective(${GLASS_WAVE_CONFIG.perspectivePx}px) translate3d(${pos.x.toFixed(1)}px, ${(pos.y - lift).toFixed(1)}px, ${zOffset.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
        cardEl.style.zIndex = String(isPinned ? 60 : 10 + i);

        // Apply backdrop-filter ONLY to cards near the wave peak on desktop to guarantee 60 FPS
        if (surfaceEl) {
          if (desktop && (isPinned || influence >= GLASS_WAVE_CONFIG.blurInfluenceThreshold)) {
            const blurPx = isPinned
              ? GLASS_WAVE_CONFIG.glassBlurPx
              : Math.round(GLASS_WAVE_CONFIG.glassBlurPx * Math.min(1, influence + 0.25));
            surfaceEl.style.backdropFilter = `blur(${blurPx}px) saturate(${GLASS_WAVE_CONFIG.glassSaturatePct}%)`;
          } else {
            surfaceEl.style.backdropFilter = 'none';
          }
        }

        if (sheenEl) {
          sheenEl.style.opacity = (isPinned ? 0.95 : 0.22 + influence * 0.65).toFixed(2);
        }
        if (glowEl) {
          glowEl.style.opacity = (isPinned ? 1 : Math.max(0, (influence - 0.35) * 1.5)).toFixed(2);
        }
      }
    },
    [geometry],
  );

  // Single requestAnimationFrame loop (pauses cleanly when offscreen, tab hidden, or reduced-motion)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              animRef.current.inView = Boolean(entry?.isIntersecting);
            },
            { threshold: 0.02 },
          )
        : null;
    io?.observe(el);

    if (reducedMotion) {
      const staticCenter = animRef.current.pinnedIdx ?? animRef.current.readoutIdx;
      paintFrame(staticCenter, animRef.current.pinnedIdx);
      return () => io?.disconnect();
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const state = animRef.current;
      const n = geometry.n;

      if (state.inView && !document.hidden && n > 0) {
        if (state.mode === 'idle' && n > 1) {
          state.idlePhase += (dt / (GLASS_WAVE_CONFIG.idleSweepDurationMs / 1000)) * Math.PI;
          const pingPong = (Math.sin(state.idlePhase) + 1) * 0.5;
          state.targetCenter = pingPong * (n - 1);
        } else if (state.mode === 'pinned' && state.pinnedIdx !== null) {
          state.targetCenter = state.pinnedIdx;
        }

        const lerpAlpha = 1 - Math.exp(-GLASS_WAVE_CONFIG.lerpLambda * dt);
        state.waveCenter += (state.targetCenter - state.waveCenter) * lerpAlpha;

        const nearestIdx = Math.max(0, Math.min(n - 1, Math.round(state.waveCenter)));
        if (state.pinnedIdx === null && nearestIdx !== state.readoutIdx) {
          state.readoutIdx = nearestIdx;
          setReadoutIndex(nearestIdx);
        }

        paintFrame(state.waveCenter, state.pinnedIdx);
      }

      rafId = requestAnimationFrame(tick);
    };

    paintFrame(animRef.current.waveCenter, animRef.current.pinnedIdx);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io?.disconnect();
    };
  }, [geometry, paintFrame, reducedMotion]);

  const scrubFromClientX = useCallback(
    (clientX: number) => {
      const el = stageRef.current;
      const n = visibleSkills.length;
      if (!el || n <= 1 || animRef.current.pinnedIdx !== null) return;

      const rect = el.getBoundingClientRect();
      const stageCenterX = rect.left + rect.width / 2;
      const halfSpan = Math.max(80, geometry.spanX / 2);
      const norm = Math.max(-1, Math.min(1, (clientX - stageCenterX) / halfSpan));
      const idxFloat = ((norm + 1) / 2) * (n - 1);

      animRef.current.mode = 'scrub';
      animRef.current.targetCenter = idxFloat;

      if (reducedMotion) {
        const snapped = Math.round(idxFloat);
        animRef.current.waveCenter = snapped;
        animRef.current.readoutIdx = snapped;
        setReadoutIndex(snapped);
        paintFrame(snapped, null);
      }
    },
    [geometry.spanX, paintFrame, reducedMotion, visibleSkills.length],
  );

  const handleStageLeave = () => {
    if (animRef.current.pinnedIdx !== null) return;
    const n = visibleSkills.length;
    if (n > 1) {
      const ratio = Math.max(0, Math.min(1, animRef.current.waveCenter / (n - 1)));
      animRef.current.idlePhase = Math.asin(ratio * 2 - 1);
    }
    animRef.current.mode = 'idle';
  };

  const handleDeckKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const n = visibleSkills.length;
    if (!n) return;
    const current = animRef.current.pinnedIdx ?? animRef.current.readoutIdx;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (current + 1) % n;
      setPinnedIndex(null);
      animRef.current.mode = 'keyboard';
      animRef.current.targetCenter = next;
      animRef.current.readoutIdx = next;
      setReadoutIndex(next);
      if (reducedMotion) {
        animRef.current.waveCenter = next;
        paintFrame(next, null);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (current - 1 + n) % n;
      setPinnedIndex(null);
      animRef.current.mode = 'keyboard';
      animRef.current.targetCenter = prev;
      animRef.current.readoutIdx = prev;
      setReadoutIndex(prev);
      if (reducedMotion) {
        animRef.current.waveCenter = prev;
        paintFrame(prev, null);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setPinnedIndex(null);
    }
  };

  const safeActiveIdx = Math.min(
    visibleSkills.length - 1,
    Math.max(0, pinnedIndex ?? readoutIndex),
  );
  const activeSkill = visibleSkills[safeActiveIdx] ?? visibleSkills[0];
  const matchedProjects = activeSkill ? getMatchedProjects(activeSkill, projects) : [];
  const activeDomain = activeSkill ? getSkillDomain(activeSkill) : 'TOOLS';

  return (
    <div className="space-y-8">
      {/* Filter Pills + Pin Reset Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter technologies">
          {([
            { id: 'all' as FilterMode, label: `All (${skills.length})` },
            { id: 'primary' as FilterMode, label: `Primary (${primaryCount})` },
            { id: 'familiar' as FilterMode, label: `Familiar (${familiarCount})` },
          ]).map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => handleFilterChange(pill.id)}
                aria-pressed={active}
                className={`min-h-[44px] px-4 rounded-full font-mono text-xs uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? 'bg-[#E8552E] text-[#070707] font-semibold'
                    : 'glass-card text-[#D6D0C6] hover:border-[#E8552E]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          {pinnedIndex !== null ? (
            <button
              type="button"
              onClick={() => setPinnedIndex(null)}
              className="min-h-[44px] px-4 rounded-full glass-card text-xs font-mono uppercase tracking-[0.12em] text-[#FF7849] hover:border-[#E8552E] inline-flex items-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Resume Wave</span>
            </button>
          ) : (
            <span className="font-mono text-[11px] text-[#8E8880]">
              Hover or drag across panes · Click card to inspect
            </span>
          )}
        </div>
      </div>

      {/* 3D Diagonal Frosted-Glass Stage */}
      <div
        ref={stageRef}
        data-testid="glass-wave-stage"
        tabIndex={0}
        role="list"
        aria-label="Interactive 3D smoked frosted-glass tech stack"
        onKeyDown={handleDeckKeyDown}
        onPointerMove={(e) => scrubFromClientX(e.clientX)}
        onPointerLeave={handleStageLeave}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) scrubFromClientX(t.clientX);
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) scrubFromClientX(t.clientX);
        }}
        className="relative w-full h-[340px] lg:h-[490px] rounded-3xl overflow-hidden bg-[#070707]/85 border border-white/[0.08] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8552E] touch-pan-y select-none"
      >
        {/* Subtle diffused warm ember / ivory backlight behind the diagonal stack for optical glass refraction */}
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 52% 48% at 52% 52%, rgba(232, 85, 46, 0.2) 0%, rgba(244, 241, 234, 0.08) 38%, transparent 72%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-12 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-transparent via-white/[0.09] to-transparent -rotate-6"
          aria-hidden="true"
        />

        {/* Diagonal Card Plates (NO backdrop-filter on parent wrapper) */}
        <div className="relative w-full h-full">
          {visibleSkills.map((skill, index) => {
            const isPinned = pinnedIndex === index;
            const domain = getSkillDomain(skill);
            const isPrimary = skill.category === 'primary';
            const cardW = mounted ? geometry.cardW : GLASS_WAVE_CONFIG.cardWidthDesktopPx;
            const cardH = mounted ? geometry.cardH : GLASS_WAVE_CONFIG.cardHeightDesktopPx;

            return (
              <div
                key={skill.id}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                role="listitem"
                data-testid={`glass-card-${index}`}
                data-pinned={isPinned ? 'true' : 'false'}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: `${cardW}px`,
                  height: `${cardH}px`,
                  marginLeft: `${-cardW / 2}px`,
                  marginTop: `${-cardH / 2}px`,
                  willChange: 'transform',
                }}
              >
                <button
                  type="button"
                  onClick={() => setPinnedIndex(isPinned ? null : index)}
                  aria-pressed={isPinned}
                  aria-label={`${skill.name} (${skill.category}, ${domain}) — ${
                    isPinned ? 'unpin glass pane' : 'inspect glass pane'
                  }`}
                  className="w-full h-full text-left rounded-[22px] relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8552E]"
                >
                  {/* Inner Smoked Frosted-Glass Hardware Slab (selective blur applied by RAF loop) */}
                  <div
                    ref={(el) => {
                      glassSurfaceRefs.current[index] = el;
                    }}
                    className="relative w-full h-full rounded-[22px] overflow-hidden flex flex-col justify-between p-3.5 lg:p-4 border-t-[1.5px] border-l-[1.5px] border-[rgba(244,241,234,0.34)] border-r border-b border-[rgba(255,255,255,0.08)]"
                    style={{
                      background: GLASS_TINTS[index % GLASS_TINTS.length],
                      boxShadow:
                        '0 26px 56px rgba(0, 0, 0, 0.78), inset 0 1px 1px rgba(255, 255, 255, 0.28)',
                    }}
                  >
                    {/* Subtle Micro-Dot Optical Glass Grain */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          'radial-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px)',
                        backgroundSize: '14px 14px',
                      }}
                    />

                    {/* Diagonal Internal Light-Reflection Streak */}
                    <div
                      ref={(el) => {
                        sheenRefs.current[index] = el;
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                      style={{
                        opacity: 0.35,
                        background:
                          'linear-gradient(132deg, rgba(255, 255, 255, 0.14) 0%, rgba(244, 241, 234, 0.05) 26%, transparent 56%)',
                      }}
                    />

                    {/* Subtle Ember Catchlight Rim when at Peak or Pinned */}
                    <div
                      ref={(el) => {
                        rimGlowRefs.current[index] = el;
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-[22px] border border-[#E8552E]/75 shadow-[inset_0_0_26px_rgba(232,85,46,0.24)]"
                      style={{ opacity: 0 }}
                    />

                    {/* Subtle Oversized Watermark Icon */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-3 -right-3 opacity-[0.06]"
                    >
                      <TechIcon
                        iconKey={skill.iconKey}
                        color={isPrimary ? '#FF7849' : '#F4F1EA'}
                        className="w-20 h-20 lg:w-24 lg:h-24"
                      />
                    </div>

                    {/* Top Row: Frosted Icon Squircle + Editorial Serif Name + Mono Index */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 lg:w-11 lg:h-11 rounded-xl lg:rounded-2xl bg-gradient-to-br from-white/[0.14] to-white/[0.03] border border-white/[0.22] flex items-center justify-center flex-shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                          <TechIcon
                            iconKey={skill.iconKey}
                            color={isPrimary ? '#FF7849' : '#F4F1EA'}
                            className="w-4 h-4 lg:w-5 lg:h-5"
                          />
                        </div>
                        <span className="font-serif text-lg lg:text-2xl tracking-[-0.01em] text-[#F4F1EA] leading-none truncate">
                          {skill.name}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-white/45 flex-shrink-0">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Center Section: Frosted Status Pill + Concise Evidence Snippet */}
                    <div className="relative z-10 flex flex-col gap-1.5 my-auto py-1">
                      <div className="inline-flex items-center gap-1.5 self-start px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.14]">
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 rounded-full ${
                            isPrimary
                              ? 'bg-[#FF7849] shadow-[0_0_8px_rgba(255,120,73,0.9)]'
                              : 'bg-[#F4F1EA]/70'
                          }`}
                        />
                        <span
                          className={`font-mono text-[9px] lg:text-[10px] uppercase tracking-[0.18em] ${
                            isPrimary ? 'text-[#FF7849]' : 'text-[#D6D0C6]'
                          }`}
                        >
                          {skill.category}
                        </span>
                      </div>
                      <p className="font-sans text-[10px] lg:text-[11px] leading-snug text-[#D6D0C6]/85 line-clamp-2">
                        {skill.evidence}
                      </p>
                    </div>

                    {/* Bottom Footer: Hairline Separator + Domain & Pinned Indicator */}
                    <div className="relative z-10 border-t border-white/[0.09] pt-2 flex items-center justify-between font-mono text-[9px] lg:text-[10px] uppercase tracking-[0.16em] text-[#B8B2A8]">
                      <span>{domain}</span>
                      {isPinned ? (
                        <span className="text-[#FF7849] font-semibold">Pinned</span>
                      ) : (
                        <span className="text-white/35">Glass</span>
                      )}
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Frosted-Glass Active Tech Readout Panel */}
      {activeSkill && (
        <div
          data-testid="glass-wave-readout"
          className="glass-panel rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
        >
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#E8552E]/12 border border-[#E8552E]/35 flex items-center justify-center flex-shrink-0">
              <TechIcon iconKey={activeSkill.iconKey} color="#FF7849" className="w-6 h-6" />
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-serif text-2xl sm:text-3xl text-[#F4F1EA]">
                  {activeSkill.name}
                </h3>
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-full border ${
                    activeSkill.category === 'primary'
                      ? 'bg-[#E8552E]/15 border-[#E8552E]/45 text-[#FF7849]'
                      : 'bg-white/[0.05] border-white/[0.15] text-[#D6D0C6]'
                  }`}
                >
                  {activeSkill.category}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.1] text-[#A8A298]">
                  {activeDomain}
                </span>
              </div>

              {activeSkill.evidence && (
                <p className="text-xs sm:text-sm text-[#B8B2A8] leading-relaxed">
                  {activeSkill.evidence}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-shrink-0">
            {matchedProjects.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {matchedProjects.map((proj) =>
                  proj.liveUrl ? (
                    <a
                      key={proj.id}
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-3 rounded-full glass-card inline-flex items-center gap-1.5 text-xs text-[#F4F1EA] hover:border-[#E8552E]"
                      style={{ textDecoration: 'none' }}
                    >
                      <span>{proj.title.split('—')[0].trim()}</span>
                      <ExternalLink className="w-3 h-3 text-[#E8552E]" aria-hidden="true" />
                    </a>
                  ) : (
                    <a
                      key={proj.id}
                      href="#work"
                      className="min-h-[38px] px-3 rounded-full glass-card inline-flex items-center gap-1.5 text-xs text-[#F4F1EA] hover:border-[#E8552E]"
                      style={{ textDecoration: 'none' }}
                    >
                      <span>{proj.title.split('—')[0].trim()}</span>
                    </a>
                  ),
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setPinnedIndex(pinnedIndex === safeActiveIdx ? null : safeActiveIdx)}
              aria-pressed={pinnedIndex === safeActiveIdx}
              className="min-h-[44px] px-4 rounded-full glass-card inline-flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-[0.12em] text-[#F4F1EA] hover:border-[#E8552E] self-start sm:self-auto"
            >
              {pinnedIndex === safeActiveIdx ? (
                <>
                  <PinOff className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                  <span>Unpin</span>
                </>
              ) : (
                <>
                  <Pin className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                  <span>Pin Pane</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
