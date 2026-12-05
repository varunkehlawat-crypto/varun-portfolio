'use client';

import { ArrowRight, FileText, Mail } from 'lucide-react';
import type { CmsProject, CmsSkill, SiteSettings } from '@/backend/lib/portfolio-types';
import { StatCounter } from '@/frontend/components/StatCounter';
import { trackEvent } from '@/frontend/lib/track';

interface HeroSectionProps {
  settings: SiteSettings;
  projects: CmsProject[];
  skills: CmsSkill[];
}

function renderHeadline(headline: string) {
  const accentPhrase = 'end-to-end';
  const idx = headline.toLowerCase().indexOf(accentPhrase);
  if (idx === -1) return headline;
  const before = headline.slice(0, idx);
  const match = headline.slice(idx, idx + accentPhrase.length);
  const after = headline.slice(idx + accentPhrase.length);
  return (
    <>
      {before}
      <span className="italic text-[#E8552E]">{match}</span>
      {after}
    </>
  );
}

export function HeroSection({ settings, projects, skills }: HeroSectionProps) {
  const stats = [
    { val: projects.length, label: 'Projects Built' },
    { val: projects.filter((p) => Boolean(p.liveUrl)).length, label: 'Live Deployments' },
    {
      val: skills.filter((s) => s.category === 'primary').length,
      label: 'Primary Technologies',
    },
    { val: projects.filter((p) => Boolean(p.repoUrl)).length, label: 'Public Repositories' },
  ];

  return (
    <section
      id="top"
      data-shape="sphere"
      className="relative z-10 min-h-[92vh] flex flex-col justify-center pt-28 pb-16 px-4 sm:px-8"
    >
      <div className="max-w-6xl mx-auto w-full">
        <div className="max-w-2xl">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2.5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.18em] text-[#C8C2B8] mb-6 px-3.5 py-1.5 rounded-full glass-card">
            <span className="w-2 h-2 rounded-full bg-[#E8552E] flex-shrink-0" aria-hidden="true" />
            <span>{settings.eyebrow}</span>
          </div>

          {/* Single Editorial H1 */}
          <h1 className="font-serif text-[42px] xs:text-5xl sm:text-7xl md:text-[84px] leading-[1.02] tracking-tight text-[#F4F1EA] mb-6 min-h-[136px] sm:min-h-[172px]">
            {renderHeadline(settings.headline)}
          </h1>

          {/* Grounded positioning subline */}
          <p className="text-base sm:text-lg leading-relaxed text-[#C8C2B8] max-w-xl mb-9 min-h-[132px] sm:min-h-[88px]">
            {settings.subheadline}
          </p>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-12">
            <a
              href="#work"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full text-sm font-medium bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-all shadow-[0_10px_28px_rgba(232,85,46,0.28)]"
              style={{ textDecoration: 'none' }}
            >
              <span>Selected Work</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>

            {settings.showResumeLink && (
              <a
                href={settings.resumeUrl || '/resume.pdf'}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('resume_click', { target: settings.resumeUrl || '/resume.pdf' })
                }
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full text-sm font-medium text-[#F4F1EA] glass-card hover:border-[#E8552E] transition-colors"
                style={{ textDecoration: 'none' }}
              >
                <FileText className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
                <span>Resume</span>
              </a>
            )}

            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-full text-sm font-medium text-[#F4F1EA] glass-card hover:border-[#E8552E] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              <Mail className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
              <span>Get in Touch</span>
            </a>
          </div>

          {/* Checkable factual counters inside frosted glass tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/[0.08]">
            {stats.map(({ val, label }) => (
              <div key={label} className="p-3.5 rounded-2xl glass-card">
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
