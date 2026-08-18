import { Config } from '../models/Config.model';

export const DEFAULT_CONFIG = {
  config_version: 1,
  business: {
    name: 'Northline Roofing & Exteriors',
    region: 'Columbus, OH',
    currency: 'USD',
  },
  questions: [
    {
      key: 'roof_area',
      label: 'Roughly how big is your roof?',
      type: 'number' as const,
      unit: 'sq ft',
      required: true,
      min: 300,
      max: 12000,
      active: true,
      order: 1,
      options: [],
    },
    {
      key: 'material',
      label: 'What roofing material would you like?',
      type: 'select' as const,
      required: true,
      active: true,
      order: 2,
      options: [
        { value: 'asphalt_3tab', label: 'Asphalt shingle - 3-tab', rate_per_sqft: 4.25 },
        { value: 'asphalt_arch', label: 'Asphalt shingle - architectural', rate_per_sqft: 5.90 },
        { value: 'metal_standing', label: 'Standing seam metal', rate_per_sqft: 12.40 },
        { value: 'cedar_shake', label: 'Cedar shake', rate_per_sqft: 11.10 },
      ],
    },
    {
      key: 'pitch',
      label: 'What is the pitch of your roof?',
      type: 'select' as const,
      required: true,
      active: true,
      order: 3,
      options: [
        { value: 'low', label: 'Low — you could walk on it', multiplier: 1.0 },
        { value: 'medium', label: 'Medium', multiplier: 1.12 },
        { value: 'steep', label: 'Steep — not walkable', multiplier: 1.30 },
      ],
    },
    {
      key: 'layers',
      label: 'How many existing roofing layers need to be removed?',
      type: 'select' as const,
      required: true,
      active: true,
      order: 4,
      options: [
        { value: '0', label: 'None — new build', tear_off_per_sqft: 0 },
        { value: '1', label: 'One layer', tear_off_per_sqft: 1.15 },
        { value: '2', label: 'Two or more layers', tear_off_per_sqft: 2.05 },
      ],
    },
    {
      key: 'stories',
      label: 'How many storeys is the building?',
      type: 'select' as const,
      required: true,
      active: true,
      order: 5,
      options: [
        { value: '1', label: 'Single storey', multiplier: 1.0 },
        { value: '2', label: 'Two storeys', multiplier: 1.08 },
        { value: '3', label: 'Three or more', multiplier: 1.18 },
      ],
    },
  ],
  modifiers: {
    waste_factor: 0.10,      // 10% material overage for cuts and waste
    permit_flat_fee: 350,    // Flat permit cost added to every project
    range_spread_pct: 12,    // ±12% around mid estimate for the estimate range
  },
};

/**
 * Checks if the database contains a configuration.
 * If empty, automatically seeds default configuration so the estimator works immediately.
 */
export async function ensureDefaultConfig(): Promise<void> {
  try {
    const count = await Config.countDocuments();
    if (count === 0) {
      console.log('[Database] No configuration found. Auto-seeding initial default config...');
      await Config.create(DEFAULT_CONFIG);
      console.log('[Database] Initial default configuration auto-seeded successfully.');
    }
  } catch (error) {
    console.error('[Database] Failed to check/seed default config:', error);
  }
}
