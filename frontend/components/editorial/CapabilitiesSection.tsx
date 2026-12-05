'use client';

import { useEffect, useRef } from 'react';
import type { ParticleShapeId } from '@/src/config/particleScene.config';
import {
  clearManualShape,
  setManualShape,
  useParticleShape,
} from '@/frontend/lib/particleShapeStore';

export interface CapabilityItem {
  readonly code: string;
  readonly title: string;
  readonly shape: ParticleShapeId;
  readonly summary: string;
  readonly stack: readonly string[];
  readonly evidence: string;
}

export const CAPABILITIES: readonly CapabilityItem[] = [
  {
    code: '01',
    title: 'Full-Stack Web Apps',
    shape: 'laptop',
    summary:
      'End-to-end web applications built from relational or document schemas up to responsive React and Next.js interfaces.',
    stack: ['React', 'Next.js', 'TypeScript', 'Node.js'],
    evidence: 'Deployed across Shri Balaji Logistics, Abroadly, DocBook, and Wares Ledger.',
  },
  {
    code: '02',
    title: 'Interactive UI & Motion',
    shape: 'play',
    summary:
      'Restrained editorial interfaces with WebGL particle choreography, accessible modals, and reduced-motion fallbacks.',
    stack: ['Three.js', 'Tailwind CSS', 'Motion', 'CSS3'],
    evidence: 'Single-draw-call WebGL particle morph engine and keyboard-safe UI components.',
  },
  {
    code: '03',
    title: 'Responsive & Mobile-First',
    shape: 'phone',
    summary:
      'Layouts verified across 360px to 1440px with 44px+ touch targets, zero horizontal overflow, and deferred mobile 3D loading.',
    stack: ['Tailwind CSS', 'HTML5', 'Next.js Image', 'WCAG AA'],
    evidence: 'Lighthouse Mobile 90+ Performance and 100 Accessibility across tested routes.',
  },
  {
    code: '04',
    title: 'Backend, APIs & Auth',
    shape: 'code',
    summary:
      'RESTful Express & Next.js Route Handlers with JWT access/refresh sessions, bcrypt hashing, rate limiting, and input validation.',
    stack: ['Express', 'JWT', 'PostgreSQL', 'MongoDB'],
    evidence: 'Role-based appointment booking in DocBook; CRUD admin & audit for Shri Balaji Logistics.',
  },
  {
    code: '05',
    title: 'AI, Data Science & Systems',
    shape: 'orbit',
    summary:
      'Applying BCA (AI & Data Science) coursework in Python, SQL, and data modeling alongside structured engineering workflows.',
    stack: ['Python', 'SQL', 'MongoDB Aggregation', 'Supabase'],
    evidence: 'Monthly clinic aggregation pipelines in DocBook and BCA (AI & DS) studies (2025–2028).',
  },
];

export function CapabilitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const activeShape = useParticleShape();

  // Release manual shape lock when leaving Capabilities so scroll morphs resume cleanly
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && !entry.isIntersecting) {
          clearManualShape();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const currentCapability =
    CAPABILITIES.find((item) => item.shape === activeShape) ?? CAPABILITIES[0];

  return (
    <section
      ref={sectionRef}
      id="capabilities"
      data-shape="laptop"
      className="relative z-10 py-20 sm:py-28 px-4 sm:px-8 border-t border-[rgba(244,241,234,0.09)]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 sm:mb-14 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-3">
            01–05 / Capabilities
          </p>
          <h2 className="font-serif text-4xl sm:text-6xl tracking-tight text-[#F4F1EA]">
            Interactive <span className="italic text-[#E8552E]">3D</span> engineering scope
          </h2>
          <p className="text-sm sm:text-base text-[#8E8880] mt-3">
            Select or focus any capability to morph the live 3D particle cloud into its corresponding form.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 cols: Interactive capability rows */}
          <div className="lg:col-span-7 divide-y divide-[rgba(244,241,234,0.09)] border-y border-[rgba(244,241,234,0.09)]">
            {CAPABILITIES.map((cap) => {
              const isActive = currentCapability.code === cap.code;
              return (
                <button
                  key={cap.code}
                  type="button"
                  onClick={() => setManualShape(cap.shape)}
                  onMouseEnter={() => setManualShape(cap.shape)}
                  onFocus={() => setManualShape(cap.shape)}
                  aria-pressed={isActive}
                  className={`w-full text-left py-5 px-3 sm:px-4 min-h-[68px] transition-colors flex flex-col gap-3 ${
                    isActive ? 'bg-[#0E0D0C]/90' : 'hover:bg-[#0E0D0C]/55'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 w-full">
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span
                        className={`font-mono text-xs tracking-widest ${
                          isActive ? 'text-[#E8552E]' : 'text-[#8E8880]'
                        }`}
                      >
                        {cap.code}
                      </span>
                      <span
                        className={`font-serif text-2xl sm:text-3xl tracking-tight truncate ${
                          isActive ? 'text-[#F4F1EA]' : 'text-[#C8C2B8]'
                        }`}
                      >
                        {cap.title}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-[11px] uppercase tracking-widest px-2.5 py-1 rounded-full border ${
                        isActive
                          ? 'border-[#E8552E] text-[#E8552E]'
                          : 'border-[rgba(244,241,234,0.12)] text-[#8E8880]'
                      }`}
                    >
                      {cap.shape}
                    </span>
                  </div>

                  {isActive && (
                    <div className="pl-8 sm:pl-9 space-y-2.5 text-sm text-[#C8C2B8]">
                      <p className="leading-relaxed">{cap.summary}</p>
                      <p className="text-xs text-[#8E8880]">
                        <span className="text-[#F4F1EA] font-medium">Evidence: </span>
                        {cap.evidence}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {cap.stack.map((tech) => (
                          <span
                            key={tech}
                            className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-[#131210] border border-[rgba(244,241,234,0.12)] text-[#F4F1EA]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right 5 cols: Space reserved over particle viewport + active status indicator */}
          <div className="lg:col-span-5 lg:min-h-[380px] flex flex-col justify-end">
            <div className="p-4 sm:p-5 rounded-2xl bg-[#0E0D0C]/80 border border-[rgba(244,241,234,0.09)] backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E8880]">
                <span>Active 3D Form</span>
                <span className="text-[#E8552E]">
                  {currentCapability.code} · {currentCapability.shape}
                </span>
              </div>
              <div className="font-serif text-2xl text-[#F4F1EA] mt-1">
                {currentCapability.title}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
