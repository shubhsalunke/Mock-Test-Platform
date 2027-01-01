import type { MiddlewareHandler } from "hono";
import { getCookie } from "hono/cookie";
import { cors } from "hono/cors";
import {
  CSRF_COOKIE_NAME,
  RATE_LIMITS,
  SESSION_COOKIE_NAME,
} from "../config/constants";
import type { AppVariables, AuthUser, Env, UserRole } from "../types";
import { randomUuid, sha256Hex, timingSafeEqualHex } from "../utils/crypto";
import { AppError, fail } from "../utils/response";
import { clearSessionCookies, isLocalEnv } from "../services/auth";

export const securityHeadersMiddleware: MiddlewareHandler<{
  Bindings: Env;
  Variables: AppVariables;
}> = async (c, next) => {
  const requestId = c.req.header("X-Request-Id") ?? randomUuid();
  c.set("requestId", requestId);
  const ip =
    c.req.header("CF-Connecting-IP") ??
    c.req.header("X-Forwarded-For")?.split(",")[0]?.trim() ??
    "local";
  c.set("ipHash", await sha256Hex(`ip::${ip}`));

  c.header("X-Request-Id", requestId);
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  c.header("Cache-Control", "no-store, no-cache, must-revalidate, private");
  await next();
};

export const corsMiddleware: MiddlewareHandler<{
  Bindings: Env;
  Variables: AppVariables;
}> = async (c, next) => {
  const allowedOrigin = c.env.APP_ORIGIN;
  const reqOrigin = c.req.header("Origin");

  // Allow same-origin requests without Origin header (e.g., health checks, proxy, direct GET)
  // Reject explicit cross-origin requests that don't match APP_ORIGIN
  if (reqOrigin && reqOrigin !== allowedOrigin) {
    const allowedLocal =
      isLocalEnv(c.env) &&
      (reqOrigin === "http://localhost:5173" ||
        reqOrigin === "http://127.0.0.1:5173");
    if (!allowedLocal) {
      return fail(c, 403, "INVALID_ORIGIN", "Cross-origin request rejected.");
    }
  }

  return cors({
    origin: (origin) => {
      if (!origin) return allowedOrigin;
      if (origin === allowedOrigin) return origin;
      if (
        isLocalEnv(c.env) &&
        (origin === "http://localhost:5173" || origin === "http://127.0.0.1:5173")
      ) {
        return origin;
      }
      return null;
    },
    allowHeaders: ["Content-Type", "X-CSRF-Token", "X-Request-Id"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
    maxAge: 600,
  })(c, next);
};

export async function verifyTurnstileToken(
  env: Env,
  token: string,
  remoteIp?: string | null,
): Promise<boolean> {
  const secret = env.TURNSTILE_SECRET;
  if (!secret) {
    throw new AppError(
      503,
      "TURNSTILE_NOT_CONFIGURED",
      "Verification service is not configured.",
    );
  }

  // Official Cloudflare test secret only allowed in local development
  const isTestSecret = secret.startsWith("1x0000000000000000000000000000000");
  if (isLocalEnv(env) && isTestSecret) {
    // Still verify non-empty token; accept Cloudflare dummy tokens offline too if network unavailable
    try {
      const form = new URLSearchParams({ secret, response: token });
      const res = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        { method: "POST", body: form },
      );
      if (res.ok) {
        const data = (await res.json()) as { success?: boolean };
        return Boolean(data.success);
      }
    } catch {
      // Allow local offline dev/tests with explicit dummy token only in development
      return token === "XXXX.DUMMY.TOKEN.XXXX" || token.length >= 10;
    }
  }

  if (isTestSecret && !isLocalEnv(env)) {
    throw new AppError(
      503,
      "INVALID_TURNSTILE_CONFIG",
      "Production Turnstile secret must not use test keys.",
    );
  }

  const form = new URLSearchParams({ secret, response: token });
  if (remoteIp) form.set("remoteip", remoteIp);

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    { method: "POST", body: form },
  );
  if (!response.ok) return false;
  const result = (await response.json()) as {
    success?: boolean;
    hostname?: string;
  };
  if (!result.success) return false;

  const expectedHost = new URL(env.APP_ORIGIN).hostname;
  if (!isLocalEnv(env) && result.hostname && result.hostname !== expectedHost) {
    return false;
  }
  return true;
}

