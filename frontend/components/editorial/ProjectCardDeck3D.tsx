'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  ExternalLink,
  Lock,
  Maximize2,
  MousePointerClick,
  Play,
  RotateCcw,
  Server,
} from 'lucide-react';
import type { ProjectItem } from '@/data/projects';
import { trackEvent } from '@/frontend/lib/track';
import { LiveIframePreview, type IframePreviewStatus } from './LiveIframePreview';

/**
 * Tunable 3D card-fan geometry, physics, and live preview constants.
 * Adjust these values to fine-tune tilt, tuck spacing, spring feel, or dwell debounce.
 */
export const DECK_3D_CONFIG = {
  perspectivePx: 1200,
  restingRotateYDeg: -32,
  inactiveRotateYDeg: -32,
  cardWidthXlPx: 440,
  cardHeightXlPx: 275, // 16:10 matching virtualViewport
  cardWidthLgPx: 376,
  cardHeightLgPx: 235,
  restingStepXXlPx: 250,
  restingStepXLgPx: 196,
  activeScale: 1.08,
  inactiveScaleBase: 0.91,
  inactiveScaleStep: 0.04,
  activeTranslateZPx: 90,
  inactiveTranslateZStepPx: 55,
  tuckBaseOffsetXXlPx: 295,
  tuckStepOffsetXXlPx: 92,
  tuckBaseOffsetXLgPx: 242,
  tuckStepOffsetXLgPx: 76,
  activeAnchorBias: 0.18,
  inactiveBrightnessBase: 0.46,
  inactiveBrightnessStep: 0.06,
  inactiveOpacityBase: 0.88,
  inactiveOpacityStep: 0.1,
  spring: {
    type: 'spring' as const,
    stiffness: 220,
    damping: 26,
    mass: 0.9,
  },
  iframeDwellMs: 250,
  iframeTimeoutMs: 9000,
  virtualViewport: { width: 1280, height: 800 },
};

interface ProjectCardDeck3DProps {
  projects: ProjectItem[];
  onOpenPreview: (project: ProjectItem, triggerEl: HTMLButtonElement | null) => void;
}

