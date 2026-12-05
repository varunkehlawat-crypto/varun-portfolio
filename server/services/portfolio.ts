// Server-side portfolio persistence layer backed by MongoDB Atlas + Mongoose
// with automatic static/in-memory fallback when MONGODB_URI is absent or unreachable.
import { Types } from 'mongoose';
import { connectToDatabase } from '@/server/config/db';
import { isDatabaseConfigured } from '@/server/config/env';
import {
  DEFAULT_PROCESS_STEPS,
  DEFAULT_PROJECTS,
  DEFAULT_SETTINGS,
  DEFAULT_SKILLS,
} from '@/server/data/defaults';
import { slugify } from '@/server/lib/validation';
import { ActivityLogModel, type ActivityLogDoc, type ActivityType } from '@/server/models/ActivityLog';
import { ContactMessageModel, type ContactMessageDoc } from '@/server/models/ContactMessage';
import { ProcessStepModel, type ProcessStepDoc } from '@/server/models/ProcessStep';
import { ProjectModel, type ProjectDoc, type ProjectIcon } from '@/server/models/Project';
import { SiteSettingsModel, type SiteSettingsDoc } from '@/server/models/SiteSettings';
import { SkillModel, type SkillDoc } from '@/server/models/Skill';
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
} from '@/server/types/portfolio';

interface MemoryFallbackState {
  settings: SiteSettings;
  projects: CmsProject[];
  skills: CmsSkill[];
  processSteps: CmsProcessStep[];
  messages: ContactMessageRecord[];
  activityLogs: ActivityLogRecord[];
}

const globalForFallback = globalThis as unknown as {
  __portfolioCmsFallback?: MemoryFallbackState;
};

