'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from '@/frontend/hooks/useReducedMotion';

const ACCENT_TERMS = new Set(['varun', 'kehlawat', 'full-stack', 'interfaces', 'apis', 'code']);

interface ScrollManifestoProps {
  manifestoText: string;
  education: string;
  roleSummary: string;
}

export function ScrollManifesto({
  manifestoText,
  education,
  roleSummary,
}: ScrollManifestoProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const tokens = useMemo(
    () =>
      manifestoText
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => {
          const normalized = word.toLowerCase().replace(/[.,!?;:()]/g, '');
          return {
            text: word,
            accent: ACCENT_TERMS.has(normalized),
          };
        }),
    [manifestoText],
  );

  const [litCount, setLitCount] = useState<number>(tokens.length);

  useEffect(() => {
    setLitCount(tokens.length);
  }, [tokens.length]);

  useEffect(() => {
    if (reducedMotion === null) return;
    if (reducedMotion) {
      setLitCount(tokens.length);
      return;
    }

    let rafId = 0;
    let scheduled = false;

    const updateProgress = () => {
      scheduled = false;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.85;
      const end = vh * 0.25 - rect.height * 0.35;
      const raw = (start - rect.top) / Math.max(1, start - end);
      const clamped = Math.max(0.15, Math.min(1, raw));
      setLitCount(Math.round(clamped * tokens.length));
    };

    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, tokens.length]);

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      data-shape="sphere"
      className="relative z-10 py-20 sm:py-32 px-4 sm:px-8 border-t border-[rgba(244,241,234,0.09)]"
    >
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E]">
            00 / Positioning
          </span>
          <span className="h-px flex-1 bg-[rgba(244,241,234,0.09)]" aria-hidden="true" />
        </div>

        <p className="font-serif text-3xl sm:text-5xl md:text-[56px] leading-[1.14] tracking-tight mb-10">
          {tokens.map((token, index) => {
            const isLit = index < litCount;
            const colorClass = !isLit
              ? 'text-[#666058]'
              : token.accent
                ? 'italic text-[#E8552E]'
                : 'text-[#F4F1EA]';

            return (
              <span
                key={`${token.text}-${index}`}
                className={`inline-block mr-[0.26em] transition-colors duration-300 ${colorClass}`}
              >
                {token.text}
              </span>
            );
          })}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[rgba(244,241,234,0.09)] text-sm text-[#8E8880]">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#F4F1EA] block mb-1">
              Education
            </span>
            {education}
          </div>
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#F4F1EA] block mb-1">
              Target Roles · Base
            </span>
            {roleSummary}
          </div>
        </div>
      </div>
    </section>
  );
}
