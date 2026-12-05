'use client';

import { ArrowRight, FileText, Mail } from 'lucide-react';
import { PROFILE, RESUME_PATH } from '@/data/profile';
import { PROJECTS } from '@/data/projects';
import { PRIMARY_SKILLS } from '@/data/skills';
import { StatCounter } from '@/frontend/components/StatCounter';

const STATS = [
  { val: PROJECTS.length, label: 'Projects Built' },
  { val: PROJECTS.filter((p) => Boolean(p.liveUrl)).length, label: 'Live Deployments' },
  { val: PRIMARY_SKILLS.length, label: 'Primary Technologies' },
  { val: PROJECTS.filter((p) => Boolean(p.repoUrl)).length, label: 'Public Repositories' },
];

export function HeroSection() {
  return (
    <section
      id="top"
      data-shape="sphere"
      className="relative z-10 min-h-[92vh] flex flex-col justify-center pt-28 pb-16 px-4 sm:px-8"
    >
      <div className="max-w-6xl mx-auto w-full">
        <div className="max-w-2xl">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.18em] text-[#8E8880] mb-6 px-3.5 py-1.5 rounded-full bg-[#0E0D0C]/85 border border-[rgba(244,241,234,0.12)]">
            <span className="w-2 h-2 rounded-full bg-[#E8552E] flex-shrink-0" aria-hidden="true" />
            <span>Full-Stack Developer · Delhi, India</span>
          </div>

          {/* Single Editorial H1 */}
          <h1 className="font-serif text-[42px] xs:text-5xl sm:text-7xl md:text-[84px] leading-[1.02] tracking-tight text-[#F4F1EA] mb-6 min-h-[136px] sm:min-h-[172px]">
            Building <span className="italic text-[#E8552E]">end-to-end</span> web systems.
          </h1>

          {/* Grounded positioning subline */}
          <p className="text-base sm:text-lg leading-relaxed text-[#C8C2B8] max-w-xl mb-9 min-h-[132px] sm:min-h-[88px]">
            {PROFILE.heroBio}
          </p>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-12">
            <a
              href="#work"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full text-sm font-medium bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              <span>Selected Work</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href={RESUME_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full text-sm font-medium bg-[#0E0D0C]/90 text-[#F4F1EA] border border-[rgba(244,241,234,0.16)] hover:border-[#E8552E] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              <FileText className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
              <span>Resume</span>
            </a>

            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 text-sm font-medium text-[#8E8880] hover:text-[#F4F1EA] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              <Mail className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
              <span>Get in Touch</span>
            </a>
          </div>

          {/* Checkable factual counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-[rgba(244,241,234,0.09)]">
            {STATS.map(({ val, label }) => (
              <div
                key={label}
                className="p-3.5 rounded-xl bg-[#0E0D0C]/85 border border-[rgba(244,241,234,0.09)]"
              >
                <div className="font-serif text-3xl sm:text-4xl text-[#F4F1EA] leading-none">
                  <StatCounter to={val} />
                </div>
                <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8E8880] mt-2">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
