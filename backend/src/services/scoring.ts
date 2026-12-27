import { FORMAT_LABELS_MR } from "../config/constants";
import type { ExamConfigSnapshot, QuestionFormat } from "../types";

export interface ScoringInputItem {
  subject_id: number;
  subject_slug: string;
  subject_name_mr: string;
  subject_name_en: string;
  question_format: QuestionFormat;
  is_correct: number | null; // 1, 0, or null if skipped/timeout
  is_skipped: number | null; // 1 if skipped/timeout
  marks_awarded: number | null;
  time_taken_ms: number | null;
}

export interface SubjectBreakdownItem {
  subjectId: number;
  subjectSlug: string;
  nameMr: string;
  nameEn: string;
  total: number;
  correct: number;
  incorrect: number;
  skipped: number;
  positiveMarks: number;
  negativeMarks: number;
  score: number;
  maxMarks: number;
  percentage: number;
  accuracy: number;
}

export interface FormatBreakdownItem {
  format: QuestionFormat;
  labelMr: string;
  total: number;
  correct: number;
  incorrect: number;
  skipped: number;
  score: number;
  maxMarks: number;
  accuracy: number;
}

export interface ComputedResultSummary {
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  attemptedCount: number;
  positiveMarks: number;
  negativeMarks: number;
  finalScore: number;
  maxMarks: number;
  percentage: number;
  accuracy: number;
  performanceLevelMr: string;
  subjectBreakdown: SubjectBreakdownItem[];
  formatBreakdown: FormatBreakdownItem[];
  strongestSubjectId: number | null;
  weakestSubjectId: number | null;
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function classifyPerformanceLevel(percentage: number): string {
  if (percentage >= 90) return "उत्कृष्ट";
  if (percentage >= 75) return "अतिशय चांगले";
  if (percentage >= 60) return "चांगले";
  if (percentage >= 40) return "अधिक सराव आवश्यक";
  return "मूलभूत अभ्यास आवश्यक";
}

export function calculateMarksForAnswer(
  isCorrect: boolean,
  isSkipped: boolean,
  config: Pick<
    ExamConfigSnapshot,
    "positiveMarks" | "negativeMarks" | "unansweredMarks"
  >,
): number {
  if (isSkipped) return config.unansweredMarks;
  return isCorrect ? config.positiveMarks : -config.negativeMarks;
}

export function computeExamResult(
  items: ScoringInputItem[],
  config: Pick<
    ExamConfigSnapshot,
    "positiveMarks" | "negativeMarks" | "unansweredMarks"
  >,
): ComputedResultSummary {
  const totalQuestions = items.length;
  let correctCount = 0;
  let incorrectCount = 0;
  let skippedCount = 0;
  let positiveMarks = 0;
  let negativeMarks = 0;

  const subjectMap = new Map<number, SubjectBreakdownItem>();
  const formatMap = new Map<QuestionFormat, FormatBreakdownItem>();

  for (const item of items) {
    const isSkipped =
      item.is_correct === null || item.is_skipped === 1;
    const isCorrect = !isSkipped && item.is_correct === 1;
    const isIncorrect = !isSkipped && item.is_correct === 0;
    const marks = isSkipped
      ? config.unansweredMarks
      : isCorrect
        ? config.positiveMarks
        : -config.negativeMarks;

    if (isCorrect) {
      correctCount++;
      positiveMarks += config.positiveMarks;
    } else if (isIncorrect) {
      incorrectCount++;
      negativeMarks += config.negativeMarks;
    } else {
      skippedCount++;
    }

    if (!subjectMap.has(item.subject_id)) {
      subjectMap.set(item.subject_id, {
        subjectId: item.subject_id,
        subjectSlug: item.subject_slug,
        nameMr: item.subject_name_mr,
        nameEn: item.subject_name_en,
        total: 0,
        correct: 0,
        incorrect: 0,
        skipped: 0,
        positiveMarks: 0,
        negativeMarks: 0,
        score: 0,
        maxMarks: 0,
        percentage: 0,
        accuracy: 0,
      });
    }
    const sb = subjectMap.get(item.subject_id)!;
    sb.total++;
    sb.maxMarks = round2(sb.maxMarks + config.positiveMarks);
    if (isCorrect) {
      sb.correct++;
      sb.positiveMarks = round2(sb.positiveMarks + config.positiveMarks);
    } else if (isIncorrect) {
      sb.incorrect++;
      sb.negativeMarks = round2(sb.negativeMarks + config.negativeMarks);
    } else {
      sb.skipped++;
    }
    sb.score = round2(sb.score + marks);

    if (!formatMap.has(item.question_format)) {
      formatMap.set(item.question_format, {
        format: item.question_format,
        labelMr: FORMAT_LABELS_MR[item.question_format] ?? item.question_format,
        total: 0,
        correct: 0,
        incorrect: 0,
        skipped: 0,
        score: 0,
        maxMarks: 0,
        accuracy: 0,
      });
    }
    const fb = formatMap.get(item.question_format)!;
    fb.total++;
    fb.maxMarks = round2(fb.maxMarks + config.positiveMarks);
    if (isCorrect) fb.correct++;
    else if (isIncorrect) fb.incorrect++;
    else fb.skipped++;
    fb.score = round2(fb.score + marks);
  }

  const attemptedCount = correctCount + incorrectCount;
  positiveMarks = round2(positiveMarks);
  negativeMarks = round2(negativeMarks);
  const finalScore = round2(
    positiveMarks - negativeMarks + skippedCount * config.unansweredMarks,
  );
  const maxMarks = round2(totalQuestions * config.positiveMarks);
  const percentage = maxMarks > 0 ? round2((finalScore / maxMarks) * 100) : 0;
  const accuracy =
    attemptedCount > 0 ? round2((correctCount / attemptedCount) * 100) : 0;

  const subjectBreakdown = Array.from(subjectMap.values()).map((sb) => {
    const att = sb.correct + sb.incorrect;
    return {
      ...sb,
      percentage: sb.maxMarks > 0 ? round2((sb.score / sb.maxMarks) * 100) : 0,
      accuracy: att > 0 ? round2((sb.correct / att) * 100) : 0,
    };
  });

  const formatBreakdown = Array.from(formatMap.values()).map((fb) => {
    const att = fb.correct + fb.incorrect;
    return {
      ...fb,
      accuracy: att > 0 ? round2((fb.correct / att) * 100) : 0,
    };
  });

  let strongestSubjectId: number | null = null;
  let weakestSubjectId: number | null = null;
  if (subjectBreakdown.length > 0) {
    const sorted = [...subjectBreakdown].sort(
      (a, b) => b.percentage - a.percentage || b.accuracy - a.accuracy,
    );
    strongestSubjectId = sorted[0].subjectId;
    weakestSubjectId = sorted[sorted.length - 1].subjectId;
  }

  return {
    totalQuestions,
    correctCount,
    incorrectCount,
    skippedCount,
    attemptedCount,
    positiveMarks,
    negativeMarks,
    finalScore,
    maxMarks,
    percentage,
    accuracy,
    performanceLevelMr: classifyPerformanceLevel(percentage),
    subjectBreakdown,
    formatBreakdown,
    strongestSubjectId,
    weakestSubjectId,
  };
}
