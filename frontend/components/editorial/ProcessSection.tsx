import { Compass, LayoutGrid, Rocket, Sparkles, type LucideIcon } from 'lucide-react';

interface ProcessStep {
  readonly code: string;
  readonly numeral: string;
  readonly title: string;
  readonly detail: string;
  readonly deliverable: string;
  readonly icon: LucideIcon;
}

const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    code: '01',
    numeral: '01',
    title: 'Scope & Architecture',
    detail:
      'Clarify user roles, database schemas, and API route contracts upfront so frontend and backend stay aligned.',
    deliverable: 'Schema & API Contract',
    icon: Compass,
  },
  {
    code: '02',
    numeral: '02',
    title: 'Modern UI & Prototyping',
    detail:
      'Build clean, mobile-first glassmorphic interfaces with accessible contrast, keyboard navigation, and fluid spacing.',
    deliverable: 'Responsive Glass UI',
    icon: LayoutGrid,
  },
  {
    code: '03',
    numeral: '03',
    title: 'Full-Stack + AI Workflow',
    detail:
      'Implement REST APIs, database persistence, and JWT auth — pairing solid fundamentals with AI-assisted iteration for interactive 3D & motion polish.',
    deliverable: 'APIs, Auth & Motion',
    icon: Sparkles,
  },
  {
    code: '04',
    numeral: '04',
    title: 'Audit, Test & Deploy',
    detail:
      'Verify security headers, responsive views across 360px–1440px, clean TypeScript builds, and live production behavior.',
    deliverable: 'Verified Production',
    icon: Rocket,
  },
];

export function ProcessSection() {
  return (
    <section
      id="process"
      data-shape="orbit"
      className="relative z-10 py-20 sm:py-28 px-4 sm:px-8 border-t border-white/[0.08]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 sm:mb-14 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-3">
            Process
          </p>
          <h2 className="font-serif text-4xl sm:text-6xl tracking-tight text-[#F4F1EA]">
            How I <span className="italic text-[#E8552E]">build</span> and ship
          </h2>
          <p className="text-sm sm:text-base text-[#A8A298] mt-3 leading-relaxed">
            Structured full-stack engineering enhanced with AI-assisted iteration from first schema to live deployment.
          </p>
        </div>

        {/* Connected Glass Workflow */}
        <div className="relative">
          {/* Desktop horizontal glowing connector behind step icons */}
          <div
            className="hidden lg:block pointer-events-none absolute top-11 left-[12%] right-[12%] h-px bg-gradient-to-r from-transparent via-[#E8552E]/45 to-transparent"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PROCESS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.code}
                  className="group glass-card rounded-2xl p-6 flex flex-col justify-between gap-6 relative overflow-hidden hover:-translate-y-1 hover:border-[rgba(232,85,46,0.45)]"
                >
                  {/* Subtle hover radial ember sheen */}
                  <div
                    className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full bg-[#E8552E]/15 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    aria-hidden="true"
                  />

                  {/* Giant watermark numeral */}
                  <span
                    className="pointer-events-none select-none absolute top-3 right-4 font-serif italic text-6xl leading-none text-white/[0.05] group-hover:text-[#E8552E]/15 transition-colors"
                    aria-hidden="true"
                  >
                    {step.numeral}
                  </span>

                  <div className="relative z-10 space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#E8552E]/12 border border-[#E8552E]/35 flex items-center justify-center text-[#E8552E]">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A8A298]">
                        Step {step.code}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-serif text-2xl text-[#F4F1EA] mb-2.5 leading-snug">
                        {step.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#B8B2A8]">{step.detail}</p>
                    </div>
                  </div>

                  <div className="relative z-10 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#FF7849]">
                      {step.deliverable}
                    </span>
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#E8552E]/70 group-hover:bg-[#E8552E]"
                      aria-hidden="true"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
