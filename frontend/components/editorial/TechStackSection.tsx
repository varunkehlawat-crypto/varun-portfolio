'use client';

import dynamic from 'next/dynamic';
import type { CmsSkill } from '@/backend/lib/portfolio-types';
import { TechIcon } from '@/frontend/components/TechIcon';

const GitHubHeatmap = dynamic(() => import('@/frontend/components/GitHubHeatmap'), {
  ssr: false,
  loading: () => (
    <div className="p-7 rounded-2xl bg-[#0E0D0C] border border-[rgba(244,241,234,0.09)]">
      <div className="h-6 w-48 rounded bg-[#131210] animate-pulse mb-4" />
      <div className="h-32 rounded-xl bg-[#131210] animate-pulse" />
    </div>
  ),
});

interface TechStackSectionProps {
  skills: CmsSkill[];
  githubUsername: string;
}

export function TechStackSection({ skills, githubUsername }: TechStackSectionProps) {
  const primarySkills = skills.filter((s) => s.category === 'primary');
  const familiarSkills = skills.filter((s) => s.category === 'familiar');

  return (
    <section
      id="stack"
      data-shape="orbit"
      className="relative z-10 py-20 sm:py-28 px-4 sm:px-8 border-t border-[rgba(244,241,234,0.09)]"
    >
      <div className="max-w-6xl mx-auto space-y-16">
        <div>
          <div className="mb-10 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-3">
              Tech Stack
            </p>
            <h2 className="font-serif text-4xl sm:text-6xl tracking-tight text-[#F4F1EA]">
              Tools &amp; <span className="italic text-[#E8552E]">technologies</span>
            </h2>
            <p className="text-sm sm:text-base text-[#8E8880] mt-3">
              Primary technologies used across my shipped projects, alongside tools used in coursework and specialized features.
            </p>
          </div>

          {/* Primary Stack */}
          <div className="mb-10">
            <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#E8552E] mb-4">
              Primary Stack
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {primarySkills.map((skill) => (
                <div
                  key={skill.id}
                  className="editorial-card editorial-card-hover rounded-2xl p-4 sm:p-5 flex flex-col gap-3"
                >
                  <TechIcon iconKey={skill.iconKey} color="#E8552E" className="w-7 h-7" />
                  <div>
                    <div className="text-sm font-medium text-[#F4F1EA]">{skill.name}</div>
                    {skill.evidence && (
                      <div className="text-[11px] text-[#8E8880] mt-1 leading-snug">
                        {skill.evidence}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Familiar With */}
          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#8E8880] mb-4">
              Familiar With
            </h3>
            <div className="flex flex-wrap gap-3">
              {familiarSkills.map((skill) => (
                <div
                  key={skill.id}
                  className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#0E0D0C] border border-[rgba(244,241,234,0.1)]"
                >
                  <TechIcon iconKey={skill.iconKey} color="#8E8880" className="w-4 h-4" />
                  <span className="text-sm text-[#F4F1EA]">{skill.name}</span>
                  {skill.evidence && (
                    <span className="text-xs text-[#8E8880] hidden sm:inline">
                      · {skill.evidence}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* GitHub Activity */}
        <div id="github" className="pt-10 border-t border-[rgba(244,241,234,0.09)]">
          <GitHubHeatmap username={githubUsername} />
        </div>
      </div>
    </section>
  );
}
