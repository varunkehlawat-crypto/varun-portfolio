// Server-side portfolio persistence layer (Supabase PostgreSQL with safe in-memory fallback)
import { PROFILE, RESUME_PATH } from '@/data/profile';
import { PROJECTS, type ProjectIconName } from '@/data/projects';
import { SKILLS } from '@/data/skills';
import { getSupabaseAdminClient } from './supabase';
import type {
  ActivityCategory,
  ActivityLogRecord,
  ActivityOverviewStats,
  CmsProcessStep,
  CmsProject,
  CmsSkill,
  ContactMessageRecord,
  MessageStatus,
  ParticleDensityPreset,
  PortfolioPayload,
  ProcessIconName,
  SiteSettings,
} from './portfolio-types';

const DEFAULT_SETTINGS: SiteSettings = {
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
  updatedAt: new Date().toISOString(),
};

const DEFAULT_PROJECTS: CmsProject[] = PROJECTS.map((p, index) => ({
  ...p,
  slug: p.id,
  previewMode: p.previewMode ?? 'iframe',
  published: true,
  sortOrder: index,
}));

const DEFAULT_SKILLS: CmsSkill[] = SKILLS.map((s, index) => ({
  id: s.id,
  name: s.name,
  iconKey: s.iconKey,
  color: s.color,
  category: s.category,
  evidence: s.evidence,
  sortOrder: index,
}));

