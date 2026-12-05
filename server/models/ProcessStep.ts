import { Schema, model, models, type Model } from 'mongoose';

export interface ProcessStepDoc {
  key: string;
  code: string;
  title: string;
  detail: string;
  deliverable: string;
  iconName: 'compass' | 'layout' | 'sparkles' | 'rocket';
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProcessStepSchema = new Schema<ProcessStepDoc>(
  {
    key: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    code: { type: String, default: '', maxlength: 8 },
    title: { type: String, required: true, maxlength: 160 },
    detail: { type: String, default: '', maxlength: 1200 },
    deliverable: { type: String, default: '', maxlength: 160 },
    iconName: { type: String, enum: ['compass', 'layout', 'sparkles', 'rocket'], default: 'compass' },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true, collection: 'process_steps' },
);

export const ProcessStepModel: Model<ProcessStepDoc> =
  (models.ProcessStep as Model<ProcessStepDoc> | undefined) ??
  model<ProcessStepDoc>('ProcessStep', ProcessStepSchema);
