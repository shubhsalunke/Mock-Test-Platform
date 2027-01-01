import { Hono } from "hono";
import type { AppVariables, Env } from "../types";
import { requireAuth, requireRole } from "../middleware/security";
import {
  bulkQuestionActionSchema,
  createExamSchema,
  createQuestionSchema,
  createSubjectSchema,
  createTopicSchema,
  importQuestionItemSchema,
  updateExamSchema,
  updateQuestionSchema,
  updateSettingsSchema,
  updateStudentStatusSchema,
  updateSubjectSchema,
  updateTopicSchema,
} from "../validators";
import {
  AppError,
  escapeCsvCell,
  fail,
  getPagination,
  ok,
  parseCsv,
} from "../utils/response";
import { computeQuestionFingerprint } from "../utils/crypto";
import { writeAuditLog } from "../repositories/audit";
import { revokeUserSessions } from "../services/auth";
import {
  loadSettingsMap,
  validateDistributionsMatchTotal,
} from "../services/exams";

const admin = new Hono<{ Bindings: Env; Variables: AppVariables }>();

admin.use("*", requireAuth, requireRole("admin"));

// --- Dashboard ---
admin.get("/dashboard", async (c) => {
  const db = c.env.DB;
  const [counts, resultsAgg, subjectPerf, recentActivity] = await Promise.all([
    db
      .prepare(
        `SELECT
           (SELECT COUNT(*) FROM users WHERE role='student') AS total_students,
           (SELECT COUNT(*) FROM users WHERE role='student' AND account_status='active') AS active_students,
           (SELECT COUNT(*) FROM users WHERE role='student' AND account_status='blocked') AS blocked_students,
           (SELECT COUNT(*) FROM questions WHERE publication_status != 'archived') AS total_questions,
           (SELECT COUNT(*) FROM questions WHERE verification_status='verified' AND publication_status != 'archived') AS verified_questions,
           (SELECT COUNT(*) FROM questions WHERE verification_status='draft' AND publication_status != 'archived') AS unverified_questions,
           (SELECT COUNT(*) FROM questions WHERE verification_status='verified' AND publication_status='published') AS published_questions,
           (SELECT COUNT(*) FROM exams) AS total_exams,
           (SELECT COUNT(*) FROM results) AS completed_attempts`,
      )
      .first<Record<string, number>>(),
    db
      .prepare(
        `SELECT
           ROUND(COALESCE(AVG(percentage), 0), 2) AS avg_percentage,
           ROUND(COALESCE(AVG(final_score), 0), 2) AS avg_score,
           ROUND(COALESCE(AVG(accuracy), 0), 2) AS avg_accuracy
         FROM results`,
      )
      .first<Record<string, number>>(),
    db
      .prepare(
        `SELECT s.id, s.slug, s.name_mr, s.name_en,
                COUNT(DISTINCT CASE WHEN q.verification_status='verified' AND q.publication_status='published' THEN q.id END) AS published_questions,
                COUNT(DISTINCT aa.id) AS total_answers,
                SUM(CASE WHEN aa.is_skipped=0 AND aa.is_correct=1 THEN 1 ELSE 0 END) AS correct_answers
         FROM subjects s
         LEFT JOIN questions q ON q.subject_id = s.id
         LEFT JOIN attempt_answers aa ON aa.question_id = q.id
         WHERE s.is_archived = 0
         GROUP BY s.id
         ORDER BY s.display_order ASC`,
      )
      .all<Record<string, unknown>>(),
    db
      .prepare(
        `SELECT id, actor_email, action, entity_type, entity_id, details_json, created_at
         FROM audit_logs
         ORDER BY id DESC
         LIMIT 12`,
      )
      .all<Record<string, unknown>>(),
  ]);

  return ok(c, {
    stats: {
      ...(counts ?? {}),
      ...(resultsAgg ?? {}),
    },
    subjectPerformance: subjectPerf.results.map((row) => {
      const totalAns = Number(row.total_answers ?? 0);
      const correctAns = Number(row.correct_answers ?? 0);
      return {
        ...row,
        accuracy:
          totalAns > 0 ? Math.round((correctAns / totalAns) * 10000) / 100 : 0,
      };
    }),
    recentActivity: recentActivity.results.map((a) => ({
      ...a,
      details: JSON.parse(String(a.details_json || "{}")),
    })),
  });
});

