import { Schema, model, models, type Model } from 'mongoose';

export interface SkillDoc {
  /** Stable identifier (e.g. "react") shared with the static seed data. */
  key: string;
  name: string;
  group: 'primary' | 'familiar';
  /** Optional domain label, e.g. "frontend", "backend", "database", "tools". */
  category: string;
  iconKey: string;
  color: string;
  evidence?: string;
  order: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SkillSchema = new Schema<SkillDoc>(
  {
    key: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    group: { type: String, enum: ['primary', 'familiar'], default: 'primary', index: true },
    category: { type: String, default: '', maxlength: 40 },
    iconKey: { type: String, default: 'code', maxlength: 60 },
    color: { type: String, default: '#E8552E', maxlength: 32 },
    evidence: { type: String, maxlength: 300 },
    order: { type: Number, default: 0, index: true },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'skills' },
);

export const SkillModel: Model<SkillDoc> =
  (models.Skill as Model<SkillDoc> | undefined) ?? model<SkillDoc>('Skill', SkillSchema);
