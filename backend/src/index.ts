import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { AppVariables, Env } from "./types";
import { MAX_JSON_BODY_BYTES } from "./config/constants";
import {
  corsMiddleware,
  securityHeadersMiddleware,
} from "./middleware/security";
import { AppError, fail, ok } from "./utils/response";
import authRoutes from "./routes/auth";
import studentRoutes from "./routes/student";
import examRoutes from "./routes/exams";
import adminRoutes from "./routes/admin";
import questionCatalogRoutes from "./routes/questions";
import resultExportRoutes from "./routes/results";

const app = new Hono<{ Bindings: Env; Variables: AppVariables }>();

app.use("*", securityHeadersMiddleware);
app.use("*", corsMiddleware);
app.use(
  "*",
  bodyLimit({
    maxSize: MAX_JSON_BODY_BYTES,
    onError: (c) =>
      fail(c, 413, "PAYLOAD_TOO_LARGE", "Request payload exceeds 2 MB limit."),
  }),
);

app.onError((err, c) => {
  if (err instanceof AppError) {
    return fail(c, err.status, err.code, err.message, err.details);
  }
  console.error("Unhandled API error:", c.get("requestId"), err.message);
  return fail(
    c,
    500,
    "INTERNAL_ERROR",
    "सेवेत तात्पुरती अडचण आली आहे. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.",
  );
});

app.notFound((c) =>
  fail(c, 404, "NOT_FOUND", `Route not found: ${c.req.method} ${c.req.path}`),
);

app.get("/api/health", async (c) => {
  try {
    const dbCheck = await c.env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
    return ok(c, {
      status: "healthy",
      service: "mpsc-talathi-mock-test-api",
      environment: c.env.ENVIRONMENT ?? "unknown",
      database: dbCheck?.ok === 1 ? "connected" : "degraded",
      timestamp: new Date().toISOString(),
    });
  } catch {
    return fail(c, 503, "DB_UNAVAILABLE", "Database health check failed.");
  }
});

app.route("/api/public", questionCatalogRoutes);
app.route("/api/auth", authRoutes);
app.route("/api/student", studentRoutes);
app.route("/api/tests", examRoutes);
app.route("/api/tests", resultExportRoutes);
app.route("/api/admin", adminRoutes);

export default app;
