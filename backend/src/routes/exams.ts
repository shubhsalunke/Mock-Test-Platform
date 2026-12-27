import { Hono } from "hono";
import type {
  AppVariables,
  Env,
  ExamConfigSnapshot,
  OptionKey,
  QuestionFormat,
} from "../types";
import {
  DIFFICULTY_LABELS_MR,
  FORMAT_LABELS_MR,
  OPTION_KEYS,
} from "../config/constants";
import { requireAuth, requireRole } from "../middleware/security";
import { answerQuestionSchema, startTestSchema } from "../validators";
import { AppError, fail, ok } from "../utils/response";
import { randomUuid, secureShuffle } from "../utils/crypto";
import {
  type CandidateQuestion,
  selectConstrainedQuestions,
  type SelectedQuestionAssignment,
} from "../utils/questionSelector";
import {
  activateQuestionAtOrder,
  buildConfigFromExamRow,
  expireTimedOutQuestionIfNeeded,
  finalizeAttempt,
  mapDisplayOptions,
} from "../services/exams";
import { calculateMarksForAnswer, round2 } from "../services/scoring";

const tests = new Hono<{ Bindings: Env; Variables: AppVariables }>();

tests.use("*", requireAuth);

async function loadOwnedAttempt(
  db: D1Database,
  attemptId: string,
  userId: number,
  allowAdmin = false,
  role?: string,
) {
  const attempt = await db
    .prepare("SELECT * FROM test_attempts WHERE id = ?")
    .bind(attemptId)
    .first<{
      id: string;
      user_id: number;
      exam_id: number | null;
      attempt_type: ExamConfigSnapshot["attemptType"];
      mode: "practice" | "strict";
      status: "in_progress" | "paused" | "completed" | "abandoned";
      config_snapshot_json: string;
      current_question_order: number;
      total_questions: number;
      paused_at: number | null;
      started_at: number;
      completed_at: number | null;
      active_time_ms: number;
    }>();

  if (!attempt) {
    throw new AppError(404, "ATTEMPT_NOT_FOUND", "परीक्षा प्रयत्न आढळला नाही.");
  }
  if (attempt.user_id !== userId && !(allowAdmin && role === "admin")) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "या परीक्षेमध्ये प्रवेश करण्याची परवानगी नाही.",
    );
  }
  return {
    attempt,
    config: JSON.parse(attempt.config_snapshot_json) as ExamConfigSnapshot,
  };
}

