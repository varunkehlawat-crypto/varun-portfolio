'use client';

import Image from 'next/image';
import {
  Globe,
  Truck,
  HeartPulse,
  Package,
  ExternalLink,
  Code2,
  Server,
  Lock,
} from 'lucide-react';
import type { ProjectItem, ProjectIconName } from '@/data/projects';
import { setFocusedProject } from '@/frontend/lib/projectFocusStore';

function toLinear(channel: number): number {
  const srgb = channel / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

function getReadableTextColor(hex: string): '#04060f' | '#ffffff' {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#04060f';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return '#04060f';

  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  const contrastWhite = 1.05 / (luminance + 0.05);
  const contrastDark = (luminance + 0.05) / 0.053;
  return contrastWhite > contrastDark ? '#ffffff' : '#04060f';
}

function getProjectIcon(iconName: ProjectIconName) {
  switch (iconName) {
    case 'globe':
      return Globe;
    case 'truck':
      return Truck;
    case 'heart-pulse':
      return HeartPulse;
    case 'package':
      return Package;
    default:
      return Globe;
  }
}

export function ProjectCard({ project }: { project: ProjectItem }) {
  const IconComp = getProjectIcon(project.iconName);

  return (
    <article
      onMouseEnter={() => setFocusedProject(project.id)}
      onMouseLeave={() => setFocusedProject(null)}
      onFocus={() => setFocusedProject(project.id)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusedProject(null);
        }
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse') {
          setFocusedProject(project.id);
        }
      }}
      className="h-full p-6 sm:p-7 rounded-2xl flex flex-col gap-5 relative overflow-hidden group transition-colors duration-300"
      style={{
        background: 'linear-gradient(135deg, rgba(10,10,26,0.92), rgba(5,5,15,0.96))',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-6 right-6 h-px rounded-full"
        style={{ background: `linear-gradient(90deg, transparent, ${project.color}70, transparent)` }}
        aria-hidden="true"
      />

      {/* Optional screenshot */}
      {project.screenshot && (
        <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-white/10">
          <Image
            src={project.screenshot}
            alt={`${project.title} application screenshot`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start gap-4">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: `${project.color}18`,
            border: `1px solid ${project.color}40`,
          }}
        >
          <IconComp className="w-5 h-5" style={{ color: project.color }} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-bold tracking-tight text-[#f1f0ff]">
            {project.title}
          </h3>
          <p className="text-xs text-[#96A2C6] mt-0.5 leading-snug">
            {project.role}
          </p>
        </div>
      </div>

      {/* Summary & Problem */}
      <div className="space-y-2.5 text-sm leading-relaxed text-[#b8c3e0]">
        <p>{project.summary}</p>
        <p className="text-xs text-[#96A2C6]">
          <span className="font-semibold text-[#EAF0FF]">Problem: </span>
          {project.problem}
        </p>
      </div>

      {/* Key features */}
      {project.features.length > 0 && (
        <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#b8c3e0] list-disc pl-4 flex-1">
          {project.features.map((feature) => (
            <li key={feature} className="leading-relaxed">
              {feature}
            </li>
          ))}
        </ul>
      )}

      {/* Real tech stack tags */}
      <div className="flex flex-wrap gap-2" aria-label={`Technologies used in ${project.title}`}>
        {project.techStack.map((tech) => (
          <span
            key={tech}
            className="text-xs px-2.5 py-1 rounded-full font-medium"
            style={{
              background: `${project.color}14`,
              color: '#EAF0FF',
              border: `1px solid ${project.color}38`,
            }}
          >
            {tech}
          </span>
        ))}
      </div>

      {/* Action buttons (44px+ tap targets) */}
      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
        {project.liveUrl && (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
            style={{
              background: project.color,
              color: getReadableTextColor(project.color),
              textDecoration: 'none',
            }}
          >
            <span>View Project</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        )}

        {project.repoUrl ? (
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#EAF0FF] bg-white/5 border border-white/15 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
            style={{ textDecoration: 'none' }}
          >
            <Code2 className="w-4 h-4" aria-hidden="true" />
            <span>{project.backendRepoUrl ? 'Frontend Code' : 'Code'}</span>
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 text-xs text-[#96A2C6]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Private client repository
          </span>
        )}

        {project.backendRepoUrl && (
          <a
            href={project.backendRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#EAF0FF] bg-white/5 border border-white/15 hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35E4FF]"
            style={{ textDecoration: 'none' }}
          >
            <Server className="w-4 h-4" aria-hidden="true" />
            <span>Backend Code</span>
          </a>
        )}
      </div>
    </article>
  );
}
