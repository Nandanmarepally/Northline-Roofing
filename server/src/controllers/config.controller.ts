import { Request, Response, NextFunction } from 'express';
import { Config } from '../models/Config.model';
import { DEFAULT_CONFIG } from '../config/defaultConfig';

/**
 * GET /api/config (and /config)
 *
 * Returns the configuration needed by the public estimator.
 * Only includes active questions and their options.
 * Does NOT expose internal DB fields or secrets to the public.
 */
export async function getPublicConfig(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let config = await Config.findOne().lean();

    if (!config) {
      console.log('[Config Controller] No config in DB, initializing default...');
      await Config.create(DEFAULT_CONFIG);
      config = await Config.findOne().lean();
    }

    const business = config?.business ?? DEFAULT_CONFIG.business;
    const rawQuestions = config?.questions ?? DEFAULT_CONFIG.questions;
    const modifiers = config?.modifiers ?? DEFAULT_CONFIG.modifiers;

    // Filter to only active questions, sorted by order field
    const activeQuestions = rawQuestions
      .filter((q) => q.active)
      .sort((a, b) => a.order - b.order);

    res.json({
      business,
      questions: activeQuestions,
      modifiers,
    });
  } catch (error) {
    console.error('[Config Controller Error]:', error);
    next(error);
  }
}