export function ProjectCardDeck3D({ projects, onOpenPreview }: ProjectCardDeck3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const [viewportMode, setViewportMode] = useState<'mobile' | 'lg' | 'xl'>('xl');
  const [mounted, setMounted] = useState(false);

  // Desktop starts in clean resting state (null); mobile focuses Card 0 with peeking neighbors
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [pinnedIndex, setPinnedIndex] = useState<number | null>(null);
  const [dwellReadyIndex, setDwellReadyIndex] = useState<number | null>(null);
  const [mobileLiveIndex, setMobileLiveIndex] = useState<number | null>(null);
  const [iframeStatus, setIframeStatus] = useState<IframePreviewStatus>('idle');

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setMounted(true);
    const updateViewport = () => {
      const w = window.innerWidth;
      if (w >= 1280) {
        setViewportMode('xl');
      } else if (w >= 1024) {
        setViewportMode('lg');
      } else {
        setViewportMode('mobile');
        setActiveIndex((prev) => (prev === null ? 0 : prev));
      }
    };

    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const isDesktop = viewportMode !== 'mobile';

  // Dwell debounce on desktop: only mount the active card's iframe after hovering/focusing ~250ms
  useEffect(() => {
    if (!isDesktop) return;
    if (activeIndex === null) {
      setDwellReadyIndex(null);
      setIframeStatus('idle');
      return;
    }

    if (pinnedIndex === activeIndex) {
      setDwellReadyIndex(activeIndex);
      return;
    }

    setDwellReadyIndex(null);
    const timer = window.setTimeout(() => {
      setDwellReadyIndex(activeIndex);
    }, DECK_3D_CONFIG.iframeDwellMs);

    return () => window.clearTimeout(timer);
  }, [activeIndex, pinnedIndex, isDesktop]);

  const handleReset = useCallback(() => {
    setPinnedIndex(null);
    setDwellReadyIndex(null);
    setMobileLiveIndex(null);
    setIframeStatus('idle');
    setActiveIndex(isDesktop ? null : 0);
  }, [isDesktop]);

  // Global Escape handler while any card is active or pinned on the deck
  useEffect(() => {
    if (activeIndex === null && pinnedIndex === null && mobileLiveIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleReset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, pinnedIndex, mobileLiveIndex, handleReset]);

  const selectMobileIndex = useCallback(
    (nextIndex: number) => {
      const clamped = (nextIndex + projects.length) % projects.length;
      setActiveIndex(clamped);
      setPinnedIndex(null);
      if (mobileLiveIndex !== clamped) {
        setMobileLiveIndex(null);
      }
    },
    [projects.length, mobileLiveIndex],
  );

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // Allow normal Arrow keys inside interactive elements unless stage wrapper/card has focus
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = activeIndex === null ? 0 : (activeIndex + 1) % projects.length;
      setPinnedIndex(null);
      setActiveIndex(next);
      if (!isDesktop) setMobileLiveIndex(null);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev =
        activeIndex === null
          ? projects.length - 1
          : (activeIndex - 1 + projects.length) % projects.length;
      setPinnedIndex(null);
      setActiveIndex(prev);
      if (!isDesktop) setMobileLiveIndex(null);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleReset();
    }
  };

  // Geometry computed dynamically for lg (1024-1279) vs xl (>=1280)
  const cardWidth =
    viewportMode === 'lg' ? DECK_3D_CONFIG.cardWidthLgPx : DECK_3D_CONFIG.cardWidthXlPx;
  const cardHeight =
    viewportMode === 'lg' ? DECK_3D_CONFIG.cardHeightLgPx : DECK_3D_CONFIG.cardHeightXlPx;
  const restingStepX =
    viewportMode === 'lg' ? DECK_3D_CONFIG.restingStepXLgPx : DECK_3D_CONFIG.restingStepXXlPx;
  const tuckBaseX =
    viewportMode === 'lg' ? DECK_3D_CONFIG.tuckBaseOffsetXLgPx : DECK_3D_CONFIG.tuckBaseOffsetXXlPx;
  const tuckStepX =
    viewportMode === 'lg' ? DECK_3D_CONFIG.tuckStepOffsetXLgPx : DECK_3D_CONFIG.tuckStepOffsetXXlPx;

  const transitionSpec = prefersReducedMotion
    ? { duration: 0.2, ease: 'easeOut' as const }
    : DECK_3D_CONFIG.spring;

  const mobileIndex = activeIndex ?? 0;
  const activeMobileProject = projects[mobileIndex] ?? projects[0];
  const isMobileLiveActive = mobileLiveIndex === mobileIndex;

  return (
    <div
      className="relative w-full"
      role="region"
      aria-label="Interactive 3D project showcase"
      onKeyDown={handleStageKeyDown}
    >
      {/* Desktop stage (lg+ >= 1024px) */}
      {(!mounted || isDesktop) && (
        <div className="hidden lg:block">
          {/* Subtle top helper bar + Reset control */}
          <div className="flex items-center justify-between gap-4 mb-5 min-h-[44px]">
            <p className="font-mono text-xs text-[#8E8880]">
              {pinnedIndex !== null ? (
                <span>
                  <span className="text-[#E8552E]">Interactive mode locked</span> · Scroll or click
                  inside the live app · Press Esc or Done to exit
                </span>
              ) : activeIndex !== null ? (
                <span>
                  <span className="text-[#F4F1EA]">
                    {String(activeIndex + 1).padStart(2, '0')} /{' '}
                    {String(projects.length).padStart(2, '0')}
                  </span>{' '}
                  · Click card to interact live · Hover neighbors or Reset
                </span>
              ) : (
                <span>
                  Hover a card to preview live · Click to interact inside · Arrow keys supported
                </span>
              )}
            </p>

            <button
              type="button"
              onClick={handleReset}
              disabled={activeIndex === null && pinnedIndex === null}
              aria-label="Reset 3D project deck to resting view"
              className={`inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full font-mono text-xs uppercase tracking-[0.14em] border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8552E] ${
                activeIndex !== null || pinnedIndex !== null
                  ? 'opacity-100 bg-[#0E0D0C] border-[rgba(244,241,234,0.18)] text-[#F4F1EA] hover:border-[#E8552E] hover:text-[#E8552E] cursor-pointer'
                  : 'opacity-40 bg-[#0E0D0C] border-[rgba(244,241,234,0.09)] text-[#8E8880] cursor-default'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          {/* 3D Perspective Stage */}
          <div
            data-testid="project-deck-stage"
            onPointerLeave={() => {
              if (pinnedIndex === null) {
                setActiveIndex(null);
              }
            }}
            className="relative w-full h-[430px] xl:h-[470px] flex items-center justify-center overflow-visible"
          >
            <div className="relative w-full h-full">
              {projects.map((project, index) => {
                const isResting = activeIndex === null;
                const isActive = activeIndex === index;
                const isPinned = pinnedIndex === index;

                const centerOffset = index - (projects.length - 1) / 2;
                const restingX = centerOffset * restingStepX;

                let targetX = restingX;
                let targetZ = -index * 6;
                let targetRotateY = prefersReducedMotion ? 0 : DECK_3D_CONFIG.restingRotateYDeg;
                let targetScale = 1;
                let targetOpacity = 1;
                let targetBrightness = 1;
                let zIndex = 20 - index;

                if (!isResting && activeIndex !== null) {
                  const activeRestingX =
                    (activeIndex - (projects.length - 1) / 2) * restingStepX;
                  const activeCenterX = activeRestingX * DECK_3D_CONFIG.activeAnchorBias;

                  if (isActive) {
                    targetX = activeCenterX;
                    targetZ = DECK_3D_CONFIG.activeTranslateZPx;
                    targetRotateY = 0;
                    targetScale = DECK_3D_CONFIG.activeScale;
                    targetOpacity = 1;
                    targetBrightness = 1;
                    zIndex = 40;
                  } else {
                    const dist = Math.abs(index - activeIndex);
                    const dir = index < activeIndex ? -1 : 1;
                    targetX = activeCenterX + dir * (tuckBaseX + (dist - 1) * tuckStepX);
                    targetZ = -dist * DECK_3D_CONFIG.inactiveTranslateZStepPx;
                    targetRotateY = prefersReducedMotion
                      ? 0
                      : DECK_3D_CONFIG.inactiveRotateYDeg;
                    targetScale = Math.max(
                      0.78,
                      DECK_3D_CONFIG.inactiveScaleBase - (dist - 1) * DECK_3D_CONFIG.inactiveScaleStep,
                    );
                    targetOpacity = Math.max(
                      0.48,
                      DECK_3D_CONFIG.inactiveOpacityBase -
                        (dist - 1) * DECK_3D_CONFIG.inactiveOpacityStep,
                    );
                    targetBrightness = Math.max(
                      0.32,
                      DECK_3D_CONFIG.inactiveBrightnessBase -
                        (dist - 1) * DECK_3D_CONFIG.inactiveBrightnessStep,
                    );
                    zIndex = 30 - dist * 5;
                  }
                }

                const shouldMountIframe =
                  isActive && (dwellReadyIndex === index || isPinned);
                const indexCode = String(index + 1).padStart(2, '0');
                const visibleTech = project.techStack.slice(0, 4);

                return (
                  <motion.div
                    key={project.id}
                    data-testid={`deck-card-${index}`}
                    data-active={isActive ? 'true' : 'false'}
                    data-pinned={isPinned ? 'true' : 'false'}
                    initial={false}
                    animate={{
                      transformPerspective: DECK_3D_CONFIG.perspectivePx,
                      x: targetX,
                      z: targetZ,
                      rotateY: targetRotateY,
                      scale: targetScale,
                      opacity: targetOpacity,
                      filter: `brightness(${targetBrightness})`,
                    }}
                    transition={transitionSpec}
                    onMouseEnter={() => {
                      if (pinnedIndex === null) {
                        setActiveIndex(index);
                      }
                    }}
                    onPointerEnter={() => {
                      if (pinnedIndex === null) {
                        setActiveIndex(index);
                      }
                    }}
                    onFocusCapture={() => {
                      if (pinnedIndex === null) {
                        setActiveIndex(index);
                      }
                    }}
                    onClick={() => {
                      if (!isActive) {
                        setPinnedIndex(null);
                        setActiveIndex(index);
                        return;
                      }
                      if (project.liveUrl && project.previewMode !== 'screenshot') {
                        setPinnedIndex(isPinned ? null : index);
                      }
                    }}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '53%',
                      width: `${cardWidth}px`,
                      height: `${cardHeight}px`,
                      marginLeft: `${-cardWidth / 2}px`,
                      marginTop: `${-cardHeight / 2}px`,
                      zIndex,
                    }}
                    className="cursor-pointer select-none"
                  >
                    {/* Floating label above top-left corner (active card only) */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 6 }}
                          transition={{ duration: 0.22 }}
                          className="absolute -top-11 left-0.5 right-0 flex items-center justify-between gap-3 pointer-events-none"
                        >
                          <div className="flex items-baseline gap-2.5 min-w-0">
                            <span className="font-mono text-xs tracking-[0.18em] text-[#E8552E] flex-shrink-0">
                              {indexCode}
                            </span>
                            <span className="font-serif text-xl xl:text-2xl text-[#F4F1EA] truncate">
                              {project.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            {isPinned && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E8552E] text-[#070707] font-mono text-[10px] font-semibold uppercase tracking-[0.12em]">
                                Interactive
                              </span>
                            )}
                            {iframeStatus === 'loaded' && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#0E0D0C]/90 border border-[rgba(244,241,234,0.16)] font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4F1EA]">
                                <span
                                  className="w-1.5 h-1.5 rounded-full bg-[#E8552E] animate-pulse"
                                  aria-hidden="true"
                                />
                                Live
                              </span>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Accessible primary trigger button overlay when card is resting or inactive */}
                    <button
                      type="button"
                      tabIndex={0}
                      aria-label={`${project.title} — ${
                        isActive
                          ? isPinned
                            ? 'exit interactive preview'
                            : 'interact with live preview'
                          : 'focus project preview'
                      }`}
                      aria-pressed={isActive}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isActive) {
                          setPinnedIndex(null);
                          setActiveIndex(index);
                        } else if (project.liveUrl && project.previewMode !== 'screenshot') {
                          setPinnedIndex(isPinned ? null : index);
                        }
                      }}
                      className={`sr-only focus:not-sr-only focus:pointer-events-none focus:absolute focus:inset-0 focus:z-50 focus:rounded-[22px] focus:ring-2 focus:ring-[#E8552E] focus:ring-offset-2 focus:ring-offset-[#070707] focus:bg-transparent focus:text-transparent`}
                    >
                      {project.title}
                    </button>

                    {/* Rounded card frame */}
                    <div
                      className={`relative w-full h-full rounded-[22px] overflow-hidden border transition-colors duration-300 ${
                        isActive
                          ? 'border-[rgba(232,85,46,0.55)] shadow-[0_28px_70px_rgba(0,0,0,0.78),0_0_0_1px_rgba(232,85,46,0.18)]'
                          : 'border-[rgba(244,241,234,0.14)] shadow-[0_22px_50px_rgba(0,0,0,0.65)]'
                      } bg-[#0E0D0C]`}
                    >
                      <LiveIframePreview
                        project={project}
                        index={index}
                        shouldMountIframe={shouldMountIframe}
                        interactive={isPinned}
                        virtualWidth={DECK_3D_CONFIG.virtualViewport.width}
                        virtualHeight={DECK_3D_CONFIG.virtualViewport.height}
                        timeoutMs={DECK_3D_CONFIG.iframeTimeoutMs}
                        priorityImage={index === 0}
                        onStatusChange={(nextStatus) => {
                          if (isActive) setIframeStatus(nextStatus);
                        }}
                      />

                      {/* Subtle dark sheen when resting/inactive */}
                      {!isActive && (
                        <div
                          className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#070707]/45 via-transparent to-transparent"
                          aria-hidden="true"
                        />
                      )}

                      {/* Active Card Overlay: summary + max 4 tech pills + compact action bar */}
                      <AnimatePresence>
                        {isActive && !isPinned && (
                          <motion.div
                            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
                            transition={{ duration: 0.22 }}
                            className="absolute inset-x-0 bottom-0 z-30 p-4 pt-12 bg-gradient-to-t from-[#070707] via-[#070707]/90 to-transparent flex flex-col gap-2.5"
                          >
                            <p className="text-xs leading-relaxed text-[#E8E2D8] line-clamp-2">
                              {project.summary}
                            </p>

                            <div className="flex flex-wrap gap-1.5">
                              {visibleTech.map((tech) => (
                                <span
                                  key={tech}
                                  className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[#131210]/95 border border-[rgba(244,241,234,0.14)] text-[#F4F1EA]"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                              {project.liveUrl && (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    trackEvent('project_live_click', { target: project.title });
                                  }}
                                  className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full text-[11px] font-medium bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-colors"
                                  style={{ textDecoration: 'none' }}
                                >
                                  <span>Live Site</span>
                                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                </a>
                              )}

                              {project.repoUrl ? (
                                <a
                                  href={project.repoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    trackEvent('project_code_click', { target: project.title });
                                  }}
                                  className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full text-[11px] font-medium text-[#F4F1EA] bg-[#131210]/90 border border-[rgba(244,241,234,0.18)] hover:border-[#E8552E] transition-colors"
                                  style={{ textDecoration: 'none' }}
                                >
                                  <Code2 className="w-3 h-3 text-[#E8552E]" aria-hidden="true" />
                                  <span>{project.backendRepoUrl ? 'Frontend' : 'Code'}</span>
                                </a>
                              ) : (
                                <span className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full text-[11px] font-mono text-[#C8C2B8] bg-[#131210]/85 border border-[rgba(244,241,234,0.1)]">
                                  <Lock className="w-3 h-3 text-[#E8552E]" aria-hidden="true" />
                                  <span>Private</span>
                                </span>
                              )}

                              {project.backendRepoUrl && (
                                <a
                                  href={project.backendRepoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    trackEvent('project_code_click', {
                                      target: `${project.title} (Backend)`,
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full text-[11px] font-medium text-[#F4F1EA] bg-[#131210]/90 border border-[rgba(244,241,234,0.18)] hover:border-[#E8552E] transition-colors"
                                  style={{ textDecoration: 'none' }}
                                >
                                  <Server className="w-3 h-3 text-[#E8552E]" aria-hidden="true" />
                                  <span>Backend</span>
                                </a>
                              )}

                              {project.liveUrl && project.previewMode !== 'screenshot' && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPinnedIndex(index);
                                  }}
                                  className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full text-[11px] font-medium text-[#F4F1EA] bg-[#131210]/90 border border-[rgba(244,241,234,0.2)] hover:border-[#E8552E] transition-colors"
                                >
                                  <MousePointerClick
                                    className="w-3 h-3 text-[#E8552E]"
                                    aria-hidden="true"
                                  />
                                  <span>Interact Live</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenPreview(project, e.currentTarget);
                                }}
                                className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-full text-[11px] font-medium text-[#F4F1EA] bg-[#131210]/90 border border-[rgba(244,241,234,0.18)] hover:border-[#E8552E] transition-colors ml-auto"
                              >
                                <Maximize2
                                  className="w-3 h-3 text-[#E8552E]"
                                  aria-hidden="true"
                                />
                                <span>Full Preview</span>
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Pinned / Interactive Mode Slim Bottom Control Bar (unobstructed live iframe) */}
                      {isActive && isPinned && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute inset-x-3 bottom-3 z-30 flex items-center justify-between gap-2 px-3 py-1.5 rounded-full bg-[#070707]/92 border border-[rgba(232,85,46,0.45)] backdrop-blur-md shadow-lg"
                        >
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#F4F1EA] truncate">
                            Live Interactive Mode
                          </span>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenPreview(project, e.currentTarget);
                              }}
                              className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-full text-[11px] font-medium text-[#F4F1EA] border border-[rgba(244,241,234,0.2)] hover:border-[#E8552E] transition-colors"
                            >
                              <Maximize2 className="w-3 h-3 text-[#E8552E]" aria-hidden="true" />
                              <span>Expand</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPinnedIndex(null);
                              }}
                              className="inline-flex items-center gap-1 min-h-[30px] px-3 rounded-full text-[11px] font-medium bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-colors"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tablet & Mobile 3D Stacked View (< 1024px) */}
      {mounted && !isDesktop && (
        <div className="lg:hidden">
          <div
            className="relative w-full max-w-[520px] mx-auto pt-10"
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
              const start = touchStartRef.current;
              touchStartRef.current = null;
              const t = e.changedTouches[0];
              if (!start || !t) return;
              const dx = t.clientX - start.x;
              const dy = t.clientY - start.y;
              if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
                selectMobileIndex(mobileIndex + (dx < 0 ? 1 : -1));
              }
            }}
          >
            {/* Floating label for active mobile card */}
            <div className="flex items-center justify-between gap-2 mb-3 px-1">
              <div className="flex items-baseline gap-2.5 min-w-0">
                <span className="font-mono text-xs tracking-[0.18em] text-[#E8552E] flex-shrink-0">
                  {String(mobileIndex + 1).padStart(2, '0')}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl text-[#F4F1EA] truncate">
                  {activeMobileProject.title}
                </h3>
              </div>

              {isMobileLiveActive && iframeStatus === 'loaded' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0E0D0C] border border-[rgba(244,241,234,0.16)] font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4F1EA] flex-shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E8552E] animate-pulse" aria-hidden="true" />
                  Live
                </span>
              )}
            </div>

            {/* 3D Card Stage with safe side peeks inside viewport */}
            <div className="relative w-full aspect-[16/10]">
              <div className="relative w-full h-full">
                {projects.map((project, index) => {
                  const offset = index - mobileIndex;
                  const dist = Math.abs(offset);
                  const isCurrent = offset === 0;
                  const dir = offset < 0 ? -1 : 1;

                  const targetX = isCurrent ? 0 : dir * Math.min(28, dist * 16);
                  const targetScale = isCurrent ? 1 : Math.max(0.86, 0.94 - dist * 0.04);
                  const targetRotateY =
                    prefersReducedMotion || isCurrent ? 0 : dir * -14;
                  const targetOpacity = isCurrent ? 1 : dist === 1 ? 0.42 : 0.15;
                  const zIndex = 30 - dist * 5;

                  return (
                    <motion.div
                      key={project.id}
                      initial={false}
                      animate={{
                        transformPerspective: DECK_3D_CONFIG.perspectivePx,
                        x: `${targetX}%`,
                        scale: targetScale,
                        rotateY: targetRotateY,
                        opacity: targetOpacity,
                        filter: isCurrent ? 'brightness(1)' : 'brightness(0.45)',
                      }}
                      transition={transitionSpec}
                      onClick={() => {
                        if (!isCurrent) selectMobileIndex(index);
                      }}
                      style={{ zIndex }}
                      className="absolute inset-0 rounded-[22px] overflow-hidden border border-[rgba(244,241,234,0.16)] bg-[#0E0D0C] shadow-[0_20px_50px_rgba(0,0,0,0.68)]"
                    >
                      <LiveIframePreview
                        project={project}
                        index={index}
                        shouldMountIframe={isCurrent && isMobileLiveActive}
                        interactive={isCurrent && isMobileLiveActive}
                        virtualWidth={DECK_3D_CONFIG.virtualViewport.width}
                        virtualHeight={DECK_3D_CONFIG.virtualViewport.height}
                        timeoutMs={DECK_3D_CONFIG.iframeTimeoutMs}
                        priorityImage={index === 0}
                        onStatusChange={(nextStatus) => {
                          if (isCurrent) setIframeStatus(nextStatus);
                        }}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Clean details panel below the card so 360px text never overlaps preview */}
            <div className="mt-5 p-4 sm:p-5 rounded-2xl bg-[#0E0D0C] border border-[rgba(244,241,234,0.12)] space-y-4">
              <p className="text-sm leading-relaxed text-[#E4DFD6]">
                {activeMobileProject.summary}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {activeMobileProject.techStack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-[#131210] border border-[rgba(244,241,234,0.12)] text-[#F4F1EA]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[rgba(244,241,234,0.09)]">
                {activeMobileProject.liveUrl && (
                  <a
                    href={activeMobileProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('project_live_click', { target: activeMobileProject.title })
                    }
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-colors"
                    style={{ textDecoration: 'none' }}
                  >
                    <span>Live Site</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}

                {activeMobileProject.liveUrl &&
                  activeMobileProject.previewMode !== 'screenshot' && (
                    <button
                      type="button"
                      onClick={() =>
                        setMobileLiveIndex(isMobileLiveActive ? null : mobileIndex)
                      }
                      aria-pressed={isMobileLiveActive}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#F4F1EA] border border-[rgba(244,241,234,0.18)] hover:border-[#E8552E] transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                      <span>{isMobileLiveActive ? 'Show Snapshot' : 'Load Live Preview'}</span>
                    </button>
                  )}

                {activeMobileProject.repoUrl ? (
                  <a
                    href={activeMobileProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('project_code_click', { target: activeMobileProject.title })
                    }
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#F4F1EA] border border-[rgba(244,241,234,0.16)] hover:border-[#E8552E] transition-colors"
                    style={{ textDecoration: 'none' }}
                  >
                    <Code2 className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                    <span>{activeMobileProject.backendRepoUrl ? 'Frontend' : 'Code'}</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-mono text-[#8E8880]">
                    <Lock className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                    Private
                  </span>
                )}

                {activeMobileProject.backendRepoUrl && (
                  <a
                    href={activeMobileProject.backendRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('project_code_click', {
                        target: `${activeMobileProject.title} (Backend)`,
                      })
                    }
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#F4F1EA] border border-[rgba(244,241,234,0.16)] hover:border-[#E8552E] transition-colors"
                    style={{ textDecoration: 'none' }}
                  >
                    <Server className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                    <span>Backend</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={(e) => onOpenPreview(activeMobileProject, e.currentTarget)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#F4F1EA] border border-[rgba(244,241,234,0.16)] hover:border-[#E8552E] transition-colors ml-auto"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                  <span>Full Preview</span>
                </button>
              </div>
            </div>

            {/* Mobile/Tablet 44px+ pagination controls */}
            <div className="flex items-center justify-between gap-2 mt-4">
              <button
                type="button"
                onClick={() => selectMobileIndex(mobileIndex - 1)}
                aria-label="Previous project"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-[#0E0D0C] border border-[rgba(244,241,234,0.16)] text-[#F4F1EA] hover:border-[#E8552E] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose project">
                {projects.map((p, idx) => {
                  const selected = idx === mobileIndex;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={`Select project ${idx + 1}: ${p.title}`}
                      onClick={() => selectMobileIndex(idx)}
                      className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full font-mono text-xs transition-colors ${
                        selected
                          ? 'bg-[#E8552E] text-[#070707] font-semibold'
                          : 'bg-[#0E0D0C] border border-[rgba(244,241,234,0.14)] text-[#C8C2B8] hover:border-[#E8552E]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => selectMobileIndex(mobileIndex + 1)}
                aria-label="Next project"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-[#0E0D0C] border border-[rgba(244,241,234,0.16)] text-[#F4F1EA] hover:border-[#E8552E] transition-colors"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