function getMemoryFallback(): MemoryFallbackState {
  if (!globalForFallback.__portfolioCmsFallback) {
    globalForFallback.__portfolioCmsFallback = {
      settings: { ...DEFAULT_SETTINGS, updatedAt: new Date().toISOString() },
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
  return globalForFallback.__portfolioCmsFallback;
}

function mapSettingsDoc(doc: SiteSettingsDoc): SiteSettings {
  const density: ParticleDensityPreset =
    doc.particleDensity === 'low' || doc.particleDensity === 'balanced' || doc.particleDensity === 'high'
      ? doc.particleDensity
      : 'balanced';

  return {
    eyebrow: doc.eyebrow || DEFAULT_SETTINGS.eyebrow,
    headline: doc.headline || DEFAULT_SETTINGS.headline,
    subheadline: doc.subheadline || DEFAULT_SETTINGS.subheadline,
    availabilityEnabled:
      typeof doc.availabilityEnabled === 'boolean'
        ? doc.availabilityEnabled
        : DEFAULT_SETTINGS.availabilityEnabled,
    availabilityLabel: doc.availabilityLabel || DEFAULT_SETTINGS.availabilityLabel,
    manifestoText: doc.manifestoText || DEFAULT_SETTINGS.manifestoText,
    education: DEFAULT_SETTINGS.education,
    roleSummary: DEFAULT_SETTINGS.roleSummary,
    email: doc.email || DEFAULT_SETTINGS.email,
    githubUrl: doc.githubUrl || DEFAULT_SETTINGS.githubUrl,
    linkedinUrl: doc.linkedinUrl || DEFAULT_SETTINGS.linkedinUrl,
    resumeUrl: doc.resumeUrl || DEFAULT_SETTINGS.resumeUrl,
    showResumeLink:
      typeof doc.showResumeLink === 'boolean' ? doc.showResumeLink : DEFAULT_SETTINGS.showResumeLink,
    enablePreloader:
      typeof doc.enablePreloader === 'boolean' ? doc.enablePreloader : DEFAULT_SETTINGS.enablePreloader,
    particleDensity: density,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}

function mapProjectDoc(doc: ProjectDoc & { _id: unknown }, index: number): CmsProject {
  const iconName: ProjectIcon =
    doc.iconName === 'globe' ||
    doc.iconName === 'truck' ||
    doc.iconName === 'heart-pulse' ||
    doc.iconName === 'package'
      ? doc.iconName
      : 'globe';

  return {
    id: doc.slug || String(doc._id),
    slug: doc.slug || String(doc._id),
    title: doc.title,
    summary: doc.summary,
    problem: doc.problem ?? '',
    role: doc.role ?? '',
    techStack: Array.isArray(doc.techStack) ? doc.techStack : [],
    features: Array.isArray(doc.features) ? doc.features : [],
    liveUrl: doc.liveUrl || undefined,
    repoUrl: doc.repoUrl || undefined,
    backendRepoUrl: doc.backendRepoUrl || undefined,
    screenshot: doc.screenshotUrl || undefined,
    previewMode: doc.previewMode === 'screenshot' ? 'screenshot' : 'iframe',
    color: doc.color || '#E8552E',
    iconName,
    featured: Boolean(doc.featured),
    published: doc.published === undefined ? true : Boolean(doc.published),
    sortOrder: typeof doc.order === 'number' ? doc.order : index,
  };
}

function mapSkillDoc(doc: SkillDoc & { _id: unknown }, index: number): CmsSkill {
  return {
    id: doc.key || String(doc._id),
    name: doc.name,
    iconKey: doc.iconKey || 'code',
    color: doc.color || '#E8552E',
    category: doc.group === 'familiar' ? 'familiar' : 'primary',
    evidence: doc.evidence || undefined,
    sortOrder: typeof doc.order === 'number' ? doc.order : index,
  };
}

function mapProcessDoc(doc: ProcessStepDoc & { _id: unknown }, index: number): CmsProcessStep {
  const iconName: ProcessIconName =
    doc.iconName === 'compass' ||
    doc.iconName === 'layout' ||
    doc.iconName === 'sparkles' ||
    doc.iconName === 'rocket'
      ? doc.iconName
      : 'compass';

  return {
    id: doc.key || String(doc._id),
    code: doc.code || String(index + 1).padStart(2, '0'),
    title: doc.title,
    detail: doc.detail ?? '',
    deliverable: doc.deliverable ?? '',
    iconName,
    sortOrder: typeof doc.order === 'number' ? doc.order : index,
  };
}

function mapContactDoc(doc: ContactMessageDoc & { _id: unknown }): ContactMessageRecord {
  const status: MessageStatus =
    doc.status === 'read' || doc.status === 'replied' || doc.status === 'archived'
      ? doc.status
      : 'unread';

  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    message: doc.message,
    status,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
  };
}

function inferActivityType(category: ActivityCategory, eventType: string): ActivityType {
  if (eventType === 'page_view') return 'page_view';
  if (eventType === 'project_live_click' || eventType === 'project_code_click') {
    return 'project_click';
  }
  if (eventType === 'resume_click') return 'resume_click';
  if (eventType === 'contact_submitted' || category === 'message') return 'contact_submit';
  if (eventType === 'admin_login' || eventType === 'admin_logout') return 'admin_auth';
  return 'admin_edit';
}

function mapActivityDoc(doc: ActivityLogDoc & { _id: unknown }): ActivityLogRecord {
  let category: ActivityCategory = 'visitor';
  if (doc.type === 'contact_submit') category = 'message';
  else if (doc.type === 'admin_edit' || doc.type === 'admin_auth') category = 'admin';

  const fallbackEventMap: Record<ActivityType, string> = {
    page_view: 'page_view',
    project_click: 'project_live_click',
    resume_click: 'resume_click',
    contact_submit: 'contact_submitted',
    admin_edit: 'admin_edit',
    admin_auth: 'admin_auth',
  };

  return {
    id: String(doc._id),
    category,
    eventType: doc.metadata?.eventType || fallbackEventMap[doc.type] || doc.type,
    path: doc.path || undefined,
    deviceType: doc.device || undefined,
    target: doc.metadata?.target || undefined,
    detail: doc.label || undefined,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
  };
}

export interface SeedSummary {
  settings: number;
  projects: number;
  skills: number;
  processSteps: number;
}

/**
 * Populates empty collections with the portfolio's static defaults.
 * Never overwrites existing records edited via `/admin`.
 */
export async function seedIfEmpty(): Promise<SeedSummary> {
  const summary: SeedSummary = { settings: 0, projects: 0, skills: 0, processSteps: 0 };
  if (!isDatabaseConfigured()) return summary;

  await connectToDatabase();

  const [settingsCount, projectCount, skillCount, stepCount] = await Promise.all([
    SiteSettingsModel.countDocuments(),
    ProjectModel.countDocuments(),
    SkillModel.countDocuments(),
    ProcessStepModel.countDocuments(),
  ]);

  if (settingsCount === 0) {
    await SiteSettingsModel.create({
      key: 'main',
      eyebrow: DEFAULT_SETTINGS.eyebrow,
      headline: DEFAULT_SETTINGS.headline,
      subheadline: DEFAULT_SETTINGS.subheadline,
      availabilityEnabled: DEFAULT_SETTINGS.availabilityEnabled,
      availabilityLabel: DEFAULT_SETTINGS.availabilityLabel,
      manifestoText: DEFAULT_SETTINGS.manifestoText,
      email: DEFAULT_SETTINGS.email,
      githubUrl: DEFAULT_SETTINGS.githubUrl,
      linkedinUrl: DEFAULT_SETTINGS.linkedinUrl,
      resumeUrl: DEFAULT_SETTINGS.resumeUrl,
      showResumeLink: DEFAULT_SETTINGS.showResumeLink,
      enablePreloader: DEFAULT_SETTINGS.enablePreloader,
      particleDensity: DEFAULT_SETTINGS.particleDensity,
    });
    summary.settings = 1;
  }

  if (projectCount === 0) {
    await ProjectModel.insertMany(
      DEFAULT_PROJECTS.map((p) => ({
        title: p.title,
        slug: p.slug,
        summary: p.summary,
        problem: p.problem,
        role: p.role,
        techStack: p.techStack,
        features: p.features,
        liveUrl: p.liveUrl,
        repoUrl: p.repoUrl,
        backendRepoUrl: p.backendRepoUrl,
        screenshotUrl: p.screenshot,
        previewMode: p.previewMode,
        color: p.color,
        iconName: p.iconName,
        order: p.sortOrder,
        featured: p.featured,
        published: p.published,
      })),
    );
    summary.projects = DEFAULT_PROJECTS.length;
  }

  if (skillCount === 0) {
    await SkillModel.insertMany(
      DEFAULT_SKILLS.map((s) => ({
        key: s.id,
        name: s.name,
        group: s.category,
        category: '',
        iconKey: s.iconKey,
        color: s.color,
        evidence: s.evidence,
        order: s.sortOrder,
        published: true,
      })),
    );
    summary.skills = DEFAULT_SKILLS.length;
  }

  if (stepCount === 0) {
    await ProcessStepModel.insertMany(
      DEFAULT_PROCESS_STEPS.map((st) => ({
        key: st.id,
        code: st.code,
        title: st.title,
        detail: st.detail,
        deliverable: st.deliverable,
        iconName: st.iconName,
        order: st.sortOrder,
      })),
    );
    summary.processSteps = DEFAULT_PROCESS_STEPS.length;
  }

  return summary;
}

async function fetchPortfolioInternal(includeDrafts: boolean): Promise<PortfolioPayload> {
  const mem = getMemoryFallback();

  if (isDatabaseConfigured()) {
    try {
      await seedIfEmpty();
      const [settingsDoc, projectDocs, skillDocs, stepDocs] = await Promise.all([
        SiteSettingsModel.findOne({ key: 'main' }).lean<SiteSettingsDoc>(),
        ProjectModel.find(includeDrafts ? {} : { published: true })
          .sort({ order: 1, createdAt: 1 })
          .lean<(ProjectDoc & { _id: unknown })[]>(),
        SkillModel.find(includeDrafts ? {} : { published: true })
          .sort({ order: 1, createdAt: 1 })
          .lean<(SkillDoc & { _id: unknown })[]>(),
        ProcessStepModel.find()
          .sort({ order: 1, createdAt: 1 })
          .lean<(ProcessStepDoc & { _id: unknown })[]>(),
      ]);

      return {
        settings: settingsDoc ? mapSettingsDoc(settingsDoc) : mem.settings,
        projects: projectDocs.map((doc, idx) => mapProjectDoc(doc, idx)),
        skills: skillDocs.map((doc, idx) => mapSkillDoc(doc, idx)),
        processSteps:
          stepDocs.length > 0 ? stepDocs.map((doc, idx) => mapProcessDoc(doc, idx)) : mem.processSteps,
        source: 'mongodb',
      };
    } catch (err) {
      console.error('[portfolio-service] MongoDB read failed, serving fallback data:', err);
    }
  }

  return {
    settings: mem.settings,
    projects: (includeDrafts ? mem.projects : mem.projects.filter((p) => p.published)).sort(
      (a, b) => a.sortOrder - b.sortOrder,
    ),
    skills: [...mem.skills].sort((a, b) => a.sortOrder - b.sortOrder),
    processSteps: [...mem.processSteps].sort((a, b) => a.sortOrder - b.sortOrder),
    source: 'fallback',
  };
}

export async function getPublicPortfolioData(): Promise<PortfolioPayload> {
  return fetchPortfolioInternal(false);
}

export async function getAdminPortfolioData(): Promise<PortfolioPayload> {
  return fetchPortfolioInternal(true);
}

export async function saveSiteSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const mem = getMemoryFallback();
  const next: SiteSettings = {
    ...mem.settings,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  mem.settings = next;

  if (isDatabaseConfigured()) {
    await connectToDatabase();
    const updated = await SiteSettingsModel.findOneAndUpdate(
      { key: 'main' },
      {
        $set: {
          eyebrow: next.eyebrow,
          headline: next.headline,
          subheadline: next.subheadline,
          availabilityEnabled: next.availabilityEnabled,
          availabilityLabel: next.availabilityLabel,
          manifestoText: next.manifestoText,
          email: next.email,
          githubUrl: next.githubUrl,
          linkedinUrl: next.linkedinUrl,
          resumeUrl: next.resumeUrl,
          showResumeLink: next.showResumeLink,
          enablePreloader: next.enablePreloader,
          particleDensity: next.particleDensity,
        },
        $setOnInsert: { key: 'main' },
      },
      { upsert: true, returnDocument: 'after', lean: true },
    );
    if (updated) return mapSettingsDoc(updated);
  }

  return next;
}

export async function upsertProject(
  input: Partial<CmsProject> & { title: string; summary: string },
): Promise<CmsProject> {
  const mem = getMemoryFallback();
  const current = await getAdminPortfolioData();
  const existing = input.id ? current.projects.find((p) => p.id === input.id) : undefined;
  const slug = slugify(existing?.slug || input.slug || input.id || input.title);
  const sortOrder =
    typeof input.sortOrder === 'number'
      ? input.sortOrder
      : existing?.sortOrder ?? current.projects.length;

  const record: CmsProject = {
    id: slug,
    slug,
    title: input.title.trim(),
    summary: input.summary.trim(),
    problem: (input.problem ?? existing?.problem ?? '').trim(),
    role: (input.role ?? existing?.role ?? '').trim(),
    techStack: Array.isArray(input.techStack)
      ? input.techStack.map((t) => String(t).trim()).filter(Boolean)
      : existing?.techStack ?? [],
    features: Array.isArray(input.features)
      ? input.features.map((f) => String(f).trim()).filter(Boolean)
      : existing?.features ?? [],
    liveUrl: input.liveUrl !== undefined ? input.liveUrl.trim() || undefined : existing?.liveUrl,
    repoUrl: input.repoUrl !== undefined ? input.repoUrl.trim() || undefined : existing?.repoUrl,
    backendRepoUrl:
      input.backendRepoUrl !== undefined
        ? input.backendRepoUrl.trim() || undefined
        : existing?.backendRepoUrl,
    screenshot:
      input.screenshot !== undefined ? input.screenshot.trim() || undefined : existing?.screenshot,
    previewMode: input.previewMode === 'screenshot' ? 'screenshot' : 'iframe',
    color: input.color?.trim() || existing?.color || '#E8552E',
    iconName: input.iconName ?? existing?.iconName ?? 'globe',
    featured: input.featured ?? existing?.featured ?? true,
    published: input.published ?? existing?.published ?? true,
    sortOrder,
  };

  const memIdx = mem.projects.findIndex((p) => p.id === record.id);
  if (memIdx >= 0) mem.projects[memIdx] = record;
  else mem.projects.push(record);

  if (isDatabaseConfigured()) {
    await connectToDatabase();
    const doc = await ProjectModel.findOneAndUpdate(
      { slug: record.slug },
      {
        $set: {
          title: record.title,
          slug: record.slug,
          summary: record.summary,
          problem: record.problem,
          role: record.role,
          techStack: record.techStack,
          features: record.features,
          liveUrl: record.liveUrl ?? null,
          repoUrl: record.repoUrl ?? null,
          backendRepoUrl: record.backendRepoUrl ?? null,
          screenshotUrl: record.screenshot ?? null,
          previewMode: record.previewMode,
          color: record.color,
          iconName: record.iconName,
          order: record.sortOrder,
          featured: record.featured,
          published: record.published,
        },
      },
      { upsert: true, returnDocument: 'after', lean: true },
    );
    if (doc) return mapProjectDoc(doc as ProjectDoc & { _id: unknown }, record.sortOrder);
  }

  return record;
}

export async function deleteProjectById(id: string): Promise<void> {
  const mem = getMemoryFallback();
  mem.projects = mem.projects.filter((p) => p.id !== id && p.slug !== id);

  if (isDatabaseConfigured()) {
    await connectToDatabase();
    const filter = Types.ObjectId.isValid(id) ? { $or: [{ slug: id }, { _id: id }] } : { slug: id };
    await ProjectModel.deleteOne(filter);
  }
}

export async function reorderProjectsList(orderedIds: string[]): Promise<void> {
  const mem = getMemoryFallback();
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]));
  mem.projects = mem.projects
    .map((p) => ({ ...p, sortOrder: orderMap.get(p.id) ?? p.sortOrder }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  if (isDatabaseConfigured() && orderedIds.length > 0) {
    await connectToDatabase();
    await ProjectModel.bulkWrite(
      orderedIds.map((id, idx) => ({
        updateOne: { filter: { slug: id }, update: { $set: { order: idx } } },
      })),
    );
  }
}

export async function upsertSkillItem(
  input: Partial<CmsSkill> & { name: string },
): Promise<CmsSkill> {
  const mem = getMemoryFallback();
  const current = await getAdminPortfolioData();
  const existing = input.id ? current.skills.find((s) => s.id === input.id) : undefined;
  const key = existing?.id || input.id || slugify(input.name);

  const record: CmsSkill = {
    id: key,
    name: input.name.trim(),
    iconKey: (input.iconKey ?? existing?.iconKey ?? slugify(input.name)).trim(),
    color: (input.color ?? existing?.color ?? '#E8552E').trim(),
    category: input.category === 'familiar' ? 'familiar' : 'primary',
    evidence: input.evidence !== undefined ? input.evidence.trim() || undefined : existing?.evidence,
    sortOrder:
      typeof input.sortOrder === 'number' ? input.sortOrder : existing?.sortOrder ?? current.skills.length,
  };

  const memIdx = mem.skills.findIndex((s) => s.id === record.id);
  if (memIdx >= 0) mem.skills[memIdx] = record;
  else mem.skills.push(record);

  if (isDatabaseConfigured()) {
    await connectToDatabase();
    const doc = await SkillModel.findOneAndUpdate(
      { key: record.id },
      {
        $set: {
          key: record.id,
          name: record.name,
          group: record.category,
          iconKey: record.iconKey,
          color: record.color,
          evidence: record.evidence ?? null,
          order: record.sortOrder,
          published: true,
        },
      },
      { upsert: true, returnDocument: 'after', lean: true },
    );
    if (doc) return mapSkillDoc(doc as SkillDoc & { _id: unknown }, record.sortOrder);
  }

  return record;
}

export async function deleteSkillById(id: string): Promise<void> {
  const mem = getMemoryFallback();
  mem.skills = mem.skills.filter((s) => s.id !== id);

  if (isDatabaseConfigured()) {
    await connectToDatabase();
    const filter = Types.ObjectId.isValid(id) ? { $or: [{ key: id }, { _id: id }] } : { key: id };
    await SkillModel.deleteOne(filter);
  }
}

export async function reorderSkillsList(orderedIds: string[]): Promise<void> {
  const mem = getMemoryFallback();
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]));
  mem.skills = mem.skills
    .map((s) => ({ ...s, sortOrder: orderMap.get(s.id) ?? s.sortOrder }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  if (isDatabaseConfigured() && orderedIds.length > 0) {
    await connectToDatabase();
    await SkillModel.bulkWrite(
      orderedIds.map((id, idx) => ({
        updateOne: { filter: { key: id }, update: { $set: { order: idx } } },
      })),
    );
  }
}

export async function saveProcessStepsList(steps: CmsProcessStep[]): Promise<CmsProcessStep[]> {
  const mem = getMemoryFallback();
  const normalized: CmsProcessStep[] = steps.map((st, idx) => ({
    ...st,
    id: st.id?.trim() || `step-${idx + 1}`,
    code: st.code.trim() || String(idx + 1).padStart(2, '0'),
    title: st.title.trim(),
    detail: st.detail.trim(),
    deliverable: st.deliverable.trim(),
    iconName:
      st.iconName === 'compass' ||
      st.iconName === 'layout' ||
      st.iconName === 'sparkles' ||
      st.iconName === 'rocket'
        ? st.iconName
        : 'compass',
    sortOrder: idx,
  }));
  mem.processSteps = normalized;

  if (isDatabaseConfigured()) {
    await connectToDatabase();
    const activeKeys = normalized.map((st) => st.id);
    await ProcessStepModel.deleteMany({ key: { $nin: activeKeys } });
    if (normalized.length > 0) {
      await ProcessStepModel.bulkWrite(
        normalized.map((st) => ({
          updateOne: {
            filter: { key: st.id },
            update: {
              $set: {
                key: st.id,
                code: st.code,
                title: st.title,
                detail: st.detail,
                deliverable: st.deliverable,
                iconName: st.iconName,
                order: st.sortOrder,
              },
            },
            upsert: true,
          },
        })),
      );
    }
  }

  return normalized;
}

export async function listContactMessages(): Promise<ContactMessageRecord[]> {
  const mem = getMemoryFallback();

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const docs = await ContactMessageModel.find()
        .sort({ createdAt: -1 })
        .limit(200)
        .lean<(ContactMessageDoc & { _id: unknown })[]>();
      return docs.map(mapContactDoc);
    } catch (err) {
      console.error('[portfolio-service] Failed to read contact messages:', err);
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
  userAgent?: string;
}): Promise<{ record: ContactMessageRecord; savedToDatabase: boolean }> {
  const mem = getMemoryFallback();
  let record: ContactMessageRecord = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: input.name,
    email: input.email,
    message: input.message,
    status: 'unread',
    createdAt: new Date().toISOString(),
  };

  let savedToDatabase = false;
  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const created = await ContactMessageModel.create({
        name: input.name,
        email: input.email,
        message: input.message,
        status: 'unread',
        userAgent: input.userAgent?.slice(0, 300),
      });
      record = mapContactDoc(created.toObject() as ContactMessageDoc & { _id: unknown });
      savedToDatabase = true;
    } catch (err) {
      console.error('[portfolio-service] Failed to save message to MongoDB:', err);
    }
  }

  mem.messages.unshift(record);

  await recordActivity({
    category: 'message',
    eventType: 'contact_submitted',
    path: '/#contact',
    target: input.name,
    detail: `New message from ${input.name}`,
  });

  return { record, savedToDatabase };
}