const DEFAULT_PROCESS_STEPS: CmsProcessStep[] = [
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

interface MemoryStoreState {
  settings: SiteSettings;
  projects: CmsProject[];
  skills: CmsSkill[];
  processSteps: CmsProcessStep[];
  messages: ContactMessageRecord[];
  activityLogs: ActivityLogRecord[];
}

const globalForStore = globalThis as unknown as { __portfolioCmsStore?: MemoryStoreState };

function getMemoryStore(): MemoryStoreState {
  if (!globalForStore.__portfolioCmsStore) {
    globalForStore.__portfolioCmsStore = {
      settings: { ...DEFAULT_SETTINGS },
      projects: DEFAULT_PROJECTS.map((p) => ({
        ...p,
        techStack: [...p.techStack],
        features: [...p.features],
      })),
      skills: DEFAULT_SKILLS.map((s) => ({ ...s })),
      processSteps: DEFAULT_PROCESS_STEPS.map((st) => ({ ...st })),
      messages: [],
      activityLogs: [],
    };
  }
  return globalForStore.__portfolioCmsStore;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
}

function mapSettingsRow(row: Record<string, unknown>): SiteSettings {
  const density = row.particle_density;
  const particleDensity: ParticleDensityPreset =
    density === 'low' || density === 'balanced' || density === 'high' ? density : 'balanced';

  return {
    eyebrow: typeof row.eyebrow === 'string' && row.eyebrow ? row.eyebrow : DEFAULT_SETTINGS.eyebrow,
    headline: typeof row.headline === 'string' && row.headline ? row.headline : DEFAULT_SETTINGS.headline,
    subheadline:
      typeof row.subheadline === 'string' && row.subheadline ? row.subheadline : DEFAULT_SETTINGS.subheadline,
    availabilityEnabled:
      typeof row.availability_enabled === 'boolean'
        ? row.availability_enabled
        : DEFAULT_SETTINGS.availabilityEnabled,
    availabilityLabel:
      typeof row.availability_label === 'string' && row.availability_label
        ? row.availability_label
        : DEFAULT_SETTINGS.availabilityLabel,
    manifestoText:
      typeof row.manifesto_text === 'string' && row.manifesto_text
        ? row.manifesto_text
        : DEFAULT_SETTINGS.manifestoText,
    education: DEFAULT_SETTINGS.education,
    roleSummary: DEFAULT_SETTINGS.roleSummary,
    email: typeof row.email === 'string' && row.email ? row.email : DEFAULT_SETTINGS.email,
    githubUrl: typeof row.github_url === 'string' && row.github_url ? row.github_url : DEFAULT_SETTINGS.githubUrl,
    linkedinUrl:
      typeof row.linkedin_url === 'string' && row.linkedin_url ? row.linkedin_url : DEFAULT_SETTINGS.linkedinUrl,
    resumeUrl: typeof row.resume_url === 'string' && row.resume_url ? row.resume_url : DEFAULT_SETTINGS.resumeUrl,
    showResumeLink:
      typeof row.show_resume_link === 'boolean' ? row.show_resume_link : DEFAULT_SETTINGS.showResumeLink,
    enablePreloader:
      typeof row.enable_preloader === 'boolean' ? row.enable_preloader : DEFAULT_SETTINGS.enablePreloader,
    particleDensity,
    updatedAt: typeof row.updated_at === 'string' ? row.updated_at : new Date().toISOString(),
  };
}

function mapProjectRow(row: Record<string, unknown>, index: number): CmsProject {
  const iconRaw = row.icon_name;
  const iconName: ProjectIconName =
    iconRaw === 'globe' || iconRaw === 'truck' || iconRaw === 'heart-pulse' || iconRaw === 'package'
      ? iconRaw
      : 'globe';
  return {
    id: String(row.id),
    slug: typeof row.slug === 'string' ? row.slug : String(row.id),
    title: typeof row.title === 'string' ? row.title : '',
    summary: typeof row.summary === 'string' ? row.summary : '',
    problem: typeof row.problem === 'string' ? row.problem : '',
    role: typeof row.role === 'string' ? row.role : '',
    techStack: Array.isArray(row.tech_stack) ? row.tech_stack.map(String) : [],
    features: Array.isArray(row.features) ? row.features.map(String) : [],
    liveUrl: typeof row.live_url === 'string' && row.live_url ? row.live_url : undefined,
    repoUrl: typeof row.repo_url === 'string' && row.repo_url ? row.repo_url : undefined,
    backendRepoUrl:
      typeof row.backend_repo_url === 'string' && row.backend_repo_url ? row.backend_repo_url : undefined,
    screenshot: typeof row.screenshot_url === 'string' && row.screenshot_url ? row.screenshot_url : undefined,
    previewMode: row.preview_mode === 'screenshot' ? 'screenshot' : 'iframe',
    color: typeof row.color === 'string' && row.color ? row.color : '#E8552E',
    iconName,
    featured: Boolean(row.featured),
    published: row.published === undefined ? true : Boolean(row.published),
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : index,
  };
}

function mapSkillRow(row: Record<string, unknown>, index: number): CmsSkill {
  return {
    id: String(row.id),
    name: typeof row.name === 'string' ? row.name : '',
    iconKey: typeof row.icon_key === 'string' ? row.icon_key : 'react',
    color: typeof row.color === 'string' ? row.color : '#E8552E',
    category: row.category === 'familiar' ? 'familiar' : 'primary',
    evidence: typeof row.evidence === 'string' && row.evidence ? row.evidence : undefined,
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : index,
  };
}

function mapProcessRow(row: Record<string, unknown>, index: number): CmsProcessStep {
  const iconRaw = row.icon_name;
  const iconName: ProcessIconName =
    iconRaw === 'compass' || iconRaw === 'layout' || iconRaw === 'sparkles' || iconRaw === 'rocket'
      ? iconRaw
      : 'compass';
  return {
    id: String(row.id),
    code: typeof row.code === 'string' ? row.code : String(index + 1).padStart(2, '0'),
    title: typeof row.title === 'string' ? row.title : '',
    detail: typeof row.detail === 'string' ? row.detail : '',
    deliverable: typeof row.deliverable === 'string' ? row.deliverable : '',
    iconName,
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : index,
  };
}

async function seedDefaultsToSupabaseIfEmpty() {
  const db = getSupabaseAdminClient();
  if (!db) return;

  try {
    const [{ count: settingsCount }, { count: projectCount }, { count: skillCount }, { count: stepCount }] =
      await Promise.all([
        db.from('site_settings').select('id', { count: 'exact', head: true }),
        db.from('projects').select('id', { count: 'exact', head: true }),
        db.from('skills').select('id', { count: 'exact', head: true }),
        db.from('process_steps').select('id', { count: 'exact', head: true }),
      ]);

    if (settingsCount === 0) {
      await db.from('site_settings').upsert({
        id: 1,
        eyebrow: DEFAULT_SETTINGS.eyebrow,
        headline: DEFAULT_SETTINGS.headline,
        subheadline: DEFAULT_SETTINGS.subheadline,
        availability_enabled: DEFAULT_SETTINGS.availabilityEnabled,
        availability_label: DEFAULT_SETTINGS.availabilityLabel,
        manifesto_text: DEFAULT_SETTINGS.manifestoText,
        email: DEFAULT_SETTINGS.email,
        github_url: DEFAULT_SETTINGS.githubUrl,
        linkedin_url: DEFAULT_SETTINGS.linkedinUrl,
        resume_url: DEFAULT_SETTINGS.resumeUrl,
        show_resume_link: DEFAULT_SETTINGS.showResumeLink,
        enable_preloader: DEFAULT_SETTINGS.enablePreloader,
        particle_density: DEFAULT_SETTINGS.particleDensity,
      });
    }

    if (projectCount === 0) {
      await db.from('projects').upsert(
        DEFAULT_PROJECTS.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          summary: p.summary,
          problem: p.problem,
          role: p.role,
          tech_stack: p.techStack,
          features: p.features,
          live_url: p.liveUrl ?? null,
          repo_url: p.repoUrl ?? null,
          backend_repo_url: p.backendRepoUrl ?? null,
          screenshot_url: p.screenshot ?? null,
          preview_mode: p.previewMode,
          color: p.color,
          icon_name: p.iconName,
          featured: p.featured,
          published: p.published,
          sort_order: p.sortOrder,
        })),
      );
    }

    if (skillCount === 0) {
      await db.from('skills').upsert(
        DEFAULT_SKILLS.map((s) => ({
          id: s.id,
          name: s.name,
          icon_key: s.iconKey,
          color: s.color,
          category: s.category,
          evidence: s.evidence ?? null,
          sort_order: s.sortOrder,
        })),
      );
    }

    if (stepCount === 0) {
      await db.from('process_steps').upsert(
        DEFAULT_PROCESS_STEPS.map((st) => ({
          id: st.id,
          code: st.code,
          title: st.title,
          detail: st.detail,
          deliverable: st.deliverable,
          icon_name: st.iconName,
          sort_order: st.sortOrder,
        })),
      );
    }
  } catch {
    // Graceful degradation if schema is not applied yet
  }
}