// --- Question Bank ---
admin.get("/questions", async (c) => {
  const { page, limit, offset } = getPagination(
    c.req.query("page"),
    c.req.query("limit"),
    100,
  );
  const subjectId = c.req.query("subject_id");
  const topicId = c.req.query("topic_id");
  const difficulty = c.req.query("difficulty");
  const format = c.req.query("question_format");
  const verificationStatus = c.req.query("verification_status");
  const publicationStatus = c.req.query("publication_status");
  const search = c.req.query("search")?.trim();

  const where: string[] = ["1=1"];
  const binds: unknown[] = [];

  if (subjectId) {
    where.push("q.subject_id = ?");
    binds.push(Number(subjectId));
  }
  if (topicId) {
    where.push("q.topic_id = ?");
    binds.push(Number(topicId));
  }
  if (difficulty) {
    where.push("q.difficulty = ?");
    binds.push(difficulty);
  }
  if (format) {
    where.push("q.question_format = ?");
    binds.push(format);
  }
  if (verificationStatus) {
    where.push("q.verification_status = ?");
    binds.push(verificationStatus);
  }
  if (publicationStatus) {
    where.push("q.publication_status = ?");
    binds.push(publicationStatus);
  }
  if (search) {
    where.push("(qv.question_text_mr LIKE ? OR qv.explanation_mr LIKE ? OR qv.source_reference LIKE ?)");
    const like = `%${search}%`;
    binds.push(like, like, like);
  }

  const whereSql = where.join(" AND ");
  const [countRow, rows] = await Promise.all([
    c.env.DB.prepare(
      `SELECT COUNT(*) AS total
       FROM questions q
       JOIN question_versions qv ON qv.id = q.current_version_id
       WHERE ${whereSql}`,
    )
      .bind(...binds)
      .first<{ total: number }>(),
    c.env.DB.prepare(
      `SELECT q.id, q.subject_id, q.topic_id, q.question_format, q.difficulty,
              q.verification_status, q.publication_status, q.verified_at,
              q.created_at, q.updated_at,
              s.slug AS subject_slug, s.name_mr AS subject_name_mr, s.name_en AS subject_name_en,
              t.slug AS topic_slug, t.name_mr AS topic_name_mr, t.name_en AS topic_name_en,
              qv.version_number, qv.question_text_mr, qv.option_a, qv.option_b, qv.option_c, qv.option_d,
              qv.correct_option, qv.explanation_mr, qv.source_reference, qv.source_date, qv.verification_date
       FROM questions q
       JOIN subjects s ON s.id = q.subject_id
       JOIN topics t ON t.id = q.topic_id
       JOIN question_versions qv ON qv.id = q.current_version_id
       WHERE ${whereSql}
       ORDER BY q.id DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...binds, limit, offset)
      .all<Record<string, unknown>>(),
  ]);

  return ok(c, {
    items: rows.results,
    pagination: {
      page,
      limit,
      total: countRow?.total ?? 0,
      totalPages: Math.max(1, Math.ceil((countRow?.total ?? 0) / limit)),
    },
  });
});

admin.get("/questions/export", async (c) => {
  const format = c.req.query("format") === "csv" ? "csv" : "json";
  const subjectId = c.req.query("subject_id");
  const where = subjectId ? "WHERE q.subject_id = ?" : "";
  const stmt = c.env.DB.prepare(
    `SELECT s.slug AS subject, t.slug AS topic, q.question_format, q.difficulty,
            qv.question_text_mr, qv.option_a, qv.option_b, qv.option_c, qv.option_d,
            qv.correct_option, qv.explanation_mr, qv.source_reference,
            qv.source_date, qv.verification_date,
            q.verification_status, q.publication_status
     FROM questions q
     JOIN subjects s ON s.id = q.subject_id
     JOIN topics t ON t.id = q.topic_id
     JOIN question_versions qv ON qv.id = q.current_version_id
     ${where}
     ORDER BY s.display_order, q.id`,
  );
  const { results } = subjectId
    ? await stmt.bind(Number(subjectId)).all<Record<string, unknown>>()
    : await stmt.all<Record<string, unknown>>();

  if (format === "csv") {
    const headers = [
      "subject",
      "topic",
      "question_format",
      "difficulty",
      "question_text_mr",
      "option_a",
      "option_b",
      "option_c",
      "option_d",
      "correct_option",
      "explanation_mr",
      "source_reference",
      "source_date",
      "verification_status",
      "publication_status",
    ];
    const lines = [
      headers.join(","),
      ...results.map((r) => headers.map((h) => escapeCsvCell(r[h])).join(",")),
    ];
    return c.body("\uFEFF" + lines.join("\r\n"), 200, {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="mpsc-question-bank.csv"',
    });
  }

  return c.body(JSON.stringify(results, null, 2), 200, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Disposition": 'attachment; filename="mpsc-question-bank.json"',
  });
});

admin.get("/questions/:id", async (c) => {
  const id = Number.parseInt(c.req.param("id"), 10);
  if (!Number.isFinite(id)) return fail(c, 400, "INVALID_ID", "Invalid id");

  const row = await c.env.DB.prepare(
    `SELECT q.*, s.slug AS subject_slug, s.name_mr AS subject_name_mr,
            t.slug AS topic_slug, t.name_mr AS topic_name_mr,
            qv.version_number, qv.question_text_mr, qv.option_a, qv.option_b, qv.option_c, qv.option_d,
            qv.correct_option, qv.explanation_mr, qv.source_reference, qv.source_date, qv.verification_date
     FROM questions q
     JOIN subjects s ON s.id = q.subject_id
     JOIN topics t ON t.id = q.topic_id
     JOIN question_versions qv ON qv.id = q.current_version_id
     WHERE q.id = ?`,
  )
    .bind(id)
    .first();

  if (!row) return fail(c, 404, "NOT_FOUND", "Question not found.");

  const versions = await c.env.DB.prepare(
    `SELECT id, version_number, correct_option, source_reference, created_at
     FROM question_versions WHERE question_id = ? ORDER BY version_number DESC`,
  )
    .bind(id)
    .all();

  return ok(c, { question: row, versions: versions.results });
});

admin.post("/questions", async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = createQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid question payload.",
      parsed.error.flatten(),
    );
  }
  const d = parsed.data;

  // Ensure subject & topic exist and belong together
  const subjectTopic = await c.env.DB.prepare(
    `SELECT s.slug AS subject_slug
     FROM subjects s
     JOIN topics t ON t.subject_id = s.id
     WHERE s.id = ? AND t.id = ?`,
  )
    .bind(d.subject_id, d.topic_id)
    .first<{ subject_slug: string }>();
  if (!subjectTopic) {
    return fail(
      c,
      400,
      "INVALID_SUBJECT_TOPIC",
      "Selected topic does not belong to the selected subject.",
    );
  }

  // Require unique options
  const opts = [d.option_a, d.option_b, d.option_c, d.option_d].map((o) =>
    o.trim().toLowerCase(),
  );
  if (new Set(opts).size !== 4) {
    return fail(c, 400, "DUPLICATE_OPTIONS", "All 4 options must be distinct.");
  }

  const fingerprint = await computeQuestionFingerprint(
    subjectTopic.subject_slug,
    d.question_text_mr,
  );
  const dup = await c.env.DB.prepare(
    "SELECT id FROM questions WHERE fingerprint = ? AND publication_status != 'archived' LIMIT 1",
  )
    .bind(fingerprint)
    .first<{ id: number }>();
  if (dup) {
    return fail(
      c,
      409,
      "DUPLICATE_QUESTION",
      `Duplicate question detected (matches question ID #${dup.id}).`,
      { existingId: dup.id },
    );
  }

  // Only allow published status if verified
  const effectivePub =
    d.publication_status === "published" && d.verification_status !== "verified"
      ? "draft"
      : d.publication_status;
  const nowIso = new Date().toISOString();

  const createdQ = await c.env.DB.prepare(
    `INSERT INTO questions (
       subject_id, topic_id, question_format, difficulty,
       verification_status, publication_status, fingerprint,
       created_by, verified_by, verified_at, created_at, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     RETURNING id`,
  )
    .bind(
      d.subject_id,
      d.topic_id,
      d.question_format,
      d.difficulty,
      d.verification_status,
      effectivePub,
      fingerprint,
      user.id,
      d.verification_status === "verified" ? user.id : null,
      d.verification_status === "verified" ? nowIso : null,
      nowIso,
      nowIso,
    )
    .first<{ id: number }>();

  const qId = createdQ!.id;
  const createdV = await c.env.DB.prepare(
    `INSERT INTO question_versions (
       question_id, version_number, question_text_mr,
       option_a, option_b, option_c, option_d,
       correct_option, explanation_mr, source_reference,
       source_date, verification_date, created_by
     ) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     RETURNING id`,
  )
    .bind(
      qId,
      d.question_text_mr,
      d.option_a,
      d.option_b,
      d.option_c,
      d.option_d,
      d.correct_option,
      d.explanation_mr,
      d.source_reference,
      d.source_date ?? null,
      d.verification_status === "verified"
        ? d.verification_date ?? nowIso.slice(0, 10)
        : null,
      user.id,
    )
    .first<{ id: number }>();

  await c.env.DB.prepare(
    "UPDATE questions SET current_version_id = ? WHERE id = ?",
  )
    .bind(createdV!.id, qId)
    .run();

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: "question_created",
    entityType: "question",
    entityId: qId,
    details: {
      subject_id: d.subject_id,
      question_format: d.question_format,
      verification_status: d.verification_status,
      publication_status: effectivePub,
    },
    ipHash: c.get("ipHash"),
  });

  return ok(c, { id: qId, versionId: createdV!.id }, 201);
});