export async function updateContactMessageStatus(id: string, status: MessageStatus): Promise<void> {
  const mem = getMemoryFallback();
  mem.messages = mem.messages.map((m) => (m.id === id ? { ...m, status } : m));

  if (isDatabaseConfigured()) {
    await connectToDatabase();
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid message ID.');
    }
    await ContactMessageModel.updateOne({ _id: id }, { $set: { status } });
  }
}

export async function deleteContactMessageById(id: string): Promise<void> {
  const mem = getMemoryFallback();
  mem.messages = mem.messages.filter((m) => m.id !== id);

  if (isDatabaseConfigured()) {
    await connectToDatabase();
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid message ID.');
    }
    await ContactMessageModel.deleteOne({ _id: id });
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
  const mem = getMemoryFallback();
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

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      await ActivityLogModel.create({
        type: inferActivityType(entry.category, entry.eventType),
        path: entry.path?.slice(0, 160),
        label: entry.detail?.slice(0, 240),
        device:
          entry.deviceType === 'mobile' || entry.deviceType === 'tablet' || entry.deviceType === 'desktop'
            ? entry.deviceType
            : undefined,
        metadata: {
          eventType: entry.eventType.slice(0, 60),
          target: entry.target?.slice(0, 160),
        },
      });
    } catch (err) {
      // Telemetry failures must never disrupt caller flow.
      console.error('[portfolio-service] Failed to record activity:', err);
    }
  }
}

