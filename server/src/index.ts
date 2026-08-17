import tls from 'tls';
tls.DEFAULT_MIN_VERSION = 'TLSv1.2';

import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { connectDB } from './config/db';
import configRoutes from './routes/config.routes';
import estimateRoutes from './routes/estimate.routes';
import authRoutes from './routes/auth.routes';
import adminRoutes from './routes/admin.routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = process.env.PORT ?? 4000;

// ─── Security middleware ──────────────────────────────────────────────────────
// helmet sets sensible HTTP security headers (X-Frame-Options, CSP, etc.)
app.use(helmet());

// CORS: only allow requests from the configured frontend URL
const allowedOrigins = [
  process.env.CLIENT_URL ?? 'http://localhost:3000',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. curl, Postman) in development
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS policy: origin "${origin}" not allowed`));
      }
    },
    credentials: true, // Required for HTTP-only cookies to be sent cross-origin
  })
);

// ─── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Parses the auth_token cookie

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/config', configRoutes);
app.use('/api/estimate', estimateRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: `Route ${req.path} not found` });
});

// ─── Centralized error handler ────────────────────────────────────────────────
// Must be registered last, after all routes
app.use(errorHandler);

// ─── Start ───────────────────────────────────────────────────────────────────
async function start(): Promise<void> {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV ?? 'development'}`);
  });
}

start();

export default app; // Named export for test suite
