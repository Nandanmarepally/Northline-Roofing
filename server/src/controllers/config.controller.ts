import { Request, Response, NextFunction } from 'express';
import { Config } from '../models/Config.model';
import { AppError } from '../utils/AppError';

/**
 * GET /api/config
 *
 * Returns the configuration needed by the public estimator.
 * Only includes active questions and their options.
 * Does NOT expose config_version or internal DB fields to the public.
 *
 * This is the endpoint the frontend calls to know:
 * - What questions to render
 * - What options to show
 * - What validation rules to apply
 * - What currency to display
 */
export async function getPublicConfig(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const config = await Config.findOne().lean();

    if (!config) {
      return next(
        new AppError(
          'Estimator configuration has not been initialized. Please contact the administrator.',
          503
        )
      );
    }

    // Filter to only active questions, sorted by order field
    const activeQuestions = config.questions
      .filter((q) => q.active)
      .sort((a, b) => a.order - b.order);

    res.json({
      business: config.business,
      questions: activeQuestions,
      modifiers: config.modifiers,
    });
  } catch (error) {
    next(error);
  }
}
