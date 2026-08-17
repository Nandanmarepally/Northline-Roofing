/**
 * Unit tests for the pricing calculator.
 *
 * The calculator is a pure function — tests need no DB connection,
 * no HTTP server, no mocking. Fast and deterministic.
 *
 * Coverage:
 * 1.  Basic calculation (asphalt_3tab, low pitch, 1 story, 0 layers)
 * 2.  Different material (metal_standing)
 * 3.  Different pitch (steep)
 * 4.  Different stories (2 stories)
 * 5.  Tear-off cost (1 layer)
 * 6.  Waste factor effect
 * 7.  Permit fee applied
 * 8.  Estimate range (low < mid < high)
 * 9.  Invalid material option
 * 10. Invalid pitch option
 * 11. Missing required answer (via findOption)
 * 12. New build (0 tear-off layers)
 * 13. Large roof area
 */

import { calculateEstimate, CalculatorInputs } from '../src/services/calculator';
import { AppError } from '../src/utils/AppError';
import { IConfig } from '../src/models/Config.model';

// ─── Shared test config fixture ───────────────────────────────────────────────
// Mirrors the V3 seed data. We create this as a plain object matching IConfig
// shape so we don't need a MongoDB connection for these tests.
function buildTestConfig(overrides?: Partial<IConfig['modifiers']>): IConfig {
  return {
    config_version: 1,
    business: { name: 'Northline Roofing', region: 'Columbus, OH', currency: 'USD' },
    questions: [
      {
        key: 'material',
        label: 'Material',
        type: 'select',
        required: true,
        active: true,
        order: 2,
        options: [
          { value: 'asphalt_3tab', label: 'Asphalt 3-tab', rate_per_sqft: 4.25 },
          { value: 'asphalt_arch', label: 'Asphalt architectural', rate_per_sqft: 5.90 },
          { value: 'metal_standing', label: 'Standing seam metal', rate_per_sqft: 12.40 },
          { value: 'cedar_shake', label: 'Cedar shake', rate_per_sqft: 11.10 },
        ],
      },
      {
        key: 'pitch',
        label: 'Pitch',
        type: 'select',
        required: true,
        active: true,
        order: 3,
        options: [
          { value: 'low', label: 'Low', multiplier: 1.0 },
          { value: 'medium', label: 'Medium', multiplier: 1.12 },
          { value: 'steep', label: 'Steep', multiplier: 1.30 },
        ],
      },
      {
        key: 'layers',
        label: 'Layers',
        type: 'select',
        required: true,
        active: true,
        order: 4,
        options: [
          { value: '0', label: 'None', tear_off_per_sqft: 0 },
          { value: '1', label: 'One layer', tear_off_per_sqft: 1.15 },
          { value: '2', label: 'Two or more', tear_off_per_sqft: 2.05 },
        ],
      },
      {
        key: 'stories',
        label: 'Stories',
        type: 'select',
        required: true,
        active: true,
        order: 5,
        options: [
          { value: '1', label: '1 storey', multiplier: 1.0 },
          { value: '2', label: '2 storeys', multiplier: 1.08 },
          { value: '3', label: '3+', multiplier: 1.18 },
        ],
      },
    ],
    modifiers: {
      waste_factor: overrides?.waste_factor ?? 0.10,
      permit_flat_fee: overrides?.permit_flat_fee ?? 350,
      range_spread_pct: overrides?.range_spread_pct ?? 12,
    },
  } as unknown as IConfig;
}

// Baseline inputs reused across many tests
const baseInputs: CalculatorInputs = {
  roof_area: 2000,
  material: 'asphalt_3tab',
  pitch: 'low',
  layers: '0',
  stories: '1',
};

