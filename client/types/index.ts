/**
 * Shared TypeScript types for the roofing estimator.
 *
 * These types mirror the server-side MongoDB schema but are used
 * purely for frontend type safety. They match exactly what the
 * API returns — no hardcoded business data.
 */

// ─── Config API Types ─────────────────────────────────────────────────────────

export interface ConfigOption {
  value: string;
  label: string;
  rate_per_sqft?: number;
  multiplier?: number;
  tear_off_per_sqft?: number;
}

export type QuestionType = 'number' | 'select';

export interface ConfigQuestion {
  key: string;
  label: string;
  type: QuestionType;
  unit?: string;
  required: boolean;
  min?: number;
  max?: number;
  active: boolean;
  order: number;
  options: ConfigOption[];
}

export interface BusinessConfig {
  name: string;
  region: string;
  currency: string; // ISO 4217 — e.g. "USD"
}

export interface Modifiers {
  waste_factor: number;
  permit_flat_fee: number;
  range_spread_pct: number;
}

export interface PublicConfig {
  business: BusinessConfig;
  questions: ConfigQuestion[]; // Only active questions, sorted by order
  modifiers: Modifiers;
}

// ─── Full admin config (includes inactive questions + _id) ─────────────────────
export interface AdminConfig {
  _id: string;
  config_version: number;
  business: BusinessConfig;
  questions: ConfigQuestion[];
  modifiers: Modifiers;
  createdAt: string;
  updatedAt: string;
}

// ─── Estimate Types ───────────────────────────────────────────────────────────

export type AnswerValue = string | number;

export interface EstimateRequest {
  name: string;
  phone: string;
  email: string;
  answers: Record<string, AnswerValue>;
}

export interface EstimateResult {
  estimate_low: number;
  estimate_high: number;
  currency: string;
  lead_id: string;
}

// ─── Lead Types ───────────────────────────────────────────────────────────────

export interface Lead {
  _id: string;
  name: string;
  phone: string;
  email: string;
  answers: Record<string, AnswerValue>;
  estimate_low: number;
  estimate_high: number;
  currency: string;
  config_version: number;
  captured_at: string;
}

// ─── API Response wrapper ─────────────────────────────────────────────────────

export interface ApiError {
  status: 'error';
  message: string;
  fields?: Array<{ field: string; message: string }>;
}
