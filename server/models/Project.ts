import { Schema, model, models, type Model } from 'mongoose';

export type ProjectIcon = 'globe' | 'truck' | 'heart-pulse' | 'package';

export interface ProjectDoc {
  title: string;
  slug: string;
  summary: string;
  problem: string;
  role: string;
  techStack: string[];
  features: string[];
  liveUrl?: string;
  repoUrl?: string;
  backendRepoUrl?: string;
  screenshotUrl?: string;
  previewMode: 'iframe' | 'screenshot';
  color: string;
  iconName: ProjectIcon;
  order: number;
  featured: boolean;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<ProjectDoc>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 120 },
    summary: { type: String, required: true, maxlength: 1200 },
    problem: { type: String, default: '', maxlength: 2000 },
    role: { type: String, default: '', maxlength: 600 },
    techStack: { type: [String], default: [] },
    features: { type: [String], default: [] },
    liveUrl: { type: String, maxlength: 300 },
    repoUrl: { type: String, maxlength: 300 },
    backendRepoUrl: { type: String, maxlength: 300 },
    screenshotUrl: { type: String, maxlength: 300 },
    previewMode: { type: String, enum: ['iframe', 'screenshot'], default: 'iframe' },
    color: { type: String, default: '#E8552E', maxlength: 32 },
    iconName: { type: String, enum: ['globe', 'truck', 'heart-pulse', 'package'], default: 'globe' },
    order: { type: Number, default: 0, index: true },
    featured: { type: Boolean, default: true },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'projects' },
);

export const ProjectModel: Model<ProjectDoc> =
  (models.Project as Model<ProjectDoc> | undefined) ?? model<ProjectDoc>('Project', ProjectSchema);
