import type { Context } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";
import {
  CSRF_COOKIE_NAME,
  DEFAULT_SESSION_TTL_SECONDS,
  SESSION_COOKIE_NAME,
} from "../config/constants";
import type { AppVariables, AuthUser, Env } from "../types";
import {
  derivePasswordHash,
  randomHex,
  sha256Hex,
  timingSafeEqualHex,
} from "../utils/crypto";

export function isLocalEnv(env: Env): boolean {
  return env.ENVIRONMENT === "development";
}

export function getSessionTtlSeconds(env: Env): number {
  const parsed = Number.parseInt(env.SESSION_TTL_SECONDS ?? "", 10);
  if (!Number.isFinite(parsed) || parsed < 300) {
    return DEFAULT_SESSION_TTL_SECONDS;
  }
  return parsed;
}

export async function hashPassword(password: string): Promise<{
  salt: string;
  hash: string;
}> {
  const salt = randomHex(32);
  const hash = await derivePasswordHash(password, salt);
  return { salt, hash };
}

export async function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string,
): Promise<boolean> {
  const computed = await derivePasswordHash(password, salt);
  return timingSafeEqualHex(computed, expectedHash);
}

export async function createSession(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  userId: number,
): Promise<{ csrfToken: string; expiresAt: number }> {
  const token = randomHex(32);
  const tokenHash = await sha256Hex(token);
  const csrfToken = randomHex(24);
  const ttl = getSessionTtlSeconds(c.env);
  const nowSec = Math.floor(Date.now() / 1000);
  const expiresAt = nowSec + ttl;
  const userAgent = (c.req.header("User-Agent") ?? "").slice(0, 250);

  await c.env.DB.batch([
    c.env.DB.prepare(
      `DELETE FROM sessions
       WHERE token_hash IN (
         SELECT token_hash FROM sessions
         WHERE expires_at <= ? OR revoked_at IS NOT NULL
         LIMIT 50
       )`,
    ).bind(nowSec),
    c.env.DB.prepare(
      `INSERT INTO sessions (token_hash, user_id, csrf_token, expires_at, ip_hash, user_agent)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).bind(tokenHash, userId, csrfToken, expiresAt, c.get("ipHash"), userAgent),
  ]);

  const isHttps =
    !isLocalEnv(c.env) || new URL(c.req.url).protocol === "https:";
  const domain = c.env.COOKIE_DOMAIN?.trim() || undefined;

  setCookie(c, SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "Lax",
    path: "/",
    maxAge: ttl,
    ...(domain ? { domain } : {}),
  });

  setCookie(c, CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: isHttps,
    sameSite: "Lax",
    path: "/",
    maxAge: ttl,
    ...(domain ? { domain } : {}),
  });

  return { csrfToken, expiresAt };
}

export function clearSessionCookies(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
): void {
  const domain = c.env.COOKIE_DOMAIN?.trim() || undefined;
  deleteCookie(c, SESSION_COOKIE_NAME, { path: "/", ...(domain ? { domain } : {}) });
  deleteCookie(c, CSRF_COOKIE_NAME, { path: "/", ...(domain ? { domain } : {}) });
}

export async function revokeUserSessions(
  db: D1Database,
  userId: number,
): Promise<void> {
  const nowSec = Math.floor(Date.now() / 1000);
  await db
    .prepare("UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL")
    .bind(nowSec, userId)
    .run();
}

export function sanitizeUser(user: AuthUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone ?? null,
    role: user.role,
    account_status: user.account_status,
    preferred_language: user.preferred_language,
    created_at: user.created_at,
    updated_at: user.updated_at,
  };
}
