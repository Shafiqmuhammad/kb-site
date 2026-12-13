import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { migrate as migrateNeon } from "drizzle-orm/neon-http/migrator";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import * as schema from "../src/db/schema";

/** Database handle for CLI scripts (same driver choice as the app). */
export function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set (put it in .env.local).");
  if (url.includes("neon.tech")) {
    const d = drizzleNeon(neon(url), { schema });
    return {
      db: d as unknown as NodePgDatabase<typeof schema>,
      migrate: () => migrateNeon(d, { migrationsFolder: "./drizzle" }),
      close: async () => {},
    };
  }
  const pool = new Pool({ connectionString: url });
  const d = drizzlePg(pool, { schema });
  return {
    db: d,
    migrate: () => migratePg(d, { migrationsFolder: "./drizzle" }),
    close: () => pool.end(),
  };
}