async function createAttemptInternal(
  db: D1Database,
  userId: number,
  input: {
    examId?: number;
    mode: "practice" | "strict";
    attemptType: ExamConfigSnapshot["attemptType"];
    subjectSlug?: string;
    questionCount?: number;
    allowReuseAttempted: boolean;
    confirmReplaceActive: boolean;
  },
) {
  // Check existing active attempt
  const existingActive = await db
    .prepare(
      `SELECT id, mode, status, current_question_order, total_questions, started_at
       FROM test_attempts
       WHERE user_id = ? AND status IN ('in_progress', 'paused')
       ORDER BY started_at DESC
       LIMIT 1`,
    )
    .bind(userId)
    .first<Record<string, unknown>>();

  if (existingActive && !input.confirmReplaceActive) {
    return {
      status: 409 as const,
      payload: {
        ok: false,
        error: {
          code: "ACTIVE_ATTEMPT_EXISTS",
          message:
            "तुमची एक परीक्षा सध्या सुरू आहे. नवीन परीक्षा सुरू केल्यास सध्याची परीक्षा रद्द (abandoned) होईल.",
          details: { activeAttempt: existingActive },
        },
      },
    };
  }

  let config = await buildConfigFromExamRow(
    db,
    input.examId ?? null,
    input.mode,
    input.attemptType,
  );

  let selected: SelectedQuestionAssignment[] = [];
  let reusedCount = 0;

  if (input.attemptType === "full_mock" || input.attemptType === "refresh") {
    const { results: candidateRows } = await db
      .prepare(
        `SELECT
           q.id,
           q.current_version_id,
           q.subject_id,
           s.slug AS subject_slug,
           q.question_format,
           q.difficulty,
           qv.correct_option,
           CASE WHEN EXISTS (
             SELECT 1 FROM attempt_questions aq
             JOIN test_attempts ta ON ta.id = aq.attempt_id
             WHERE ta.user_id = ? AND aq.question_id = q.id
           ) THEN 1 ELSE 0 END AS was_attempted
         FROM questions q
         JOIN subjects s ON s.id = q.subject_id
         JOIN question_versions qv ON qv.id = q.current_version_id
         WHERE q.verification_status = 'verified'
           AND q.publication_status = 'published'
           AND s.is_archived = 0`,
      )
      .bind(userId)
      .all<
        Omit<CandidateQuestion, "was_attempted"> & { was_attempted: number }
      >();

    const candidates: CandidateQuestion[] = candidateRows.map((r) => ({
      ...r,
      was_attempted: r.was_attempted === 1,
    }));

    const result = selectConstrainedQuestions(candidates, {
      subjectDistribution: config.subjectDistribution,
      formatDistribution: config.formatDistribution,
      allowReuseAttempted: input.allowReuseAttempted,
      randomizeQuestions: config.randomizeQuestions,
      randomizeOptions: config.randomizeOptions,
    });

    if (!result.ok) {
      return {
        status: 409 as const,
        payload: {
          ok: false,
          error: {
            code: "INSUFFICIENT_QUESTIONS",
            message: result.shortage.canReuseAttempted
              ? "नवीन न सोडवलेल्या प्रश्नांची संख्या अपुरी आहे. पूर्वी सोडवलेल्या प्रश्नांचा पुन्हा वापर करून तुम्ही परीक्षा सुरू करू शकता."
              : "सध्याच्या प्रश्नसंचातील प्रश्न निवडलेल्या विषय व प्रश्नप्रकार वितरणानुसार अपुरे आहेत.",
            details: result.shortage,
          },
        },
      };
    }

    selected = result.selected;
    reusedCount = result.reusedCount;
  } else {
    // Subject practice, incorrect practice, or bookmarked practice
    let poolRows: Array<Omit<CandidateQuestion, "was_attempted">> = [];
    const desiredCount = Math.min(50, Math.max(1, input.questionCount ?? 15));

    if (input.attemptType === "subject_practice") {
      if (!input.subjectSlug) {
        throw new AppError(
          400,
          "SUBJECT_REQUIRED",
          "कृपया सरावासाठी विषय निवडा.",
        );
      }
      const subj = await db
        .prepare("SELECT id, name_mr, name_en FROM subjects WHERE slug = ? AND is_archived = 0")
        .bind(input.subjectSlug)
        .first<{ id: number; name_mr: string; name_en: string }>();
      if (!subj) {
        throw new AppError(404, "SUBJECT_NOT_FOUND", "विषय आढळला नाही.");
      }
      const res = await db
        .prepare(
          `SELECT q.id, q.current_version_id, q.subject_id, s.slug AS subject_slug,
                  q.question_format, q.difficulty, qv.correct_option
           FROM questions q
           JOIN subjects s ON s.id = q.subject_id
           JOIN question_versions qv ON qv.id = q.current_version_id
           WHERE s.slug = ?
             AND q.verification_status = 'verified'
             AND q.publication_status = 'published'`,
        )
        .bind(input.subjectSlug)
        .all<Omit<CandidateQuestion, "was_attempted">>();
      poolRows = res.results;
      config = {
        ...config,
        examTitleMr: `${subj.name_mr} — विषयानुसार सराव`,
        examTitleEn: `${subj.name_en} — Subject Practice`,
        subjectDistribution: { [input.subjectSlug]: Math.min(desiredCount, poolRows.length) },
        formatDistribution: {},
      };
    } else if (input.attemptType === "incorrect_practice") {
      const res = await db
        .prepare(
          `SELECT DISTINCT q.id, q.current_version_id, q.subject_id, s.slug AS subject_slug,
                  q.question_format, q.difficulty, qv.correct_option
           FROM attempt_answers aa
           JOIN test_attempts ta ON ta.id = aa.attempt_id
           JOIN questions q ON q.id = aa.question_id
           JOIN subjects s ON s.id = q.subject_id
           JOIN question_versions qv ON qv.id = q.current_version_id
           WHERE ta.user_id = ? AND aa.is_skipped = 0 AND aa.is_correct = 0
             AND q.verification_status = 'verified'
             AND q.publication_status = 'published'
           LIMIT ?`,
        )
        .bind(userId, desiredCount)
        .all<Omit<CandidateQuestion, "was_attempted">>();
      poolRows = res.results;
      config = {
        ...config,
        examTitleMr: "चुकीच्या प्रश्नांचा सराव",
        examTitleEn: "Incorrect Questions Practice",
        subjectDistribution: {},
        formatDistribution: {},
      };
    } else if (input.attemptType === "bookmarked_practice") {
      const res = await db
        .prepare(
          `SELECT q.id, q.current_version_id, q.subject_id, s.slug AS subject_slug,
                  q.question_format, q.difficulty, qv.correct_option
           FROM bookmarks b
           JOIN questions q ON q.id = b.question_id
           JOIN subjects s ON s.id = q.subject_id
           JOIN question_versions qv ON qv.id = q.current_version_id
           WHERE b.user_id = ?
             AND q.verification_status = 'verified'
             AND q.publication_status = 'published'
           LIMIT ?`,
        )
        .bind(userId, desiredCount)
        .all<Omit<CandidateQuestion, "was_attempted">>();
      poolRows = res.results;
      config = {
        ...config,
        examTitleMr: "जतन केलेल्या प्रश्नांचा सराव",
        examTitleEn: "Bookmarked Questions Practice",
        subjectDistribution: {},
        formatDistribution: {},
      };
    }

    if (poolRows.length === 0) {
      throw new AppError(
        409,
        "NO_PRACTICE_QUESTIONS",
        input.attemptType === "incorrect_practice"
          ? "सध्या सरावासाठी कोणतेही चुकीचे प्रश्न उपलब्ध नाहीत."
          : input.attemptType === "bookmarked_practice"
            ? "सध्या कोणतेही जतन केलेले प्रश्न उपलब्ध नाहीत."
            : "या विषयासाठी पुरेसे प्रकाशित प्रश्न उपलब्ध नाहीत.",
      );
    }

    const picked = secureShuffle(poolRows).slice(0, desiredCount);
    config.totalQuestions = picked.length;
    selected = picked.map((q, idx) => {
      const optionOrder: OptionKey[] = config.randomizeOptions
        ? secureShuffle([...OPTION_KEYS])
        : [...OPTION_KEYS];
      const correctOptionDisplay = OPTION_KEYS[optionOrder.indexOf(q.correct_option)];
      return {
        question: { ...q, was_attempted: true },
        questionOrder: idx + 1,
        optionOrder,
        correctOptionDisplay,
      };
    });
  }

  // Replace existing active attempt if confirmed
  const nowMs = Date.now();
  const attemptId = randomUuid();
  const stmts: D1PreparedStatement[] = [];

  if (existingActive) {
    stmts.push(
      db
        .prepare(
          `UPDATE test_attempts
           SET status = 'abandoned',
               paused_at = NULL,
               updated_at = ?
           WHERE user_id = ? AND status IN ('in_progress', 'paused')`,
        )
        .bind(new Date(nowMs).toISOString(), userId),
    );
  }

  stmts.push(
    db
      .prepare(
        `INSERT INTO test_attempts (
           id, user_id, exam_id, attempt_type, mode, status,
           config_snapshot_json, current_question_order, total_questions,
           started_at, active_time_ms
         ) VALUES (?, ?, ?, ?, ?, 'in_progress', ?, 1, ?, ?, 0)`,
      )
      .bind(
        attemptId,
        userId,
        config.examId,
        input.attemptType,
        config.mode,
        JSON.stringify(config),
        selected.length,
        nowMs,
      ),
  );

  for (const item of selected) {
    const isFirst = item.questionOrder === 1;
    const deadlineAt = isFirst
      ? nowMs + config.timePerQuestionSeconds * 1000
      : null;
    stmts.push(
      db
        .prepare(
          `INSERT INTO attempt_questions (
             attempt_id, question_id, question_version_id, subject_id,
             question_format, difficulty, question_order, option_order_json,
             correct_option_display, status, started_at, deadline_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          attemptId,
          item.question.id,
          item.question.current_version_id,
          item.question.subject_id,
          item.question.question_format,
          item.question.difficulty,
          item.questionOrder,
          JSON.stringify(item.optionOrder),
          item.correctOptionDisplay,
          isFirst ? "active" : "pending",
          isFirst ? nowMs : null,
          deadlineAt,
        ),
    );
  }

  // Execute in chunks of 45 statements to stay well inside D1 batch limits
  const chunkSize = 45;
  for (let i = 0; i < stmts.length; i += chunkSize) {
    await db.batch(stmts.slice(i, i + chunkSize));
  }

  return {
    status: 201 as const,
    payload: {
      ok: true,
      data: {
        attemptId,
        mode: config.mode,
        attemptType: input.attemptType,
        totalQuestions: selected.length,
        timePerQuestionSeconds: config.timePerQuestionSeconds,
        reusedCount,
        serverNow: nowMs,
      },
    },
  };
}

tests.post("/start", requireRole("student"), async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = startTestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid test start options.",
    );
  }

  const res = await createAttemptInternal(c.env.DB, user.id, parsed.data);
  return c.json(res.payload, res.status);
});

tests.post("/refresh", requireRole("student"), async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const parsed = startTestSchema.safeParse({
    ...(body && typeof body === "object" ? body : {}),
    attemptType: "refresh",
  });
  if (!parsed.success) {
    return fail(
      c,
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid refresh options.",
    );
  }

  const res = await createAttemptInternal(c.env.DB, user.id, parsed.data);
  return c.json(res.payload, res.status);
});

async function buildAttemptSnapshotResponse(
  db: D1Database,
  attemptId: string,
  userId: number,
  role: string,
) {
  const nowMs = Date.now();
  const { attempt, config } = await loadOwnedAttempt(
    db,
    attemptId,
    userId,
    true,
    role,
  );

  // Enforce server-side timeout on active question when not paused
  if (attempt.status === "in_progress") {
    const expired = await expireTimedOutQuestionIfNeeded(
      db,
      attemptId,
      config,
      nowMs,
    );
    // In strict mode, automatically move to next question or finish after timeout
    if (expired.expiredQuestionId && attempt.mode === "strict") {
      const nextOrder = (expired.activeQuestionOrder ?? attempt.current_question_order) + 1;
      if (nextOrder <= attempt.total_questions) {
        await activateQuestionAtOrder(db, attemptId, nextOrder, config, nowMs);
      } else {
        await finalizeAttempt(db, attemptId, nowMs);
      }
    }
  }

  // Reload fresh attempt status after potential auto-timeout/finalize
  const refreshed = await db
    .prepare(
      `SELECT id, exam_id, attempt_type, mode, status, current_question_order,
              total_questions, paused_at, started_at, completed_at, active_time_ms
       FROM test_attempts
       WHERE id = ?`,
    )
    .bind(attemptId)
    .first<{
      id: string;
      exam_id: number | null;
      attempt_type: string;
      mode: "practice" | "strict";
      status: string;
      current_question_order: number;
      total_questions: number;
      paused_at: number | null;
      started_at: number;
      completed_at: number | null;
      active_time_ms: number;
    }>();

  const status = refreshed!.status;
  const currentOrder = refreshed!.current_question_order;

  const { results: paletteRows } = await db
    .prepare(
      `SELECT aq.id, aq.question_order, aq.status, aa.is_correct, aa.is_skipped, aa.marks_awarded
       FROM attempt_questions aq
       LEFT JOIN attempt_answers aa ON aa.attempt_question_id = aq.id
       WHERE aq.attempt_id = ?
       ORDER BY aq.question_order ASC`,
    )
    .bind(attemptId)
    .all<{
      id: number;
      question_order: number;
      status: string;
      is_correct: number | null;
      is_skipped: number | null;
      marks_awarded: number | null;
    }>();

  const isStrictActive =
    attempt.mode === "strict" && status !== "completed";

  const palette = paletteRows.map((p) => {
    if (isStrictActive) {
      return {
        questionOrder: p.question_order,
        status:
          p.status === "answered"
            ? "answered"
            : p.status === "timeout" || p.status === "skipped"
              ? "skipped"
              : p.status === "active"
                ? "active"
                : "pending",
      };
    }
    return {
      questionOrder: p.question_order,
      status: p.status,
      isCorrect: p.is_correct === null ? null : p.is_correct === 1,
      isSkipped: p.is_skipped === 1,
    };
  });

  // Live counters (strict mode hides correctness & score!)
  const answeredCount = paletteRows.filter((p) => p.status === "answered").length;
  const skippedCount = paletteRows.filter(
    (p) => p.status === "skipped" || p.status === "timeout",
  ).length;
  const correctCount = paletteRows.filter(
    (p) => p.is_skipped === 0 && p.is_correct === 1,
  ).length;
  const incorrectCount = paletteRows.filter(
    (p) => p.is_skipped === 0 && p.is_correct === 0,
  ).length;
  const liveScore = round2(
    paletteRows.reduce((sum, p) => sum + (p.marks_awarded ?? 0), 0),
  );

  // Load current question (HIDE question text and options while paused!)
  let currentQuestion: Record<string, unknown> | null = null;
  if (status !== "paused" && status !== "completed" && status !== "abandoned") {
    const qRow = await db
      .prepare(
        `SELECT aq.id AS attempt_question_id, aq.question_id, aq.question_order,
                aq.option_order_json, aq.correct_option_display, aq.status,
                aq.started_at, aq.deadline_at, aq.remaining_ms_on_pause,
                aq.question_format, aq.difficulty,
                s.name_mr AS subject_name_mr, s.slug AS subject_slug,
                t.name_mr AS topic_name_mr,
                qv.question_text_mr, qv.option_a, qv.option_b, qv.option_c, qv.option_d,
                qv.explanation_mr, qv.source_reference,
                aa.selected_option_display, aa.is_correct, aa.is_skipped, aa.marks_awarded,
                EXISTS(SELECT 1 FROM bookmarks b WHERE b.user_id = ? AND b.question_id = aq.question_id) AS is_bookmarked
         FROM attempt_questions aq
         JOIN subjects s ON s.id = aq.subject_id
         JOIN questions q ON q.id = aq.question_id
         JOIN topics t ON t.id = q.topic_id
         JOIN question_versions qv ON qv.id = aq.question_version_id
         LEFT JOIN attempt_answers aa ON aa.attempt_question_id = aq.id
         WHERE aq.attempt_id = ? AND aq.question_order = ?
         LIMIT 1`,
      )
      .bind(userId, attemptId, currentOrder)
      .first<Record<string, unknown>>();

    if (qRow) {
      const options = mapDisplayOptions(
        {
          option_a: String(qRow.option_a),
          option_b: String(qRow.option_b),
          option_c: String(qRow.option_c),
          option_d: String(qRow.option_d),
        },
        String(qRow.option_order_json),
      );
      const isResolved =
        qRow.status === "answered" ||
        qRow.status === "timeout" ||
        qRow.status === "skipped";

      currentQuestion = {
        attemptQuestionId: qRow.attempt_question_id,
        questionId: qRow.question_id,
        questionOrder: qRow.question_order,
        subjectSlug: qRow.subject_slug,
        subjectNameMr: qRow.subject_name_mr,
        topicNameMr: qRow.topic_name_mr,
        questionFormat: qRow.question_format,
        formatLabelMr:
          FORMAT_LABELS_MR[qRow.question_format as QuestionFormat] ??
          qRow.question_format,
        difficulty: qRow.difficulty,
        difficultyLabelMr:
          DIFFICULTY_LABELS_MR[
            qRow.difficulty as keyof typeof DIFFICULTY_LABELS_MR
          ] ?? qRow.difficulty,
        questionTextMr: qRow.question_text_mr,
        options,
        status: qRow.status,
        startedAt: qRow.started_at,
        deadlineAt: qRow.deadline_at,
        remainingMs:
          qRow.status === "active" && qRow.deadline_at !== null
            ? Math.max(0, Number(qRow.deadline_at) - nowMs)
            : 0,
        isBookmarked: Number(qRow.is_bookmarked) === 1,
        selectedOption: qRow.selected_option_display ?? null,
        // NEVER leak correctOption / explanation / marks in strict mode or before resolution!
        feedback:
          !isStrictActive && isResolved
            ? {
                isCorrect: qRow.is_skipped === 0 && qRow.is_correct === 1,
                isSkipped: qRow.is_skipped === 1,
                correctOption: qRow.correct_option_display,
                marksAwarded: qRow.marks_awarded,
                explanationMr: qRow.explanation_mr,
                sourceReference: qRow.source_reference,
                messageMr:
                  qRow.status === "timeout"
                    ? "वेळ संपली!"
                    : qRow.is_correct === 1
                      ? "बरोबर उत्तर!"
                      : "चुकीचे उत्तर!",
              }
            : null,
      };
    }
  }

  return {
    attempt: {
      ...refreshed,
      examTitleMr: config.examTitleMr,
      examTitleEn: config.examTitleEn,
      timePerQuestionSeconds: config.timePerQuestionSeconds,
      positiveMarks: config.positiveMarks,
      negativeMarks: config.negativeMarks,
      unansweredMarks: config.unansweredMarks,
      warningSecondsOrange: config.warningSecondsOrange,
      warningSecondsRed: config.warningSecondsRed,
    },
    counters: isStrictActive
      ? {
          answered: answeredCount,
          skipped: skippedCount,
          remaining: Math.max(0, attempt.total_questions - answeredCount - skippedCount),
        }
      : {
          answered: answeredCount,
          correct: correctCount,
          incorrect: incorrectCount,
          skipped: skippedCount,
          remaining: Math.max(0, attempt.total_questions - answeredCount - skippedCount),
          liveScore,
        },
    palette,
    currentQuestion,
    serverNow: nowMs,
  };
}

tests.get("/:id", async (c) => {
  const user = c.get("user");
  const data = await buildAttemptSnapshotResponse(
    c.env.DB,
    c.req.param("id"),
    user.id,
    user.role,
  );
  return ok(c, data);
});

tests.get("/:id/question", async (c) => {
  const user = c.get("user");
  const data = await buildAttemptSnapshotResponse(
    c.env.DB,
    c.req.param("id"),
    user.id,
    user.role,
  );
  return ok(c, {
    status: data.attempt.status,
    mode: data.attempt.mode,
    currentQuestion: data.currentQuestion,
    counters: data.counters,
    serverNow: data.serverNow,
  });
});

tests.post("/:id/answer", requireRole("student"), async (c) => {
  const user = c.get("user");
  const attemptId = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = answerQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid answer submission.");
  }

  const nowMs = Date.now();
  const { attempt, config } = await loadOwnedAttempt(
    c.env.DB,
    attemptId,
    user.id,
  );

  if (attempt.status === "paused") {
    return fail(
      c,
      409,
      "EXAM_PAUSED",
      "परीक्षा थांबवलेली आहे. उत्तर देण्यापूर्वी परीक्षा पुन्हा सुरू करा.",
    );
  }
  if (attempt.status !== "in_progress") {
    return fail(c, 409, "EXAM_NOT_ACTIVE", "ही परीक्षा आता सुरू नाही.");
  }

  const aq = await c.env.DB.prepare(
    `SELECT aq.id, aq.question_id, aq.question_order, aq.option_order_json,
            aq.correct_option_display, aq.status, aq.started_at, aq.deadline_at,
            qv.explanation_mr, qv.source_reference
     FROM attempt_questions aq
     JOIN question_versions qv ON qv.id = aq.question_version_id
     WHERE aq.id = ? AND aq.attempt_id = ?`,
  )
    .bind(parsed.data.attemptQuestionId, attemptId)
    .first<{
      id: number;
      question_id: number;
      question_order: number;
      option_order_json: string;
      correct_option_display: OptionKey;
      status: string;
      started_at: number | null;
      deadline_at: number | null;
      explanation_mr: string;
      source_reference: string;
    }>();

  if (!aq) {
    return fail(c, 404, "QUESTION_NOT_IN_ATTEMPT", "हा प्रश्न या परीक्षेत नाही.");
  }
  if (aq.question_order !== attempt.current_question_order) {
    return fail(
      c,
      409,
      "NOT_ACTIVE_QUESTION",
      "केवळ सध्याच्या सक्रिय प्रश्नाचे उत्तर देता येते.",
    );
  }

  if (aq.status === "answered") {
    return fail(
      c,
      409,
      "ALREADY_ANSWERED",
      "या प्रश्नाचे उत्तर आधीच नोंदवले गेले आहे.",
    );
  }
  if (aq.status === "timeout" || aq.status === "skipped") {
    return fail(c, 409, "TIME_EXPIRED", "वेळ संपली आहे!");
  }

  if (aq.deadline_at !== null && nowMs > aq.deadline_at) {
    await expireTimedOutQuestionIfNeeded(c.env.DB, attemptId, config, nowMs);
    let autoAdvanced = false;
    let completed = false;
    if (attempt.mode === "strict") {
      if (aq.question_order < attempt.total_questions) {
        await activateQuestionAtOrder(
          c.env.DB,
          attemptId,
          aq.question_order + 1,
          config,
          nowMs,
        );
        autoAdvanced = true;
      } else {
        await finalizeAttempt(c.env.DB, attemptId, nowMs);
        completed = true;
      }
    }
    return fail(c, 409, "TIME_EXPIRED", "वेळ संपली!", {
      autoAdvanced,
      completed,
      serverNow: nowMs,
    });
  }

  // Atomic conditional status transition to stop double-submit races across multiple tabs
  const lockRes = await c.env.DB.prepare(
    `UPDATE attempt_questions
     SET status = 'answered', answered_at = ?
     WHERE id = ? AND attempt_id = ? AND status = 'active'
       AND (deadline_at IS NULL OR deadline_at >= ?)`,
  )
    .bind(nowMs, aq.id, attemptId, nowMs)
    .run();

  if ((lockRes.meta.changes ?? 0) === 0) {
    return fail(
      c,
      409,
      "SUBMISSION_CONFLICT",
      "उत्तर आधीच नोंदवले गेले आहे किंवा वेळ संपली आहे.",
    );
  }

  const order = JSON.parse(aq.option_order_json) as OptionKey[];
  const displayIdx = OPTION_KEYS.indexOf(parsed.data.selectedOption);
  const selectedOriginal = order[displayIdx];
  const isCorrect =
    parsed.data.selectedOption === aq.correct_option_display;
  const marksAwarded = calculateMarksForAnswer(isCorrect, false, config);
  const timeTakenMs = aq.started_at
    ? Math.max(0, Math.min(config.timePerQuestionSeconds * 1000, nowMs - aq.started_at))
    : 0;

  await c.env.DB.batch([
    c.env.DB.prepare(
      `INSERT INTO attempt_answers (
         attempt_id, attempt_question_id, question_id,
         selected_option_display, selected_option_original,
         is_correct, is_skipped, marks_awarded, time_taken_ms, answered_at
       ) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
    ).bind(
      attemptId,
      aq.id,
      aq.question_id,
      parsed.data.selectedOption,
      selectedOriginal,
      isCorrect ? 1 : 0,
      marksAwarded,
      timeTakenMs,
      nowMs,
    ),
    c.env.DB.prepare(
      `UPDATE test_attempts
       SET active_time_ms = active_time_ms + ?,
           updated_at = ?
       WHERE id = ?`,
    ).bind(timeTakenMs, new Date(nowMs).toISOString(), attemptId),
  ]);

  if (attempt.mode === "strict") {
    let completed = false;
    let nextOrder: number | null = null;
    if (aq.question_order < attempt.total_questions) {
      nextOrder = aq.question_order + 1;
      await activateQuestionAtOrder(c.env.DB, attemptId, nextOrder, config, nowMs);
    } else {
      await finalizeAttempt(c.env.DB, attemptId, nowMs);
      completed = true;
    }
    return ok(c, {
      accepted: true,
      mode: "strict",
      autoAdvanced: !completed,
      nextQuestionOrder: nextOrder,
      completed,
      serverNow: nowMs,
    });
  }

  // Practice mode returns immediate authoritative feedback
  return ok(c, {
    accepted: true,
    mode: "practice",
    feedback: {
      isCorrect,
      isSkipped: false,
      selectedOption: parsed.data.selectedOption,
      correctOption: aq.correct_option_display,
      marksAwarded,
      explanationMr: aq.explanation_mr,
      sourceReference: aq.source_reference,
      messageMr: isCorrect ? "बरोबर उत्तर!" : "चुकीचे उत्तर!",
    },
    isLastQuestion: aq.question_order >= attempt.total_questions,
    serverNow: nowMs,
  });
});

