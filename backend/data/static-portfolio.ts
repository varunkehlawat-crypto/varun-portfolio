// Static fallback data — used when Supabase is not configured or unreachable.
// Sources all default portfolio content from data/profile.ts, data/projects.ts, and data/skills.ts.

import { PROFILE } from '@/data/profile';
import { PROJECTS, type ProjectItem } from '@/data/projects';
import { SKILLS, type SkillItem } from '@/data/skills';

export type Hero = {
  name: string;
  title: string;
  bio: string;
  email: string;
  linkedin: string;
  instagram: string;
};

export type Project = ProjectItem & {
  /** Legacy aliases kept for Supabase / admin dashboard backward compatibility */
  desc?: string;
  url?: string;
  tags?: string[];
};

export type Skill = {
  id?: string;
  name: string;
  icon: string;
  color: string;
  category?: 'primary' | 'familiar';
  evidence?: string;
};

export const STATIC_HERO: Hero = {
  name: PROFILE.name,
  title: `${PROFILE.role} · ${PROFILE.education}`,
  bio: PROFILE.heroBio,
  email: PROFILE.email,
  linkedin: PROFILE.linkedin,
  instagram: PROFILE.instagram,
};

export const STATIC_PROJECTS: Project[] = PROJECTS.map((p) => ({
  ...p,
  desc: p.summary,
  url: p.liveUrl || p.repoUrl || '',
  tags: p.techStack,
}));

export const STATIC_SKILLS: Skill[] = SKILLS.map((s: SkillItem) => ({
  id: s.id,
  name: s.name,
  icon: s.iconKey,
  color: s.color,
  category: s.category,
  evidence: s.evidence,
}));

export const STATIC_PORTFOLIO = {
  hero: STATIC_HERO,
  projects: STATIC_PROJECTS,
  skills: STATIC_SKILLS,
};