admin.patch("/questions/:id", async (c) => {
  const user = c.get("user");
  const id = Number.parseInt(c.req.param("id"), 10);
  if (!Number.isFinite(id)) return fail(c, 400, "INVALID_ID", "Invalid id");

  const body = await c.req.json().catch(() => null);
  const parsed = updateQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid question update.",
    );
  }
  const d = parsed.data;

  const existing = await c.env.DB.prepare(
    `SELECT q.*, s.slug AS subject_slug,
            qv.version_number, qv.question_text_mr, qv.option_a, qv.option_b, qv.option_c, qv.option_d,
            qv.correct_option, qv.explanation_mr, qv.source_reference, qv.source_date, qv.verification_date
     FROM questions q
     JOIN subjects s ON s.id = q.subject_id
     JOIN question_versions qv ON qv.id = q.current_version_id
     WHERE q.id = ?`,
  )
    .bind(id)
    .first<Record<string, unknown>>();
  if (!existing) return fail(c, 404, "NOT_FOUND", "Question not found.");

  const nextSubjId = d.subject_id ?? Number(existing.subject_id);
  const nextTopicId = d.topic_id ?? Number(existing.topic_id);
  const nextFormat = d.question_format ?? String(existing.question_format);
  const nextDifficulty = d.difficulty ?? String(existing.difficulty);
  const nextVerify =
    d.verification_status ?? String(existing.verification_status);
  let nextPub = d.publication_status ?? String(existing.publication_status);

  if (nextPub === "published" && nextVerify !== "verified") {
    return fail(
      c,
      400,
      "VERIFY_BEFORE_PUBLISH",
      "Only verified questions can be published.",
    );
  }

  const contentChanged =
    d.question_text_mr !== undefined ||
    d.option_a !== undefined ||
    d.option_b !== undefined ||
    d.option_c !== undefined ||
    d.option_d !== undefined ||
    d.correct_option !== undefined ||
    d.explanation_mr !== undefined ||
    d.source_reference !== undefined ||
    d.source_date !== undefined;

  const nowIso = new Date().toISOString();
  let nextVersionId = Number(existing.current_version_id);
  let nextFingerprint = String(existing.fingerprint);

  if (contentChanged) {
    const subjRow = await c.env.DB.prepare("SELECT slug FROM subjects WHERE id = ?")
      .bind(nextSubjId)
      .first<{ slug: string }>();
    const qText = d.question_text_mr ?? String(existing.question_text_mr);
    nextFingerprint = await computeQuestionFingerprint(
      subjRow?.slug ?? String(existing.subject_slug),
      qText,
    );
    const nextVersionNum = Number(existing.version_number) + 1;

    const insertedV = await c.env.DB.prepare(
      `INSERT INTO question_versions (
         question_id, version_number, question_text_mr,
         option_a, option_b, option_c, option_d,
         correct_option, explanation_mr, source_reference,
         source_date, verification_date, created_by
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       RETURNING id`,
    )
      .bind(
        id,
        nextVersionNum,
        qText,
        d.option_a ?? String(existing.option_a),
        d.option_b ?? String(existing.option_b),
        d.option_c ?? String(existing.option_c),
        d.option_d ?? String(existing.option_d),
        d.correct_option ?? String(existing.correct_option),
        d.explanation_mr ?? String(existing.explanation_mr),
        d.source_reference ?? String(existing.source_reference ?? ""),
        d.source_date !== undefined ? d.source_date : existing.source_date ?? null,
        nextVerify === "verified" ? nowIso.slice(0, 10) : null,
        user.id,
      )
      .first<{ id: number }>();

    nextVersionId = insertedV!.id;
  }

  await c.env.DB.prepare(
    `UPDATE questions
     SET subject_id = ?, topic_id = ?, current_version_id = ?,
         question_format = ?, difficulty = ?,
         verification_status = ?, publication_status = ?,
         fingerprint = ?,
         verified_by = CASE WHEN ? = 'verified' THEN ? ELSE verified_by END,
         verified_at = CASE WHEN ? = 'verified' THEN COALESCE(verified_at, ?) ELSE verified_at END,
         updated_at = ?
     WHERE id = ?`,
  )
    .bind(
      nextSubjId,
      nextTopicId,
      nextVersionId,
      nextFormat,
      nextDifficulty,
      nextVerify,
      nextPub,
      nextFingerprint,
      nextVerify,
      user.id,
      nextVerify,
      nowIso,
      nowIso,
      id,
    )
    .run();

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: contentChanged ? "question_version_updated" : "question_status_updated",
    entityType: "question",
    entityId: id,
    details: {
      verification_status: nextVerify,
      publication_status: nextPub,
      contentChanged,
    },
    ipHash: c.get("ipHash"),
  });

  return ok(c, { id, versionId: nextVersionId, updated: true });
});