tests.post("/:id/pause", requireRole("student"), async (c) => {
  const user = c.get("user");
  const attemptId = c.req.param("id");
  const nowMs = Date.now();
  const { attempt, config } = await loadOwnedAttempt(
    c.env.DB,
    attemptId,
    user.id,
  );

  if (attempt.mode !== "practice") {
    return fail(
      c,
      403,
      "PAUSE_NOT_ALLOWED",
      "प्रत्यक्ष परीक्षा मोडमध्ये परीक्षा थांबवण्याची परवानगी नाही.",
    );
  }
  if (attempt.status !== "in_progress") {
    return fail(c, 409, "NOT_IN_PROGRESS", "परीक्षा थांबवता येत नाही.");
  }

  await expireTimedOutQuestionIfNeeded(c.env.DB, attemptId, config, nowMs);

  const active = await c.env.DB.prepare(
    `SELECT id, started_at, deadline_at
     FROM attempt_questions
     WHERE attempt_id = ? AND question_order = ? AND status = 'active'`,
  )
    .bind(attemptId, attempt.current_question_order)
    .first<{ id: number; started_at: number | null; deadline_at: number | null }>();

  const stmts: D1PreparedStatement[] = [
    c.env.DB.prepare(
      `UPDATE test_attempts
       SET status = 'paused', paused_at = ?, updated_at = ?
       WHERE id = ? AND status = 'in_progress'`,
    ).bind(nowMs, new Date(nowMs).toISOString(), attemptId),
  ];

  let frozenMs = 0;
  if (active && active.deadline_at !== null) {
    frozenMs = Math.max(0, active.deadline_at - nowMs);
    stmts.push(
      c.env.DB.prepare(
        `UPDATE attempt_questions
         SET remaining_ms_on_pause = ?, deadline_at = NULL
         WHERE id = ? AND status = 'active'`,
      ).bind(frozenMs, active.id),
    );
  }

  await c.env.DB.batch(stmts);
  return ok(c, { paused: true, remainingMs: frozenMs, serverNow: nowMs });
});

