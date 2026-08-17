import { z } from 'zod';

// ─── Option schema ────────────────────────────────────────────────────────────
const AdminOptionSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
  rate_per_sqft: z.number().optional(),
  multiplier: z.number().optional(),
  tear_off_per_sqft: z.number().optional(),
});

// ─── Question schema ──────────────────────────────────────────────────────────
const AdminQuestionSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1, 'Question label cannot be empty'),
  type: z.enum(['number', 'select']),
  unit: z.string().optional(),
  required: z.boolean(),
  min: z.number().optional(),
  max: z.number().optional(),
  active: z.boolean(),
  order: z.number().int().positive(),
  options: z.array(AdminOptionSchema),
});

// ─── Full config update schema ────────────────────────────────────────────────
export const AdminConfigUpdateSchema = z.object({
  business: z.object({
    name: z.string().min(1, 'Business name cannot be empty'),
    region: z.string().min(1),
    currency: z.string().length(3, 'Currency must be a 3-letter ISO 4217 code'),
  }),
  questions: z
    .array(AdminQuestionSchema)
    .min(1, 'Configuration must have at least one question'),
  modifiers: z.object({
    waste_factor: z.number().min(0).max(1, 'Waste factor must be between 0 and 1'),
    permit_flat_fee: z.number().min(0),
    range_spread_pct: z.number().min(0).max(100),
  }),
});

export type AdminConfigUpdate = z.infer<typeof AdminConfigUpdateSchema>;

// ─── Login schema ─────────────────────────────────────────────────────────────
export const LoginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginRequest = z.infer<typeof LoginSchema>;
