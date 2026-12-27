import { Hono } from "hono";
import type { AppVariables, Env } from "../types";
import { ok } from "../utils/response";
import { FORMAT_LABELS_MR } from "../config/constants";
import { loadSettingsMap } from "../services/exams";

const questions = new Hono<{ Bindings: Env; Variables: AppVariables }>();

// Public catalog endpoint for landing page (NO answer keys or question texts exposed)
questions.get("/catalog", async (c) => {
  const db = c.env.DB;
  const [subjectsRes, defaultExam, settings, statsRow] = await Promise.all([
    db
      .prepare(
        `SELECT s.id, s.slug, s.name_mr, s.name_en, s.description_mr,
                COUNT(DISTINCT CASE WHEN q.verification_status='verified' AND q.publication_status='published' THEN q.id END) AS published_count
         FROM subjects s
         LEFT JOIN questions q ON q.subject_id = s.id
         WHERE s.is_archived = 0
         GROUP BY s.id
         ORDER BY s.display_order ASC`,
      )
      .all<Record<string, unknown>>(),
    db
      .prepare(
        `SELECT title_mr, title_en, description_mr, total_questions,
                time_per_question_seconds, positive_marks, negative_marks,
                unanswered_marks, subject_distribution_json, format_distribution_json
         FROM exams
         WHERE is_default = 1 AND is_published = 1
         LIMIT 1`,
      )
      .first<Record<string, unknown>>(),
    loadSettingsMap(db),
    db
      .prepare(
        `SELECT
           COUNT(DISTINCT CASE WHEN verification_status='verified' AND publication_status='published' THEN id END) AS verified_questions,
           (SELECT COUNT(*) FROM users WHERE role='student' AND account_status='active') AS active_students,
           (SELECT COUNT(*) FROM results) AS completed_attempts
         FROM questions`,
      )
      .first<Record<string, unknown>>(),
  ]);

  return ok(c, {
    platformNameMr:
      settings.platform_name_mr ?? "MPSC व तलाठी भरती सराव परीक्षा",
    platformNameEn:
      settings.platform_name_en ?? "MPSC & Talathi Bharti Mock Test Platform",
    subjects: subjectsRes.results,
    examPattern: defaultExam
      ? {
          titleMr: defaultExam.title_mr,
          titleEn: defaultExam.title_en,
          descriptionMr: defaultExam.description_mr,
          totalQuestions: defaultExam.total_questions,
          timePerQuestionSeconds: defaultExam.time_per_question_seconds,
          positiveMarks: defaultExam.positive_marks,
          negativeMarks: defaultExam.negative_marks,
          unansweredMarks: defaultExam.unanswered_marks,
          subjectDistribution: JSON.parse(
            String(defaultExam.subject_distribution_json),
          ),
          formatDistribution: JSON.parse(
            String(defaultExam.format_distribution_json),
          ),
        }
      : null,
    formatLabelsMr: FORMAT_LABELS_MR,
    stats: statsRow,
  });
});

export default questions;
