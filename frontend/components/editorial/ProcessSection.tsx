const PROCESS_STEPS = [
  {
    numeral: '1',
    title: 'Scope & Architecture',
    detail:
      'Clarify user roles, data models, and route contracts before writing UI so frontend and API agree early.',
  },
  {
    numeral: '2',
    title: 'Interface & Systems',
    detail:
      'Build accessible, mobile-first components with clear typography, keyboard states, and consistent spacing.',
  },
  {
    numeral: '3',
    title: 'Full-Stack Engineering',
    detail:
      'Implement REST APIs, database persistence, JWT authentication, input validation, and rate limiting.',
  },
  {
    numeral: '4',
    title: 'Performance & Shipping',
    detail:
      'Audit bundle weights, check Lighthouse scores across mobile and desktop, and deploy cleanly to production.',
  },
] as const;

export function ProcessSection() {
  return (
    <section
      id="process"
      data-shape="orbit"
      className="relative z-10 py-20 sm:py-28 px-4 sm:px-8 border-t border-[rgba(244,241,234,0.09)]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 sm:mb-14 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-3">
            Process
          </p>
          <h2 className="font-serif text-4xl sm:text-6xl tracking-tight text-[#F4F1EA]">
            How I <span className="italic text-[#E8552E]">build</span> and ship
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[rgba(244,241,234,0.09)] bg-[#0E0D0C]/85">
          {PROCESS_STEPS.map((step, idx) => (
            <div
              key={step.numeral}
              className={`p-6 sm:p-8 flex flex-col justify-between gap-8 ${
                idx > 0 ? 'border-t sm:border-t-0 lg:border-l border-[rgba(244,241,234,0.09)]' : ''
              } ${
                idx >= 2 ? 'sm:border-t lg:border-t-0' : ''
              } ${
                idx === 1 || idx === 3 ? 'sm:border-l border-[rgba(244,241,234,0.09)]' : ''
              }`}
            >
              <span className="font-serif italic text-6xl sm:text-7xl leading-none text-[#E8552E]">
                {step.numeral}
              </span>
              <div>
                <h3 className="font-serif text-2xl text-[#F4F1EA] mb-2.5">{step.title}</h3>
                <p className="text-sm leading-relaxed text-[#8E8880]">{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