tests.post("/:id/resume", requireRole("student"), async (c) => {
  const user = c.get("user");
  const attemptId = c.req.param("id");
  const nowMs = Date.now();
  const { attempt, config } = await loadOwnedAttempt(
    c.env.DB,
    attemptId,
    user.id,
  );

  if (attempt.mode !== "practice") {
    return fail(c, 403, "RESUME_NOT_ALLOWED", "Not allowed in strict mode.");
  }
  if (attempt.status !== "paused") {
    return fail(c, 409, "NOT_PAUSED", "परीक्षा थांबवलेली नाही.");
  }

  const active = await c.env.DB.prepare(
    `SELECT id, remaining_ms_on_pause
     FROM attempt_questions
     WHERE attempt_id = ? AND question_order = ? AND status = 'active'`,
  )
    .bind(attemptId, attempt.current_question_order)
    .first<{ id: number; remaining_ms_on_pause: number | null }>();

  const stmts: D1PreparedStatement[] = [
    c.env.DB.prepare(
      `UPDATE test_attempts
       SET status = 'in_progress', paused_at = NULL, updated_at = ?
       WHERE id = ? AND status = 'paused'`,
    ).bind(new Date(nowMs).toISOString(), attemptId),
  ];

  if (active) {
    const remaining = Math.min(
      config.timePerQuestionSeconds * 1000,
      Math.max(1000, active.remaining_ms_on_pause ?? config.timePerQuestionSeconds * 1000),
    );
    stmts.push(
      c.env.DB.prepare(
        `UPDATE attempt_questions
         SET deadline_at = ?, remaining_ms_on_pause = NULL
         WHERE id = ? AND status = 'active'`,
      ).bind(nowMs + remaining, active.id),
    );
  }

  await c.env.DB.batch(stmts);
  const data = await buildAttemptSnapshotResponse(
    c.env.DB,
    attemptId,
    user.id,
    user.role,
  );
  return ok(c, data);
});

