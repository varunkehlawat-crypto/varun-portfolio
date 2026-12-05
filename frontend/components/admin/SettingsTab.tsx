'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, Save } from 'lucide-react';
import type { ParticleDensityPreset, SiteSettings } from '@/backend/lib/portfolio-types';

interface SettingsTabProps {
  settings: SiteSettings;
  onSave: (next: SiteSettings) => Promise<void>;
}

export function SettingsTab({ settings, onSave }: SettingsTabProps) {
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const hasUnsavedChanges = JSON.stringify(draft) !== JSON.stringify(settings);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(draft);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-1">
            Site Content &amp; 3D
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#F4F1EA]">
            Editorial Copy &amp; <span className="italic text-[#E8552E]">Settings</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {hasUnsavedChanges && (
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] px-3 py-1 rounded-full bg-[#E8552E]/15 border border-[#E8552E]/45 text-[#FF7849]">
              Unsaved changes
            </span>
          )}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 rounded-full glass-card inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F1EA] hover:border-[#E8552E]"
            style={{ textDecoration: 'none' }}
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Hero & Manifesto */}
      <div className="glass-panel rounded-2xl p-5 sm:p-7 space-y-5">
        <h2 className="font-serif text-2xl text-[#F4F1EA]">Hero &amp; Positioning</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-2">
              Hero Eyebrow
            </label>
            <input
              type="text"
              value={draft.eyebrow}
              onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value })}
              className="glass-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA]"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-2">
              Hero Headline
            </label>
            <input
              type="text"
              value={draft.headline}
              onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
              className="glass-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA]"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-2">
            Hero Subheadline
          </label>
          <textarea
            rows={3}
            value={draft.subheadline}
            onChange={(e) => setDraft({ ...draft, subheadline: e.target.value })}
            className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA] resize-y"
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-2">
            Manifesto / About Text
          </label>
          <textarea
            rows={3}
            value={draft.manifestoText}
            onChange={(e) => setDraft({ ...draft, manifestoText: e.target.value })}
            className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA] resize-y"
          />
        </div>
      </div>

      {/* Availability, Links & 3D */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-5 sm:p-7 space-y-4">
          <h2 className="font-serif text-2xl text-[#F4F1EA]">Contact &amp; Social Links</h2>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.08]">
            <div>
              <div className="text-sm font-medium text-[#F4F1EA]">Show Availability Badge</div>
              <div className="text-xs text-[#8E8880]">Displayed inside the Contact panel</div>
            </div>
            <input
              type="checkbox"
              checked={draft.availabilityEnabled}
              onChange={(e) => setDraft({ ...draft, availabilityEnabled: e.target.checked })}
              aria-label="Toggle availability badge"
              className="w-5 h-5 accent-[#E8552E]"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-2">
              Availability Status Label
            </label>
            <input
              type="text"
              value={draft.availabilityLabel}
              onChange={(e) => setDraft({ ...draft, availabilityLabel: e.target.value })}
              className="glass-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA]"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-2">
              Contact Email
            </label>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="glass-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA]"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-2">
              GitHub URL
            </label>
            <input
              type="url"
              value={draft.githubUrl}
              onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })}
              className="glass-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA]"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-2">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={draft.linkedinUrl}
              onChange={(e) => setDraft({ ...draft, linkedinUrl: e.target.value })}
              className="glass-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA]"
            />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 sm:p-7 space-y-4">
          <h2 className="font-serif text-2xl text-[#F4F1EA]">3D &amp; Resume Controls</h2>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.08]">
            <div>
              <div className="text-sm font-medium text-[#F4F1EA]">Show Resume Links</div>
              <div className="text-xs text-[#8E8880]">Toggle Resume CTAs in Navbar, Hero &amp; Footer</div>
            </div>
            <input
              type="checkbox"
              checked={draft.showResumeLink}
              onChange={(e) => setDraft({ ...draft, showResumeLink: e.target.checked })}
              aria-label="Toggle resume links"
              className="w-5 h-5 accent-[#E8552E]"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-2">
              Resume PDF Link
            </label>
            <input
              type="text"
              value={draft.resumeUrl}
              onChange={(e) => setDraft({ ...draft, resumeUrl: e.target.value })}
              className="glass-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA]"
            />
          </div>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.08]">
            <div>
              <div className="text-sm font-medium text-[#F4F1EA]">Enable Intro Preloader</div>
              <div className="text-xs text-[#8E8880]">00 → 100 overlay on first desktop load</div>
            </div>
            <input
              type="checkbox"
              checked={draft.enablePreloader}
              onChange={(e) => setDraft({ ...draft, enablePreloader: e.target.checked })}
              aria-label="Toggle intro preloader"
              className="w-5 h-5 accent-[#E8552E]"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-2">
              3D Particle Density Preset
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'balanced', 'high'] as ParticleDensityPreset[]).map((preset) => {
                const active = draft.particleDensity === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDraft({ ...draft, particleDensity: preset })}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-xl font-mono text-xs uppercase tracking-[0.12em] border transition-colors ${
                      active
                        ? 'bg-[#E8552E] text-[#070707] border-[#E8552E] font-semibold'
                        : 'bg-white/[0.03] border-white/[0.1] text-[#C8C2B8] hover:border-[#E8552E]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="min-h-[48px] px-7 rounded-full bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] font-medium text-sm inline-flex items-center gap-2 transition-colors disabled:opacity-60"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'Saving Changes...' : 'Save Content Settings'}</span>
        </button>
      </div>
    </form>
  );
}
