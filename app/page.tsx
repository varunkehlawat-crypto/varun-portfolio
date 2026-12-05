'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { MotionConfig } from 'motion/react';
import { Menu, X, FileText, ArrowRight, ExternalLink } from 'lucide-react';
import { GithubIcon } from '@/frontend/components/icons';
import { PROFILE, TYPEWRITER_ROLES, RESUME_PATH, GITHUB_USERNAME } from '@/data/profile';
import { PROJECTS } from '@/data/projects';
import { PRIMARY_SKILLS, FAMILIAR_SKILLS } from '@/data/skills';
import { TechIcon } from '@/frontend/components/TechIcon';
import { ProjectCard } from '@/frontend/components/ProjectCard';
import { StatCounter } from '@/frontend/components/StatCounter';
import { ContactSection } from '@/frontend/components/ContactSection';
import { TypewriterRoles } from '@/frontend/components/ui/typewriter-roles';
import { InView } from '@/frontend/components/ui/in-view';

const ThreeScene = dynamic(() => import('@/frontend/components/canvas/ThreeScene'), {
  ssr: false,
  loading: () => (
    <div
      className="w-full h-full"
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, rgba(53,228,255,0.14) 0%, rgba(162,119,255,0.08) 32%, rgba(7,10,20,1) 72%)',
      }}
    />
  ),
});

const GitHubHeatmap = dynamic(() => import('@/frontend/components/GitHubHeatmap'), {
  ssr: false,
  loading: () => (
    <div className="p-7 rounded-2xl bg-white/[0.03] border border-white/10">
      <div className="h-6 w-48 rounded bg-white/10 animate-pulse mb-4" />
      <div className="h-32 rounded-xl bg-white/5 animate-pulse" />
    </div>
  ),
});

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'GitHub', href: '#github' },
  { label: 'Contact', href: '#contact' },
];

