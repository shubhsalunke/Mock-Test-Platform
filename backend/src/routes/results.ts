import { Hono } from "hono";
import type { AppVariables, Env } from "../types";
import { requireAuth } from "../middleware/security";
import { escapeCsvCell, fail } from "../utils/response";

const results = new Hono<{ Bindings: Env; Variables: AppVariables }>();

results.use("*", requireAuth);

results.get("/:id/download", async (c) => {
  const attemptId = c.req.param("id");
  const user = c.get("user");
  const format = c.req.query("format") === "json" ? "json" : "csv";

  const resultRow = await c.env.DB.prepare(
    `SELECT r.*, ta.attempt_type, u.name AS student_name, u.email AS student_email,
            COALESCE(e.title_mr, 'सराव परीक्षा') AS exam_title_mr
     FROM results r
     JOIN test_attempts ta ON ta.id = r.attempt_id
     JOIN users u ON u.id = r.user_id
     LEFT JOIN exams e ON e.id = r.exam_id
     WHERE r.attempt_id = ?`,
  )
    .bind(attemptId)
    .first<Record<string, unknown>>();

  if (!resultRow) {
    return fail(c, 404, "RESULT_NOT_FOUND", "निकाल आढळला नाही.");
  }
  if (user.role !== "admin" && Number(resultRow.user_id) !== user.id) {
    return fail(c, 403, "FORBIDDEN", "या निकालात प्रवेश करण्याची परवानगी नाही.");
  }

  const subjects = JSON.parse(
    String(resultRow.subject_breakdown_json),
  ) as Array<Record<string, unknown>>;

  if (format === "json") {
    const payload = {
      attemptId,
      studentName: resultRow.student_name,
      examTitle: resultRow.exam_title_mr,
      mode: resultRow.mode,
      completedAt: resultRow.completed_at,
      totalQuestions: resultRow.total_questions,
      correctCount: resultRow.correct_count,
      incorrectCount: resultRow.incorrect_count,
      skippedCount: resultRow.skipped_count,
      positiveMarks: resultRow.positive_marks,
      negativeMarks: resultRow.negative_marks,
      finalScore: resultRow.final_score,
      maxMarks: resultRow.max_marks,
      percentage: resultRow.percentage,
      accuracy: resultRow.accuracy,
      performanceLevel: resultRow.performance_level_mr,
      activeTimeMs: resultRow.active_time_ms,
      subjectBreakdown: subjects,
    };
    return c.body(JSON.stringify(payload, null, 2), 200, {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="mpsc-result-${attemptId.slice(0, 8)}.json"`,
    });
  }

  const lines: string[] = [
    ["Field", "Value"].map(escapeCsvCell).join(","),
    ["Student", resultRow.student_name].map(escapeCsvCell).join(","),
    ["Exam", resultRow.exam_title_mr].map(escapeCsvCell).join(","),
    ["Mode", resultRow.mode].map(escapeCsvCell).join(","),
    ["Completed At", resultRow.completed_at].map(escapeCsvCell).join(","),
    ["Total Questions", resultRow.total_questions].map(escapeCsvCell).join(","),
    ["Correct", resultRow.correct_count].map(escapeCsvCell).join(","),
    ["Incorrect", resultRow.incorrect_count].map(escapeCsvCell).join(","),
    ["Skipped", resultRow.skipped_count].map(escapeCsvCell).join(","),
    ["Positive Marks", resultRow.positive_marks].map(escapeCsvCell).join(","),
    ["Negative Marks", resultRow.negative_marks].map(escapeCsvCell).join(","),
    ["Final Score", `${resultRow.final_score} / ${resultRow.max_marks}`]
      .map(escapeCsvCell)
      .join(","),
    ["Percentage", `${resultRow.percentage}%`].map(escapeCsvCell).join(","),
    ["Accuracy", `${resultRow.accuracy}%`].map(escapeCsvCell).join(","),
    ["Performance Level", resultRow.performance_level_mr]
      .map(escapeCsvCell)
      .join(","),
    "",
    [
      "Subject",
      "Total",
      "Correct",
      "Incorrect",
      "Skipped",
      "Score",
      "Max Marks",
      "Accuracy %",
    ]
      .map(escapeCsvCell)
      .join(","),
    ...subjects.map((s) =>
      [
        s.nameMr,
        s.total,
        s.correct,
        s.incorrect,
        s.skipped,
        s.score,
        s.maxMarks,
        s.accuracy,
      ]
        .map(escapeCsvCell)
        .join(","),
    ),
  ];

  // Add UTF-8 BOM for proper Marathi rendering in Excel
  return c.body("\uFEFF" + lines.join("\r\n"), 200, {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="mpsc-result-${attemptId.slice(0, 8)}.csv"`,
  });
});

export default results;
