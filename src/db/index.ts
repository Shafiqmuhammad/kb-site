import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { cleanEnv } from "@/lib/env";

export type Database = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __db?: Database };

/**
 * Returns a Drizzle client.
 * - Neon URLs (*.neon.tech) use Neon's serverless HTTP driver, ideal on Vercel.
 * - Any other Postgres URL (e.g. localhost) uses node-postgres, handy for local development.
 * Both expose the same query API used in this app.
 */
export function db(): Database {
  if (globalForDb.__db) return globalForDb.__db;
  const url = cleanEnv("DATABASE_URL");
  if (!url) throw new Error("DATABASE_URL is not set. Add it to .env.local (local) or Vercel > Settings > Environment Variables, then redeploy.");
  if (!/^postgres(ql)?:\/\//.test(url)) throw new Error("DATABASE_URL must start with postgresql:// (check for extra characters when pasting).");

  const client = url.includes("neon.tech")
    ? (drizzleNeon(neon(url), { schema }) as unknown as Database)
    : drizzlePg(new Pool({ connectionString: url, max: 5 }), { schema });

  globalForDb.__db = client;
  return client;
}

export { schema };