const STATS = [
  { val: PROJECTS.length, suffix: '', label: 'Projects Built' },
  { val: PROJECTS.filter((p) => Boolean(p.liveUrl)).length, suffix: '', label: 'Live Deployments' },
  { val: PRIMARY_SKILLS.length, suffix: '', label: 'Primary Technologies' },
  { val: PROJECTS.filter((p) => Boolean(p.repoUrl)).length, suffix: '', label: 'Public Repositories' },
];

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen overflow-x-hidden" style={{ background: 'var(--bg)' }}>
        {/* Skip to main content link for keyboard accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[#35E4FF] focus:text-[#04060f] focus:font-semibold focus:text-sm"
        >
          Skip to main content
        </a>

        {/* ── Header & Navigation ─────────────────────────────────── */}
        <header
          className="fixed top-0 left-0 right-0 z-50"
          style={{
            background: 'rgba(7, 10, 20, 0.78)',
            backdropFilter: 'blur(20px) saturate(160%)',
            WebkitBackdropFilter: 'blur(20px) saturate(160%)',
            borderBottom: '1px solid rgba(53, 228, 255, 0.12)',
          }}
        >
          <nav
            aria-label="Primary"
            className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-8 py-3"
          >
            <a
              href="#top"
              className="flex items-center gap-2.5 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF] rounded-lg"
              style={{ textDecoration: 'none' }}
            >
              <Image
                src="/favicon.png"
                alt="Varun Kehlawat logo"
                width={34}
                height={34}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-[rgba(53,228,255,0.4)]"
                priority
              />
              <span className="text-sm sm:text-base font-bold gradient-text tracking-tight">
                {PROFILE.name}
              </span>
            </a>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-7">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-sm font-medium text-[#b8c3e0] hover:text-[#35E4FF] transition-colors py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF] rounded"
                  style={{ textDecoration: 'none' }}
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              {/* Resume button (C1) */}
              <a
                href={RESUME_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#EAF0FF] bg-white/5 border border-white/15 hover:border-[#35E4FF]/50 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
                style={{ textDecoration: 'none' }}
              >
                <FileText className="w-4 h-4 text-[#35E4FF]" aria-hidden="true" />
                <span>Resume</span>
              </a>

              <a
                href="#contact"
                className="hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
                style={{
                  background: 'var(--grad)',
                  color: '#04060f',
                  textDecoration: 'none',
                }}
              >
                <span>Contact</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              {/* Mobile menu toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-menu"
                className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl text-[#35E4FF] bg-[rgba(53,228,255,0.08)] border border-[rgba(53,228,255,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </nav>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div
              id="mobile-nav-menu"
              className="md:hidden px-4 pb-5 pt-2 flex flex-col gap-1 border-t border-white/10"
              style={{ background: 'rgba(7, 10, 20, 0.97)' }}
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="min-h-[44px] flex items-center px-3 rounded-lg text-base font-medium text-[#EAF0FF] hover:bg-white/5 hover:text-[#35E4FF] transition-colors"
                  style={{ textDecoration: 'none' }}
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}
        </header>

        {/* ── Main Content ────────────────────────────────────────── */}
        <main id="main-content">
          {/* ── Hero ──────────────────────────────────────────────── */}
          <section className="relative min-h-[92vh] flex flex-col items-center justify-center overflow-hidden pt-24 pb-16 px-4 sm:px-6">
            <div className="absolute inset-0 z-0">
              <ThreeScene className="w-full h-full" />
            </div>

            {/* Contrast overlays */}
            <div
              className="absolute inset-0 z-[1] pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(7,10,20,0.25) 0%, rgba(7,10,20,0.82) 100%)',
              }}
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 z-[1] grid-bg opacity-15 pointer-events-none"
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto w-full">
              {/* Availability badge */}
              <div className="inline-flex items-center gap-2 text-xs text-[#b8c3e0] font-mono tracking-wide mb-5 px-3.5 py-1.5 border border-white/15 rounded-full bg-[rgba(16,21,44,0.65)]">
                <span
                  className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0"
                  aria-hidden="true"
                />
                <span>{PROFILE.statusBadge}</span>
              </div>

              {/* Single H1 */}
              <h1 className="text-4xl xs:text-5xl sm:text-7xl font-black tracking-tight leading-tight mb-3">
                <span className="gradient-text">{PROFILE.name}</span>
              </h1>

              {/* Typewriter Roles */}
              <TypewriterRoles roles={TYPEWRITER_ROLES} />

              {/* Honest, specific hero summary (M6) */}
              <p className="text-sm sm:text-lg max-w-2xl leading-relaxed mb-8 text-[#b8c3e0]">
                {PROFILE.heroBio}
              </p>

              {/* Primary Hero CTAs: Projects, Resume (C1), GitHub, LinkedIn (1 of 3) */}
              <div className="flex flex-wrap gap-3 justify-center items-center w-full">
                <a
                  href="#projects"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl text-sm sm:text-base font-semibold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
                  style={{
                    background: 'var(--grad)',
                    color: '#04060f',
                    textDecoration: 'none',
                  }}
                >
                  <span>View Projects</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href={RESUME_PATH}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl text-sm sm:text-base font-semibold glass text-[#EAF0FF] hover:border-[#35E4FF]/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
                  style={{ textDecoration: 'none' }}
                >
                  <FileText className="w-4 h-4 text-[#35E4FF]" aria-hidden="true" />
                  <span>Resume (PDF)</span>
                </a>

                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl text-sm sm:text-base font-semibold glass text-[#EAF0FF] hover:border-[#35E4FF]/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
                  style={{ textDecoration: 'none' }}
                >
                  <GithubIcon className="w-4 h-4" aria-hidden="true" />
                  <span>GitHub</span>
                </a>

                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl text-sm sm:text-base font-semibold glass text-[#EAF0FF] hover:border-[#35E4FF]/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
                  style={{ textDecoration: 'none' }}
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>

          {/* ── About & Checkable Stats (M1, M6) ──────────────────── */}
          <section className="py-16 sm:py-24 px-4 sm:px-6" id="about">
            <div className="max-w-5xl mx-auto">
              <InView>
                <div className="grid md:grid-cols-2 gap-10 sm:gap-12 items-start">
                  <div>
                    <p className="text-xs tracking-widest uppercase font-semibold mb-2 text-[#35E4FF]">
                      About Me
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-5 text-[#EAF0FF]">
                      Full-Stack Developer &amp;{' '}
                      <span className="gradient-text">BCA (AI &amp; DS) Student</span>
                    </h2>

                    <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#b8c3e0] mb-6">
                      {PROFILE.aboutParagraphs.map((para) => (
                        <p key={para}>{para}</p>
                      ))}
                    </div>

                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 text-xs sm:text-sm text-[#b8c3e0] space-y-1">
                      <div>
                        <span className="font-semibold text-[#EAF0FF]">Education: </span>
                        {PROFILE.education}
                      </div>
                      <div>
                        <span className="font-semibold text-[#EAF0FF]">Location: </span>
                        {PROFILE.location}
                      </div>
                    </div>
                  </div>

                  {/* Checkable Stats (M1) */}
                  <div className="grid grid-cols-2 gap-4">
                    {STATS.map(({ val, suffix, label }) => (
                      <div
                        key={label}
                        className="flex flex-col items-center justify-center text-center py-7 px-4 rounded-2xl relative overflow-hidden"
                        style={{
                          background: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(255,255,255,0.09)',
                        }}
                      >
                        <div
                          className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-px"
                          style={{
                            background:
                              'linear-gradient(90deg, transparent, rgba(53,228,255,0.6), transparent)',
                          }}
                          aria-hidden="true"
                        />
                        <span className="text-3xl sm:text-4xl font-black gradient-text">
                          <StatCounter to={val} suffix={suffix} />
                        </span>
                        <span className="text-xs sm:text-sm mt-2 text-[#96A2C6] font-medium">
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </InView>
            </div>
          </section>

          {/* ── Projects (C2, C3) ─────────────────────────────────── */}
          <section className="py-16 sm:py-24 px-4 sm:px-6" id="projects">
            <div className="max-w-6xl mx-auto">
              <InView>
                <div className="text-center mb-10 sm:mb-14">
                  <p className="text-xs tracking-widest uppercase font-semibold mb-2 text-[#35E4FF]">
                    Selected Work
                  </p>
                  <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-3 text-[#EAF0FF]">
                    Projects I&apos;ve <span className="gradient-text">Built</span>
                  </h2>
                  <p className="text-sm sm:text-base max-w-2xl mx-auto text-[#96A2C6]">
                    Full-stack and frontend applications with live deployments and source code repositories.
                  </p>
                </div>
              </InView>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {PROJECTS.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </div>
          </section>

          {/* ── Skills (M5, m3) ───────────────────────────────────── */}
          <section
            className="py-16 sm:py-24 px-4 sm:px-6 border-t border-white/5"
            id="skills"
          >
            <div className="max-w-6xl mx-auto">
              <InView>
                <div className="text-center mb-10 sm:mb-14">
                  <p className="text-xs tracking-widest uppercase font-semibold mb-2 text-[#35E4FF]">
                    Tech Stack
                  </p>
                  <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-3 text-[#EAF0FF]">
                    Tools &amp; <span className="gradient-text">Technologies</span>
                  </h2>
                  <p className="text-sm sm:text-base max-w-xl mx-auto text-[#96A2C6]">
                    Grouped by technologies actively used in my projects versus tools I am familiar with from coursework and specific features.
                  </p>
                </div>
              </InView>

              {/* Primary Stack */}
              <div className="mb-12">
                <h3 className="text-sm font-semibold uppercase tracking-widest text-[#35E4FF] mb-4">
                  Primary Stack
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
                  {PRIMARY_SKILLS.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex flex-col items-center text-center gap-2.5 p-4 sm:p-5 rounded-2xl"
                      style={{
                        background: `linear-gradient(135deg, ${skill.color}12, rgba(255,255,255,0.02))`,
                        border: `1px solid ${skill.color}30`,
                      }}
                    >
                      <TechIcon iconKey={skill.iconKey} color={skill.color} className="w-8 h-8" />
                      <div>
                        <div className="text-sm font-semibold text-[#EAF0FF]">{skill.name}</div>
                        {skill.evidence && (
                          <div className="text-[11px] text-[#96A2C6] mt-0.5 leading-snug">
                            {skill.evidence}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Familiar */}
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-widest text-[#96A2C6] mb-4">
                  Familiar With
                </h3>
                <div className="flex flex-wrap gap-3">
                  {FAMILIAR_SKILLS.map((skill) => (
                    <div
                      key={skill.id}
                      className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10"
                    >
                      <TechIcon iconKey={skill.iconKey} color={skill.color} className="w-5 h-5" />
                      <span className="text-sm font-medium text-[#EAF0FF]">{skill.name}</span>
                      {skill.evidence && (
                        <span className="text-xs text-[#96A2C6] hidden sm:inline">
                          · {skill.evidence}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ── GitHub Activity (M2) ──────────────────────────────── */}
          <section className="py-16 sm:py-24 px-4 sm:px-6" id="github">
            <div className="max-w-6xl mx-auto">
              <GitHubHeatmap username={GITHUB_USERNAME} />
            </div>
          </section>

          {/* ── Contact (M3, m2, m4) ──────────────────────────────── */}
          <ContactSection
            email={PROFILE.email}
            linkedin={PROFILE.linkedin}
            github={PROFILE.github}
          />
        </main>

        {/* ── Footer (M4: no Admin link; m2: LinkedIn 3 of 3) ─────── */}
        <footer
          className="py-8 px-4 sm:px-8 text-xs text-[#96A2C6]"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-5xl mx-auto">
            <span className="font-bold gradient-text text-sm">{PROFILE.name}</span>

            <span className="text-center text-[#96A2C6]">
              Full-Stack Developer · BCA (AI &amp; DS), K.R. Mangalam University
            </span>

            <div className="flex flex-wrap justify-center items-center gap-5">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 text-[#b8c3e0] hover:text-[#35E4FF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF] rounded"
                style={{ textDecoration: 'none' }}
              >
                GitHub
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 text-[#b8c3e0] hover:text-[#35E4FF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF] rounded"
                style={{ textDecoration: 'none' }}
              >
                LinkedIn
              </a>
              <a
                href={RESUME_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 text-[#b8c3e0] hover:text-[#35E4FF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF] rounded"
                style={{ textDecoration: 'none' }}
              >
                Resume
              </a>
              <span>© {new Date().getFullYear()}</span>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
