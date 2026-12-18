import dns from "node:dns";
import mongoose from "mongoose";
import { httpError } from "./http-error.ts";

// Kept on globalThis so hot reloads in development reuse one connection.
const globalForDb = globalThis as unknown as {
  dbConnection?: Promise<typeof mongoose>;
};

function connect(uri: string) {
  return mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
}

/**
 * mongodb+srv addresses need a DNS SRV lookup. Some PCs and routers refuse it
 * (error "querySrv ECONNREFUSED"), so we retry once with public DNS servers.
 */
async function connectWithDnsFallback(uri: string) {
  try {
    return await connect(uri);
  } catch (error) {
    if (!(error as Error).message.includes("querySrv")) throw error;
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    return await connect(uri);
  }
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw httpError(500, "MONGODB_URI is missing in .env.local.");

  globalForDb.dbConnection ??= connectWithDnsFallback(uri);
  try {
    return await globalForDb.dbConnection;
  } catch (error) {
    globalForDb.dbConnection = undefined;
    console.error("MongoDB connection failed:", (error as Error).message);
    throw httpError(
      503,
      "Cannot connect to the database. Check MONGODB_URI in .env.local.",
    );
  }
}

export function isDuplicateKeyError(
  error: unknown,
): error is { code: 11000; keyPattern?: Record<string, number> } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}
