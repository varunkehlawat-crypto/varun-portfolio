'use client';

import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '@/data/profile';
import { useReducedMotion } from '@/frontend/hooks/useReducedMotion';

interface ManifestoToken {
  text: string;
  accent?: boolean;
}

const MANIFESTO_TOKENS: ManifestoToken[] = [
  { text: 'I' },
  { text: 'am' },
  { text: 'Varun' },
  { text: 'Kehlawat,', accent: true },
  { text: 'a' },
  { text: 'BCA' },
  { text: '(AI' },
  { text: '&' },
  { text: 'DS)' },
  { text: 'student' },
  { text: 'in' },
  { text: 'Delhi' },
  { text: 'building' },
  { text: 'full-stack', accent: true },
  { text: 'web' },
  { text: 'applications' },
  { text: 'with' },
  { text: 'React,' },
  { text: 'Next.js,' },
  { text: 'TypeScript,' },
  { text: 'Node.js,' },
  { text: 'and' },
  { text: 'Express' },
  { text: '—' },
  { text: 'shipping' },
  { text: 'clean' },
  { text: 'interfaces,', accent: true },
  { text: 'secure' },
  { text: 'APIs,', accent: true },
  { text: 'and' },
  { text: 'maintainable' },
  { text: 'code.', accent: true },
];

export function ScrollManifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [litCount, setLitCount] = useState<number>(MANIFESTO_TOKENS.length);

  useEffect(() => {
    if (reducedMotion === null) return;
    if (reducedMotion) {
      setLitCount(MANIFESTO_TOKENS.length);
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
      // Illuminate progressively as the section travels from 85% down to 25% of viewport
      const start = vh * 0.85;
      const end = vh * 0.25 - rect.height * 0.35;
      const raw = (start - rect.top) / Math.max(1, start - end);
      const clamped = Math.max(0.15, Math.min(1, raw));
      setLitCount(Math.round(clamped * MANIFESTO_TOKENS.length));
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
  }, [reducedMotion]);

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
          {MANIFESTO_TOKENS.map((token, index) => {
            const isLit = index < litCount;
            const colorClass = !isLit
              ? 'text-[#35322F]'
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
            {PROFILE.education}
          </div>
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#F4F1EA] block mb-1">
              Target Roles · Base
            </span>
            Full-Stack Developer Internships &amp; Fresher Roles · {PROFILE.location}
          </div>
        </div>
      </div>
    </section>
  );
}
