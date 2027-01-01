import { Hono } from "hono";
import type { AppVariables, Env } from "../types";
import { requireAuth, requireRole } from "../middleware/security";
import { bookmarkSchema, updateProfileSchema } from "../validators";
import { fail, getPagination, ok } from "../utils/response";
import { sanitizeUser } from "../services/auth";

const student = new Hono<{ Bindings: Env; Variables: AppVariables }>();

student.use("*", requireAuth, requireRole("student"));

student.get("/dashboard", async (c) => {
  const user = c.get("user");
  const db = c.env.DB;

  const [
    activeAttempt,
    statsRow,
    recentResults,
    examsRes,
    subjectsRes,
    incorrectCountRow,
    bookmarkCountRow,
  ] = await Promise.all([
    db
      .prepare(
        `SELECT id, exam_id, attempt_type, mode, status, current_question_order,
                total_questions, started_at, paused_at, config_snapshot_json
         FROM test_attempts
         WHERE user_id = ? AND status IN ('in_progress', 'paused')
         ORDER BY started_at DESC
         LIMIT 1`,
      )
      .bind(user.id)
      .first<Record<string, unknown>>(),
    db
      .prepare(
        `SELECT
           COUNT(*) AS completed_tests,
           ROUND(COALESCE(AVG(percentage), 0), 2) AS avg_percentage,
           ROUND(COALESCE(MAX(percentage), 0), 2) AS best_percentage,
           ROUND(COALESCE(AVG(accuracy), 0), 2) AS avg_accuracy,
           COALESCE(SUM(correct_count), 0) AS total_correct,
           COALESCE(SUM(incorrect_count), 0) AS total_incorrect
         FROM results
         WHERE user_id = ?`,
      )
      .bind(user.id)
      .first<Record<string, unknown>>(),
    db
      .prepare(
        `SELECT r.attempt_id, r.mode, r.total_questions, r.correct_count, r.incorrect_count,
                r.skipped_count, r.final_score, r.max_marks, r.percentage, r.accuracy,
                r.performance_level_mr, r.completed_at,
                COALESCE(e.title_mr, 'सराव परीक्षा') AS exam_title_mr
         FROM results r
         LEFT JOIN exams e ON e.id = r.exam_id
         WHERE r.user_id = ?
         ORDER BY r.completed_at DESC
         LIMIT 5`,
      )
      .bind(user.id)
      .all<Record<string, unknown>>(),
    db
      .prepare(
        `SELECT id, slug, title_mr, title_en, description_mr, exam_type,
                total_questions, time_per_question_seconds, positive_marks, negative_marks,
                allow_practice_mode, allow_strict_mode, is_default,
                subject_distribution_json, format_distribution_json
         FROM exams
         WHERE is_published = 1
         ORDER BY is_default DESC, id ASC`,
      )
      .all<Record<string, unknown>>(),
    db
      .prepare(
        `SELECT s.id, s.slug, s.name_mr, s.name_en, s.description_mr,
                COUNT(DISTINCT CASE WHEN q.verification_status='verified' AND q.publication_status='published' THEN q.id END) AS published_questions
         FROM subjects s
         LEFT JOIN questions q ON q.subject_id = s.id
         WHERE s.is_archived = 0
         GROUP BY s.id
         ORDER BY s.display_order ASC`,
      )
      .all<Record<string, unknown>>(),
    db
      .prepare(
        `SELECT COUNT(DISTINCT aa.question_id) AS cnt
         FROM attempt_answers aa
         JOIN test_attempts ta ON ta.id = aa.attempt_id
         JOIN questions q ON q.id = aa.question_id
         WHERE ta.user_id = ? AND aa.is_skipped = 0 AND aa.is_correct = 0
           AND q.verification_status = 'verified' AND q.publication_status = 'published'`,
      )
      .bind(user.id)
      .first<{ cnt: number }>(),
    db
      .prepare("SELECT COUNT(*) AS cnt FROM bookmarks WHERE user_id = ?")
      .bind(user.id)
      .first<{ cnt: number }>(),
  ]);

  // Aggregate subject-wise progress from student's results
  const subjectAgg = new Map<
    string,
    { slug: string; nameMr: string; total: number; correct: number; score: number; maxMarks: number }
  >();
  const allResults = await db
    .prepare("SELECT subject_breakdown_json FROM results WHERE user_id = ? ORDER BY completed_at DESC LIMIT 30")
    .bind(user.id)
    .all<{ subject_breakdown_json: string }>();

  for (const r of allResults.results) {
    try {
      const list = JSON.parse(r.subject_breakdown_json) as Array<{
        subjectSlug: string;
        nameMr: string;
        total: number;
        correct: number;
        score: number;
        maxMarks: number;
      }>;
      for (const item of list) {
        if (!subjectAgg.has(item.subjectSlug)) {
          subjectAgg.set(item.subjectSlug, {
            slug: item.subjectSlug,
            nameMr: item.nameMr,
            total: 0,
            correct: 0,
            score: 0,
            maxMarks: 0,
          });
        }
        const entry = subjectAgg.get(item.subjectSlug)!;
        entry.total += item.total;
        entry.correct += item.correct;
        entry.score += item.score;
        entry.maxMarks += item.maxMarks;
      }
    } catch {
      // ignore malformed historical row
    }
  }

  const subjectProgress = Array.from(subjectAgg.values()).map((s) => ({
    ...s,
    percentage: s.maxMarks > 0 ? Math.round((s.score / s.maxMarks) * 10000) / 100 : 0,
    accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 10000) / 100 : 0,
  }));

  return ok(c, {
    user: sanitizeUser(user),
    stats: {
      ...statsRow,
      incorrect_questions_count: incorrectCountRow?.cnt ?? 0,
      bookmarks_count: bookmarkCountRow?.cnt ?? 0,
    },
    activeAttempt: activeAttempt
      ? {
          id: activeAttempt.id,
          examId: activeAttempt.exam_id,
          attemptType: activeAttempt.attempt_type,
          mode: activeAttempt.mode,
          status: activeAttempt.status,
          currentQuestionOrder: activeAttempt.current_question_order,
          totalQuestions: activeAttempt.total_questions,
          startedAt: activeAttempt.started_at,
          pausedAt: activeAttempt.paused_at,
        }
      : null,
    recentResults: recentResults.results,
    availableExams: examsRes.results.map((e) => ({
      ...e,
      allow_practice_mode: Number(e.allow_practice_mode) === 1,
      allow_strict_mode: Number(e.allow_strict_mode) === 1,
      is_default: Number(e.is_default) === 1,
      subject_distribution: JSON.parse(String(e.subject_distribution_json)),
      format_distribution: JSON.parse(String(e.format_distribution_json)),
    })),
    subjects: subjectsRes.results,
    subjectProgress,
  });
});

