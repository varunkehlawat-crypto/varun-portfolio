'use client';

import { useEffect, useRef } from 'react';
import { Code2, ExternalLink, Lock, Server, X } from 'lucide-react';
import type { ProjectItem } from '@/data/projects';

interface ProjectCaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectCaseStudyModal({ project, onClose }: ProjectCaseStudyModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#070707]/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto custom-scrollbar rounded-2xl bg-[#0E0D0C] border border-[rgba(244,241,234,0.14)] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[rgba(244,241,234,0.09)]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E8552E] mb-2">
              Case Study
            </p>
            <h3
              id="case-study-title"
              className="font-serif text-3xl sm:text-4xl text-[#F4F1EA] tracking-tight"
            >
              {project.title}
            </h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close case study modal"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full border border-[rgba(244,241,234,0.14)] text-[#F4F1EA] hover:border-[#E8552E] hover:text-[#E8552E] transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 py-6 text-sm text-[#C8C2B8]">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E8880] mb-1.5">
              Summary
            </div>
            <p className="leading-relaxed text-[#F4F1EA]">{project.summary}</p>
          </div>

          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E8880] mb-1.5">
              Problem
            </div>
            <p className="leading-relaxed">{project.problem}</p>
          </div>

          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E8880] mb-1.5">
              My Role
            </div>
            <p className="leading-relaxed">{project.role}</p>
          </div>

          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E8880] mb-2">
              Key Features
            </div>
            <ul className="space-y-2 list-disc pl-5">
              {project.features.map((feat) => (
                <li key={feat} className="leading-relaxed">
                  {feat}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E8880] mb-2">
              Tech Stack
            </div>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-xs px-3 py-1 rounded-full bg-[#131210] border border-[rgba(244,241,234,0.12)] text-[#F4F1EA]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-[rgba(244,241,234,0.09)]">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-medium bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              <span>Live Demo</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          )}

          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-medium text-[#F4F1EA] border border-[rgba(244,241,234,0.16)] hover:border-[#E8552E] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              <Code2 className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
              <span>{project.backendRepoUrl ? 'Frontend Code' : 'Code'}</span>
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-mono text-[#8E8880]">
              <Lock className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
              Private client repository
            </span>
          )}

          {project.backendRepoUrl && (
            <a
              href={project.backendRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-medium text-[#F4F1EA] border border-[rgba(244,241,234,0.16)] hover:border-[#E8552E] transition-colors"
              style={{ textDecoration: 'none' }}
            >
              <Server className="w-4 h-4 text-[#E8552E]" aria-hidden="true" />
              <span>Backend Code</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
