'use client';

import { useEffect, useRef } from 'react';
import {
  BrainCircuit,
  Layers,
  Server,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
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
  readonly icon: LucideIcon;
  readonly summary: string;
  readonly stack: readonly string[];
  readonly evidence: string;
}

export const CAPABILITIES: readonly CapabilityItem[] = [
  {
    code: '01',
    title: 'Full-Stack Web Apps',
    shape: 'laptop',
    icon: Layers,
    summary:
      'End-to-end web applications built from relational or document schemas up to responsive React and Next.js interfaces.',
    stack: ['React', 'Next.js', 'TypeScript', 'Node.js'],
    evidence: 'Deployed across Shri Balaji Logistics, Abroadly, DocBook, and Wares Ledger.',
  },
  {
    code: '02',
    title: 'Modern UI & AI-Assisted 3D',
    shape: 'play',
    icon: Sparkles,
    summary:
      'Clean, glassmorphic interfaces built with React, Tailwind CSS, and Motion — using AI-assisted workflows to add interactive 3D visuals and polished motion when a project calls for it.',
    stack: ['Tailwind CSS', 'Motion', 'AI-Assisted 3D', 'CSS3'],
    evidence: 'Interactive 3D project deck and particle visuals built via AI-assisted iteration in this portfolio.',
  },
  {
    code: '03',
    title: 'Responsive & Mobile-First',
    shape: 'phone',
    icon: Smartphone,
    summary:
      'Layouts verified across 360px to 1440px with 44px+ touch targets, zero horizontal overflow, and deferred mobile 3D loading.',
    stack: ['Tailwind CSS', 'HTML5', 'Next.js Image', 'WCAG AA'],
    evidence: 'Verified responsive views and accessibility contrast across mobile and desktop.',
  },
  {
    code: '04',
    title: 'Backend, APIs & Auth',
    shape: 'code',
    icon: Server,
    summary:
      'RESTful Express & Next.js Route Handlers with JWT access/refresh sessions, bcrypt hashing, rate limiting, and input validation.',
    stack: ['Express', 'JWT', 'PostgreSQL', 'MongoDB'],
    evidence: 'Role-based appointment booking in DocBook; CRUD admin & audit for Shri Balaji Logistics.',
  },
  {
    code: '05',
    title: 'AI, Data Science & Systems',
    shape: 'orbit',
    icon: BrainCircuit,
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
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const currentCapability =
    CAPABILITIES.find((item) => item.shape === activeShape) ?? CAPABILITIES[0];
  const ActiveIcon = currentCapability.icon;

  return (
    <section
      ref={sectionRef}
      id="capabilities"
      data-shape="laptop"
      className="relative z-10 py-20 sm:py-28 px-4 sm:px-8 border-t border-white/[0.08]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 sm:mb-14 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-3">
            01–05 / Capabilities
          </p>
          <h2 className="font-serif text-4xl sm:text-6xl tracking-tight text-[#F4F1EA]">
            What I <span className="italic text-[#E8552E]">build</span> &amp; ship
          </h2>
          <p className="text-sm sm:text-base text-[#A8A298] mt-3 leading-relaxed">
            Full-stack engineering fundamentals paired with AI-assisted workflows for modern UI and interactive visuals. Hover or select any card to morph the live background.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left 7 cols: Floating frosted-glass capability selector cards */}
          <div className="lg:col-span-7 space-y-3">
            {CAPABILITIES.map((cap) => {
              const isActive = currentCapability.code === cap.code;
              const Icon = cap.icon;
              return (
                <button
                  key={cap.code}
                  type="button"
                  onClick={() => setManualShape(cap.shape)}
                  onMouseEnter={() => setManualShape(cap.shape)}
                  onFocus={() => setManualShape(cap.shape)}
                  aria-pressed={isActive}
                  className={`w-full text-left rounded-2xl p-4 sm:p-5 min-h-[72px] flex flex-col gap-3.5 ${
                    isActive
                      ? 'glass-card-active'
                      : 'glass-card hover:border-[rgba(232,85,46,0.35)] hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 w-full">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border transition-colors ${
                          isActive
                            ? 'bg-[#E8552E]/15 border-[#E8552E]/45 text-[#E8552E]'
                            : 'bg-white/[0.04] border-white/[0.1] text-[#A8A298]'
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span
                          className={`font-mono text-xs tracking-widest flex-shrink-0 ${
                            isActive ? 'text-[#E8552E]' : 'text-[#8E8880]'
                          }`}
                        >
                          {cap.code}
                        </span>
                        <span
                          className={`font-serif text-xl sm:text-2xl tracking-tight truncate ${
                            isActive ? 'text-[#F4F1EA]' : 'text-[#D6D0C6]'
                          }`}
                        >
                          {cap.title}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full border flex-shrink-0 ${
                        isActive
                          ? 'bg-[#E8552E]/15 border-[#E8552E]/50 text-[#FF7849]'
                          : 'bg-white/[0.03] border-white/[0.1] text-[#8E8880]'
                      }`}
                    >
                      {cap.shape}
                    </span>
                  </div>

                  {/* Mobile inline details + concise desktop details */}
                  {isActive && (
                    <div className="pl-[54px] space-y-2.5 text-sm text-[#D6D0C6] lg:hidden">
                      <p className="leading-relaxed">{cap.summary}</p>
                      <p className="text-xs text-[#A8A298]">
                        <span className="text-[#F4F1EA] font-medium">Evidence: </span>
                        {cap.evidence}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {cap.stack.map((tech) => (
                          <span
                            key={tech}
                            className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.12] text-[#F4F1EA]"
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

          {/* Right 5 cols: Sticky Frosted Glass Spotlight Panel letting 3D cloud shine behind */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
            <div className="glass-panel rounded-3xl overflow-hidden">
              {/* Top status strip */}
              <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-3 bg-white/[0.02]">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#C8C2B8]">
                  <span
                    className="w-2 h-2 rounded-full bg-[#E8552E] animate-pulse"
                    aria-hidden="true"
                  />
                  <span>Capability {currentCapability.code} / 05</span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-full bg-[#E8552E]/15 border border-[#E8552E]/40 text-[#FF7849]">
                  Form: {currentCapability.shape}
                </span>
              </div>

              {/* Translucent window framing live 3D particle morph behind glass */}
              <div className="relative h-[165px] flex items-end justify-between p-5 bg-gradient-to-b from-white/[0.02] via-transparent to-black/35">
                <div
                  className="pointer-events-none absolute inset-4 rounded-2xl border border-dashed border-white/[0.08]"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute -top-10 right-6 w-36 h-36 rounded-full bg-[#E8552E]/15 blur-3xl"
                  aria-hidden="true"
                />

                <div className="relative z-10 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#E8552E]/15 border border-[#E8552E]/40 backdrop-blur-md flex items-center justify-center text-[#E8552E]">
                    <ActiveIcon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A8A298]">
                      Active Spotlight
                    </div>
                    <h3 className="font-serif text-2xl text-[#F4F1EA] leading-tight">
                      {currentCapability.title}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Frosted details body */}
              <div className="p-6 border-t border-white/[0.08] bg-black/25 space-y-4">
                <p className="text-sm leading-relaxed text-[#D6D0C6]">
                  {currentCapability.summary}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {currentCapability.stack.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.12] text-[#F4F1EA]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <p className="text-xs leading-relaxed text-[#A8A298] pt-3 border-t border-white/[0.08]">
                  <span className="text-[#F4F1EA] font-medium">Shipped proof: </span>
                  {currentCapability.evidence}
                </p>

                {/* Quick selector pills */}
                <div
                  className="flex items-center justify-between gap-2 pt-2"
                  aria-label="Capability quick switcher"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8880]">
                    Switch form
                  </span>
                  <div className="flex items-center gap-1.5">
                    {CAPABILITIES.map((item) => {
                      const active = item.code === currentCapability.code;
                      return (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => setManualShape(item.shape)}
                          aria-label={`Select capability ${item.code}: ${item.title}`}
                          aria-pressed={active}
                          className={`min-w-[36px] min-h-[36px] px-2 rounded-full font-mono text-[11px] transition-colors ${
                            active
                              ? 'bg-[#E8552E] text-[#070707] font-semibold'
                              : 'bg-white/[0.04] border border-white/[0.1] text-[#C8C2B8] hover:border-[#E8552E]'
                          }`}
                        >
                          {item.code}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
