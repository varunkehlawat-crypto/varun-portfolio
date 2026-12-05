// Typed static seed data. Used as the public fallback and by `npm run seed`.
import { PROFILE, RESUME_PATH } from '@/data/profile';
import { PROJECTS } from '@/data/projects';
import { SKILLS } from '@/data/skills';
import type { CmsProcessStep, CmsProject, CmsSkill, SiteSettings } from '@/server/types/portfolio';

export const DEFAULT_SETTINGS: Omit<SiteSettings, 'updatedAt'> = {
  eyebrow: 'Full-Stack Developer · India',
  headline: 'Building end-to-end web systems.',
  subheadline: PROFILE.heroBio,
  availabilityEnabled: true,
  availabilityLabel: 'Open to Internships & Fresher Roles',
  manifestoText:
    'I am Varun Kehlawat, a BCA (AI & DS) student building full-stack web applications with React, Next.js, TypeScript, Node.js, and Express — shipping clean interfaces, secure APIs, and maintainable code.',
  education: PROFILE.education,
  roleSummary: `Full-Stack Developer Internships & Fresher Roles · ${PROFILE.location}`,
  email: PROFILE.email,
  githubUrl: PROFILE.github,
  linkedinUrl: PROFILE.linkedin,
  resumeUrl: RESUME_PATH,
  showResumeLink: false,
  enablePreloader: true,
  particleDensity: 'balanced',
};

export const DEFAULT_PROJECTS: CmsProject[] = PROJECTS.map((p, index) => ({
  ...p,
  slug: p.id,
  previewMode: p.previewMode ?? 'iframe',
  published: true,
  sortOrder: index,
}));

export const DEFAULT_SKILLS: CmsSkill[] = SKILLS.map((s, index) => ({
  id: s.id,
  name: s.name,
  iconKey: s.iconKey,
  color: s.color,
  category: s.category,
  evidence: s.evidence,
  sortOrder: index,
}));

export const DEFAULT_PROCESS_STEPS: CmsProcessStep[] = [
  {
    id: 'step-1',
    code: '01',
    title: 'Scope & Architecture',
    detail:
      'Clarify user roles, database schemas, and API route contracts upfront so frontend and backend stay aligned.',
    deliverable: 'Schema & API Contract',
    iconName: 'compass',
    sortOrder: 0,
  },
  {
    id: 'step-2',
    code: '02',
    title: 'Modern UI & Prototyping',
    detail:
      'Build clean, mobile-first glassmorphic interfaces with accessible contrast, keyboard navigation, and fluid spacing.',
    deliverable: 'Responsive Glass UI',
    iconName: 'layout',
    sortOrder: 1,
  },
  {
    id: 'step-3',
    code: '03',
    title: 'Full-Stack + AI Workflow',
    detail:
      'Implement REST APIs, database persistence, and JWT auth — pairing solid fundamentals with AI-assisted iteration for interactive 3D & motion polish.',
    deliverable: 'APIs, Auth & Motion',
    iconName: 'sparkles',
    sortOrder: 2,
  },
  {
    id: 'step-4',
    code: '04',
    title: 'Audit, Test & Deploy',
    detail:
      'Verify security headers, responsive views across 360px–1440px, clean TypeScript builds, and live production behavior.',
    deliverable: 'Verified Production',
    iconName: 'rocket',
    sortOrder: 3,
  },
];