admin.delete("/questions/:id", async (c) => {
  const user = c.get("user");
  const id = Number.parseInt(c.req.param("id"), 10);
  if (!Number.isFinite(id)) return fail(c, 400, "INVALID_ID", "Invalid id");

  // Archive instead of hard-delete to protect historical examination attempts
  await c.env.DB.prepare(
    `UPDATE questions
     SET publication_status = 'archived',
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     WHERE id = ?`,
  )
    .bind(id)
    .run();

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: "question_archived",
    entityType: "question",
    entityId: id,
    ipHash: c.get("ipHash"),
  });

  return ok(c, { id, archived: true });
});

admin.post("/questions/bulk", async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = bulkQuestionActionSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid bulk action payload.");
  }

  const { ids, action } = parsed.data;
  const placeholders = ids.map(() => "?").join(",");
  const nowIso = new Date().toISOString();

  if (action === "verify") {
    await c.env.DB.prepare(
      `UPDATE questions SET verification_status='verified', verified_by=?, verified_at=?, updated_at=? WHERE id IN (${placeholders})`,
    )
      .bind(user.id, nowIso, nowIso, ...ids)
      .run();
  } else if (action === "reject") {
    await c.env.DB.prepare(
      `UPDATE questions SET verification_status='rejected', publication_status='draft', updated_at=? WHERE id IN (${placeholders})`,
    )
      .bind(nowIso, ...ids)
      .run();
  } else if (action === "publish") {
    await c.env.DB.prepare(
      `UPDATE questions SET publication_status='published', updated_at=? WHERE verification_status='verified' AND id IN (${placeholders})`,
    )
      .bind(nowIso, ...ids)
      .run();
  } else if (action === "unpublish") {
    await c.env.DB.prepare(
      `UPDATE questions SET publication_status='draft', updated_at=? WHERE id IN (${placeholders})`,
    )
      .bind(nowIso, ...ids)
      .run();
  } else if (action === "archive") {
    await c.env.DB.prepare(
      `UPDATE questions SET publication_status='archived', updated_at=? WHERE id IN (${placeholders})`,
    )
      .bind(nowIso, ...ids)
      .run();
  }

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: `questions_bulk_${action}`,
    entityType: "question",
    details: { count: ids.length, ids: ids.slice(0, 20) },
    ipHash: c.get("ipHash"),
  });

  return ok(c, { action, count: ids.length });
});

admin.post("/questions/import", async (c) => {
  const user = c.get("user");
  const body = (await c.req.json().catch(() => null)) as {
    format?: "json" | "csv";
    questions?: unknown[];
    csv?: string;
  } | null;

  if (!body) {
    return fail(c, 400, "VALIDATION_ERROR", "Missing import payload.");
  }

  const rawItems: unknown[] =
    body.format === "csv" && typeof body.csv === "string"
      ? parseCsv(body.csv)
      : Array.isArray(body.questions)
        ? body.questions
        : [];

  if (rawItems.length === 0) {
    return fail(c, 400, "EMPTY_IMPORT", "No questions found in import payload.");
  }
  if (rawItems.length > 500) {
    return fail(c, 400, "IMPORT_TOO_LARGE", "Maximum 500 questions per import batch.");
  }

  // Load lookup maps for subjects & topics
  const [subjectsRes, topicsRes] = await Promise.all([
    c.env.DB.prepare("SELECT id, slug FROM subjects").all<{ id: number; slug: string }>(),
    c.env.DB.prepare("SELECT id, subject_id, slug FROM topics").all<{
      id: number;
      subject_id: number;
      slug: string;
    }>(),
  ]);
  const subjectBySlug = new Map(subjectsRes.results.map((s) => [s.slug, s.id]));
  const topicByKey = new Map(
    topicsRes.results.map((t) => [`${t.subject_id}:${t.slug}`, t.id]),
  );

  let imported = 0;
  let duplicates = 0;
  const errors: Array<{ row: number; message: string }> = [];

  for (let i = 0; i < rawItems.length; i++) {
    const parsed = importQuestionItemSchema.safeParse(rawItems[i]);
    if (!parsed.success) {
      errors.push({
        row: i + 1,
        message: parsed.error.issues[0]?.message ?? "Invalid schema",
      });
      continue;
    }
    const item = parsed.data;
    const subjectId = subjectBySlug.get(item.subject);
    if (!subjectId) {
      errors.push({ row: i + 1, message: `Unknown subject '${item.subject}'` });
      continue;
    }
    const topicId = topicByKey.get(`${subjectId}:${item.topic}`);
    if (!topicId) {
      errors.push({
        row: i + 1,
        message: `Unknown topic '${item.topic}' for subject '${item.subject}'`,
      });
      continue;
    }

    const fp = await computeQuestionFingerprint(item.subject, item.question_text_mr);
    const exists = await c.env.DB.prepare(
      "SELECT id FROM questions WHERE fingerprint = ? LIMIT 1",
    )
      .bind(fp)
      .first();
    if (exists) {
      duplicates++;
      continue;
    }

    // Imported questions ALWAYS enter as draft/draft per Section 12
    const qRow = await c.env.DB.prepare(
      `INSERT INTO questions (
         subject_id, topic_id, question_format, difficulty,
         verification_status, publication_status, fingerprint, created_by
       ) VALUES (?, ?, ?, ?, 'draft', 'draft', ?, ?)
       RETURNING id`,
    )
      .bind(subjectId, topicId, item.question_format, item.difficulty, fp, user.id)
      .first<{ id: number }>();

    const vRow = await c.env.DB.prepare(
      `INSERT INTO question_versions (
         question_id, version_number, question_text_mr,
         option_a, option_b, option_c, option_d,
         correct_option, explanation_mr, source_reference, source_date, created_by
       ) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       RETURNING id`,
    )
      .bind(
        qRow!.id,
        item.question_text_mr,
        item.option_a,
        item.option_b,
        item.option_c,
        item.option_d,
        item.correct_option,
        item.explanation_mr,
        item.source_reference,
        item.source_date ?? null,
        user.id,
      )
      .first<{ id: number }>();

    await c.env.DB.prepare("UPDATE questions SET current_version_id = ? WHERE id = ?")
      .bind(vRow!.id, qRow!.id)
      .run();

    imported++;
  }

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: "questions_imported",
    entityType: "question_import",
    details: { format: body.format ?? "json", total: rawItems.length, imported, duplicates, failed: errors.length },
    ipHash: c.get("ipHash"),
  });

  return ok(c, {
    total: rawItems.length,
    imported,
    duplicates,
    failed: errors.length,
    errors: errors.slice(0, 30),
    note: "All imported questions are saved in draft status until verified and published by Admin.",
  });
});

