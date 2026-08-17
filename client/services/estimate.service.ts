import { api } from '@/lib/api';
import type { EstimateRequest, EstimateResult } from '@/types';

/**
 * Submits the homeowner's answers to the server for calculation.
 * The server validates, calculates, saves the lead, and returns the estimate.
 * No price calculation happens on the frontend.
 */
export async function submitEstimate(data: EstimateRequest): Promise<EstimateResult> {
  return api.post<EstimateResult>('/estimate', data);
}
