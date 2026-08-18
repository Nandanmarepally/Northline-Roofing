import tls from 'tls';
tls.DEFAULT_MIN_VERSION = 'TLSv1.2';

import 'dotenv/config';
import express, { Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';

import { connectDB } from './config/db';
import configRoutes from './routes/config.routes';
import estimateRoutes from './routes/estimate.routes';
import authRoutes from './routes/auth.routes';
import adminRoutes from './routes/admin.routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const isProduction = process.env.NODE_ENV === 'production';

// ─── Security middleware ──────────────────────────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// ─── Dynamic CORS configuration ──────────────────────────────────────────────
// Parses CLIENT_URL (supports comma-separated list of URLs, trims trailing slashes)
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// Local development fallback origins
const localOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3001',
];

const allAllowedOrigins = Array.from(
  new Set([...configuredOrigins, ...localOrigins])
);

function isOriginAllowed(origin: string | undefined): boolean {
  // Allow non-browser requests (e.g. curl, health checks, Postman, server-to-server)
  if (!origin) return true;

  const cleanOrigin = origin.trim().replace(/\/+$/, '');

  // Exact match with any explicitly allowed origin
  if (allAllowedOrigins.includes(cleanOrigin)) return true;

  // Always allow localhost in non-strict modes
  if (
    cleanOrigin.startsWith('http://localhost:') ||
    cleanOrigin.startsWith('http://127.0.0.1:')
  ) {
    return true;
  }

  // If CLIENT_URL specifies a Vercel project, allow Vercel preview deployments
  const hasVercelConfigured = configuredOrigins.some((url) =>
    url.includes('vercel.app')
  );
  if (hasVercelConfigured && cleanOrigin.endsWith('.vercel.app')) {
    return true;
  }

  return false;
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        callback(null, true);
      } else {
        console.warn(
          `[CORS Warning] Blocked request from origin: "${origin}". Allowed origins: ${allAllowedOrigins.join(
            ', '
          )}`
        );
        callback(new Error(`CORS policy: origin "${origin}" not allowed`));
      }
    },
    credentials: true, // Required for HTTP-only cookies to be sent cross-origin
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  })
);

// ─── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Parses the auth_token cookie

// ─── Request Logger ───────────────────────────────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();
  const origin = req.headers.origin || 'direct';
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `[HTTP] ${req.method} ${req.originalUrl} ${res.statusCode} (${duration}ms) - Origin: ${origin}`
    );
  });
  next();
});

// ─── Health check endpoints ───────────────────────────────────────────────────
function handleHealthCheck(_req: Request, res: Response) {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(isDbConnected ? 200 : 503).json({
    status: isDbConnected ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: isDbConnected ? 'connected' : 'disconnected',
    environment: process.env.NODE_ENV || 'development',
  });
}

app.get('/health', handleHealthCheck);
app.get('/api/health', handleHealthCheck);

// ─── Root Info endpoint ───────────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    name: 'Roof Estimator API Server',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      config: '/api/config',
      estimate: '/api/estimate',
      auth: '/api/auth',
      admin: '/api/admin',
    },
  });
});

// ─── Routes (Mounted at both /api/* and top-level /* for maximum reliability) ─
app.use('/api/config', configRoutes);
app.use('/config', configRoutes);

app.use('/api/estimate', estimateRoutes);
app.use('/estimate', estimateRoutes);

app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);

app.use('/api/admin', adminRoutes);
app.use('/admin', adminRoutes);

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res
    .status(404)
    .json({ status: 'error', message: `Route ${req.path} not found` });
});

// ─── Centralized error handler ────────────────────────────────────────────────
app.use(errorHandler);

// ─── Server Startup ──────────────────────────────────────────────────────────
async function start(): Promise<void> {
  await connectDB();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Roof Estimator API listening on port ${PORT} (0.0.0.0:${PORT})`);
    console.log(`[Server] Environment: ${process.env.NODE_ENV ?? 'development'}`);
    console.log(`[Server] Allowed CORS Origins: ${allAllowedOrigins.join(', ')}`);
  });
}

start();

export default app;