// --- Subjects ---
admin.get("/subjects", async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT s.*,
            (SELECT COUNT(*) FROM topics t WHERE t.subject_id = s.id AND t.is_archived = 0) AS topic_count,
            (SELECT COUNT(*) FROM questions q WHERE q.subject_id = s.id AND q.publication_status != 'archived') AS question_count
     FROM subjects s
     ORDER BY s.display_order ASC, s.id ASC`,
  ).all();
  return ok(c, results);
});

admin.post("/subjects", async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = createSubjectSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid subject.");
  }
  const d = parsed.data;
  const created = await c.env.DB.prepare(
    `INSERT INTO subjects (slug, name_mr, name_en, description_mr, display_order)
     VALUES (?, ?, ?, ?, ?)
     RETURNING *`,
  )
    .bind(d.slug, d.name_mr, d.name_en, d.description_mr, d.display_order)
    .first<Record<string, unknown>>();

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: "subject_created",
    entityType: "subject",
    entityId: created?.id as number,
    details: { slug: d.slug, name_en: d.name_en },
    ipHash: c.get("ipHash"),
  });
  return ok(c, created, 201);
});

admin.patch("/subjects/:id", async (c) => {
  const user = c.get("user");
  const id = Number.parseInt(c.req.param("id"), 10);
  if (!Number.isFinite(id)) return fail(c, 400, "INVALID_ID", "Invalid id");
  const body = await c.req.json().catch(() => null);
  const parsed = updateSubjectSchema.safeParse(body);
  if (!parsed.success) return fail(c, 400, "VALIDATION_ERROR", "Invalid subject update.");
  const d = parsed.data;

  const existing = await c.env.DB.prepare("SELECT * FROM subjects WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  if (!existing) return fail(c, 404, "NOT_FOUND", "Subject not found.");

  const updated = await c.env.DB.prepare(
    `UPDATE subjects
     SET name_mr = ?, name_en = ?, description_mr = ?, display_order = ?, is_archived = ?,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     WHERE id = ?
     RETURNING *`,
  )
    .bind(
      d.name_mr ?? existing.name_mr,
      d.name_en ?? existing.name_en,
      d.description_mr ?? existing.description_mr,
      d.display_order ?? existing.display_order,
      d.is_archived !== undefined ? (d.is_archived ? 1 : 0) : existing.is_archived,
      id,
    )
    .first();

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: "subject_updated",
    entityType: "subject",
    entityId: id,
    ipHash: c.get("ipHash"),
  });
  return ok(c, updated);
});

// --- Topics ---
admin.get("/topics", async (c) => {
  const subjectId = c.req.query("subject_id");
  const stmt = subjectId
    ? c.env.DB.prepare(
        `SELECT t.*, s.name_mr AS subject_name_mr, s.name_en AS subject_name_en,
                (SELECT COUNT(*) FROM questions q WHERE q.topic_id = t.id AND q.publication_status != 'archived') AS question_count
         FROM topics t
         JOIN subjects s ON s.id = t.subject_id
         WHERE t.subject_id = ?
         ORDER BY t.display_order ASC, t.id ASC`,
      ).bind(Number(subjectId))
    : c.env.DB.prepare(
        `SELECT t.*, s.name_mr AS subject_name_mr, s.name_en AS subject_name_en,
                (SELECT COUNT(*) FROM questions q WHERE q.topic_id = t.id AND q.publication_status != 'archived') AS question_count
         FROM topics t
         JOIN subjects s ON s.id = t.subject_id
         ORDER BY s.display_order ASC, t.display_order ASC`,
      );
  const { results } = await stmt.all();
  return ok(c, results);
});

admin.post("/topics", async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = createTopicSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid topic.");
  }
  const d = parsed.data;
  const created = await c.env.DB.prepare(
    `INSERT INTO topics (subject_id, slug, name_mr, name_en, display_order)
     VALUES (?, ?, ?, ?, ?)
     RETURNING *`,
  )
    .bind(d.subject_id, d.slug, d.name_mr, d.name_en, d.display_order)
    .first<Record<string, unknown>>();

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: "topic_created",
    entityType: "topic",
    entityId: created?.id as number,
    details: { subject_id: d.subject_id, slug: d.slug },
    ipHash: c.get("ipHash"),
  });
  return ok(c, created, 201);
});

admin.patch("/topics/:id", async (c) => {
  const user = c.get("user");
  const id = Number.parseInt(c.req.param("id"), 10);
  if (!Number.isFinite(id)) return fail(c, 400, "INVALID_ID", "Invalid id");
  const body = await c.req.json().catch(() => null);
  const parsed = updateTopicSchema.safeParse(body);
  if (!parsed.success) return fail(c, 400, "VALIDATION_ERROR", "Invalid topic update.");
  const d = parsed.data;
  const existing = await c.env.DB.prepare("SELECT * FROM topics WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  if (!existing) return fail(c, 404, "NOT_FOUND", "Topic not found.");

  const updated = await c.env.DB.prepare(
    `UPDATE topics
     SET name_mr = ?, name_en = ?, display_order = ?, is_archived = ?,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     WHERE id = ?
     RETURNING *`,
  )
    .bind(
      d.name_mr ?? existing.name_mr,
      d.name_en ?? existing.name_en,
      d.display_order ?? existing.display_order,
      d.is_archived !== undefined ? (d.is_archived ? 1 : 0) : existing.is_archived,
      id,
    )
    .first();

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: "topic_updated",
    entityType: "topic",
    entityId: id,
    ipHash: c.get("ipHash"),
  });
  return ok(c, updated);
});

// --- Students ---
admin.get("/students", async (c) => {
  const { page, limit, offset } = getPagination(c.req.query("page"), c.req.query("limit"));
  const search = c.req.query("search")?.trim();
  const status = c.req.query("status");

  const where = ["u.role = 'student'"];
  const binds: unknown[] = [];
  if (status === "active" || status === "blocked") {
    where.push("u.account_status = ?");
    binds.push(status);
  }
  if (search) {
    where.push("(u.name LIKE ? OR u.email LIKE ?)");
    binds.push(`%${search}%`, `%${search}%`);
  }
  const whereSql = where.join(" AND ");

  const [countRow, rows] = await Promise.all([
    c.env.DB.prepare(`SELECT COUNT(*) AS total FROM users u WHERE ${whereSql}`)
      .bind(...binds)
      .first<{ total: number }>(),
    c.env.DB.prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.account_status, u.preferred_language,
              u.created_at, u.updated_at,
              COUNT(r.id) AS completed_tests,
              ROUND(COALESCE(AVG(r.percentage), 0), 2) AS avg_percentage,
              MAX(r.completed_at) AS last_attempt_at
       FROM users u
       LEFT JOIN results r ON r.user_id = u.id
       WHERE ${whereSql}
       GROUP BY u.id
       ORDER BY u.created_at DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...binds, limit, offset)
      .all(),
  ]);

  return ok(c, {
    items: rows.results,
    pagination: {
      page,
      limit,
      total: countRow?.total ?? 0,
      totalPages: Math.max(1, Math.ceil((countRow?.total ?? 0) / limit)),
    },
  });
});

admin.get("/students/:id", async (c) => {
  const id = Number.parseInt(c.req.param("id"), 10);
  if (!Number.isFinite(id)) return fail(c, 400, "INVALID_ID", "Invalid id");

  const studentRow = await c.env.DB.prepare(
    `SELECT id, name, email, phone, role, account_status, preferred_language, created_at, updated_at
     FROM users WHERE id = ? AND role = 'student'`,
  )
    .bind(id)
    .first();
  if (!studentRow) return fail(c, 404, "NOT_FOUND", "Student not found.");

  const { results: attempts } = await c.env.DB.prepare(
    `SELECT r.attempt_id, r.mode, r.total_questions, r.correct_count, r.incorrect_count,
            r.skipped_count, r.final_score, r.max_marks, r.percentage, r.accuracy,
            r.performance_level_mr, r.completed_at,
            COALESCE(e.title_mr, 'सराव परीक्षा') AS exam_title_mr
     FROM results r
     LEFT JOIN exams e ON e.id = r.exam_id
     WHERE r.user_id = ?
     ORDER BY r.completed_at DESC
     LIMIT 30`,
  )
    .bind(id)
    .all();

  return ok(c, { student: studentRow, results: attempts });
});

admin.patch("/students/:id/status", async (c) => {
  const user = c.get("user");
  const id = Number.parseInt(c.req.param("id"), 10);
  if (!Number.isFinite(id)) return fail(c, 400, "INVALID_ID", "Invalid id");

  const body = await c.req.json().catch(() => null);
  const parsed = updateStudentStatusSchema.safeParse(body);
  if (!parsed.success) return fail(c, 400, "VALIDATION_ERROR", "Invalid status payload.");

  const studentRow = await c.env.DB.prepare(
    "SELECT id, email, role FROM users WHERE id = ? AND role = 'student'",
  )
    .bind(id)
    .first<{ id: number; email: string }>();
  if (!studentRow) return fail(c, 404, "NOT_FOUND", "Student not found.");

  await c.env.DB.prepare(
    `UPDATE users
     SET account_status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     WHERE id = ?`,
  )
    .bind(parsed.data.account_status, id)
    .run();

  if (parsed.data.account_status === "blocked") {
    await revokeUserSessions(c.env.DB, id);
  }

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action:
      parsed.data.account_status === "blocked"
        ? "student_blocked"
        : "student_unblocked",
    entityType: "user",
    entityId: id,
    details: { email: studentRow.email, reason: parsed.data.reason ?? "" },
    ipHash: c.get("ipHash"),
  });

  return ok(c, { id, account_status: parsed.data.account_status });
});

// --- Exams ---
admin.get("/exams", async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT e.*,
            (SELECT COUNT(*) FROM test_attempts ta WHERE ta.exam_id = e.id) AS total_attempts,
            (SELECT COUNT(*) FROM results r WHERE r.exam_id = e.id) AS completed_attempts,
            (SELECT ROUND(COALESCE(AVG(r.percentage), 0), 2) FROM results r WHERE r.exam_id = e.id) AS avg_percentage
     FROM exams e
     ORDER BY e.is_default DESC, e.id DESC`,
  ).all<Record<string, unknown>>();

  return ok(
    c,
    results.map((e) => ({
      ...e,
      allow_practice_mode: Number(e.allow_practice_mode) === 1,
      allow_strict_mode: Number(e.allow_strict_mode) === 1,
      randomize_questions: Number(e.randomize_questions) === 1,
      randomize_options: Number(e.randomize_options) === 1,
      is_published: Number(e.is_published) === 1,
      is_default: Number(e.is_default) === 1,
      subject_distribution: JSON.parse(String(e.subject_distribution_json)),
      format_distribution: JSON.parse(String(e.format_distribution_json)),
    })),
  );
});

