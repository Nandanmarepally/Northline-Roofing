import { Request, Response, NextFunction } from 'express';
import { Config } from '../models/Config.model';
import { Lead } from '../models/Lead.model';
import { AdminConfigUpdateSchema } from '../validators/admin.validator';
import { AppError } from '../utils/AppError';
import { DEFAULT_CONFIG } from '../config/defaultConfig';

/**
 * GET /api/admin/config
 *
 * Returns the FULL configuration including inactive questions.
 * Used by the admin panel to show all questions (so inactive ones can be re-enabled).
 */
export async function getAdminConfig(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let config = await Config.findOne().lean();
    if (!config) {
      console.log('[Admin Controller] No config in DB, initializing default...');
      await Config.create(DEFAULT_CONFIG);
      config = await Config.findOne().lean();
    }

    if (!config) {
      throw new AppError('No configuration found', 404);
    }

    // Sort questions by order for a consistent editor view
    const sortedConfig = {
      ...config,
      questions: [...(config.questions || [])].sort((a, b) => a.order - b.order),
    };

    res.json(sortedConfig);
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/admin/config
 *
 * Updates the configuration and increments config_version.
 *
 * Design decision: we use findOneAndUpdate with { new: true } for atomic update.
 * This prevents partial writes if the server crashes mid-update.
 *
 * config_version is incremented server-side — the admin UI never sends a version number.
 * This prevents version number manipulation from the client.
 */
export async function updateAdminConfig(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Validate the full incoming config shape
    const parsed = AdminConfigUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      throw parsed.error;
    }

    const updateData = parsed.data;

    // Atomically update the config and increment version
    const updatedConfig = await Config.findOneAndUpdate(
      {}, // matches the single config document
      {
        $set: {
          business: updateData.business,
          questions: updateData.questions,
          modifiers: updateData.modifiers,
        },
        $inc: { config_version: 1 }, // server-controlled increment
      },
      { new: true, runValidators: true }
    );

    if (!updatedConfig) {
      throw new AppError('No configuration found to update', 404);
    }

    res.json({
      message: 'Configuration updated successfully',
      config_version: updatedConfig.config_version,
    });
  } catch (error) {
    next(error);
  }
}

function serializeAnswers(answers: unknown): Record<string, unknown> {
  if (!answers) return {};
  if (answers instanceof Map) {
    return Object.fromEntries(answers.entries());
  }
  if (typeof answers === 'object') {
    return answers as Record<string, unknown>;
  }
  return {};
}

/**
 * GET /api/admin/leads
 *
 * Returns all leads sorted newest first.
 * Converts the answers Map/object to a plain object for JSON serialization.
 */
export async function getLeads(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const leads = await Lead.find().sort({ captured_at: -1 }).lean();

    const serializedLeads = leads.map((lead) => ({
      ...lead,
      answers: serializeAnswers(lead.answers),
    }));

    res.json(serializedLeads);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/leads/:id
 *
 * Returns a single lead with full answer detail.
 */
export async function getLeadById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const lead = await Lead.findById(req.params.id).lean();
    if (!lead) {
      throw new AppError('Lead not found', 404);
    }

    res.json({
      ...lead,
      answers: serializeAnswers(lead.answers),
    });
  } catch (error) {
    next(error);
  }
}
