'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ExternalLink } from 'lucide-react';
import type { ProjectItem } from '@/data/projects';

export type IframePreviewStatus = 'idle' | 'loading' | 'loaded' | 'fallback';

interface LiveIframePreviewProps {
  project: ProjectItem;
  index: number;
  shouldMountIframe: boolean;
  interactive: boolean;
  virtualWidth?: number;
  virtualHeight?: number;
  timeoutMs?: number;
  priorityImage?: boolean;
  onStatusChange?: (status: IframePreviewStatus) => void;
}

function getHostname(url?: string): string {
  if (!url) return 'repository';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'live-deployment';
  }
}

export function LiveIframePreview({
  project,
  index,
  shouldMountIframe,
  interactive,
  virtualWidth = 1280,
  virtualHeight = 800,
  timeoutMs = 9000,
  priorityImage = false,
  onStatusChange,
}: LiveIframePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [boxSize, setBoxSize] = useState({ width: 460, height: 288 });
  const [status, setStatus] = useState<IframePreviewStatus>('idle');
  const [imageFailed, setImageFailed] = useState(false);

  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  const updateStatus = (next: IframePreviewStatus) => {
    setStatus(next);
    onStatusChangeRef.current?.(next);
  };

  // Measure outer frame with clientWidth/clientHeight so 3D rotateY/scale transforms never skew scale math
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const measure = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      if (width > 0 && height > 0) {
        setBoxSize({ width, height });
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const canAttemptIframe =
    shouldMountIframe && Boolean(project.liveUrl) && project.previewMode !== 'screenshot';

  // Manage loading lifecycle and graceful fallback timeout when iframe is requested
  useEffect(() => {
    if (!shouldMountIframe) {
      setStatus('idle');
      onStatusChangeRef.current?.('idle');
      return;
    }

    if (!project.liveUrl || project.previewMode === 'screenshot') {
      setStatus('fallback');
      onStatusChangeRef.current?.('fallback');
      return;
    }

    setStatus('loading');
    onStatusChangeRef.current?.('loading');

    const timer = window.setTimeout(() => {
      setStatus((prev) => {
        if (prev === 'loaded') return prev;
        onStatusChangeRef.current?.('fallback');
        return 'fallback';
      });
    }, timeoutMs);

    return () => window.clearTimeout(timer);
  }, [shouldMountIframe, project.id, project.liveUrl, project.previewMode, timeoutMs]);

  const scale = Math.min(boxSize.width / virtualWidth, boxSize.height / virtualHeight);
  const scaledWidth = virtualWidth * scale;
  const scaledHeight = virtualHeight * scale;
  const offsetX = Math.max(0, (boxSize.width - scaledWidth) / 2);
  const offsetY = Math.max(0, (boxSize.height - scaledHeight) / 2);

  const showIframeElement = canAttemptIframe && status !== 'fallback';
  const showImage = Boolean(project.screenshot) && !imageFailed;
  const indexCode = String(index + 1).padStart(2, '0');

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden bg-[#131210] select-none">
      {/* Base layer: screenshot or bespoke Dark Editorial cover (always ready at 60 FPS) */}
      {showImage ? (
        <Image
          src={project.screenshot!}
          alt={`${project.title} application preview`}
          fill
          priority={priorityImage}
          sizes="(max-width: 1024px) 92vw, 520px"
          onError={() => setImageFailed(true)}
          className="object-cover object-top"
        />
      ) : (
        <div className="relative w-full h-full flex flex-col justify-between p-5 bg-[#131210]">
          <div
            className="absolute inset-0 opacity-40 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 80% 25%, rgba(232,85,46,0.28) 0%, transparent 60%)',
            }}
            aria-hidden="true"
          />
          <div className="relative z-10 flex items-center justify-between gap-2 pb-3 border-b border-[rgba(244,241,234,0.08)]">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2 h-2 rounded-full bg-[rgba(244,241,234,0.2)]" />
              <span className="w-2 h-2 rounded-full bg-[rgba(244,241,234,0.14)]" />
              <span className="w-2 h-2 rounded-full bg-[rgba(244,241,234,0.1)]" />
            </div>
            <span className="font-mono text-[10px] tracking-[0.14em] text-[#8E8880] truncate">
              {getHostname(project.liveUrl)}
            </span>
          </div>
          <div className="relative z-10 space-y-1.5">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E8552E]">
              {indexCode} · {project.liveUrl ? 'Live Deployment' : 'Repository'}
            </span>
            <p className="font-serif text-2xl sm:text-3xl text-[#F4F1EA] leading-tight">
              {project.title}
            </p>
          </div>
        </div>
      )}

      {/* Lazy-mounted sandboxed live iframe scaled down from a virtual desktop/mobile viewport */}
      {showIframeElement && (
        <div
          className={`absolute top-0 left-0 overflow-hidden bg-[#0E0D0C] transition-opacity duration-300 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          style={{
            width: `${virtualWidth}px`,
            height: `${virtualHeight}px`,
            transform: `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${scale})`,
            transformOrigin: 'top left',
            pointerEvents: interactive && status === 'loaded' ? 'auto' : 'none',
          }}
        >
          <iframe
            src={project.liveUrl}
            title={`${project.title} live interactive preview`}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            loading="lazy"
            referrerPolicy="no-referrer"
            onLoad={() => updateStatus('loaded')}
            onError={() => updateStatus('fallback')}
            className="w-full h-full border-0 bg-white"
            style={{ pointerEvents: interactive ? 'auto' : 'none' }}
          />
        </div>
      )}

      {/* Subtle loading shimmer & badge while iframe hydrates */}
      {canAttemptIframe && status === 'loading' && (
        <div className="absolute inset-x-0 top-0 z-20 pointer-events-none">
          <div className="h-[2px] w-full bg-[rgba(244,241,234,0.08)] overflow-hidden">
            <div className="h-full w-1/2 bg-gradient-to-r from-transparent via-[#E8552E] to-transparent animate-pulse" />
          </div>
          <div className="flex justify-end p-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#070707]/85 border border-[rgba(244,241,234,0.16)] font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4F1EA]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E8552E] animate-ping" aria-hidden="true" />
              Loading live
            </span>
          </div>
        </div>
      )}

      {/* Graceful fallback pill if embedding is blocked, times out, or previewMode is screenshot */}
      {shouldMountIframe && status === 'fallback' && project.liveUrl && (
        <div
          className={`absolute top-2.5 right-2.5 z-20 ${
            interactive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full bg-[#070707]/90 border border-[rgba(244,241,234,0.2)] hover:border-[#E8552E] font-mono text-[10px] uppercase tracking-[0.12em] text-[#F4F1EA] transition-colors"
            style={{ textDecoration: 'none' }}
          >
            <span>Open Live Site</span>
            <ExternalLink className="w-3 h-3 text-[#E8552E]" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}