admin.post("/exams", async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = createExamSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid exam configuration.",
    );
  }
  const d = parsed.data;
  validateDistributionsMatchTotal(
    d.total_questions,
    d.subject_distribution,
    d.format_distribution,
  );

  if (d.is_default) {
    await c.env.DB.prepare("UPDATE exams SET is_default = 0").run();
  }

  const created = await c.env.DB.prepare(
    `INSERT INTO exams (
       slug, title_mr, title_en, description_mr, exam_type, selection_mode,
       total_questions, time_per_question_seconds, positive_marks, negative_marks, unanswered_marks,
       subject_distribution_json, format_distribution_json,
       allow_practice_mode, allow_strict_mode, randomize_questions, randomize_options,
       is_published, is_default, created_by
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     RETURNING id`,
  )
    .bind(
      d.slug,
      d.title_mr,
      d.title_en,
      d.description_mr,
      d.exam_type,
      d.selection_mode,
      d.total_questions,
      d.time_per_question_seconds,
      d.positive_marks,
      d.negative_marks,
      d.unanswered_marks,
      JSON.stringify(d.subject_distribution),
      JSON.stringify(d.format_distribution),
      d.allow_practice_mode ? 1 : 0,
      d.allow_strict_mode ? 1 : 0,
      d.randomize_questions ? 1 : 0,
      d.randomize_options ? 1 : 0,
      d.is_published ? 1 : 0,
      d.is_default ? 1 : 0,
      user.id,
    )
    .first<{ id: number }>();

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: "exam_created",
    entityType: "exam",
    entityId: created?.id,
    details: { slug: d.slug, total_questions: d.total_questions },
    ipHash: c.get("ipHash"),
  });

  return ok(c, { id: created?.id }, 201);
});

