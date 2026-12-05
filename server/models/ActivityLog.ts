import { Schema, model, models, type Model } from 'mongoose';

export const ACTIVITY_TYPES = [
  'page_view',
  'project_click',
  'resume_click',
  'contact_submit',
  'admin_edit',
  'admin_auth',
] as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[number];

/** Logs older than this are removed automatically by MongoDB (keeps Atlas M0 well under 512 MB). */
export const ACTIVITY_TTL_SECONDS = 90 * 24 * 60 * 60;

export interface ActivityLogDoc {
  type: ActivityType;
  path?: string;
  label?: string;
  device?: string;
  metadata?: {
    eventType?: string;
    target?: string;
  };
  createdAt: Date;
}

const ActivityLogSchema = new Schema<ActivityLogDoc>(
  {
    type: { type: String, enum: ACTIVITY_TYPES, required: true, index: true },
    path: { type: String, maxlength: 160 },
    label: { type: String, maxlength: 240 },
    device: { type: String, enum: ['mobile', 'tablet', 'desktop'] },
    metadata: {
      eventType: { type: String, maxlength: 60 },
      target: { type: String, maxlength: 160 },
    },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'activity_logs', versionKey: false },
);

// TTL index: MongoDB prunes each log ~90 days after it was created.
ActivityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: ACTIVITY_TTL_SECONDS });

export const ActivityLogModel: Model<ActivityLogDoc> =
  (models.ActivityLog as Model<ActivityLogDoc> | undefined) ??
  model<ActivityLogDoc>('ActivityLog', ActivityLogSchema);
