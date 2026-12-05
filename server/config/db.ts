import mongoose from 'mongoose';
import { getMongoUri } from './env';

/**
 * Serverless-safe Mongoose connection.
 *
 * Vercel may reuse a warm function instance across invocations, so the
 * connection and its in-flight promise are cached on `globalThis`. This keeps
 * each instance to one small pool instead of opening a new pool per request,
 * which would quickly exhaust MongoDB Atlas M0's connection limit.
 */

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as unknown as { __mongooseCache?: MongooseCache };

const cache: MongooseCache =
  globalForMongoose.__mongooseCache ?? (globalForMongoose.__mongooseCache = { conn: null, promise: null });

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super('MONGODB_URI is not configured.');
    this.name = 'DatabaseNotConfiguredError';
  }
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = getMongoUri();
  if (!uri) throw new DatabaseNotConfiguredError();

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 20000,
      })
      .then((instance) => instance);
  }

  try {
    cache.conn = await cache.promise;
  } catch (err) {
    // Allow the next request to retry instead of caching a rejected promise.
    cache.promise = null;
    cache.conn = null;
    throw err;
  }

  return cache.conn;
}

export type DatabaseState = 'connected' | 'connecting' | 'disconnected' | 'not_configured';

export function getDatabaseState(): DatabaseState {
  if (!getMongoUri()) return 'not_configured';
  switch (mongoose.connection.readyState) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    default:
      return 'disconnected';
  }
}
