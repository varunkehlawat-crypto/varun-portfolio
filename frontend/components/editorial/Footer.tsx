'use client';

import { RotateCcw } from 'lucide-react';
import { triggerIntroReplay } from '@/frontend/lib/particleShapeStore';
import { trackEvent } from '@/frontend/lib/track';

interface FooterProps {
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl?: string;
  showResumeLink?: boolean;
}

export function Footer({
  githubUrl,
  linkedinUrl,
  resumeUrl = '/resume.pdf',
  showResumeLink = false,
}: FooterProps) {
  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    triggerIntroReplay();
  };

  return (
    <footer className="relative z-10 py-8 px-4 sm:px-8 border-t border-white/[0.08] bg-[#070707]/70 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E8880]">
        <div className="flex items-center gap-3">
          <span className="font-serif text-lg text-[#F4F1EA]">
            Varun <span className="italic text-[#E8552E]">Kehlawat</span>
          </span>
          <span className="text-[#8E8880]">
            Full-Stack Developer · BCA (AI &amp; DS)
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center text-[#8E8880] hover:text-[#F4F1EA] transition-colors"
            style={{ textDecoration: 'none' }}
          >
            GitHub
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center text-[#8E8880] hover:text-[#F4F1EA] transition-colors"
            style={{ textDecoration: 'none' }}
          >
            LinkedIn
          </a>
          {showResumeLink && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('resume_click', { target: resumeUrl })}
              className="min-h-[44px] inline-flex items-center text-[#8E8880] hover:text-[#F4F1EA] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              Resume
            </a>
          )}
          <button
            type="button"
            onClick={handleReplay}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-[#8E8880] hover:text-[#E8552E] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Replay Intro</span>
          </button>
          <span className="font-mono">© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
