'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { CmsProject } from '@/backend/lib/portfolio-types';

interface ProjectsTabProps {
  projects: CmsProject[];
  onSaveProject: (project: Partial<CmsProject> & { title: string; summary: string }) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onReorderProjects: (orderedIds: string[]) => Promise<void>;
}

const EMPTY_FORM = {
  id: '',
  slug: '',
  title: '',
  summary: '',
  problem: '',
  role: '',
  techStackText: '',
  featuresText: '',
  liveUrl: '',
  repoUrl: '',
  backendRepoUrl: '',
  screenshot: '',
  previewMode: 'iframe' as 'iframe' | 'screenshot',
  featured: true,
  published: true,
};

export function ProjectsTab({
  projects,
  onSaveProject,
  onDeleteProject,
  onReorderProjects,
}: ProjectsTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  function openNew() {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(project: CmsProject) {
    setForm({
      id: project.id,
      slug: project.slug,
      title: project.title,
      summary: project.summary,
      problem: project.problem,
      role: project.role,
      techStackText: project.techStack.join(', '),
      featuresText: project.features.join('\n'),
      liveUrl: project.liveUrl ?? '',
      repoUrl: project.repoUrl ?? '',
      backendRepoUrl: project.backendRepoUrl ?? '',
      screenshot: project.screenshot ?? '',
      previewMode: project.previewMode,
      featured: project.featured,
      published: project.published,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.summary.trim()) return;
    setSaving(true);
    try {
      await onSaveProject({
        ...(form.id ? { id: form.id } : {}),
        slug: form.slug.trim() || undefined,
        title: form.title.trim(),
        summary: form.summary.trim(),
        problem: form.problem.trim(),
        role: form.role.trim(),
        techStack: form.techStackText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        features: form.featuresText
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean),
        liveUrl: form.liveUrl.trim() || undefined,
        repoUrl: form.repoUrl.trim() || undefined,
        backendRepoUrl: form.backendRepoUrl.trim() || undefined,
        screenshot: form.screenshot.trim() || undefined,
        previewMode: form.previewMode,
        featured: form.featured,
        published: form.published,
      });
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function moveProject(index: number, delta: -1 | 1) {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= projects.length) return;
    const copy = [...projects];
    const [item] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, item);
    await onReorderProjects(copy.map((p) => p.id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-1">
            Projects CRUD
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#F4F1EA]">
            3D Showcase <span className="italic text-[#E8552E]">Projects</span>
          </h1>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="min-h-[44px] px-5 rounded-full bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] font-medium text-sm inline-flex items-center gap-2 transition-colors self-start"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Project</span>
        </button>
      </div>

      <div className="space-y-3">
        {projects.map((project, index) => (
          <div
            key={project.id}
            className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-[#E8552E]">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h2 className="font-serif text-2xl text-[#F4F1EA]">{project.title}</h2>
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.12em] px-2.5 py-0.5 rounded-full border ${
                    project.published
                      ? 'bg-emerald-500/10 border-emerald-400/35 text-emerald-300'
                      : 'bg-white/[0.04] border-white/[0.15] text-[#A8A298]'
                  }`}
                >
                  {project.published ? 'Published' : 'Draft'}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.1] text-[#A8A298]">
                  {project.previewMode}
                </span>
              </div>

              <p className="text-sm text-[#B8B2A8] line-clamp-2">{project.summary}</p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.techStack.slice(0, 6).map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.1] text-[#D6D0C6]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => moveProject(index, -1)}
                disabled={index === 0}
                aria-label={`Move ${project.title} up`}
                className="min-w-[40px] min-h-[40px] rounded-xl glass-card inline-flex items-center justify-center text-[#F4F1EA] disabled:opacity-35 hover:border-[#E8552E]"
              >
                <ArrowUp className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => moveProject(index, 1)}
                disabled={index === projects.length - 1}
                aria-label={`Move ${project.title} down`}
                className="min-w-[40px] min-h-[40px] rounded-xl glass-card inline-flex items-center justify-center text-[#F4F1EA] disabled:opacity-35 hover:border-[#E8552E]"
              >
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onSaveProject({ ...project, published: !project.published })
                }
                className="min-h-[40px] px-3 rounded-xl glass-card inline-flex items-center gap-1.5 text-xs text-[#F4F1EA] hover:border-[#E8552E]"
              >
                {project.published ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                    <span>Set Draft</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                    <span>Publish</span>
                  </>
                )}
              </button>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title} live site`}
                  className="min-w-[40px] min-h-[40px] rounded-xl glass-card inline-flex items-center justify-center text-[#F4F1EA] hover:border-[#E8552E]"
                >
                  <ExternalLink className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
                </a>
              )}

              <button
                type="button"
                onClick={() => openEdit(project)}
                className="min-h-[40px] px-3.5 rounded-xl glass-card inline-flex items-center gap-1.5 text-xs text-[#F4F1EA] hover:border-[#E8552E]"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => onDeleteProject(project.id)}
                aria-label={`Delete ${project.title}`}
                className="min-w-[40px] min-h-[40px] rounded-xl border border-red-400/25 bg-red-950/25 inline-flex items-center justify-center text-red-200 hover:bg-red-950/50"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Project Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#070707]/85 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar glass-panel rounded-3xl p-6 sm:p-8 space-y-4"
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <h2 id="project-modal-title" className="font-serif text-2xl sm:text-3xl text-[#F4F1EA]">
                {form.id ? 'Edit Project' : 'New Project'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close project editor"
                className="min-w-[44px] min-h-[44px] rounded-full border border-white/[0.14] inline-flex items-center justify-center text-[#F4F1EA]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-1.5">
                  Title
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="glass-input w-full min-h-[44px] px-3.5 rounded-xl text-sm text-[#F4F1EA]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-1.5">
                  Slug
                </label>
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="auto-generated if empty"
                  className="glass-input w-full min-h-[44px] px-3.5 rounded-xl text-sm text-[#F4F1EA]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-1.5">
                Summary (1–2 lines)
              </label>
              <textarea
                required
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-1.5">
                  Problem
                </label>
                <textarea
                  rows={3}
                  value={form.problem}
                  onChange={(e) => setForm({ ...form, problem: e.target.value })}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-1.5">
                  My Role
                </label>
                <textarea
                  rows={3}
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-1.5">
                Tech Stack (comma-separated)
              </label>
              <input
                value={form.techStackText}
                onChange={(e) => setForm({ ...form, techStackText: e.target.value })}
                placeholder="React, Node.js, PostgreSQL"
                className="glass-input w-full min-h-[44px] px-3.5 rounded-xl text-sm text-[#F4F1EA]"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-1.5">
                Key Features (one bullet per line)
              </label>
              <textarea
                rows={4}
                value={form.featuresText}
                onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                className="glass-input w-full px-3.5 py-2.5 rounded-xl text-sm text-[#F4F1EA]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-1.5">
                  Live URL
                </label>
                <input
                  value={form.liveUrl}
                  onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                  className="glass-input w-full min-h-[44px] px-3.5 rounded-xl text-sm text-[#F4F1EA]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-1.5">
                  Repo URL (or blank if private)
                </label>
                <input
                  value={form.repoUrl}
                  onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                  className="glass-input w-full min-h-[44px] px-3.5 rounded-xl text-sm text-[#F4F1EA]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-1.5">
                  Backend Repo URL (optional)
                </label>
                <input
                  value={form.backendRepoUrl}
                  onChange={(e) => setForm({ ...form, backendRepoUrl: e.target.value })}
                  className="glass-input w-full min-h-[44px] px-3.5 rounded-xl text-sm text-[#F4F1EA]"
                />
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-1.5">
                  Screenshot URL
                </label>
                <input
                  value={form.screenshot}
                  onChange={(e) => setForm({ ...form, screenshot: e.target.value })}
                  placeholder="/projects/example.jpg"
                  className="glass-input w-full min-h-[44px] px-3.5 rounded-xl text-sm text-[#F4F1EA]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A298] mb-1.5">
                  Preview Mode
                </label>
                <select
                  value={form.previewMode}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      previewMode: e.target.value === 'screenshot' ? 'screenshot' : 'iframe',
                    })
                  }
                  className="glass-input w-full min-h-[44px] px-3 rounded-xl text-sm text-[#F4F1EA] bg-[#131210]"
                >
                  <option value="iframe">iframe (Live)</option>
                  <option value="screenshot">screenshot (Static)</option>
                </select>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-[#F4F1EA] pt-6">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="w-4 h-4 accent-[#E8552E]"
                />
                <span>Featured</span>
              </label>

              <label className="flex items-center gap-2.5 text-sm text-[#F4F1EA] pt-6">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  className="w-4 h-4 accent-[#E8552E]"
                />
                <span>Published</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[44px] px-5 rounded-full glass-card text-sm text-[#F4F1EA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-6 rounded-full bg-[#E8552E] text-[#070707] font-medium text-sm hover:bg-[#FF7849] disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
