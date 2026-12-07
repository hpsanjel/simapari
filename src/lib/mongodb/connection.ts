import "server-only";

import { io } from "next/cache";
import mongoose, { type Mongoose } from "mongoose";
import { getServerEnv } from "@/config/env";

interface MongooseGlobalCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

declare global {
  var mongooseCache: MongooseGlobalCache | undefined;
}

const globalCache: MongooseGlobalCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.mongooseCache = globalCache;

/**
 * Connects to MongoDB using Mongoose and caches the connection on globalThis
 * to remain resilient across Next.js development hot reloads.
 */
export async function connectToDatabase(): Promise<Mongoose> {
  await io();

  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn;
  }

  if (!globalCache.promise) {
    const env = getServerEnv();
    globalCache.promise = mongoose
      .connect(env.MONGODB_URI, {
        dbName: env.MONGODB_DB_NAME,
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
      })
      .then((instance) => {
        globalCache.conn = instance;
        return instance;
      })
      .catch((error: unknown) => {
        globalCache.promise = null;
        globalCache.conn = null;
        throw error;
      });
  }

  return globalCache.promise;
}
