import bcrypt from "bcryptjs";
import { connect } from "./db";
import { admins } from "../src/db/schema";

/**
 * Creates (or resets the password of) an admin account.
 * Uses ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME from .env.local.
 */
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  const name = process.env.ADMIN_NAME?.trim() || "Site Admin";
  if (!email || !email.includes("@")) throw new Error("Set ADMIN_EMAIL in .env.local");
  if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");

  const { db, close } = connect();
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    await db
      .insert(admins)
      .values({ email, name, passwordHash })
      .onConflictDoUpdate({ target: admins.email, set: { passwordHash, name } });
    console.log(`✓ Admin ready: ${email}`);
    console.log("  Remove ADMIN_PASSWORD from .env.local now that the account exists.");
  } finally {
    await close();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
