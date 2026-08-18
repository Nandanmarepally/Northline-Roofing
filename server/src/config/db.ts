import mongoose from 'mongoose';
import tls from 'tls';
import { ensureDefaultConfig } from './defaultConfig';

// Ensure OpenSSL uses TLSv1.2 minimum
if (!tls.DEFAULT_MIN_VERSION || tls.DEFAULT_MIN_VERSION === 'TLSv1') {
  tls.DEFAULT_MIN_VERSION = 'TLSv1.2';
}

/**
 * Sanitizes MongoDB connection URI for safe logging (removes password/credentials).
 */
function sanitizeMongoUri(uri: string): string {
  try {
    return uri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@');
  } catch {
    return '[Protected Mongo URI]';
  }
}

/**
 * Connects to MongoDB using the MONGODB_URI environment variable.
 * Exits the process if the connection fails — the server cannot function without DB.
 */
export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('[Database Error] MONGODB_URI environment variable is not defined.');
    console.error('Please configure MONGODB_URI in your environment settings (e.g. Render Dashboard).');
    process.exit(1);
  }

  console.log(`[Database] Connecting to MongoDB: ${sanitizeMongoUri(uri)} ...`);

  try {
    const conn = await mongoose.connect(uri, {
      tls: true,
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 15000,
    });

    console.log(`[Database] MongoDB connected successfully to host: ${conn.connection.host}, database: ${conn.connection.name}`);

    // Auto-seed default config if collection is empty
    await ensureDefaultConfig();
  } catch (error) {
    console.error('[Database Error] MongoDB connection failed:');
    if (error instanceof Error) {
      console.error(`- Message: ${error.message}`);
      console.error(`- Name: ${error.name}`);
    } else {
      console.error(error);
    }
    console.error('Hint: Verify IP Access list in MongoDB Atlas (e.g. 0.0.0.0/0) and credentials.');
    process.exit(1);
  }
}