admin.patch("/exams/:id", async (c) => {
  const user = c.get("user");
  const id = Number.parseInt(c.req.param("id"), 10);
  if (!Number.isFinite(id)) return fail(c, 400, "INVALID_ID", "Invalid id");

  const body = await c.req.json().catch(() => null);
  const parsed = updateExamSchema.safeParse(body);
  if (!parsed.success) return fail(c, 400, "VALIDATION_ERROR", "Invalid exam update.");
  const d = parsed.data;

  const existing = await c.env.DB.prepare("SELECT * FROM exams WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  if (!existing) return fail(c, 404, "NOT_FOUND", "Exam not found.");

  const nextTotal = d.total_questions ?? Number(existing.total_questions);
  const nextSubjDist =
    d.subject_distribution ??
    (JSON.parse(String(existing.subject_distribution_json)) as Record<string, number>);
  const nextFmtDist =
    d.format_distribution ??
    (JSON.parse(String(existing.format_distribution_json)) as Record<string, number>);

  validateDistributionsMatchTotal(nextTotal, nextSubjDist, nextFmtDist);

  if (d.is_default === true) {
    await c.env.DB.prepare("UPDATE exams SET is_default = 0 WHERE id != ?")
      .bind(id)
      .run();
  }

  await c.env.DB.prepare(
    `UPDATE exams
     SET title_mr = ?, title_en = ?, description_mr = ?,
         total_questions = ?, time_per_question_seconds = ?,
         positive_marks = ?, negative_marks = ?, unanswered_marks = ?,
         subject_distribution_json = ?, format_distribution_json = ?,
         allow_practice_mode = ?, allow_strict_mode = ?,
         randomize_questions = ?, randomize_options = ?,
         is_published = ?, is_default = ?,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     WHERE id = ?`,
  )
    .bind(
      d.title_mr ?? existing.title_mr,
      d.title_en ?? existing.title_en,
      d.description_mr ?? existing.description_mr,
      nextTotal,
      d.time_per_question_seconds ?? existing.time_per_question_seconds,
      d.positive_marks ?? existing.positive_marks,
      d.negative_marks ?? existing.negative_marks,
      d.unanswered_marks ?? existing.unanswered_marks,
      JSON.stringify(nextSubjDist),
      JSON.stringify(nextFmtDist),
      d.allow_practice_mode !== undefined
        ? d.allow_practice_mode
          ? 1
          : 0
        : existing.allow_practice_mode,
      d.allow_strict_mode !== undefined
        ? d.allow_strict_mode
          ? 1
          : 0
        : existing.allow_strict_mode,
      d.randomize_questions !== undefined
        ? d.randomize_questions
          ? 1
          : 0
        : existing.randomize_questions,
      d.randomize_options !== undefined
        ? d.randomize_options
          ? 1
          : 0
        : existing.randomize_options,
      d.is_published !== undefined
        ? d.is_published
          ? 1
          : 0
        : existing.is_published,
      d.is_default !== undefined ? (d.is_default ? 1 : 0) : existing.is_default,
      id,
    )
    .run();

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: "exam_updated",
    entityType: "exam",
    entityId: id,
    details: { total_questions: nextTotal },
    ipHash: c.get("ipHash"),
  });

  return ok(c, { id, updated: true });
});