export async function enforceRateLimit(
  db: D1Database,
  bucket: keyof typeof RATE_LIMITS,
  identifier: string,
): Promise<void> {
  const cfg = RATE_LIMITS[bucket];
  const nowSec = Math.floor(Date.now() / 1000);
  const key = `${bucket}:${await sha256Hex(identifier)}`;

  const row = await db
    .prepare(
      "SELECT attempts, window_start, locked_until FROM rate_limits WHERE key = ?",
    )
    .bind(key)
    .first<{
      attempts: number;
      window_start: number;
      locked_until: number | null;
    }>();

  if (row?.locked_until && row.locked_until > nowSec) {
    throw new AppError(
      429,
      "RATE_LIMITED",
      "Too many attempts. Please wait a few minutes and try again.",
      { retryAfterSeconds: row.locked_until - nowSec },
    );
  }

  if (!row || nowSec - row.window_start >= cfg.windowSeconds) {
    await db
      .prepare(
        `INSERT INTO rate_limits (key, attempts, window_start, locked_until)
         VALUES (?, 1, ?, NULL)
         ON CONFLICT(key) DO UPDATE SET attempts = 1, window_start = excluded.window_start, locked_until = NULL`,
      )
      .bind(key, nowSec)
      .run();
    return;
  }

  const nextAttempts = row.attempts + 1;
  const lockedUntil =
    nextAttempts > cfg.maxAttempts ? nowSec + cfg.lockSeconds : null;

  await db
    .prepare(
      "UPDATE rate_limits SET attempts = ?, locked_until = ? WHERE key = ?",
    )
    .bind(nextAttempts, lockedUntil, key)
    .run();

  if (lockedUntil) {
    throw new AppError(
      429,
      "RATE_LIMITED",
      "Too many attempts. Please wait a few minutes and try again.",
      { retryAfterSeconds: cfg.lockSeconds },
    );
  }
}

export async function clearRateLimit(
  db: D1Database,
  bucket: keyof typeof RATE_LIMITS,
  identifier: string,
): Promise<void> {
  const key = `${bucket}:${await sha256Hex(identifier)}`;
  await db.prepare("DELETE FROM rate_limits WHERE key = ?").bind(key).run();
}

export const requireAuth: MiddlewareHandler<{
  Bindings: Env;
  Variables: AppVariables;
}> = async (c, next) => {
  const token = getCookie(c, SESSION_COOKIE_NAME);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    return fail(c, 401, "UNAUTHORIZED", "कृपया पुन्हा लॉगिन करा. (Please sign in.)");
  }

  const tokenHash = await sha256Hex(token);
  const nowSec = Math.floor(Date.now() / 1000);

  const row = await c.env.DB.prepare(
    `SELECT
       u.id, u.name, u.email, u.phone, u.role, u.account_status, u.preferred_language,
       u.created_at, u.updated_at, s.csrf_token
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > ?`,
  )
    .bind(tokenHash, nowSec)
    .first<AuthUser & { csrf_token: string }>();

  if (!row) {
    clearSessionCookies(c);
    return fail(c, 401, "SESSION_EXPIRED", "सेशन समाप्त झाले आहे. कृपया पुन्हा लॉगिन करा.");
  }

  if (row.account_status === "blocked") {
    await c.env.DB.prepare(
      "UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL",
    )
      .bind(nowSec, row.id)
      .run();
    clearSessionCookies(c);
    return fail(
      c,
      403,
      "ACCOUNT_BLOCKED",
      "तुमचे खाते अवरोधित करण्यात आले आहे. कृपया अ‍ॅडमिनशी संपर्क साधा.",
    );
  }

  // CSRF check for state-changing authenticated requests
  const method = c.req.method.toUpperCase();
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const headerCsrf = c.req.header("X-CSRF-Token") ?? "";
    const cookieCsrf = getCookie(c, CSRF_COOKIE_NAME) ?? "";
    if (
      !headerCsrf ||
      !timingSafeEqualHex(headerCsrf, row.csrf_token) ||
      (cookieCsrf && !timingSafeEqualHex(cookieCsrf, row.csrf_token))
    ) {
      return fail(c, 403, "CSRF_INVALID", "Invalid or missing CSRF token.");
    }
  }

  c.set("user", {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? null,
    role: row.role,
    account_status: row.account_status,
    preferred_language: row.preferred_language,
    created_at: row.created_at,
    updated_at: row.updated_at,
  });
  c.set("sessionHash", tokenHash);
  c.set("csrfToken", row.csrf_token);
  await next();
};

export function requireRole(
  role: UserRole,
): MiddlewareHandler<{ Bindings: Env; Variables: AppVariables }> {
  return async (c, next) => {
    const user = c.get("user");
    if (!user || user.role !== role) {
      return fail(c, 403, "FORBIDDEN", "या कृतीसाठी परवानगी नाही. (Access denied.)");
    }
    await next();
  };
}
