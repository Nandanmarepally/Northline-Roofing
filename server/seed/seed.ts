/**
 * Seed script — populates MongoDB with the V3 configuration for
 * Northline Roofing & Exteriors.
 *
 * Run with: npm run seed (from the server directory)
 *
 * IMPORTANT: This script drops the existing config and inserts a fresh one.
 * It is safe to run multiple times — it is idempotent.
 */
import tls from 'tls';
if (!tls.DEFAULT_MIN_VERSION || tls.DEFAULT_MIN_VERSION === 'TLSv1') {
  tls.DEFAULT_MIN_VERSION = 'TLSv1.2';
}

import dotenv from 'dotenv';
import path from 'path';

// Load .env before importing models
dotenv.config({ path: path.join(__dirname, '../.env') });

import mongoose from 'mongoose';
import { Config } from '../src/models/Config.model';

const SEED_CONFIG = {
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

async function seed(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI is not defined. Create a .env file in the server directory.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    console.log('Connected to MongoDB');

    // Drop existing config to ensure a clean seed
    const deleted = await Config.deleteMany({});
    console.log(`Removed ${deleted.deletedCount} existing config document(s)`);

    // Insert fresh V3 config
    const config = await Config.create(SEED_CONFIG);
    console.log(`Seeded config v${config.config_version} for "${config.business.name}"`);
    console.log(`  Questions: ${config.questions.length}`);
    console.log(`  Currency: ${config.business.currency}`);

    await mongoose.disconnect();
    console.log('Seed complete. MongoDB disconnected.');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