tests.post("/:id/next", requireRole("student"), async (c) => {
  const user = c.get("user");
  const attemptId = c.req.param("id");
  const nowMs = Date.now();
  const { attempt, config } = await loadOwnedAttempt(
    c.env.DB,
    attemptId,
    user.id,
  );

  if (attempt.status === "paused") {
    return fail(c, 409, "EXAM_PAUSED", "कृपया प्रथम परीक्षा पुन्हा सुरू करा.");
  }
  if (attempt.status === "completed") {
    return ok(c, { completed: true });
  }

  const currentQ = await c.env.DB.prepare(
    `SELECT id, question_id, status, started_at, deadline_at
     FROM attempt_questions
     WHERE attempt_id = ? AND question_order = ?`,
  )
    .bind(attemptId, attempt.current_question_order)
    .first<{
      id: number;
      question_id: number;
      status: string;
      started_at: number | null;
      deadline_at: number | null;
    }>();

  // If moving past an active unanswered question, mark it skipped atomically
  if (currentQ && currentQ.status === "active") {
    const isExpired = currentQ.deadline_at !== null && nowMs >= currentQ.deadline_at;
    const nextStatus = isExpired ? "timeout" : "skipped";
    const timeTaken = currentQ.started_at
      ? Math.min(config.timePerQuestionSeconds * 1000, Math.max(0, nowMs - currentQ.started_at))
      : 0;
    const changed = await c.env.DB.prepare(
      `UPDATE attempt_questions
       SET status = ?, answered_at = ?
       WHERE id = ? AND status = 'active'`,
    )
      .bind(nextStatus, nowMs, currentQ.id)
      .run();

    if ((changed.meta.changes ?? 0) > 0) {
      await c.env.DB.batch([
        c.env.DB.prepare(
          `INSERT OR IGNORE INTO attempt_answers (
             attempt_id, attempt_question_id, question_id,
             selected_option_display, selected_option_original,
             is_correct, is_skipped, marks_awarded, time_taken_ms, answered_at
           ) VALUES (?, ?, ?, NULL, NULL, 0, 1, ?, ?, ?)`,
        ).bind(
          attemptId,
          currentQ.id,
          currentQ.question_id,
          config.unansweredMarks,
          timeTaken,
          nowMs,
        ),
        c.env.DB.prepare(
          `UPDATE test_attempts
           SET active_time_ms = active_time_ms + ?, updated_at = ?
           WHERE id = ?`,
        ).bind(timeTaken, new Date(nowMs).toISOString(), attemptId),
      ]);
    }
  }

  const nextOrder = attempt.current_question_order + 1;
  if (nextOrder > attempt.total_questions) {
    await finalizeAttempt(c.env.DB, attemptId, nowMs);
    return ok(c, { completed: true });
  }

  await activateQuestionAtOrder(c.env.DB, attemptId, nextOrder, config, nowMs);
  const data = await buildAttemptSnapshotResponse(
    c.env.DB,
    attemptId,
    user.id,
    user.role,
  );
  return ok(c, { completed: false, ...data });
});