async function fetchPortfolioInternal(includeDrafts: boolean): Promise<PortfolioPayload> {
  const mem = getMemoryStore();
  const db = getSupabaseAdminClient();

  if (db) {
    try {
      await seedDefaultsToSupabaseIfEmpty();
      const [settingsRes, projectsRes, skillsRes, stepsRes] = await Promise.all([
        db.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        db.from('projects').select('*').order('sort_order', { ascending: true }),
        db.from('skills').select('*').order('sort_order', { ascending: true }),
        db.from('process_steps').select('*').order('sort_order', { ascending: true }),
      ]);

      const settings = settingsRes.data
        ? mapSettingsRow(settingsRes.data as Record<string, unknown>)
        : mem.settings;
      const allProjects =
        projectsRes.data && projectsRes.data.length > 0
          ? projectsRes.data.map((row, idx) => mapProjectRow(row as Record<string, unknown>, idx))
          : mem.projects;
      const skills =
        skillsRes.data && skillsRes.data.length > 0
          ? skillsRes.data.map((row, idx) => mapSkillRow(row as Record<string, unknown>, idx))
          : mem.skills;
      const processSteps =
        stepsRes.data && stepsRes.data.length > 0
          ? stepsRes.data.map((row, idx) => mapProcessRow(row as Record<string, unknown>, idx))
          : mem.processSteps;

      const filteredProjects = includeDrafts
        ? allProjects
        : allProjects.filter((p) => p.published);

      return {
        settings,
        projects: filteredProjects,
        skills,
        processSteps,
        storageMode: settingsRes.error && projectsRes.error ? 'memory' : 'supabase',
      };
    } catch {
      // Fall through cleanly to memory/static defaults
    }
  }

  return {
    settings: mem.settings,
    projects: (includeDrafts ? mem.projects : mem.projects.filter((p) => p.published)).sort(
      (a, b) => a.sortOrder - b.sortOrder,
    ),
    skills: [...mem.skills].sort((a, b) => a.sortOrder - b.sortOrder),
    processSteps: [...mem.processSteps].sort((a, b) => a.sortOrder - b.sortOrder),
    storageMode: 'memory',
  };
}