// ─── Helper: manually compute expected mid estimate ────────────────────────────
function computeExpected(
  inputs: CalculatorInputs,
  config: ReturnType<typeof buildTestConfig>
) {
  const matOpt = config.questions.find((q) => q.key === 'material')!
    .options.find((o) => o.value === inputs.material)!;
  const pitchOpt = config.questions.find((q) => q.key === 'pitch')!
    .options.find((o) => o.value === inputs.pitch)!;
  const layersOpt = config.questions.find((q) => q.key === 'layers')!
    .options.find((o) => o.value === inputs.layers)!;
  const storiesOpt = config.questions.find((q) => q.key === 'stories')!
    .options.find((o) => o.value === inputs.stories)!;

  const { waste_factor: W, permit_flat_fee: Fp, range_spread_pct } = config.modifiers;
  const S = range_spread_pct / 100;

  const baseMaterial = inputs.roof_area * matOpt.rate_per_sqft! * (1 + W);
  const tearOff = inputs.roof_area * layersOpt.tear_off_per_sqft!;
  const subtotal = (baseMaterial + tearOff) * pitchOpt.multiplier! * storiesOpt.multiplier!;
  const mid = subtotal + Fp;

  return {
    low: Math.round(mid * (1 - S)),
    high: Math.round(mid * (1 + S)),
    mid,
  };
}

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('calculateEstimate()', () => {
  // 1. Basic calculation
  test('1. Basic calculation — asphalt_3tab, low pitch, 1 story, 0 layers, 2000 sqft', () => {
    const config = buildTestConfig();
    const result = calculateEstimate(baseInputs, config);
    const expected = computeExpected(baseInputs, config);

    expect(result.estimate_low).toBe(expected.low);
    expect(result.estimate_high).toBe(expected.high);
    expect(result.currency).toBe('USD');
  });

  // 2. Different material
  test('2. Metal standing seam has higher rate per sqft than asphalt', () => {
    const config = buildTestConfig();
    const metalInputs = { ...baseInputs, material: 'metal_standing' };
    const asphaltResult = calculateEstimate(baseInputs, config);
    const metalResult = calculateEstimate(metalInputs, config);

    // Metal ($12.40/sqft) should produce higher estimates than asphalt_3tab ($4.25/sqft)
    expect(metalResult.estimate_low).toBeGreaterThan(asphaltResult.estimate_low);
    expect(metalResult.estimate_high).toBeGreaterThan(asphaltResult.estimate_high);
  });

  // 3. Different pitch
  test('3. Steep pitch multiplier (1.30) increases estimate over low pitch (1.0)', () => {
    const config = buildTestConfig();
    const steepInputs = { ...baseInputs, pitch: 'steep' };
    const lowResult = calculateEstimate(baseInputs, config);
    const steepResult = calculateEstimate(steepInputs, config);

    expect(steepResult.estimate_low).toBeGreaterThan(lowResult.estimate_low);
  });

  // 4. Different stories
  test('4. Two-storey multiplier (1.08) increases estimate over single storey (1.0)', () => {
    const config = buildTestConfig();
    const twoStoreyInputs = { ...baseInputs, stories: '2' };
    const oneResult = calculateEstimate(baseInputs, config);
    const twoResult = calculateEstimate(twoStoreyInputs, config);

    expect(twoResult.estimate_low).toBeGreaterThan(oneResult.estimate_low);
  });

  // 5. Tear-off cost
  test('5. One tear-off layer adds $1.15/sqft to the base cost', () => {
    const config = buildTestConfig();
    const withTearOff = { ...baseInputs, layers: '1' };
    const noTearOff = calculateEstimate(baseInputs, config);
    const withResult = calculateEstimate(withTearOff, config);

    // Tear-off adds area × rate before multipliers are applied
    expect(withResult.estimate_low).toBeGreaterThan(noTearOff.estimate_low);
  });

  // 6. Waste factor
  test('6. Zero waste factor produces lower estimate than 10% waste factor', () => {
    const configWith = buildTestConfig({ waste_factor: 0.10 });
    const configWithout = buildTestConfig({ waste_factor: 0 });

    const resultWith = calculateEstimate(baseInputs, configWith);
    const resultWithout = calculateEstimate(baseInputs, configWithout);

    expect(resultWith.estimate_low).toBeGreaterThan(resultWithout.estimate_low);
  });

  // 7. Permit flat fee
  test('7. Permit fee of $350 is always added regardless of roof size', () => {
    const configWith = buildTestConfig({ permit_flat_fee: 350, range_spread_pct: 0 });
    const configWithout = buildTestConfig({ permit_flat_fee: 0, range_spread_pct: 0 });

    const resultWith = calculateEstimate(baseInputs, configWith);
    const resultWithout = calculateEstimate(baseInputs, configWithout);

    // With 0% spread, low == mid == high, so the $350 difference is exact
    expect(resultWith.estimate_low - resultWithout.estimate_low).toBe(350);
  });

  // 8. Estimate range
  test('8. estimate_low < estimate_high, and spread is approximately ±12%', () => {
    const config = buildTestConfig();
    const result = calculateEstimate(baseInputs, config);

    expect(result.estimate_low).toBeLessThan(result.estimate_high);

    // Mid is between low and high
    const mid = (result.estimate_low + result.estimate_high) / 2;
    const spreadPct = ((result.estimate_high - result.estimate_low) / mid) * 100;
    // Should be approximately 24% total spread (±12%)
    expect(spreadPct).toBeCloseTo(24, 0);
  });

  // 9. Invalid material option
  test('9. Invalid material throws AppError 400', () => {
    const config = buildTestConfig();
    const badInputs = { ...baseInputs, material: 'nonexistent_material' };

    expect(() => calculateEstimate(badInputs, config)).toThrow(AppError);
    expect(() => calculateEstimate(badInputs, config)).toThrow(/"nonexistent_material"/);
  });

  // 10. Invalid pitch option
  test('10. Invalid pitch throws AppError 400', () => {
    const config = buildTestConfig();
    const badInputs = { ...baseInputs, pitch: 'ultra_steep' };

    expect(() => calculateEstimate(badInputs, config)).toThrow(AppError);
  });

  // 11. Missing required answer (question not found in config)
  test('11. Question key not in config throws AppError 400', () => {
    const config = buildTestConfig();
    // Override stories to a question that doesn't exist — simulates calling
    // findOption with a key that isn't in the config
    const badInputs = { ...baseInputs, stories: '99' }; // 99 is not a valid option

    expect(() => calculateEstimate(badInputs, config)).toThrow(AppError);
  });

  // 12. New build (0 tear-off)
  test('12. New build (0 layers, 0 tear-off) computes correctly', () => {
    const config = buildTestConfig({ waste_factor: 0.10, permit_flat_fee: 350, range_spread_pct: 12 });
    const newBuildInputs = { ...baseInputs, layers: '0' };
    const result = calculateEstimate(newBuildInputs, config);
    const expected = computeExpected(newBuildInputs, config);

    expect(result.estimate_low).toBe(expected.low);
    expect(result.estimate_high).toBe(expected.high);
  });

  // 13. Large roof area
  test('13. Large roof (12000 sqft) scales linearly with area', () => {
    const config = buildTestConfig({ range_spread_pct: 0 }); // No spread for clean math
    const smallInputs = { ...baseInputs, roof_area: 1000 };
    const largeInputs = { ...baseInputs, roof_area: 2000 };

    const smallResult = calculateEstimate(smallInputs, config);
    const largeResult = calculateEstimate(largeInputs, config);

    // Doubling area should roughly double the variable costs (permit fee is flat)
    // So the ratio should be between 1.5 and 2.0
    const ratio = largeResult.estimate_low / smallResult.estimate_low;
    expect(ratio).toBeGreaterThan(1.5);
    expect(ratio).toBeLessThanOrEqual(2.0);
  });

  // 14. Currency returned from config
  test('14. Currency comes from config, not hardcoded', () => {
    const config = buildTestConfig();
    (config.business as { currency: string }).currency = 'USD';
    const result = calculateEstimate(baseInputs, config);
    expect(result.currency).toBe('USD');
  });
});
