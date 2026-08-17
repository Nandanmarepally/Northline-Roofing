import mongoose, { Schema, Document } from 'mongoose';

// ─── Option Sub-Schema ────────────────────────────────────────────────────────
// Shared across all select-type questions. Different questions use different
// optional fields (rate_per_sqft for material, multiplier for pitch/stories,
// tear_off_per_sqft for layers).
export interface IOption {
  value: string;
  label: string;
  rate_per_sqft?: number;
  multiplier?: number;
  tear_off_per_sqft?: number;
}

const OptionSchema = new Schema<IOption>(
  {
    value: { type: String, required: true },
    label: { type: String, required: true },
    rate_per_sqft: { type: Number },
    multiplier: { type: Number },
    tear_off_per_sqft: { type: Number },
  },
  { _id: false } // Options don't need their own _id — they are embedded sub-documents
);

// ─── Question Sub-Schema ──────────────────────────────────────────────────────
export interface IQuestion {
  key: string;       // Stable identifier used in answers map (e.g. "roof_area")
  label: string;     // Human-readable label shown to homeowner — editable by admin
  type: 'number' | 'select'; // Determines which field component to render
  unit?: string;     // Display unit for number fields (e.g. "sq ft")
  required: boolean;
  min?: number;      // Validation for number type
  max?: number;      // Validation for number type
  active: boolean;   // Inactive questions are hidden from the estimator
  order: number;     // Controls render order in the wizard
  options: IOption[];
}

const QuestionSchema = new Schema<IQuestion>(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, enum: ['number', 'select'], required: true },
    unit: { type: String },
    required: { type: Boolean, default: true },
    min: { type: Number },
    max: { type: Number },
    active: { type: Boolean, default: true },
    order: { type: Number, required: true },
    options: [OptionSchema],
  },
  { _id: false }
);

// ─── Config Document Interface ────────────────────────────────────────────────
export interface IConfig extends Document {
  config_version: number;
  business: {
    name: string;
    region: string;
    currency: string; // ISO 4217 currency code (e.g. "USD")
  };
  questions: IQuestion[];
  modifiers: {
    waste_factor: number;      // e.g. 0.10 = 10% material waste
    permit_flat_fee: number;   // Flat permit cost added to every estimate
    range_spread_pct: number;  // e.g. 12 means ±12% around mid estimate
  };
  createdAt: Date;
  updatedAt: Date;
}

// ─── Config Schema ────────────────────────────────────────────────────────────
const ConfigSchema = new Schema<IConfig>(
  {
    config_version: { type: Number, required: true, default: 1 },
    business: {
      name: { type: String, required: true },
      region: { type: String, required: true },
      currency: { type: String, required: true },
    },
    questions: [QuestionSchema],
    modifiers: {
      waste_factor: { type: Number, required: true },
      permit_flat_fee: { type: Number, required: true },
      range_spread_pct: { type: Number, required: true },
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
    collection: 'configs',
  }
);

export const Config = mongoose.model<IConfig>('Config', ConfigSchema);