tests.post("/:id/finish", requireRole("student"), async (c) => {
  const user = c.get("user");
  const attemptId = c.req.param("id");
  await loadOwnedAttempt(c.env.DB, attemptId, user.id);

  const saved = await finalizeAttempt(c.env.DB, attemptId, Date.now());
  return ok(c, {
    completed: true,
    attemptId,
    resultId: saved.id,
    percentage: saved.percentage,
    finalScore: saved.final_score,
  });
});

tests.get("/:id/result", async (c) => {
  const user = c.get("user");
  const attemptId = c.req.param("id");
  const { attempt, config } = await loadOwnedAttempt(
    c.env.DB,
    attemptId,
    user.id,
    true,
    user.role,
  );

  if (attempt.status !== "completed") {
    return fail(
      c,
      409,
      "ATTEMPT_NOT_COMPLETED",
      "परीक्षा पूर्ण झाल्यानंतरच निकाल पाहता येईल.",
    );
  }

  const result = await c.env.DB.prepare(
    "SELECT * FROM results WHERE attempt_id = ?",
  )
    .bind(attemptId)
    .first<Record<string, unknown>>();
  if (!result) {
    return fail(c, 404, "RESULT_NOT_FOUND", "निकाल आढळला नाही.");
  }

  const subjectBreakdown = JSON.parse(
    String(result.subject_breakdown_json),
  ) as Array<Record<string, unknown>>;
  const formatBreakdown = JSON.parse(
    String(result.format_breakdown_json),
  ) as Array<Record<string, unknown>>;

  return ok(c, {
    attemptId,
    examTitleMr: config.examTitleMr,
    examTitleEn: config.examTitleEn,
    attemptType: attempt.attempt_type,
    mode: result.mode,
    totalQuestions: result.total_questions,
    correctCount: result.correct_count,
    incorrectCount: result.incorrect_count,
    skippedCount: result.skipped_count,
    attemptedCount: result.attempted_count,
    positiveMarks: result.positive_marks,
    negativeMarks: result.negative_marks,
    finalScore: result.final_score,
    maxMarks: result.max_marks,
    percentage: result.percentage,
    accuracy: result.accuracy,
    activeTimeMs: result.active_time_ms,
    performanceLevelMr: result.performance_level_mr,
    completedAt: result.completed_at,
    subjectBreakdown,
    formatBreakdown,
    strongestSubject:
      subjectBreakdown.find(
        (s) => Number(s.subjectId) === Number(result.strongest_subject_id),
      ) ?? null,
    weakestSubject:
      subjectBreakdown.find(
        (s) => Number(s.subjectId) === Number(result.weakest_subject_id),
      ) ?? null,
  });
});