student.get("/profile", async (c) => {
  return ok(c, { user: sanitizeUser(c.get("user")) });
});

student.patch("/profile", async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid profile update.",
    );
  }

  const nextName = parsed.data.name ?? user.name;
  const nextPhone =
    parsed.data.phone === undefined ? user.phone : parsed.data.phone;
  const nextLang = parsed.data.preferred_language ?? user.preferred_language;

  const updated = await c.env.DB.prepare(
    `UPDATE users
     SET name = ?, phone = ?, preferred_language = ?,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     WHERE id = ?
     RETURNING id, name, email, phone, role, account_status, preferred_language, created_at, updated_at`,
  )
    .bind(nextName, nextPhone, nextLang, user.id)
    .first<Record<string, unknown>>();

  return ok(c, { user: updated });
});

student.get("/exams", async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT id, slug, title_mr, title_en, description_mr, exam_type,
            total_questions, time_per_question_seconds, positive_marks, negative_marks,
            unanswered_marks, allow_practice_mode, allow_strict_mode, is_default,
            subject_distribution_json, format_distribution_json
     FROM exams
     WHERE is_published = 1
     ORDER BY is_default DESC, id ASC`,
  ).all<Record<string, unknown>>();

  return ok(
    c,
    results.map((e) => ({
      ...e,
      allow_practice_mode: Number(e.allow_practice_mode) === 1,
      allow_strict_mode: Number(e.allow_strict_mode) === 1,
      is_default: Number(e.is_default) === 1,
      subject_distribution: JSON.parse(String(e.subject_distribution_json)),
      format_distribution: JSON.parse(String(e.format_distribution_json)),
    })),
  );
});

student.get("/history", async (c) => {
  const user = c.get("user");
  const { page, limit, offset } = getPagination(
    c.req.query("page"),
    c.req.query("limit"),
  );

  const [countRow, rows] = await Promise.all([
    c.env.DB.prepare("SELECT COUNT(*) AS total FROM results WHERE user_id = ?")
      .bind(user.id)
      .first<{ total: number }>(),
    c.env.DB.prepare(
      `SELECT r.attempt_id, r.mode, r.total_questions, r.correct_count, r.incorrect_count,
              r.skipped_count, r.attempted_count, r.positive_marks, r.negative_marks,
              r.final_score, r.max_marks, r.percentage, r.accuracy, r.active_time_ms,
              r.performance_level_mr, r.completed_at, ta.attempt_type,
              COALESCE(e.title_mr, 'सराव परीक्षा') AS exam_title_mr
       FROM results r
       JOIN test_attempts ta ON ta.id = r.attempt_id
       LEFT JOIN exams e ON e.id = r.exam_id
       WHERE r.user_id = ?
       ORDER BY r.completed_at DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(user.id, limit, offset)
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

student.get("/performance", async (c) => {
  const user = c.get("user");
  const { results } = await c.env.DB.prepare(
    `SELECT attempt_id, mode, final_score, max_marks, percentage, accuracy,
            correct_count, incorrect_count, skipped_count, completed_at,
            subject_breakdown_json, format_breakdown_json
     FROM results
     WHERE user_id = ?
     ORDER BY completed_at ASC
     LIMIT 50`,
  )
    .bind(user.id)
    .all<{
      attempt_id: string;
      mode: string;
      final_score: number;
      max_marks: number;
      percentage: number;
      accuracy: number;
      correct_count: number;
      incorrect_count: number;
      skipped_count: number;
      completed_at: string;
      subject_breakdown_json: string;
      format_breakdown_json: string;
    }>();

  const subjectMap = new Map<
    string,
    { subjectSlug: string; nameMr: string; total: number; correct: number; incorrect: number; skipped: number; score: number; maxMarks: number }
  >();
  const formatMap = new Map<
    string,
    { format: string; labelMr: string; total: number; correct: number; incorrect: number; skipped: number }
  >();

  for (const r of results) {
    for (const s of JSON.parse(r.subject_breakdown_json) as Array<{
      subjectSlug: string;
      nameMr: string;
      total: number;
      correct: number;
      incorrect: number;
      skipped: number;
      score: number;
      maxMarks: number;
    }>) {
      if (!subjectMap.has(s.subjectSlug)) {
        subjectMap.set(s.subjectSlug, {
          subjectSlug: s.subjectSlug,
          nameMr: s.nameMr,
          total: 0,
          correct: 0,
          incorrect: 0,
          skipped: 0,
          score: 0,
          maxMarks: 0,
        });
      }
      const cur = subjectMap.get(s.subjectSlug)!;
      cur.total += s.total;
      cur.correct += s.correct;
      cur.incorrect += s.incorrect;
      cur.skipped += s.skipped;
      cur.score += s.score;
      cur.maxMarks += s.maxMarks;
    }

    for (const f of JSON.parse(r.format_breakdown_json) as Array<{
      format: string;
      labelMr: string;
      total: number;
      correct: number;
      incorrect: number;
      skipped: number;
    }>) {
      if (!formatMap.has(f.format)) {
        formatMap.set(f.format, {
          format: f.format,
          labelMr: f.labelMr,
          total: 0,
          correct: 0,
          incorrect: 0,
          skipped: 0,
        });
      }
      const cur = formatMap.get(f.format)!;
      cur.total += f.total;
      cur.correct += f.correct;
      cur.incorrect += f.incorrect;
      cur.skipped += f.skipped;
    }
  }

  return ok(c, {
    trend: results.map((r, idx) => ({
      index: idx + 1,
      attemptId: r.attempt_id,
      mode: r.mode,
      score: r.final_score,
      maxMarks: r.max_marks,
      percentage: r.percentage,
      accuracy: r.accuracy,
      completedAt: r.completed_at,
    })),
    subjects: Array.from(subjectMap.values()).map((s) => {
      const attempted = s.correct + s.incorrect;
      return {
        ...s,
        score: Math.round(s.score * 100) / 100,
        percentage: s.maxMarks > 0 ? Math.round((s.score / s.maxMarks) * 10000) / 100 : 0,
        accuracy: attempted > 0 ? Math.round((s.correct / attempted) * 10000) / 100 : 0,
      };
    }),
    formats: Array.from(formatMap.values()).map((f) => {
      const attempted = f.correct + f.incorrect;
      return {
        ...f,
        accuracy: attempted > 0 ? Math.round((f.correct / attempted) * 10000) / 100 : 0,
      };
    }),
  });
});

student.get("/bookmarks", async (c) => {
  const user = c.get("user");
  const { results } = await c.env.DB.prepare(
    `SELECT b.id, b.question_id, b.note, b.created_at,
            q.question_format, q.difficulty,
            s.name_mr AS subject_name_mr, s.slug AS subject_slug,
            t.name_mr AS topic_name_mr,
            qv.question_text_mr, qv.option_a, qv.option_b, qv.option_c, qv.option_d,
            qv.correct_option, qv.explanation_mr, qv.source_reference
     FROM bookmarks b
     JOIN questions q ON q.id = b.question_id
     JOIN subjects s ON s.id = q.subject_id
     JOIN topics t ON t.id = q.topic_id
     JOIN question_versions qv ON qv.id = q.current_version_id
     WHERE b.user_id = ?
     ORDER BY b.created_at DESC
     LIMIT 200`,
  )
    .bind(user.id)
    .all<Record<string, unknown>>();

  return ok(c, results);
});

student.post("/bookmarks", async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = bookmarkSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid bookmark request.");
  }

  const question = await c.env.DB.prepare(
    "SELECT id FROM questions WHERE id = ? AND publication_status = 'published' AND verification_status = 'verified'",
  )
    .bind(parsed.data.questionId)
    .first();
  if (!question) {
    return fail(c, 404, "QUESTION_NOT_FOUND", "प्रश्न आढळला नाही.");
  }

  await c.env.DB.prepare(
    `INSERT INTO bookmarks (user_id, question_id, note)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id, question_id) DO UPDATE SET note = excluded.note`,
  )
    .bind(user.id, parsed.data.questionId, parsed.data.note)
    .run();

  const saved = await c.env.DB.prepare(
    "SELECT id, question_id, note, created_at FROM bookmarks WHERE user_id = ? AND question_id = ?",
  )
    .bind(user.id, parsed.data.questionId)
    .first();

  return ok(c, saved, 201);
});

