import { api } from '@/lib/api';
import type { PublicConfig } from '@/types';

/**
 * Fetches the public estimator configuration from the server.
 * Returns only active questions, sorted by order.
 * This is called once when the estimator page loads.
 */
export async function getPublicConfig(): Promise<PublicConfig> {
  return api.get<PublicConfig>('/config');
}
