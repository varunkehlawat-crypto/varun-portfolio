'use client';

import { RotateCcw } from 'lucide-react';
import { PROFILE, RESUME_PATH } from '@/data/profile';
import { triggerIntroReplay } from '@/frontend/lib/particleShapeStore';

export function Footer() {
  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    triggerIntroReplay();
  };

  return (
    <footer className="relative z-10 py-8 px-4 sm:px-8 border-t border-[rgba(244,241,234,0.09)] bg-[#070707]/90">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E8880]">
        <div className="flex items-center gap-3">
          <span className="font-serif text-lg text-[#F4F1EA]">
            VARUN<span className="text-[#E8552E]">.</span>
          </span>
          <span className="text-[#8E8880]">
            Full-Stack Developer · BCA (AI &amp; DS)
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5">
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center text-[#8E8880] hover:text-[#F4F1EA] transition-colors"
            style={{ textDecoration: 'none' }}
          >
            GitHub
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center text-[#8E8880] hover:text-[#F4F1EA] transition-colors"
            style={{ textDecoration: 'none' }}
          >
            LinkedIn
          </a>
          <a
            href={RESUME_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center text-[#8E8880] hover:text-[#F4F1EA] transition-colors"
            style={{ textDecoration: 'none' }}
          >
            Resume
          </a>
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