student.delete("/bookmarks/:id", async (c) => {
  const user = c.get("user");
  const rawId = Number.parseInt(c.req.param("id"), 10);
  if (!Number.isFinite(rawId)) {
    return fail(c, 400, "INVALID_ID", "Invalid bookmark id.");
  }

  // Delete strictly owned bookmark (supports id or question_id fallback check safely scoped by user_id)
  await c.env.DB.prepare(
    "DELETE FROM bookmarks WHERE user_id = ? AND (id = ? OR question_id = ?)",
  )
    .bind(user.id, rawId, rawId)
    .run();

  return ok(c, { deleted: true });
});

student.get("/incorrect-questions", async (c) => {
  const user = c.get("user");
  const { results } = await c.env.DB.prepare(
    `SELECT DISTINCT q.id AS question_id, s.name_mr AS subject_name_mr,
            s.slug AS subject_slug, t.name_mr AS topic_name_mr,
            q.question_format, q.difficulty,
            qv.question_text_mr, qv.option_a, qv.option_b, qv.option_c, qv.option_d,
            qv.correct_option, qv.explanation_mr, qv.source_reference
     FROM attempt_answers aa
     JOIN test_attempts ta ON ta.id = aa.attempt_id
     JOIN questions q ON q.id = aa.question_id
     JOIN subjects s ON s.id = q.subject_id
     JOIN topics t ON t.id = q.topic_id
     JOIN question_versions qv ON qv.id = q.current_version_id
     WHERE ta.user_id = ? AND aa.is_skipped = 0 AND aa.is_correct = 0
       AND q.verification_status = 'verified' AND q.publication_status = 'published'
     ORDER BY aa.answered_at DESC
     LIMIT 100`,
  )
    .bind(user.id)
    .all<Record<string, unknown>>();

  return ok(c, results);
});

export default student;
