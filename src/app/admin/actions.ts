"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { createSession, destroySession, requireAdmin } from "@/lib/auth";
import { getCollection, settingsFields } from "@/lib/collections";
import { parseFields, type FieldErrors } from "@/lib/form";

export type FormState = {
  status: "idle" | "error" | "saved";
  message?: string;
  errors?: FieldErrors;
  values?: Record<string, unknown>;
};

/* ------------------------------------------------------------------ */
/* Login / logout                                                      */
/* ------------------------------------------------------------------ */

// Best-effort brute-force brake. On serverless each instance has its own memory,
// so for stronger protection add Vercel Firewall rate limiting on /admin/login.
const attempts = new Map<string, { count: number; until: number }>();
const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;

const Login = z.object({ email: z.email().max(255), password: z.string().min(1).max(200) });

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const rec = attempts.get(ip);
  if (rec && rec.count >= MAX_ATTEMPTS && rec.until > now) {
    return { status: "error", message: "Too many attempts. Try again in 15 minutes." };
  }

  const parsed = Login.safeParse({
    email: String(form.get("email") ?? "").trim().toLowerCase(),
    password: String(form.get("password") ?? ""),
  });
  const fail = (): FormState => {
    const r = attempts.get(ip);
    const count = r && r.until > now ? r.count + 1 : 1;
    attempts.set(ip, { count, until: now + LOCK_MS });
    return { status: "error", message: "Email or password is incorrect.", values: { email: form.get("email") } };
  };
  if (!parsed.success) return fail();

  const [admin] = await db().select().from(schema.admins).where(eq(schema.admins.email, parsed.data.email)).limit(1);
  // Compare against a dummy hash when the user doesn't exist, so timing doesn't reveal valid emails.
  const hash = admin?.passwordHash ?? "$2b$12$w0ck0kDWgbW9wZNF.2z5Xu5HaRKMnhyyllGT6yHnSr8kpy8ssz/Vm";
  const ok = await bcrypt.compare(parsed.data.password, hash);
  if (!admin || !ok) return fail();

  attempts.delete(ip);
  await createSession({ adminId: admin.id, email: admin.email, name: admin.name });
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ */
/* Collections CRUD                                                    */
/* ------------------------------------------------------------------ */

function revalidateSite() {
  revalidatePath("/", "layout");
}

export async function saveItem(
  collectionKey: string,
  id: number | null,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();
  const col = getCollection(collectionKey);
  if (!col || col.readOnly) return { status: "error", message: "This collection can't be edited." };

  const parsed = parseFields(col.fields, form);
  if (!parsed.ok) {
    return { status: "error", message: "Please fix the highlighted fields.", errors: parsed.errors, values: parsed.raw };
  }

  // Drizzle's generic table typing can't follow a runtime-chosen table, so we narrow here.
  // Values were validated against the collection's field list above.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = col.table as any;
  try {
    if (id === null) {
      const [row] = await db().insert(table).values(parsed.data).returning({ id: table.id });
      revalidateSite();
      redirect(`/admin/c/${col.key}/${row.id}?saved=1`);
    } else {
      const res = await db().update(table).set(parsed.data).where(eq(table.id, id)).returning({ id: table.id });
      if (res.length === 0) return { status: "error", message: "This item no longer exists." };
      revalidateSite();
      return { status: "saved", message: "Saved." };
    }
  } catch (e) {
    if (isRedirect(e)) throw e;
    if (isUniqueViolation(e)) {
      return {
        status: "error",
        message: "Another item already uses that value.",
        errors: { slug: "This slug is already used by another page." },
        values: parsed.raw,
      };
    }
    console.error(e);
    return { status: "error", message: "Could not save. Please try again.", values: parsed.raw };
  }
}

export async function deleteItem(collectionKey: string, id: number) {
  await requireAdmin();
  const col = getCollection(collectionKey);
  if (!col) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = col.table as any;
  await db().delete(table).where(eq(table.id, id));
  revalidateSite();
  redirect(`/admin/c/${col.key}?deleted=1`);
}

export async function toggleEnquiryHandled(id: number, handled: boolean) {
  await requireAdmin();
  await db().update(schema.enquiries).set({ handled }).where(eq(schema.enquiries.id, id));
  revalidatePath("/admin/c/enquiries");
  revalidatePath(`/admin/c/enquiries/${id}`);
}

/* ------------------------------------------------------------------ */
/* Site settings                                                       */
/* ------------------------------------------------------------------ */

export async function saveSettings(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const fields = settingsFields.flatMap((s) => s.fields);
  const parsed = parseFields(fields, form);
  if (!parsed.ok) {
    return { status: "error", message: "Please fix the highlighted fields.", errors: parsed.errors, values: parsed.raw };
  }
  const data = parsed.data as typeof schema.siteSettings.$inferInsert;
  await db()
    .insert(schema.siteSettings)
    .values({ ...data, id: 1 })
    .onConflictDoUpdate({ target: schema.siteSettings.id, set: data });
  revalidateSite();
  return { status: "saved", message: "Settings saved." };
}

/* ------------------------------------------------------------------ */
/* Account                                                             */
/* ------------------------------------------------------------------ */

const Password = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z.string().min(10, "Use at least 10 characters").max(200),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { message: "Passwords don't match", path: ["confirm"] });

export async function changePassword(_prev: FormState, form: FormData): Promise<FormState> {
  const session = await requireAdmin();
  const parsed = Password.safeParse({
    current: String(form.get("current") ?? ""),
    next: String(form.get("next") ?? ""),
    confirm: String(form.get("confirm") ?? ""),
  });
  if (!parsed.success) {
    const errors: FieldErrors = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { status: "error", errors };
  }
  const [admin] = await db().select().from(schema.admins).where(eq(schema.admins.id, session.adminId)).limit(1);
  if (!admin || !(await bcrypt.compare(parsed.data.current, admin.passwordHash))) {
    return { status: "error", errors: { current: "Current password is incorrect" } };
  }
  await db()
    .update(schema.admins)
    .set({ passwordHash: await bcrypt.hash(parsed.data.next, 12) })
    .where(eq(schema.admins.id, admin.id));
  return { status: "saved", message: "Password changed." };
}

/* ------------------------------------------------------------------ */

function isRedirect(e: unknown) {
  return typeof e === "object" && e !== null && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_REDIRECT");
}

function isUniqueViolation(e: unknown): boolean {
  let cur: unknown = e;
  for (let i = 0; i < 3 && cur; i++) {
    if (typeof cur === "object" && cur !== null && "code" in cur && (cur as { code: unknown }).code === "23505") return true;
    cur = typeof cur === "object" && cur !== null && "cause" in cur ? (cur as { cause: unknown }).cause : null;
  }
  return false;
}
