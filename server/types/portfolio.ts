import type { ProjectIconName, ProjectItem } from '@/data/projects';

export type ParticleDensityPreset = 'low' | 'balanced' | 'high';
export type MessageStatus = 'unread' | 'read' | 'replied' | 'archived';
export type ActivityCategory = 'visitor' | 'message' | 'admin';
export type ProcessIconName = 'compass' | 'layout' | 'sparkles' | 'rocket';

/** Where the data in a response came from. */
export type DataSource = 'mongodb' | 'fallback';

export interface SiteSettings {
  eyebrow: string;
  headline: string;
  subheadline: string;
  availabilityEnabled: boolean;
  availabilityLabel: string;
  manifestoText: string;
  education: string;
  roleSummary: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
  showResumeLink: boolean;
  enablePreloader: boolean;
  particleDensity: ParticleDensityPreset;
  updatedAt: string;
}

export interface CmsProject extends ProjectItem {
  slug: string;
  published: boolean;
  sortOrder: number;
  previewMode: 'iframe' | 'screenshot';
  iconName: ProjectIconName;
}

export interface CmsSkill {
  id: string;
  name: string;
  iconKey: string;
  color: string;
  category: 'primary' | 'familiar';
  evidence?: string;
  sortOrder: number;
}

export interface CmsProcessStep {
  id: string;
  code: string;
  title: string;
  detail: string;
  deliverable: string;
  iconName: ProcessIconName;
  sortOrder: number;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

export interface ActivityLogRecord {
  id: string;
  category: ActivityCategory;
  eventType: string;
  path?: string;
  deviceType?: string;
  target?: string;
  detail?: string;
  createdAt: string;
}

export interface ActivityOverviewStats {
  pageViews7d: number;
  pageViews30d: number;
  projectClicks: number;
  resumeClicks: number;
  unreadMessages: number;
  totalMessages: number;
}

export interface PortfolioPayload {
  settings: SiteSettings;
  projects: CmsProject[];
  skills: CmsSkill[];
  processSteps: CmsProcessStep[];
  source: DataSource;
}