export async function getActivityOverview(category?: ActivityCategory): Promise<{
  stats: ActivityOverviewStats;
  logs: ActivityLogRecord[];
}> {
  const mem = getMemoryFallback();
  let allLogs = mem.activityLogs;
  let allMessages = mem.messages;

  if (isDatabaseConfigured()) {
    try {
      await connectToDatabase();
      const [logDocs, msgDocs] = await Promise.all([
        ActivityLogModel.find()
          .sort({ createdAt: -1 })
          .limit(300)
          .lean<(ActivityLogDoc & { _id: unknown })[]>(),
        ContactMessageModel.find({}, { status: 1 }).lean<Array<{ _id: unknown; status?: MessageStatus }>>(),
      ]);

      allLogs = logDocs.map(mapActivityDoc);
      allMessages = msgDocs.map((m) => ({
        id: String(m._id),
        name: '',
        email: '',
        message: '',
        status: m.status === 'read' || m.status === 'replied' || m.status === 'archived' ? m.status : 'unread',
        createdAt: '',
      }));
    } catch (err) {
      console.error('[portfolio-service] Failed to query activity overview:', err);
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
    } else if (log.eventType === 'project_live_click' || log.eventType === 'project_code_click') {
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
  const mem = getMemoryFallback();
  const cutoffDate =
    olderThanDays <= 0 ? new Date() : new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000);
  const cutoffIso = cutoffDate.toISOString();

  mem.activityLogs =
    olderThanDays <= 0 ? [] : mem.activityLogs.filter((l) => l.createdAt >= cutoffIso);

  if (isDatabaseConfigured()) {
    await connectToDatabase();
    if (olderThanDays <= 0) {
      await ActivityLogModel.deleteMany({});
    } else {
      await ActivityLogModel.deleteMany({ createdAt: { $lt: cutoffDate } });
    }
  }
}
