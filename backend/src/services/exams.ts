import {
  DEFAULT_EXAM_CONFIG,
  DEFAULT_FORMAT_DISTRIBUTION,
  DEFAULT_SUBJECT_DISTRIBUTION,
  OPTION_KEYS,
} from "../config/constants";
import type { ExamConfigSnapshot, ExamMode, OptionKey, QuestionFormat } from "../types";
import { AppError } from "../utils/response";
import { computeExamResult, type ScoringInputItem } from "./scoring";

export async function getSettingNumber(
  db: D1Database,
  key: string,
  fallback: number,
): Promise<number> {
  const row = await db
    .prepare("SELECT value_json FROM settings WHERE key = ?")
    .bind(key)
    .first<{ value_json: string }>();
  if (!row) return fallback;
  const parsed = Number(JSON.parse(row.value_json));
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function loadSettingsMap(
  db: D1Database,
): Promise<Record<string, unknown>> {
  const { results } = await db
    .prepare("SELECT key, value_json FROM settings")
    .all<{ key: string; value_json: string }>();
  const map: Record<string, unknown> = {};
  for (const row of results) {
    try {
      map[row.key] = JSON.parse(row.value_json);
    } catch {
      map[row.key] = row.value_json;
    }
  }
  return map;
}

export async function buildConfigFromExamRow(
  db: D1Database,
  examId: number | null,
  mode: ExamMode,
  attemptType: ExamConfigSnapshot["attemptType"],
): Promise<ExamConfigSnapshot> {
  const settings = await loadSettingsMap(db);
  const warningOrange = Number(
    settings.warning_seconds_orange ?? DEFAULT_EXAM_CONFIG.warningSecondsOrange,
  );
  const warningRed = Number(
    settings.warning_seconds_red ?? DEFAULT_EXAM_CONFIG.warningSecondsRed,
  );

  let examRow: Record<string, unknown> | null = null;
  if (examId) {
    examRow = await db
      .prepare("SELECT * FROM exams WHERE id = ? AND is_published = 1")
      .bind(examId)
      .first<Record<string, unknown>>();
    if (!examRow) {
      throw new AppError(404, "EXAM_NOT_FOUND", "निवडलेली परीक्षा आढळली नाही.");
    }
  } else {
    examRow = await db
      .prepare(
        "SELECT * FROM exams WHERE is_default = 1 AND is_published = 1 LIMIT 1",
      )
      .first<Record<string, unknown>>();
  }

  if (examRow) {
    const allowPractice = Number(examRow.allow_practice_mode) === 1;
    const allowStrict = Number(examRow.allow_strict_mode) === 1;
    if (mode === "practice" && !allowPractice) {
      throw new AppError(403, "MODE_DISABLED", "या परीक्षेसाठी सराव मोड बंद आहे.");
    }
    if (mode === "strict" && !allowStrict) {
      throw new AppError(403, "MODE_DISABLED", "या परीक्षेसाठी प्रत्यक्ष परीक्षा मोड बंद आहे.");
    }
    return {
      examId: Number(examRow.id),
      examTitleMr: String(examRow.title_mr),
      examTitleEn: String(examRow.title_en),
      attemptType,
      mode,
      totalQuestions: Number(examRow.total_questions),
      timePerQuestionSeconds: Number(examRow.time_per_question_seconds),
      positiveMarks: Number(examRow.positive_marks),
      negativeMarks: Number(examRow.negative_marks),
      unansweredMarks: Number(examRow.unanswered_marks),
      subjectDistribution: JSON.parse(
        String(examRow.subject_distribution_json),
      ) as Record<string, number>,
      formatDistribution: JSON.parse(
        String(examRow.format_distribution_json),
      ) as Record<string, number>,
      randomizeQuestions: Number(examRow.randomize_questions) === 1,
      randomizeOptions: Number(examRow.randomize_options) === 1,
      warningSecondsOrange: warningOrange,
      warningSecondsRed: warningRed,
    };
  }

  return {
    examId: null,
    examTitleMr: "MPSC व तलाठी भरती संपूर्ण सराव परीक्षा",
    examTitleEn: "MPSC & Talathi Bharti Full Mock Test",
    attemptType,
    mode,
    totalQuestions: Number(
      settings.default_total_questions ?? DEFAULT_EXAM_CONFIG.totalQuestions,
    ),
    timePerQuestionSeconds: Number(
      settings.default_time_per_question_seconds ??
        DEFAULT_EXAM_CONFIG.timePerQuestionSeconds,
    ),
    positiveMarks: Number(
      settings.default_positive_marks ?? DEFAULT_EXAM_CONFIG.positiveMarks,
    ),
    negativeMarks: Number(
      settings.default_negative_marks ?? DEFAULT_EXAM_CONFIG.negativeMarks,
    ),
    unansweredMarks: Number(
      settings.default_unanswered_marks ?? DEFAULT_EXAM_CONFIG.unansweredMarks,
    ),
    subjectDistribution: (settings.default_subject_distribution ??
      DEFAULT_SUBJECT_DISTRIBUTION) as Record<string, number>,
    formatDistribution: (settings.default_format_distribution ??
      DEFAULT_FORMAT_DISTRIBUTION) as Record<string, number>,
    randomizeQuestions: Boolean(settings.randomize_questions ?? true),
    randomizeOptions: Boolean(settings.randomize_options ?? true),
    warningSecondsOrange: warningOrange,
    warningSecondsRed: warningRed,
  };
}

export async function expireTimedOutQuestionIfNeeded(
  db: D1Database,
  attemptId: string,
  config: ExamConfigSnapshot,
  nowMs = Date.now(),
): Promise<{
  expiredQuestionId: number | null;
  activeQuestionOrder: number | null;
}> {
  const active = await db
    .prepare(
      `SELECT id, question_id, question_order, started_at, deadline_at
       FROM attempt_questions
       WHERE attempt_id = ? AND status = 'active'
       LIMIT 1`,
    )
    .bind(attemptId)
    .first<{
      id: number;
      question_id: number;
      question_order: number;
      started_at: number | null;
      deadline_at: number | null;
    }>();

  if (!active || active.deadline_at === null || active.deadline_at > nowMs) {
    return {
      expiredQuestionId: null,
      activeQuestionOrder: active?.question_order ?? null,
    };
  }

  const timeTaken = active.started_at
    ? Math.max(0, active.deadline_at - active.started_at)
    : config.timePerQuestionSeconds * 1000;

  // Atomic conditional lock to avoid racing with answer submission
  const updated = await db
    .prepare(
      `UPDATE attempt_questions
       SET status = 'timeout', answered_at = ?
       WHERE id = ? AND status = 'active' AND deadline_at <= ?`,
    )
    .bind(nowMs, active.id, nowMs)
    .run();

  if ((updated.meta.changes ?? 0) > 0) {
    await db.batch([
      db
        .prepare(
          `INSERT OR IGNORE INTO attempt_answers (
             attempt_id, attempt_question_id, question_id,
             selected_option_display, selected_option_original,
             is_correct, is_skipped, marks_awarded, time_taken_ms, answered_at
           ) VALUES (?, ?, ?, NULL, NULL, 0, 1, ?, ?, ?)`,
        )
        .bind(
          attemptId,
          active.id,
          active.question_id,
          config.unansweredMarks,
          timeTaken,
          nowMs,
        ),
      db
        .prepare(
          `UPDATE test_attempts
           SET active_time_ms = active_time_ms + ?,
               updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
           WHERE id = ?`,
        )
        .bind(timeTaken, attemptId),
    ]);
    return {
      expiredQuestionId: active.id,
      activeQuestionOrder: active.question_order,
    };
  }

  return {
    expiredQuestionId: null,
    activeQuestionOrder: active.question_order,
  };
}

export async function activateQuestionAtOrder(
  db: D1Database,
  attemptId: string,
  order: number,
  config: ExamConfigSnapshot,
  nowMs = Date.now(),
): Promise<boolean> {
  const row = await db
    .prepare(
      `SELECT id, status FROM attempt_questions
       WHERE attempt_id = ? AND question_order = ?`,
    )
    .bind(attemptId, order)
    .first<{ id: number; status: string }>();

  if (!row) return false;
  if (row.status === "pending") {
    const deadlineAt = nowMs + config.timePerQuestionSeconds * 1000;
    await db.batch([
      db
        .prepare(
          `UPDATE attempt_questions
           SET status = 'active', started_at = ?, deadline_at = ?
           WHERE id = ? AND status = 'pending'`,
        )
        .bind(nowMs, deadlineAt, row.id),
      db
        .prepare(
          `UPDATE test_attempts
           SET current_question_order = ?,
               updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
           WHERE id = ?`,
        )
        .bind(order, attemptId),
    ]);
  }
  return true;
}

export async function finalizeAttempt(
  db: D1Database,
  attemptId: string,
  nowMs = Date.now(),
): Promise<Record<string, unknown>> {
  const attempt = await db
    .prepare("SELECT * FROM test_attempts WHERE id = ?")
    .bind(attemptId)
    .first<{
      id: string;
      user_id: number;
      exam_id: number | null;
      mode: ExamMode;
      status: string;
      config_snapshot_json: string;
      active_time_ms: number;
      completed_at: number | null;
    }>();

  if (!attempt) {
    throw new AppError(404, "ATTEMPT_NOT_FOUND", "परीक्षा प्रयत्न आढळला नाही.");
  }

  // Return existing finalized result idempotently
  const existing = await db
    .prepare("SELECT * FROM results WHERE attempt_id = ?")
    .bind(attemptId)
    .first<Record<string, unknown>>();
  if (existing) return existing;

  const config = JSON.parse(attempt.config_snapshot_json) as ExamConfigSnapshot;

  // Mark any remaining pending/active questions as skipped
  const remainingActive = await db
    .prepare(
      `SELECT id, question_id, started_at FROM attempt_questions
       WHERE attempt_id = ? AND status IN ('active', 'pending')`,
    )
    .bind(attemptId)
    .all<{ id: number; question_id: number; started_at: number | null }>();

  let extraTimeMs = 0;
  const statements: D1PreparedStatement[] = [];
  for (const rq of remainingActive.results) {
    const took = rq.started_at
      ? Math.min(
          config.timePerQuestionSeconds * 1000,
          Math.max(0, nowMs - rq.started_at),
        )
      : 0;
    extraTimeMs += took;
    statements.push(
      db
        .prepare(
          `UPDATE attempt_questions
           SET status = 'skipped', answered_at = ?
           WHERE id = ? AND status IN ('active', 'pending')`,
        )
        .bind(nowMs, rq.id),
      db
        .prepare(
          `INSERT OR IGNORE INTO attempt_answers (
             attempt_id, attempt_question_id, question_id,
             selected_option_display, selected_option_original,
             is_correct, is_skipped, marks_awarded, time_taken_ms, answered_at
           ) VALUES (?, ?, ?, NULL, NULL, 0, 1, ?, ?, ?)`,
        )
        .bind(attemptId, rq.id, rq.question_id, config.unansweredMarks, took, nowMs),
    );
  }
  if (statements.length > 0) {
    await db.batch(statements);
  }

  // Fetch all attempt questions + answers + subject info
  const { results: rows } = await db
    .prepare(
      `SELECT
         aq.subject_id,
         s.slug AS subject_slug,
         s.name_mr AS subject_name_mr,
         s.name_en AS subject_name_en,
         aq.question_format,
         aa.is_correct,
         aa.is_skipped,
         aa.marks_awarded,
         aa.time_taken_ms
       FROM attempt_questions aq
       JOIN subjects s ON s.id = aq.subject_id
       LEFT JOIN attempt_answers aa ON aa.attempt_question_id = aq.id
       WHERE aq.attempt_id = ?
       ORDER BY aq.question_order ASC`,
    )
    .bind(attemptId)
    .all<ScoringInputItem>();

  const computed = computeExamResult(rows, config);
  const totalActiveTime = attempt.active_time_ms + extraTimeMs;
  const completedIso = new Date(nowMs).toISOString();

  await db.batch([
    db
      .prepare(
        `UPDATE test_attempts
         SET status = 'completed',
             completed_at = ?,
             active_time_ms = ?,
             paused_at = NULL,
             updated_at = ?
         WHERE id = ?`,
      )
      .bind(nowMs, totalActiveTime, completedIso, attemptId),
    db
      .prepare(
        `INSERT OR IGNORE INTO results (
           attempt_id, user_id, exam_id, mode,
           total_questions, correct_count, incorrect_count, skipped_count, attempted_count,
           positive_marks, negative_marks, final_score, max_marks, percentage, accuracy,
           active_time_ms, performance_level_mr,
           subject_breakdown_json, format_breakdown_json,
           strongest_subject_id, weakest_subject_id, completed_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        attemptId,
        attempt.user_id,
        attempt.exam_id,
        attempt.mode,
        computed.totalQuestions,
        computed.correctCount,
        computed.incorrectCount,
        computed.skippedCount,
        computed.attemptedCount,
        computed.positiveMarks,
        computed.negativeMarks,
        computed.finalScore,
        computed.maxMarks,
        computed.percentage,
        computed.accuracy,
        totalActiveTime,
        computed.performanceLevelMr,
        JSON.stringify(computed.subjectBreakdown),
        JSON.stringify(computed.formatBreakdown),
        computed.strongestSubjectId,
        computed.weakestSubjectId,
        completedIso,
      ),
  ]);

  const saved = await db
    .prepare("SELECT * FROM results WHERE attempt_id = ?")
    .bind(attemptId)
    .first<Record<string, unknown>>();
  return saved!;
}

export function mapDisplayOptions(
  qv: { option_a: string; option_b: string; option_c: string; option_d: string },
  optionOrderJson: string,
): Array<{ key: OptionKey; text: string }> {
  const order = JSON.parse(optionOrderJson) as OptionKey[];
  const byOriginal: Record<OptionKey, string> = {
    A: qv.option_a,
    B: qv.option_b,
    C: qv.option_c,
    D: qv.option_d,
  };
  return OPTION_KEYS.map((displayKey, idx) => ({
    key: displayKey,
    text: byOriginal[order[idx]] ?? "",
  }));
}

export function validateDistributionsMatchTotal(
  totalQuestions: number,
  subjectDist: Record<string, number>,
  formatDist: Record<string, number>,
): void {
  const subjTotal = Object.values(subjectDist).reduce((a, b) => a + b, 0);
  const fmtTotal = Object.values(formatDist).reduce((a, b) => a + b, 0);
  if (subjTotal !== totalQuestions) {
    throw new AppError(
      400,
      "INVALID_SUBJECT_DISTRIBUTION",
      `Subject distribution sum (${subjTotal}) must equal total questions (${totalQuestions}).`,
    );
  }
  if (fmtTotal !== totalQuestions) {
    throw new AppError(
      400,
      "INVALID_FORMAT_DISTRIBUTION",
      `Format distribution sum (${fmtTotal}) must equal total questions (${totalQuestions}).`,
    );
  }
}

export function formatQuestionTypeLabel(format: QuestionFormat): string {
  const map: Record<QuestionFormat, string> = {
    statement_based: "विधान-आधारित",
    match_following: "जोड्या जुळवा",
    odd_one_out: "विसंगत / नकारात्मक",
    application_based: "उपयोजन-आधारित",
    direct_mcq: "थेट बहुपर्यायी",
  };
  return map[format] ?? format;
}
