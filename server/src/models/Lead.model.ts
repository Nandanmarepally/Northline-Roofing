import mongoose, { Schema, Document } from 'mongoose';

/**
 * Lead model — stores every submitted estimate request.
 *
 * Key design decisions:
 * - `answers` is a Map<string, unknown> because the set of question keys is
 *   configuration-driven and can change. Using a Map preserves the dynamic nature.
 * - `config_version` is snapshotted at submission time. Even if the admin changes
 *   pricing later, each lead records which config produced its estimate.
 * - `currency` is also snapshotted from config so historical leads display correctly
 *   even if the business ever changes currency.
 */
export interface ILead extends Document {
  name: string;
  phone: string;
  email: string;
  answers: Map<string, unknown>;
  estimate_low: number;
  estimate_high: number;
  currency: string;
  config_version: number;
  captured_at: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    // Mixed type map to store any combination of question key → answer value
    answers: { type: Map, of: Schema.Types.Mixed, required: true },
    estimate_low: { type: Number, required: true },
    estimate_high: { type: Number, required: true },
    currency: { type: String, required: true },
    config_version: { type: Number, required: true },
    captured_at: { type: Date, default: Date.now },
  },
  {
    collection: 'leads',
  }
);

// Index for leads list sorted by newest first
LeadSchema.index({ captured_at: -1 });

export const Lead = mongoose.model<ILead>('Lead', LeadSchema);
