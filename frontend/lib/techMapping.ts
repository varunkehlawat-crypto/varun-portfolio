import { PROJECTS } from '@/data/projects';
import { PRIMARY_SKILLS } from '@/data/skills';

function normalizeTechName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const primaryByNormalizedKey = new Map<string, string>();
for (const skill of PRIMARY_SKILLS) {
  primaryByNormalizedKey.set(normalizeTechName(skill.id), skill.id);
  primaryByNormalizedKey.set(normalizeTechName(skill.name), skill.id);
}

const projectToPrimarySkillIds = new Map<string, ReadonlySet<string>>();
for (const project of PROJECTS) {
  const matched = new Set<string>();
  for (const tech of project.techStack) {
    const id = primaryByNormalizedKey.get(normalizeTechName(tech));
    if (id) {
      matched.add(id);
    }
  }
  projectToPrimarySkillIds.set(project.id, matched);
}

const EMPTY_SET: ReadonlySet<string> = new Set();

/**
 * Returns the set of Primary skill IDs used by a given project from data/projects.ts.
 */
export function getPrimarySkillIdsForProject(projectId: string): ReadonlySet<string> {
  return projectToPrimarySkillIds.get(projectId) ?? EMPTY_SET;
}
