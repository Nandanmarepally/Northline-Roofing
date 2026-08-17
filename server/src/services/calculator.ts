/**
 * calculator.ts — Pure pricing calculation service.
 *
 * This function is intentionally pure: same inputs always produce the same outputs.
 * No database calls, no side effects. This makes it trivially testable.
 *
 * The formula:
 *   baseMaterialCost = A × Rm × (1 + W)
 *   tearOffCost      = A × Rt
 *   adjustedSubtotal = (baseMaterialCost + tearOffCost) × Mp × Ms
 *   midEstimate      = adjustedSubtotal + Fp
 *   low              = round(midEstimate × (1 - S))
 *   high             = round(midEstimate × (1 + S))
 *
 * Where:
 *   A  = roof area (sq ft)
 *   Rm = material rate per sq ft
 *   W  = waste factor (e.g. 0.10)
 *   Rt = tear-off cost per sq ft
 *   Mp = pitch multiplier
 *   Ms = stories multiplier
 *   Fp = permit flat fee
 *   S  = range spread fraction (range_spread_pct / 100)
 */

import { IConfig, IOption } from '../models/Config.model';
import { AppError } from '../utils/AppError';

export interface CalculatorInputs {
  roof_area: number;
  material: string;
  pitch: string;
  layers: string;
  stories: string;
}

export interface CalculatorResult {
  estimate_low: number;
  estimate_high: number;
  currency: string;
}

/**
 * Finds a question's option by value. Throws AppError if not found.
 * This prevents silent calculation errors from bad option values.
 */
function findOption(
  config: IConfig,
  questionKey: string,
  optionValue: string
): IOption {
  const question = config.questions.find(
    (q) => q.key === questionKey && q.active
  );
  if (!question) {
    throw new AppError(`Question "${questionKey}" not found in active configuration`, 400);
  }

  const option = question.options.find((o) => o.value === optionValue);
  if (!option) {
    throw new AppError(
      `"${optionValue}" is not a valid option for question "${questionKey}"`,
      400
    );
  }

  return option;
}

/**
 * Calculates the estimate range given validated answers and the current config.
 *
 * @param inputs - The validated answer values from the homeowner's submission
 * @param config - The current active configuration document from MongoDB
 * @returns Estimate low, high, and currency
 */
export function calculateEstimate(
  inputs: CalculatorInputs,
  config: IConfig
): CalculatorResult {
  const { roof_area } = inputs;
  const { waste_factor, permit_flat_fee, range_spread_pct } = config.modifiers;

  // --- Resolve selected options from config ---
  const materialOption = findOption(config, 'material', inputs.material);
  const pitchOption = findOption(config, 'pitch', inputs.pitch);
  const layersOption = findOption(config, 'layers', inputs.layers);
  const storiesOption = findOption(config, 'stories', inputs.stories);

  // --- Extract rate values ---
  const Rm = materialOption.rate_per_sqft;
  const Mp = pitchOption.multiplier;
  const Ms = storiesOption.multiplier;
  const Rt = layersOption.tear_off_per_sqft;

  // Guard: ensure required numeric values are present in config options
  if (Rm === undefined) throw new AppError('Selected material is missing rate_per_sqft', 500);
  if (Mp === undefined) throw new AppError('Selected pitch is missing multiplier', 500);
  if (Ms === undefined) throw new AppError('Selected stories is missing multiplier', 500);
  if (Rt === undefined) throw new AppError('Selected layers is missing tear_off_per_sqft', 500);

  const W = waste_factor;
  const Fp = permit_flat_fee;
  const S = range_spread_pct / 100;

  // --- Run the formula ---
  const baseMaterialCost = roof_area * Rm * (1 + W);
  const tearOffCost = roof_area * Rt;
  const adjustedSubtotal = (baseMaterialCost + tearOffCost) * Mp * Ms;
  const midEstimate = adjustedSubtotal + Fp;

  const estimate_low = Math.round(midEstimate * (1 - S));
  const estimate_high = Math.round(midEstimate * (1 + S));

  return {
    estimate_low,
    estimate_high,
    currency: config.business.currency,
  };
}
