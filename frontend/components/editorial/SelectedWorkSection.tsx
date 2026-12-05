'use client';

import { useRef, useState } from 'react';
import type { CmsProject } from '@/backend/lib/portfolio-types';
import type { ProjectItem } from '@/data/projects';
import { ProjectCardDeck3D } from './ProjectCardDeck3D';
import { ProjectCaseStudyModal } from './ProjectCaseStudyModal';

interface SelectedWorkSectionProps {
  projects: CmsProject[];
}

export function SelectedWorkSection({ projects }: SelectedWorkSectionProps) {
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const handleCloseModal = () => {
    setSelectedProject(null);
    requestAnimationFrame(() => {
      triggerBtnRef.current?.focus();
    });
  };

  return (
    <section
      id="work"
      data-shape="code"
      className="relative z-10 py-20 sm:py-28 px-4 sm:px-8 border-t border-[rgba(244,241,234,0.09)] overflow-x-clip"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 sm:mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-3">
            Selected Work
          </p>
          <h2 className="font-serif text-4xl sm:text-6xl tracking-tight text-[#F4F1EA]">
            Shipped <span className="italic text-[#E8552E]">projects</span>
          </h2>
        </div>

        <ProjectCardDeck3D
          projects={projects}
          onOpenPreview={(project, triggerEl) => {
            triggerBtnRef.current = triggerEl;
            setSelectedProject(project);
          }}
        />
      </div>

      <ProjectCaseStudyModal project={selectedProject} onClose={handleCloseModal} />
    </section>
  );
}
