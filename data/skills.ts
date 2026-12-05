export type SkillCategory = 'primary' | 'familiar';

export interface SkillItem {
  id: string;
  name: string;
  iconKey: string;
  color: string;
  category: SkillCategory;
  /** Short note pointing to where this skill is used in the portfolio */
  evidence?: string;
}

/**
 * Primary skills: technologies actively used in the projects listed in data/projects.ts
 * or in this portfolio repository itself.
 *
 * Familiar skills: additional technologies from resume & BCA (AI & DS) coursework.
 */
export const SKILLS: SkillItem[] = [
  // Primary stack (evidenced directly in shipped projects)
  { id: 'react', name: 'React', iconKey: 'react', color: '#61dafb', category: 'primary', evidence: 'Portfolio, Shri Balaji, Abroadly, DocBook, Wares Ledger' },
  { id: 'nextjs', name: 'Next.js', iconKey: 'nextjs', color: '#ffffff', category: 'primary', evidence: 'Portfolio (App Router & API Routes)' },
  { id: 'typescript', name: 'TypeScript', iconKey: 'typescript', color: '#3178c6', category: 'primary', evidence: 'Portfolio (strict mode)' },
  { id: 'javascript', name: 'JavaScript', iconKey: 'javascript', color: '#f7df1e', category: 'primary', evidence: 'Abroadly, DocBook, Wares Ledger' },
  { id: 'nodejs', name: 'Node.js', iconKey: 'nodejs', color: '#5fa04e', category: 'primary', evidence: 'Shri Balaji, Abroadly, DocBook, Wares Ledger' },
  { id: 'express', name: 'Express', iconKey: 'express', color: '#e2e8f0', category: 'primary', evidence: 'Shri Balaji, DocBook, Wares Ledger' },
  { id: 'mongodb', name: 'MongoDB', iconKey: 'mongodb', color: '#47a248', category: 'primary', evidence: 'DocBook (Mongoose & aggregation)' },
  { id: 'postgresql', name: 'PostgreSQL', iconKey: 'postgresql', color: '#4169e1', category: 'primary', evidence: 'Abroadly & Portfolio (via Supabase)' },
  { id: 'supabase', name: 'Supabase', iconKey: 'supabase', color: '#3ecf8e', category: 'primary', evidence: 'Abroadly & Portfolio' },
  { id: 'tailwind', name: 'Tailwind CSS', iconKey: 'tailwind', color: '#38bdf8', category: 'primary', evidence: 'Portfolio responsive UI' },
  { id: 'git', name: 'Git', iconKey: 'git', color: '#f05032', category: 'primary', evidence: 'Version control across all repos' },

  // Familiar (additional tools & coursework)
  { id: 'vite', name: 'Vite', iconKey: 'vite', color: '#a78bfa', category: 'familiar', evidence: 'Abroadly, DocBook, Wares Ledger' },
  { id: 'threejs', name: 'Three.js', iconKey: 'threejs', color: '#ffffff', category: 'familiar', evidence: 'AI-assisted 3D visuals (Portfolio)' },
  { id: 'python', name: 'Python', iconKey: 'python', color: '#f7c948', category: 'familiar', evidence: 'BCA AI & DS coursework' },
];

export const PRIMARY_SKILLS = SKILLS.filter((s) => s.category === 'primary');
export const FAMILIAR_SKILLS = SKILLS.filter((s) => s.category === 'familiar');
