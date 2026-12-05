'use client';

import { useEffect, useState } from 'react';
import { FileText, Menu, X } from 'lucide-react';
import { RESUME_PATH } from '@/data/profile';

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Process', href: '#process' },
  { label: 'Stack', href: '#stack' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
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
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#070707]/85 backdrop-blur-md border-b border-[rgba(244,241,234,0.09)]">
      <nav
        aria-label="Primary"
        className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-8 py-3"
      >
        <a
          href="#top"
          className="inline-flex items-center min-h-[44px] font-serif text-2xl sm:text-[26px] tracking-tight text-[#F4F1EA] hover:text-[#FF7849] transition-colors"
          style={{ textDecoration: 'none' }}
        >
          VARUN<span className="text-[#E8552E]">.</span>
        </a>

        {/* Desktop navigation */}
        <div className="hidden md:flex items-center gap-6 lg:gap-8">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm text-[#8E8880] hover:text-[#F4F1EA] transition-colors py-2"
              style={{ textDecoration: 'none' }}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={RESUME_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-colors"
            style={{ textDecoration: 'none' }}
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Resume</span>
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
          className="md:hidden bg-[#0E0D0C] border-t border-[rgba(244,241,234,0.09)] px-4 py-4 flex flex-col gap-1"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] flex items-center px-3 rounded-lg text-base text-[#F4F1EA] hover:bg-[#131210] hover:text-[#E8552E] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
