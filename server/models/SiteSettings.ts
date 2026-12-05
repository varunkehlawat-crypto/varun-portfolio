import { Schema, model, models, type Model } from 'mongoose';

export interface SiteSettingsDoc {
  key: 'main';
  eyebrow: string;
  headline: string;
  subheadline: string;
  availabilityEnabled: boolean;
  availabilityLabel: string;
  manifestoText: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
  showResumeLink: boolean;
  enablePreloader: boolean;
  particleDensity: 'low' | 'balanced' | 'high';
  createdAt: Date;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<SiteSettingsDoc>(
  {
    // Singleton document: there is only ever one settings record, keyed "main".
    key: { type: String, enum: ['main'], default: 'main', unique: true, required: true },
    eyebrow: { type: String, default: '', maxlength: 160 },
    headline: { type: String, default: '', maxlength: 200 },
    subheadline: { type: String, default: '', maxlength: 1200 },
    availabilityEnabled: { type: Boolean, default: true },
    availabilityLabel: { type: String, default: '', maxlength: 160 },
    manifestoText: { type: String, default: '', maxlength: 2000 },
    email: { type: String, default: '', maxlength: 160 },
    githubUrl: { type: String, default: '', maxlength: 300 },
    linkedinUrl: { type: String, default: '', maxlength: 300 },
    resumeUrl: { type: String, default: '', maxlength: 300 },
    showResumeLink: { type: Boolean, default: false },
    enablePreloader: { type: Boolean, default: true },
    particleDensity: { type: String, enum: ['low', 'balanced', 'high'], default: 'balanced' },
  },
  { timestamps: true, collection: 'site_settings' },
);

export const SiteSettingsModel: Model<SiteSettingsDoc> =
  (models.SiteSettings as Model<SiteSettingsDoc> | undefined) ??
  model<SiteSettingsDoc>('SiteSettings', SiteSettingsSchema);
