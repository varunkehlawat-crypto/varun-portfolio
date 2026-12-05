import { Schema, model, models, type Model } from 'mongoose';

export interface RateLimitDoc {
  /** sha256(namespace + client IP) — raw IPs are never stored. */
  key: string;
  count: number;
  expiresAt: Date;
}

const RateLimitSchema = new Schema<RateLimitDoc>(
  {
    key: { type: String, required: true, unique: true },
    count: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { collection: 'rate_limits', versionKey: false },
);

// TTL index: each window document is deleted once its expiresAt passes.
RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimitModel: Model<RateLimitDoc> =
  (models.RateLimit as Model<RateLimitDoc> | undefined) ??
  model<RateLimitDoc>('RateLimit', RateLimitSchema);
