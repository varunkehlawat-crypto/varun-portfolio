import { Schema, model, models, type Model } from 'mongoose';

export interface ContactMessageDoc {
  name: string;
  email: string;
  message: string;
  status: 'unread' | 'read' | 'replied' | 'archived';
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContactMessageSchema = new Schema<ContactMessageDoc>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    message: { type: String, required: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['unread', 'read', 'replied', 'archived'],
      default: 'unread',
      index: true,
    },
    userAgent: { type: String, maxlength: 300 },
  },
  { timestamps: true, collection: 'contact_messages' },
);

ContactMessageSchema.index({ createdAt: -1 });

export const ContactMessageModel: Model<ContactMessageDoc> =
  (models.ContactMessage as Model<ContactMessageDoc> | undefined) ??
  model<ContactMessageDoc>('ContactMessage', ContactMessageSchema);
