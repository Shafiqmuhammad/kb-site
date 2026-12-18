import { jwtVerify, SignJWT } from "jose";
import { cleanEnv } from "./env";

/** Edge-safe session helpers, shared by middleware and server code. */

export const SESSION_COOKIE = "kb_admin_session";

export type Session = { adminId: number; email: string; name: string };

function secretKey(): Uint8Array {
  const secret = cleanEnv("AUTH_SECRET");
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(session: Session, maxAgeSeconds: number): Promise<string> {
  return new SignJWT({ email: session.email, name: session.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(session.adminId))
    .setIssuedAt()
    .setExpirationTime(`${maxAgeSeconds}s`)
    .sign(secretKey());
}

export async function verifySession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    const adminId = Number(payload.sub);
    if (!Number.isInteger(adminId)) return null;
    return { adminId, email: String(payload.email ?? ""), name: String(payload.name ?? "") };
  } catch {
    return null;
  }
}
