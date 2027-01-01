import { Hono } from "hono";
import type { AppVariables, AuthUser, Env } from "../types";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
} from "../validators";
import { AppError, fail, ok } from "../utils/response";
import {
  clearRateLimit,
  enforceRateLimit,
  requireAuth,
  verifyTurnstileToken,
} from "../middleware/security";
import {
  clearSessionCookies,
  createSession,
  hashPassword,
  revokeUserSessions,
  sanitizeUser,
  verifyPassword,
} from "../services/auth";
import { writeAuditLog } from "../repositories/audit";

const auth = new Hono<{ Bindings: Env; Variables: AppVariables }>();

auth.post("/register", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid registration details.",
      parsed.error.flatten(),
    );
  }

  const { name, email, phone, password, preferred_language, turnstileToken } =
    parsed.data;

  await enforceRateLimit(c.env.DB, "register", c.get("ipHash"));

  const turnstileOk = await verifyTurnstileToken(
    c.env,
    turnstileToken,
    c.req.header("CF-Connecting-IP"),
  );
  if (!turnstileOk) {
    return fail(
      c,
      403,
      "TURNSTILE_FAILED",
      "सुरक्षा पडताळणी अपयशी ठरली. कृपया पुन्हा प्रयत्न करा.",
    );
  }

  const existing = await c.env.DB.prepare(
    "SELECT id FROM users WHERE email = ?",
  )
    .bind(email)
    .first();
  if (existing) {
    return fail(
      c,
      409,
      "EMAIL_EXISTS",
      "हा ईमेल आधीच नोंदणीकृत आहे. कृपया लॉगिन करा.",
    );
  }

  const { salt, hash } = await hashPassword(password);

  // Public registration ALWAYS assigns role = 'student' (never trusts frontend role)
  const inserted = await c.env.DB.prepare(
    `INSERT INTO users (name, email, phone, password_hash, password_salt, role, account_status, preferred_language)
     VALUES (?, ?, ?, ?, ?, 'student', 'active', ?)
     RETURNING id, name, email, phone, role, account_status, preferred_language, created_at, updated_at`,
  )
    .bind(name, email, phone ?? null, hash, salt, preferred_language ?? "mr")
    .first<AuthUser>();

  if (!inserted) {
    return fail(c, 500, "REGISTER_FAILED", "नोंदणी पूर्ण करता आली नाही.");
  }

  const { csrfToken, expiresAt } = await createSession(c, inserted.id);
  await clearRateLimit(c.env.DB, "register", c.get("ipHash"));

  await writeAuditLog(c.env.DB, {
    actorUserId: inserted.id,
    actorEmail: inserted.email,
    action: "student_registered",
    entityType: "user",
    entityId: inserted.id,
    ipHash: c.get("ipHash"),
  });

  return ok(
    c,
    {
      user: sanitizeUser(inserted),
      csrfToken,
      expiresAt,
      redirectTo: "/student/dashboard",
    },
    201,
  );
});

auth.post("/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid login details.",
    );
  }

  const { email, password, turnstileToken } = parsed.data;
  const rateKey = `${c.get("ipHash")}:${email}`;
  await enforceRateLimit(c.env.DB, "login", rateKey);

  const turnstileOk = await verifyTurnstileToken(
    c.env,
    turnstileToken,
    c.req.header("CF-Connecting-IP"),
  );
  if (!turnstileOk) {
    return fail(
      c,
      403,
      "TURNSTILE_FAILED",
      "सुरक्षा पडताळणी अपयशी ठरली. कृपया पुन्हा प्रयत्न करा.",
    );
  }

  const userRow = await c.env.DB.prepare(
    `SELECT id, name, email, phone, password_hash, password_salt, role, account_status,
            preferred_language, created_at, updated_at
     FROM users
     WHERE email = ?`,
  )
    .bind(email)
    .first<AuthUser & { password_hash: string; password_salt: string }>();

  // Perform dummy PBKDF2 derivation when user doesn't exist to resist timing attacks
  const validPassword = userRow
    ? await verifyPassword(
        password,
        userRow.password_salt,
        userRow.password_hash,
      )
    : await verifyPassword(
        password,
        "0000000000000000000000000000000000000000000000000000000000000000",
        "0000000000000000000000000000000000000000000000000000000000000000",
      );

  if (!userRow || !validPassword) {
    return fail(
      c,
      401,
      "INVALID_CREDENTIALS",
      "ईमेल किंवा पासवर्ड चुकीचा आहे.",
    );
  }

  if (userRow.account_status === "blocked") {
    return fail(
      c,
      403,
      "ACCOUNT_BLOCKED",
      "तुमचे खाते अवरोधित करण्यात आले आहे. कृपया अ‍ॅडमिनशी संपर्क साधा.",
    );
  }

  await clearRateLimit(c.env.DB, "login", rateKey);
  const { csrfToken, expiresAt } = await createSession(c, userRow.id);

  return ok(c, {
    user: sanitizeUser(userRow),
    csrfToken,
    expiresAt,
    redirectTo:
      userRow.role === "admin" ? "/admin/dashboard" : "/student/dashboard",
  });
});

auth.post("/logout", requireAuth, async (c) => {
  const sessionHash = c.get("sessionHash");
  const nowSec = Math.floor(Date.now() / 1000);
  await c.env.DB.prepare(
    "UPDATE sessions SET revoked_at = ? WHERE token_hash = ?",
  )
    .bind(nowSec, sessionHash)
    .run();
  clearSessionCookies(c);
  return ok(c, { message: "Logged out successfully." });
});

auth.get("/me", requireAuth, async (c) => {
  return ok(c, {
    user: sanitizeUser(c.get("user")),
    csrfToken: c.get("csrfToken"),
  });
});

auth.post("/change-password", requireAuth, async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid password input.",
    );
  }

  await enforceRateLimit(c.env.DB, "changePassword", String(user.id));

  const row = await c.env.DB.prepare(
    "SELECT password_hash, password_salt FROM users WHERE id = ?",
  )
    .bind(user.id)
    .first<{ password_hash: string; password_salt: string }>();
  if (!row) {
    throw new AppError(404, "USER_NOT_FOUND", "User not found.");
  }

  const valid = await verifyPassword(
    parsed.data.currentPassword,
    row.password_salt,
    row.password_hash,
  );
  if (!valid) {
    return fail(
      c,
      400,
      "WRONG_CURRENT_PASSWORD",
      "सध्याचा पासवर्ड चुकीचा आहे.",
    );
  }

  const { salt, hash } = await hashPassword(parsed.data.newPassword);
  await c.env.DB.prepare(
    `UPDATE users
     SET password_hash = ?, password_salt = ?,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     WHERE id = ?`,
  )
    .bind(hash, salt, user.id)
    .run();

  // Revoke all old sessions and issue a fresh one
  await revokeUserSessions(c.env.DB, user.id);
  const { csrfToken, expiresAt } = await createSession(c, user.id);
  await clearRateLimit(c.env.DB, "changePassword", String(user.id));

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: "password_changed",
    entityType: "user",
    entityId: user.id,
    ipHash: c.get("ipHash"),
  });

  return ok(c, {
    message: "पासवर्ड यशस्वीरीत्या बदलला गेला.",
    csrfToken,
    expiresAt,
  });
});

export default auth;