// --- Results ---
admin.get("/results", async (c) => {
  const { page, limit, offset } = getPagination(c.req.query("page"), c.req.query("limit"));
  const examId = c.req.query("exam_id");
  const mode = c.req.query("mode");
  const where = ["1=1"];
  const binds: unknown[] = [];

  if (examId) {
    where.push("r.exam_id = ?");
    binds.push(Number(examId));
  }
  if (mode === "practice" || mode === "strict") {
    where.push("r.mode = ?");
    binds.push(mode);
  }
  const whereSql = where.join(" AND ");

  const [countRow, rows] = await Promise.all([
    c.env.DB.prepare(`SELECT COUNT(*) AS total FROM results r WHERE ${whereSql}`)
      .bind(...binds)
      .first<{ total: number }>(),
    c.env.DB.prepare(
      `SELECT r.attempt_id, r.mode, r.total_questions, r.correct_count, r.incorrect_count,
              r.skipped_count, r.final_score, r.max_marks, r.percentage, r.accuracy,
              r.performance_level_mr, r.completed_at,
              u.id AS student_id, u.name AS student_name, u.email AS student_email,
              COALESCE(e.title_en, 'Practice Test') AS exam_title
       FROM results r
       JOIN users u ON u.id = r.user_id
       LEFT JOIN exams e ON e.id = r.exam_id
       WHERE ${whereSql}
       ORDER BY r.completed_at DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...binds, limit, offset)
      .all(),
  ]);

  return ok(c, {
    items: rows.results,
    pagination: {
      page,
      limit,
      total: countRow?.total ?? 0,
      totalPages: Math.max(1, Math.ceil((countRow?.total ?? 0) / limit)),
    },
  });
});

// --- Analytics ---
admin.get("/analytics", async (c) => {
  const db = c.env.DB;
  const [bySubject, byFormat, byDifficulty, scoreDist, recentTrend] = await Promise.all([
    db
      .prepare(
        `SELECT s.slug, s.name_mr, s.name_en,
                COUNT(DISTINCT CASE WHEN q.verification_status='verified' AND q.publication_status='published' THEN q.id END) AS published_count,
                COUNT(aa.id) AS total_answers,
                SUM(CASE WHEN aa.is_skipped=0 AND aa.is_correct=1 THEN 1 ELSE 0 END) AS correct_count,
                SUM(CASE WHEN aa.is_skipped=0 AND aa.is_correct=0 THEN 1 ELSE 0 END) AS incorrect_count
         FROM subjects s
         LEFT JOIN questions q ON q.subject_id = s.id
         LEFT JOIN attempt_answers aa ON aa.question_id = q.id
         WHERE s.is_archived = 0
         GROUP BY s.id
         ORDER BY s.display_order`,
      )
      .all<Record<string, unknown>>(),
    db
      .prepare(
        `SELECT q.question_format,
                COUNT(DISTINCT CASE WHEN q.verification_status='verified' AND q.publication_status='published' THEN q.id END) AS published_count,
                COUNT(aa.id) AS total_answers,
                SUM(CASE WHEN aa.is_skipped=0 AND aa.is_correct=1 THEN 1 ELSE 0 END) AS correct_count
         FROM questions q
         LEFT JOIN attempt_answers aa ON aa.question_id = q.id
         GROUP BY q.question_format`,
      )
      .all<Record<string, unknown>>(),
    db
      .prepare(
        `SELECT difficulty, COUNT(*) AS count
         FROM questions
         WHERE publication_status != 'archived'
         GROUP BY difficulty`,
      )
      .all(),
    db
      .prepare(
        `SELECT
           SUM(CASE WHEN percentage >= 90 THEN 1 ELSE 0 END) AS band_90_100,
           SUM(CASE WHEN percentage >= 75 AND percentage < 90 THEN 1 ELSE 0 END) AS band_75_89,
           SUM(CASE WHEN percentage >= 60 AND percentage < 75 THEN 1 ELSE 0 END) AS band_60_74,
           SUM(CASE WHEN percentage >= 40 AND percentage < 60 THEN 1 ELSE 0 END) AS band_40_59,
           SUM(CASE WHEN percentage < 40 THEN 1 ELSE 0 END) AS band_0_39
         FROM results`,
      )
      .first(),
    db
      .prepare(
        `SELECT substr(completed_at, 1, 10) AS day,
                COUNT(*) AS attempts,
                ROUND(AVG(percentage), 2) AS avg_percentage
         FROM results
         GROUP BY substr(completed_at, 1, 10)
         ORDER BY day ASC
         LIMIT 30`,
      )
      .all(),
  ]);

  return ok(c, {
    bySubject: bySubject.results.map((r) => {
      const att = Number(r.correct_count ?? 0) + Number(r.incorrect_count ?? 0);
      return {
        ...r,
        accuracy:
          att > 0 ? Math.round((Number(r.correct_count ?? 0) / att) * 10000) / 100 : 0,
      };
    }),
    byFormat: byFormat.results,
    byDifficulty: byDifficulty.results,
    scoreDistribution: scoreDist,
    dailyTrend: recentTrend.results,
  });
});

// --- Settings ---
admin.get("/settings", async (c) => {
  const map = await loadSettingsMap(c.env.DB);
  return ok(c, map);
});

admin.patch("/settings", async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = updateSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid settings object.");
  }

  const allowedKeys = new Set([
    "default_total_questions",
    "default_time_per_question_seconds",
    "default_positive_marks",
    "default_negative_marks",
    "default_unanswered_marks",
    "default_subject_distribution",
    "default_format_distribution",
    "allow_practice_mode",
    "allow_strict_mode",
    "randomize_questions",
    "randomize_options",
    "warning_seconds_orange",
    "warning_seconds_red",
    "allow_sound_default",
    "platform_name_mr",
    "platform_name_en",
  ]);

  const entries = Object.entries(parsed.data).filter(([k]) => allowedKeys.has(k));
  if (entries.length === 0) {
    throw new AppError(400, "NO_VALID_SETTINGS", "No valid setting keys provided.");
  }

  // Validate distributions if updated together
  const current = await loadSettingsMap(c.env.DB);
  const merged = { ...current, ...Object.fromEntries(entries) };
  if (
    parsed.data.default_total_questions !== undefined ||
    parsed.data.default_subject_distribution !== undefined ||
    parsed.data.default_format_distribution !== undefined
  ) {
    validateDistributionsMatchTotal(
      Number(merged.default_total_questions),
      merged.default_subject_distribution as Record<string, number>,
      merged.default_format_distribution as Record<string, number>,
    );
  }

  const stmts = entries.map(([key, value]) =>
    c.env.DB.prepare(
      `INSERT INTO settings (key, value_json, updated_by, updated_at)
       VALUES (?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
       ON CONFLICT(key) DO UPDATE SET
         value_json = excluded.value_json,
         updated_by = excluded.updated_by,
         updated_at = excluded.updated_at`,
    ).bind(key, JSON.stringify(value), user.id),
  );
  await c.env.DB.batch(stmts);

  await writeAuditLog(c.env.DB, {
    actorUserId: user.id,
    actorEmail: user.email,
    action: "settings_updated",
    entityType: "settings",
    details: { keys: entries.map(([k]) => k) },
    ipHash: c.get("ipHash"),
  });

  return ok(c, await loadSettingsMap(c.env.DB));
});

// --- Audit Logs ---
admin.get("/audit-logs", async (c) => {
  const { page, limit, offset } = getPagination(c.req.query("page"), c.req.query("limit"), 100);
  const action = c.req.query("action")?.trim();
  const where = action ? "WHERE action LIKE ?" : "";
  const binds = action ? [`%${action}%`] : [];

  const [countRow, rows] = await Promise.all([
    c.env.DB.prepare(`SELECT COUNT(*) AS total FROM audit_logs ${where}`)
      .bind(...binds)
      .first<{ total: number }>(),
    c.env.DB.prepare(
      `SELECT id, actor_user_id, actor_email, action, entity_type, entity_id, details_json, created_at
       FROM audit_logs
       ${where}
       ORDER BY id DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(...binds, limit, offset)
      .all<Record<string, unknown>>(),
  ]);

  return ok(c, {
    items: rows.results.map((r) => ({
      ...r,
      details: JSON.parse(String(r.details_json || "{}")),
    })),
    pagination: {
      page,
      limit,
      total: countRow?.total ?? 0,
      totalPages: Math.max(1, Math.ceil((countRow?.total ?? 0) / limit)),
    },
  });
});

export default admin;
