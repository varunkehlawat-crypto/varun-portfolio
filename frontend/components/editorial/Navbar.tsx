'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, FileText, Menu, X } from 'lucide-react';
import { trackEvent } from '@/frontend/lib/track';

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Process', href: '#process' },
  { label: 'Stack', href: '#stack' },
  { label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  showResumeLink?: boolean;
  resumeUrl?: string;
}

export function Navbar({ showResumeLink = false, resumeUrl = '/resume.pdf' }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#070707]/60 backdrop-blur-xl border-b border-white/[0.08]">
      <nav
        aria-label="Primary"
        className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-8 py-3"
      >
        <a
          href="#top"
          className="inline-flex items-center min-h-[44px] font-serif text-xl sm:text-[25px] tracking-tight text-[#F4F1EA] hover:text-[#FF7849] transition-colors whitespace-nowrap"
          style={{ textDecoration: 'none' }}
        >
          <span>
            Varun <span className="italic text-[#E8552E]">Kehlawat</span>
          </span>
        </a>

        {/* Desktop navigation inside a frosted glass pill */}
        <div className="hidden md:flex items-center gap-1 px-2 py-1 rounded-full bg-white/[0.03] border border-white/[0.08] backdrop-blur-md">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="px-3.5 py-1.5 rounded-full text-sm text-[#A59F96] hover:text-[#F4F1EA] hover:bg-white/[0.06] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          {showResumeLink && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('resume_click', { target: resumeUrl })}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#F4F1EA] glass-card hover:border-[#E8552E] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              <FileText className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
              <span>Resume</span>
            </a>
          )}

          <a
            href="#contact"
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium text-[#F4F1EA] glass-card hover:border-[#E8552E] transition-colors"
            style={{ textDecoration: 'none' }}
          >
            <span>Let&apos;s Talk</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="editorial-mobile-menu"
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full border border-[rgba(244,241,234,0.16)] text-[#F4F1EA] hover:border-[#E8552E] transition-colors"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          id="editorial-mobile-menu"
          className="md:hidden bg-[#0E0D0C]/90 backdrop-blur-xl border-t border-white/[0.08] px-4 py-4 flex flex-col gap-1"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] flex items-center px-3 rounded-lg text-base text-[#F4F1EA] hover:bg-white/[0.06] hover:text-[#E8552E] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              {item.label}
            </a>
          ))}
          {showResumeLink && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackEvent('resume_click', { target: resumeUrl });
                setMobileOpen(false);
              }}
              className="min-h-[44px] flex items-center gap-2 px-3 rounded-lg text-base text-[#E8552E] hover:bg-white/[0.06] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Resume</span>
            </a>
          )}
        </div>
      )}
    </header>
  );
}
