import { z } from 'zod';

/**
 * Zod schema for POST /api/estimate request body.
 *
 * Note: We only validate the *shape* here (name, phone, email, answers map).
 * The *semantic* validation of answer values against the current config
 * (e.g., "is 'asphalt_arch' a valid material option?") happens in the
 * estimate controller after fetching the live config from MongoDB.
 */
export const EstimateRequestSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .min(1, 'Name cannot be empty')
    .trim(),

  phone: z
    .string({ required_error: 'Phone number is required' })
    .min(1, 'Phone number cannot be empty')
    .trim(),

  email: z
    .string({ required_error: 'Email is required' })
    .email('Please provide a valid email address')
    .trim()
    .toLowerCase(),

  answers: z
    .record(z.string(), z.union([z.string(), z.number()]))
    .refine((obj) => Object.keys(obj).length > 0, {
      message: 'At least one answer is required',
    }),
});

export type EstimateRequest = z.infer<typeof EstimateRequestSchema>;
