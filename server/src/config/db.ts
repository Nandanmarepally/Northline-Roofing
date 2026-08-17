import mongoose from 'mongoose';
import tls from 'tls';

// Ensure OpenSSL uses TLSv1.2 minimum
if (!tls.DEFAULT_MIN_VERSION || tls.DEFAULT_MIN_VERSION === 'TLSv1') {
  tls.DEFAULT_MIN_VERSION = 'TLSv1.2';
}

/**
 * Connects to MongoDB using the MONGODB_URI environment variable.
 * Exits the process if the connection fails — the server cannot function without DB.
 */
export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI is not defined in environment variables');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, {
      tls: true,
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 15000,
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}
