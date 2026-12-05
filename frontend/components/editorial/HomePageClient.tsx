'use client';

import { useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import type { PortfolioPayload } from '@/backend/lib/portfolio-types';
import type { ParticleShapeId } from '@/src/config/particleScene.config';
import { GITHUB_USERNAME } from '@/data/profile';
import { setScrollShape } from '@/frontend/lib/particleShapeStore';
import { trackEvent } from '@/frontend/lib/track';
import { ParticleCanvasShell } from '@/frontend/components/particles/ParticleCanvasShell';
import { PreloaderOverlay } from '@/frontend/components/editorial/PreloaderOverlay';
import { Navbar } from '@/frontend/components/editorial/Navbar';
import { HeroSection } from '@/frontend/components/editorial/HeroSection';
import { ScrollManifesto } from '@/frontend/components/editorial/ScrollManifesto';
import { CapabilitiesSection } from '@/frontend/components/editorial/CapabilitiesSection';
import { SelectedWorkSection } from '@/frontend/components/editorial/SelectedWorkSection';
import { ProcessSection } from '@/frontend/components/editorial/ProcessSection';
import { TechStackSection } from '@/frontend/components/editorial/TechStackSection';
import { ContactSection } from '@/frontend/components/ContactSection';
import { Footer } from '@/frontend/components/editorial/Footer';

interface HomePageClientProps {
  initialData: PortfolioPayload;
}

function extractGithubUsername(url: string): string {
  try {
    const parsed = new URL(url);
    const segment = parsed.pathname.split('/').filter(Boolean)[0];
    return segment || GITHUB_USERNAME;
  } catch {
    return GITHUB_USERNAME;
  }
}

export function HomePageClient({ initialData }: HomePageClientProps) {
  const { settings, projects, skills, processSteps } = initialData;
  const githubUsername = extractGithubUsername(settings.githubUrl);

  // Record a lightweight, cookie-free page_view once per client mount
  useEffect(() => {
    trackEvent('page_view', { path: '/' });
  }, []);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('main section[data-shape]'),
    );
    if (!sections.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const shape = entry.target.getAttribute('data-shape') as ParticleShapeId | null;
            if (shape) {
              setScrollShape(shape);
            }
          }
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0 },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ParticleCanvasShell densityPreset={settings.particleDensity} />
      <PreloaderOverlay enabled={settings.enablePreloader} />

      <div className="relative z-10 min-h-screen overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-full focus:bg-[#E8552E] focus:text-[#070707] focus:font-medium focus:text-sm"
        >
          Skip to main content
        </a>

        <Navbar showResumeLink={settings.showResumeLink} resumeUrl={settings.resumeUrl} />

        <main id="main-content">
          <HeroSection settings={settings} projects={projects} skills={skills} />
          <ScrollManifesto
            manifestoText={settings.manifestoText}
            education={settings.education}
            roleSummary={settings.roleSummary}
          />
          <CapabilitiesSection />
          <SelectedWorkSection projects={projects} />
          <ProcessSection steps={processSteps} />
          <TechStackSection
            skills={skills}
            projects={projects}
            githubUsername={githubUsername}
          />
          <ContactSection
            email={settings.email}
            linkedin={settings.linkedinUrl}
            github={settings.githubUrl}
            availabilityEnabled={settings.availabilityEnabled}
            availabilityLabel={settings.availabilityLabel}
          />
        </main>

        <Footer
          githubUrl={settings.githubUrl}
          linkedinUrl={settings.linkedinUrl}
          resumeUrl={settings.resumeUrl}
          showResumeLink={settings.showResumeLink}
        />
      </div>
    </MotionConfig>
  );
}
