import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify, createRemoteJWKSet } from "jose";
import { getUser, upsertUser } from "./db";
import { newUser } from "./game";
import type { UserRecord } from "./types";

const COOKIE = "nl_session";
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET ?? "dev-only-secret-change-me-please-32b");
const googleJWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export function allowed(email: string) {
  const list = (process.env.ALLOWED_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return list.length === 0 || list.includes(email.toLowerCase());
}

/** Verify a Google Identity Services ID token (no client secret needed). */
export async function verifyGoogle(idToken: string) {
  const { payload } = await jwtVerify(idToken, googleJWKS, {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  });
  if (!payload.email || payload.email_verified === false) throw new Error("email not verified");
  return { sub: String(payload.sub), email: String(payload.email), name: String(payload.name ?? payload.email), picture: payload.picture as string | undefined };
}

export async function startSession(p: { sub: string; email: string; name: string; picture?: string }) {
  const id = "g_" + p.sub;
  await upsertUser(id, () => newUser(id, p.email, p.name, p.picture), (u) => { u.name = p.name; u.picture = p.picture; });
  const jwt = await new SignJWT({ uid: id }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("30d").sign(key());
  (await cookies()).set(COOKIE, jwt, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return id;
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function currentUserId(): Promise<string | null> {
  const c = (await cookies()).get(COOKIE)?.value;
  if (!c) return null;
  try {
    const { payload } = await jwtVerify(c, key());
    return String(payload.uid);
  } catch {
    return null;
  }
}

export async function currentUser(): Promise<UserRecord | null> {
  const id = await currentUserId();
  return id ? getUser(id) ?? null : null;
}

export async function requireUser(): Promise<UserRecord> {
  const u = await currentUser();
  if (!u) throw new Response("not signed in", { status: 401 });
  return u;
}
