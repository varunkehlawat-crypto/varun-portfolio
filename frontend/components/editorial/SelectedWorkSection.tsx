'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Code2,
  ExternalLink,
  Lock,
  Server,
} from 'lucide-react';
import { PROJECTS, type ProjectItem } from '@/data/projects';
import { ProjectCaseStudyModal } from './ProjectCaseStudyModal';

export function SelectedWorkSection() {
  const stripRef = useRef<HTMLDivElement>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0 });
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const scrollStrip = (direction: -1 | 1) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 460, behavior: 'smooth' });
  };

  const handleCloseModal = () => {
    setSelectedProject(null);
    // Restore keyboard focus to the card trigger button that opened the modal
    requestAnimationFrame(() => {
      triggerBtnRef.current?.focus();
    });
  };

  return (
    <section
      id="work"
      data-shape="code"
      className="relative z-10 py-20 sm:py-28 px-4 sm:px-8 border-t border-[rgba(244,241,234,0.09)]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-3">
              Selected Work
            </p>
            <h2 className="font-serif text-4xl sm:text-6xl tracking-tight text-[#F4F1EA]">
              Shipped <span className="italic text-[#E8552E]">projects</span>
            </h2>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollStrip(-1)}
              aria-label="Scroll projects left"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-[#0E0D0C] border border-[rgba(244,241,234,0.14)] text-[#F4F1EA] hover:border-[#E8552E] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollStrip(1)}
              aria-label="Scroll projects right"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-[#0E0D0C] border border-[rgba(244,241,234,0.14)] text-[#F4F1EA] hover:border-[#E8552E] transition-colors"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile: clean vertical stack | Desktop: horizontal draggable editorial showcase */}
        <div
          ref={stripRef}
          onPointerDown={(e) => {
            if (window.innerWidth < 768 || (e.target as HTMLElement).closest('a, button')) return;
            const el = stripRef.current;
            if (!el) return;
            dragState.current = { active: true, startX: e.clientX, scrollLeft: el.scrollLeft };
          }}
          onPointerMove={(e) => {
            if (!dragState.current.active || !stripRef.current) return;
            const dx = e.clientX - dragState.current.startX;
            stripRef.current.scrollLeft = dragState.current.scrollLeft - dx;
          }}
          onPointerUp={() => {
            dragState.current.active = false;
          }}
          onPointerLeave={() => {
            dragState.current.active = false;
          }}
          className="grid grid-cols-1 gap-6 md:flex md:gap-6 md:overflow-x-auto md:pb-4 md:snap-x md:snap-mandatory md:cursor-grab md:active:cursor-grabbing custom-scrollbar"
        >
          {PROJECTS.map((project, index) => (
            <article
              key={project.id}
              className="editorial-card editorial-card-hover rounded-2xl p-5 sm:p-6 flex flex-col gap-5 md:w-[440px] lg:w-[480px] md:flex-shrink-0 md:snap-start"
            >
              {/* Editorial preview frame / screenshot */}
              <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden bg-[#131210] border border-[rgba(244,241,234,0.09)] flex flex-col justify-between p-5">
                {project.screenshot ? (
                  <Image
                    src={project.screenshot}
                    alt={`${project.title} application preview`}
                    fill
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="object-cover"
                  />
                ) : (
                  <>
                    <div
                      className="absolute inset-0 opacity-35 pointer-events-none"
                      style={{
                        background:
                          'radial-gradient(circle at 80% 25%, rgba(232,85,46,0.28) 0%, transparent 58%)',
                      }}
                      aria-hidden="true"
                    />
                    <div className="relative z-10 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E8880]">
                      <span>0{index + 1}</span>
                      <span className="text-[#E8552E]">
                        {project.liveUrl ? 'Live Deployment' : 'Repository'}
                      </span>
                    </div>
                    <div className="relative z-10 font-serif text-3xl sm:text-4xl text-[#F4F1EA] leading-tight">
                      {project.title}
                    </div>
                  </>
                )}
              </div>

              <div className="flex-1 space-y-2.5">
                <h3 className="font-serif text-2xl sm:text-3xl text-[#F4F1EA] tracking-tight">
                  {project.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#C8C2B8]">{project.summary}</p>
              </div>

              {/* Real tech stack tags */}
              <div className="flex flex-wrap gap-1.5" aria-label={`Technologies used in ${project.title}`}>
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-[#131210] border border-[rgba(244,241,234,0.12)] text-[#F4F1EA]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[rgba(244,241,234,0.09)]">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#E8552E] text-[#070707] hover:bg-[#FF7849] transition-colors"
                    style={{ textDecoration: 'none' }}
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}

                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#F4F1EA] border border-[rgba(244,241,234,0.14)] hover:border-[#E8552E] transition-colors"
                    style={{ textDecoration: 'none' }}
                  >
                    <Code2 className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                    <span>{project.backendRepoUrl ? 'Frontend' : 'Code'}</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-mono text-[#8E8880]">
                    <Lock className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                    Private repo
                  </span>
                )}

                {project.backendRepoUrl && (
                  <a
                    href={project.backendRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#F4F1EA] border border-[rgba(244,241,234,0.14)] hover:border-[#E8552E] transition-colors"
                    style={{ textDecoration: 'none' }}
                  >
                    <Server className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                    <span>Backend</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    triggerBtnRef.current = e.currentTarget;
                    setSelectedProject(project);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#8E8880] hover:text-[#F4F1EA] border border-transparent hover:border-[rgba(244,241,234,0.14)] transition-colors ml-auto"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#E8552E]" aria-hidden="true" />
                  <span>Case Study</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <ProjectCaseStudyModal project={selectedProject} onClose={handleCloseModal} />
    </section>
  );
}
