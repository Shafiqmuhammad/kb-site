import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { cleanEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

const REQUIRED_TABLES = [
  "admins", "site_settings", "pages", "stats", "phases", "timeline", "expertise",
  "talks", "publications", "teaching", "education", "honours", "enquiries",
];

/**
 * GET /api/health — explains why the site can't load, without revealing secrets.
 * Shows whether each variable is set, whether the database answers, which tables are missing,
 * and whether content and an admin exist, plus a plain-English next step.
 */
export async function GET() {
  const report: Record<string, unknown> = { ok: false };
  const steps: string[] = [];

  const rawUrl = process.env.DATABASE_URL;
  const url = cleanEnv("DATABASE_URL");
  if (!url) {
    report.DATABASE_URL = "missing";
    steps.push("Add DATABASE_URL in Vercel > Settings > Environment Variables (tick Production), then Redeploy.");
  } else {
    let info: Record<string, unknown> = { set: true };
    try {
      const u = new URL(url);
      info = {
        set: true,
        neon: u.hostname.endsWith("neon.tech"),
        pooled: u.hostname.includes("-pooler"),
        database: u.pathname.replace(/^\//, ""),
        hadQuotesOrSpaces: rawUrl !== url,
      };
    } catch {
      info = { set: true, valid: false };
      steps.push("DATABASE_URL is not a valid URL. Copy it again from Neon > Connect, paste without quotes, then Redeploy.");
    }
    report.DATABASE_URL = info;
  }

  const secret = cleanEnv("AUTH_SECRET");
  report.AUTH_SECRET = !secret ? "missing" : secret.length < 32 ? "too short (needs 32+ characters)" : "ok";
  if (report.AUTH_SECRET !== "ok") steps.push("Set AUTH_SECRET (32+ random characters) in Vercel, then Redeploy. Only /admin needs it.");

  if (url) {
    try {
      const d = db();
      const res = await d.execute(sql`select table_name from information_schema.tables where table_schema = current_schema()`);
      const rows = (Array.isArray(res) ? res : (res as { rows: unknown[] }).rows) as { table_name: string }[];
      const have = new Set(rows.map((r) => r.table_name));
      const missing = REQUIRED_TABLES.filter((t) => !have.has(t));
      report.database = "connected";
      report.missingTables = missing;
      if (missing.length) {
        steps.push("Tables are missing in THIS database. On your PC, with the same DATABASE_URL in .env.local, run: npm run db:migrate && npm run db:seed && npm run admin:create");
      } else {
        const count = async (t: string) => {
          const r = await d.execute(sql.raw(`select count(*)::int as n from "${t}"`));
          const list = (Array.isArray(r) ? r : (r as { rows: unknown[] }).rows) as { n: number }[];
          return Number(list[0]?.n ?? 0);
        };
        const [settings, admins, stats] = await Promise.all([count("site_settings"), count("admins"), count("stats")]);
        report.content = { siteSettings: settings, admins, highlights: stats };
        if (settings === 0) steps.push("No content yet: run npm run db:seed on your PC.");
        if (admins === 0) steps.push("No admin yet: run npm run admin:create on your PC.");
      }
    } catch (e) {
      const msg = (e instanceof Error ? (e.cause instanceof Error ? e.cause.message : e.message) : String(e))
        .replace(/postgres(ql)?:\/\/\S+/g, "[connection string]");
      report.database = "error";
      report.databaseError = msg;
      if (/password authentication failed/i.test(msg)) steps.push("Wrong database password. Copy a fresh string from Neon > Connect into Vercel, then Redeploy.");
      else if (/does not exist/i.test(msg)) steps.push("The database name in the URL doesn't exist on this Neon branch. Copy the string again from Neon > Connect.");
      else steps.push("The database didn't answer. Check the Neon project isn't suspended or deleted, and that DATABASE_URL is the one from Neon > Connect.");
    }
  }

  report.ok = steps.length === 0;
  report.nextSteps = steps.length ? steps : ["Everything looks fine."];
  return NextResponse.json(report, { status: report.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