export async function getPublicPortfolioData(): Promise<PortfolioPayload> {
  return fetchPortfolioInternal(false);
}

export async function getAdminPortfolioData(): Promise<PortfolioPayload> {
  return fetchPortfolioInternal(true);
}

export async function saveSiteSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const mem = getMemoryStore();
  const next: SiteSettings = {
    ...mem.settings,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  mem.settings = next;

  const db = getSupabaseAdminClient();
  if (db) {
    const { error } = await db.from('site_settings').upsert({
      id: 1,
      eyebrow: next.eyebrow,
      headline: next.headline,
      subheadline: next.subheadline,
      availability_enabled: next.availabilityEnabled,
      availability_label: next.availabilityLabel,
      manifesto_text: next.manifestoText,
      email: next.email,
      github_url: next.githubUrl,
      linkedin_url: next.linkedinUrl,
      resume_url: next.resumeUrl,
      show_resume_link: next.showResumeLink,
      enable_preloader: next.enablePreloader,
      particle_density: next.particleDensity,
      updated_at: next.updatedAt,
    });
    if (error) {
      throw new Error(error.message);
    }
  }

  return next;
}

export async function upsertProject(
  input: Partial<CmsProject> & { title: string; summary: string },
): Promise<CmsProject> {
  const mem = getMemoryStore();
  const current = await getAdminPortfolioData();
  const existing = input.id ? current.projects.find((p) => p.id === input.id) : undefined;
  const id = existing?.id || input.id || slugify(input.slug || input.title);
  const slug = slugify(input.slug || existing?.slug || input.title);
  const sortOrder =
    typeof input.sortOrder === 'number'
      ? input.sortOrder
      : existing?.sortOrder ?? current.projects.length;

  const record: CmsProject = {
    id,
    slug,
    title: input.title.trim(),
    summary: input.summary.trim(),
    problem: (input.problem ?? existing?.problem ?? '').trim(),
    role: (input.role ?? existing?.role ?? '').trim(),
    techStack: Array.isArray(input.techStack)
      ? input.techStack.map((t) => t.trim()).filter(Boolean)
      : existing?.techStack ?? [],
    features: Array.isArray(input.features)
      ? input.features.map((f) => f.trim()).filter(Boolean)
      : existing?.features ?? [],
    liveUrl: input.liveUrl?.trim() || undefined,
    repoUrl: input.repoUrl?.trim() || undefined,
    backendRepoUrl: input.backendRepoUrl?.trim() || undefined,
    screenshot: input.screenshot?.trim() || undefined,
    previewMode: input.previewMode === 'screenshot' ? 'screenshot' : 'iframe',
    color: input.color?.trim() || existing?.color || '#E8552E',
    iconName: input.iconName ?? existing?.iconName ?? 'globe',
    featured: input.featured ?? existing?.featured ?? true,
    published: input.published ?? existing?.published ?? true,
    sortOrder,
  };

  const idx = mem.projects.findIndex((p) => p.id === record.id);
  if (idx >= 0) {
    mem.projects[idx] = record;
  } else {
    mem.projects.push(record);
  }

  const db = getSupabaseAdminClient();
  if (db) {
    const { error } = await db.from('projects').upsert({
      id: record.id,
      slug: record.slug,
      title: record.title,
      summary: record.summary,
      problem: record.problem,
      role: record.role,
      tech_stack: record.techStack,
      features: record.features,
      live_url: record.liveUrl ?? null,
      repo_url: record.repoUrl ?? null,
      backend_repo_url: record.backendRepoUrl ?? null,
      screenshot_url: record.screenshot ?? null,
      preview_mode: record.previewMode,
      color: record.color,
      icon_name: record.iconName,
      featured: record.featured,
      published: record.published,
      sort_order: record.sortOrder,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
  }

  return record;
}

export async function deleteProjectById(id: string): Promise<void> {
  const mem = getMemoryStore();
  mem.projects = mem.projects.filter((p) => p.id !== id);
  const db = getSupabaseAdminClient();
  if (db) {
    const { error } = await db.from('projects').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }
}

export async function reorderProjectsList(orderedIds: string[]): Promise<void> {
  const mem = getMemoryStore();
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]));
  mem.projects = mem.projects
    .map((p) => ({ ...p, sortOrder: orderMap.get(p.id) ?? p.sortOrder }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const db = getSupabaseAdminClient();
  if (db) {
    await Promise.all(
      orderedIds.map((id, idx) =>
        db.from('projects').update({ sort_order: idx, updated_at: new Date().toISOString() }).eq('id', id),
      ),
    );
  }
}

export async function upsertSkillItem(
  input: Partial<CmsSkill> & { name: string },
): Promise<CmsSkill> {
  const mem = getMemoryStore();
  const current = await getAdminPortfolioData();
  const existing = input.id ? current.skills.find((s) => s.id === input.id) : undefined;
  const id = existing?.id || input.id || slugify(input.name);
  const record: CmsSkill = {
    id,
    name: input.name.trim(),
    iconKey: (input.iconKey ?? existing?.iconKey ?? slugify(input.name)).trim(),
    color: (input.color ?? existing?.color ?? '#E8552E').trim(),
    category: input.category === 'familiar' ? 'familiar' : 'primary',
    evidence: input.evidence?.trim() || undefined,
    sortOrder:
      typeof input.sortOrder === 'number'
        ? input.sortOrder
        : existing?.sortOrder ?? current.skills.length,
  };

  const idx = mem.skills.findIndex((s) => s.id === record.id);
  if (idx >= 0) {
    mem.skills[idx] = record;
  } else {
    mem.skills.push(record);
  }

  const db = getSupabaseAdminClient();
  if (db) {
    const { error } = await db.from('skills').upsert({
      id: record.id,
      name: record.name,
      icon_key: record.iconKey,
      color: record.color,
      category: record.category,
      evidence: record.evidence ?? null,
      sort_order: record.sortOrder,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
  }

  return record;
}

export async function deleteSkillById(id: string): Promise<void> {
  const mem = getMemoryStore();
  mem.skills = mem.skills.filter((s) => s.id !== id);
  const db = getSupabaseAdminClient();
  if (db) {
    const { error } = await db.from('skills').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }
}

export async function reorderSkillsList(orderedIds: string[]): Promise<void> {
  const mem = getMemoryStore();
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]));
  mem.skills = mem.skills
    .map((s) => ({ ...s, sortOrder: orderMap.get(s.id) ?? s.sortOrder }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const db = getSupabaseAdminClient();
  if (db) {
    await Promise.all(
      orderedIds.map((id, idx) =>
        db.from('skills').update({ sort_order: idx, updated_at: new Date().toISOString() }).eq('id', id),
      ),
    );
  }
}

export async function saveProcessStepsList(steps: CmsProcessStep[]): Promise<CmsProcessStep[]> {
  const mem = getMemoryStore();
  const normalized = steps.map((st, idx) => ({
    ...st,
    code: st.code.trim() || String(idx + 1).padStart(2, '0'),
    title: st.title.trim(),
    detail: st.detail.trim(),
    deliverable: st.deliverable.trim(),
    sortOrder: idx,
  }));
  mem.processSteps = normalized;

  const db = getSupabaseAdminClient();
  if (db) {
    const { error } = await db.from('process_steps').upsert(
      normalized.map((st) => ({
        id: st.id,
        code: st.code,
        title: st.title,
        detail: st.detail,
        deliverable: st.deliverable,
        icon_name: st.iconName,
        sort_order: st.sortOrder,
        updated_at: new Date().toISOString(),
      })),
    );
    if (error) throw new Error(error.message);
  }

  return normalized;
}

export async function listContactMessages(): Promise<ContactMessageRecord[]> {
  const mem = getMemoryStore();
  const db = getSupabaseAdminClient();
  if (db) {
    try {
      const { data, error } = await db
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((row) => ({
          id: String(row.id),
          name: String(row.name),
          email: String(row.email),
          message: String(row.message),
          status:
            row.status === 'read' || row.status === 'replied' || row.status === 'archived'
              ? row.status
              : 'unread',
          createdAt: String(row.created_at),
        }));
      }
    } catch {
      // Fall back to memory store
    }
  }
  return [...mem.messages].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function createContactMessage(input: {
  name: string;
  email: string;
  message: string;
}): Promise<{ record: ContactMessageRecord; savedToSupabase: boolean }> {
  const mem = getMemoryStore();
  const record: ContactMessageRecord = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: input.name,
    email: input.email,
    message: input.message,
    status: 'unread',
    createdAt: new Date().toISOString(),
  };

  mem.messages.unshift(record);

  let savedToSupabase = false;
  const db = getSupabaseAdminClient();
  if (db) {
    try {
      const { error } = await db.from('contact_messages').insert({
        id: record.id,
        name: record.name,
        email: record.email,
        message: record.message,
        status: record.status,
        created_at: record.createdAt,
      });
      if (!error) savedToSupabase = true;
    } catch {
      // In-memory store retains copy during fallback
    }
  }

  await recordActivity({
    category: 'message',
    eventType: 'contact_submitted',
    path: '/#contact',
    target: input.name,
    detail: `New message from ${input.name}`,
  });

  return { record, savedToSupabase };
}

export async function updateContactMessageStatus(id: string, status: MessageStatus): Promise<void> {
  const mem = getMemoryStore();
  mem.messages = mem.messages.map((m) => (m.id === id ? { ...m, status } : m));
  const db = getSupabaseAdminClient();
  if (db) {
    const { error } = await db.from('contact_messages').update({ status }).eq('id', id);
    if (error) throw new Error(error.message);
  }
}

export async function deleteContactMessageById(id: string): Promise<void> {
  const mem = getMemoryStore();
  mem.messages = mem.messages.filter((m) => m.id !== id);
  const db = getSupabaseAdminClient();
  if (db) {
    const { error } = await db.from('contact_messages').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }
}

export async function recordActivity(entry: {
  category: ActivityCategory;
  eventType: string;
  path?: string;
  deviceType?: string;
  target?: string;
  detail?: string;
}): Promise<void> {
  const mem = getMemoryStore();
  const record: ActivityLogRecord = {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    category: entry.category,
    eventType: entry.eventType,
    path: entry.path,
    deviceType: entry.deviceType,
    target: entry.target,
    detail: entry.detail,
    createdAt: new Date().toISOString(),
  };

  mem.activityLogs.unshift(record);
  if (mem.activityLogs.length > 300) {
    mem.activityLogs = mem.activityLogs.slice(0, 300);
  }

  const db = getSupabaseAdminClient();
  if (db) {
    try {
      await db.from('activity_logs').insert({
        id: record.id,
        category: record.category,
        event_type: record.eventType,
        path: record.path ?? null,
        device_type: record.deviceType ?? null,
        target: record.target ?? null,
        detail: record.detail ?? null,
        created_at: record.createdAt,
      });
    } catch {
      // Telemetry failures must never disrupt caller flow
    }
  }
}

export async function getActivityOverview(category?: ActivityCategory): Promise<{
  stats: ActivityOverviewStats;
  logs: ActivityLogRecord[];
}> {
  const mem = getMemoryStore();
  let allLogs = mem.activityLogs;
  let allMessages = mem.messages;

  const db = getSupabaseAdminClient();
  if (db) {
    try {
      const [logsRes, msgRes] = await Promise.all([
        db
          .from('activity_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(200),
        db.from('contact_messages').select('id, status'),
      ]);
      if (!logsRes.error && logsRes.data) {
        allLogs = logsRes.data.map((row) => ({
          id: String(row.id),
          category:
            row.category === 'message' || row.category === 'admin' ? row.category : 'visitor',
          eventType: String(row.event_type),
          path: typeof row.path === 'string' ? row.path : undefined,
          deviceType: typeof row.device_type === 'string' ? row.device_type : undefined,
          target: typeof row.target === 'string' ? row.target : undefined,
          detail: typeof row.detail === 'string' ? row.detail : undefined,
          createdAt: String(row.created_at),
        }));
      }
      if (!msgRes.error && msgRes.data) {
        allMessages = msgRes.data.map((row) => ({
          id: String(row.id),
          name: '',
          email: '',
          message: '',
          status:
            row.status === 'read' || row.status === 'replied' || row.status === 'archived'
              ? row.status
              : 'unread',
          createdAt: '',
        }));
      }
    } catch {
      // Fall through cleanly to memory store
    }
  }

  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

  let pageViews7d = 0;
  let pageViews30d = 0;
  let projectClicks = 0;
  let resumeClicks = 0;

  for (const log of allLogs) {
    const ts = new Date(log.createdAt).getTime();
    if (log.eventType === 'page_view') {
      if (ts >= thirtyDaysAgo) pageViews30d += 1;
      if (ts >= sevenDaysAgo) pageViews7d += 1;
    } else if (
      log.eventType === 'project_live_click' ||
      log.eventType === 'project_code_click'
    ) {
      projectClicks += 1;
    } else if (log.eventType === 'resume_click') {
      resumeClicks += 1;
    }
  }

  const unreadMessages = allMessages.filter((m) => m.status === 'unread').length;
  const filteredLogs = category ? allLogs.filter((l) => l.category === category) : allLogs;

  return {
    stats: {
      pageViews7d,
      pageViews30d,
      projectClicks,
      resumeClicks,
      unreadMessages,
      totalMessages: allMessages.length,
    },
    logs: filteredLogs.slice(0, 120),
  };
}

export async function clearOldActivityLogs(olderThanDays = 30): Promise<void> {
  const mem = getMemoryStore();
  const cutoffIso =
    olderThanDays <= 0
      ? new Date().toISOString()
      : new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000).toISOString();

  mem.activityLogs =
    olderThanDays <= 0
      ? []
      : mem.activityLogs.filter((l) => l.createdAt >= cutoffIso);

  const db = getSupabaseAdminClient();
  if (db) {
    if (olderThanDays <= 0) {
      await db.from('activity_logs').delete().neq('id', '');
    } else {
      await db.from('activity_logs').delete().lt('created_at', cutoffIso);
    }
  }
}
