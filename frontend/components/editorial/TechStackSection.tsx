'use client';

import dynamic from 'next/dynamic';
import type { CmsProject, CmsSkill } from '@/backend/lib/portfolio-types';
import { TechStackGlassWave3D } from './TechStackGlassWave3D';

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
  projects: CmsProject[];
  githubUsername: string;
}

export function TechStackSection({
  skills,
  projects,
  githubUsername,
}: TechStackSectionProps) {
  return (
    <section
      id="stack"
      data-shape="orbit"
      className="relative z-10 py-20 sm:py-28 px-4 sm:px-8 border-t border-[rgba(244,241,234,0.09)] overflow-x-clip"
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
            <p className="text-sm sm:text-base text-[#A8A298] mt-3 leading-relaxed">
              Primary technologies used across my shipped projects, alongside tools used in coursework and specialized features.
            </p>
          </div>

          <TechStackGlassWave3D skills={skills} projects={projects} />
        </div>

        {/* GitHub Activity */}
        <div id="github" className="pt-10 border-t border-[rgba(244,241,234,0.09)]">
          <GitHubHeatmap username={githubUsername} />
        </div>
      </div>
    </section>
  );
}