tests.get("/:id/review", async (c) => {
  const user = c.get("user");
  const attemptId = c.req.param("id");
  const filter = c.req.query("filter") ?? "all"; // all | incorrect | skipped | correct

  const { attempt } = await loadOwnedAttempt(
    c.env.DB,
    attemptId,
    user.id,
    true,
    user.role,
  );

  if (attempt.status !== "completed") {
    return fail(
      c,
      409,
      "ATTEMPT_NOT_COMPLETED",
      "परीक्षा पूर्ण झाल्यानंतरच उत्तरांचे पुनरावलोकन करता येईल.",
    );
  }

  const { results } = await c.env.DB.prepare(
    `SELECT aq.id AS attempt_question_id, aq.question_id, aq.question_order,
            aq.question_format, aq.difficulty, aq.option_order_json,
            aq.correct_option_display, aq.status,
            s.name_mr AS subject_name_mr, s.slug AS subject_slug,
            t.name_mr AS topic_name_mr,
            qv.question_text_mr, qv.option_a, qv.option_b, qv.option_c, qv.option_d,
            qv.explanation_mr, qv.source_reference, qv.source_date,
            aa.selected_option_display, aa.is_correct, aa.is_skipped,
            aa.marks_awarded, aa.time_taken_ms,
            EXISTS(SELECT 1 FROM bookmarks b WHERE b.user_id = ? AND b.question_id = aq.question_id) AS is_bookmarked
     FROM attempt_questions aq
     JOIN subjects s ON s.id = aq.subject_id
     JOIN questions q ON q.id = aq.question_id
     JOIN topics t ON t.id = q.topic_id
     JOIN question_versions qv ON qv.id = aq.question_version_id
     LEFT JOIN attempt_answers aa ON aa.attempt_question_id = aq.id
     WHERE aq.attempt_id = ?
     ORDER BY aq.question_order ASC`,
  )
    .bind(user.id, attemptId)
    .all<Record<string, unknown>>();

  const mapped = results
    .map((r) => {
      const options = mapDisplayOptions(
        {
          option_a: String(r.option_a),
          option_b: String(r.option_b),
          option_c: String(r.option_c),
          option_d: String(r.option_d),
        },
        String(r.option_order_json),
      );
      const isSkipped = r.is_correct === null || Number(r.is_skipped) === 1;
      const isCorrect = !isSkipped && Number(r.is_correct) === 1;
      return {
        questionId: r.question_id,
        questionOrder: r.question_order,
        subjectNameMr: r.subject_name_mr,
        subjectSlug: r.subject_slug,
        topicNameMr: r.topic_name_mr,
        questionFormat: r.question_format,
        formatLabelMr:
          FORMAT_LABELS_MR[r.question_format as QuestionFormat] ??
          r.question_format,
        difficulty: r.difficulty,
        difficultyLabelMr:
          DIFFICULTY_LABELS_MR[
            r.difficulty as keyof typeof DIFFICULTY_LABELS_MR
          ] ?? r.difficulty,
        questionTextMr: r.question_text_mr,
        options,
        selectedOption: r.selected_option_display ?? null,
        correctOption: r.correct_option_display,
        isCorrect,
        isSkipped,
        status: r.status,
        marksAwarded: r.marks_awarded ?? 0,
        timeTakenMs: r.time_taken_ms ?? 0,
        explanationMr: r.explanation_mr,
        sourceReference: r.source_reference,
        sourceDate: r.source_date,
        isBookmarked: Number(r.is_bookmarked) === 1,
      };
    })
    .filter((item) => {
      if (filter === "incorrect") return !item.isSkipped && !item.isCorrect;
      if (filter === "skipped") return item.isSkipped;
      if (filter === "correct") return item.isCorrect;
      return true;
    });

  return ok(c, { attemptId, items: mapped });
});

export default tests;
