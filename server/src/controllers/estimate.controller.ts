import { Request, Response, NextFunction } from 'express';
import { Config, IQuestion } from '../models/Config.model';
import { Lead } from '../models/Lead.model';
import { EstimateRequestSchema } from '../validators/estimate.validator';
import { calculateEstimate, CalculatorInputs } from '../services/calculator';
import { AppError } from '../utils/AppError';

/**
 * POST /api/estimate
 *
 * Full flow:
 * 1. Validate request shape (Zod)
 * 2. Fetch current config from DB
 * 3. Validate each answer against the live config constraints
 * 4. Run calculation (pure calculator service)
 * 5. Save lead to DB
 * 6. Return estimate
 *
 * The browser NEVER sends a calculated price. All calculation is server-side.
 */
export async function submitEstimate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // ── Step 1: Validate request shape ──
    const parsed = EstimateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      throw parsed.error; // ZodError — caught by errorHandler
    }

    const { name, phone, email, answers } = parsed.data;

    // ── Step 2: Fetch current live config ──
    const config = await Config.findOne();
    if (!config) {
      throw new AppError('Estimator configuration is not available. Please try again later.', 503);
    }

    // ── Step 3: Validate all answers against the config ──
    const activeQuestions = config.questions.filter((q) => q.active);
    const validationErrors: string[] = [];

    for (const question of activeQuestions) {
      const answer = answers[question.key];

      // Check required fields
      if (question.required && (answer === undefined || answer === '')) {
        validationErrors.push(`"${question.label}" is required`);
        continue;
      }

      if (answer === undefined) continue; // Optional field not answered — skip

      if (question.type === 'number') {
        const numAnswer = Number(answer);
        if (isNaN(numAnswer)) {
          validationErrors.push(`"${question.label}" must be a number`);
          continue;
        }
        if (question.min !== undefined && numAnswer < question.min) {
          validationErrors.push(
            `"${question.label}" must be at least ${question.min} ${question.unit ?? ''}`
          );
        }
        if (question.max !== undefined && numAnswer > question.max) {
          validationErrors.push(
            `"${question.label}" must be no more than ${question.max} ${question.unit ?? ''}`
          );
        }
      }

      if (question.type === 'select') {
        const validValues = question.options.map((o) => o.value);
        if (!validValues.includes(String(answer))) {
          validationErrors.push(
            `"${answer}" is not a valid option for "${question.label}"`
          );
        }
      }
    }

    if (validationErrors.length > 0) {
      throw new AppError(validationErrors.join('; '), 400);
    }

    // ── Step 4: Build calculator inputs and run calculation ──
    // The calculator only needs the specific keys it uses.
    // We extract them here so the calculator stays pure.
    const calculatorInputs: CalculatorInputs = {
      roof_area: Number(answers.roof_area),
      material: String(answers.material),
      pitch: String(answers.pitch),
      layers: String(answers.layers),
      stories: String(answers.stories),
    };

    const result = calculateEstimate(calculatorInputs, config);

    // ── Step 5: Save the lead ──
    const lead = await Lead.create({
      name,
      phone,
      email,
      answers: new Map(Object.entries(answers)),
      estimate_low: result.estimate_low,
      estimate_high: result.estimate_high,
      currency: result.currency,
      config_version: config.config_version,
      captured_at: new Date(),
    });

    // ── Step 6: Return result ──
    res.status(201).json({
      estimate_low: result.estimate_low,
      estimate_high: result.estimate_high,
      currency: result.currency,
      lead_id: lead._id,
    });
  } catch (error) {
    next(error);
  }
}
