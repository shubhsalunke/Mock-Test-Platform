import { describe, it, expect } from "vitest";
import {
  calculateMarksForAnswer,
  classifyPerformanceLevel,
  computeExamResult,
  type ScoringInputItem,
} from "../src/services/scoring";

const defaultCfg = { positiveMarks: 1, negativeMarks: 0.25, unansweredMarks: 0 };

function makeItem(
  subjectId: number,
  slug: string,
  format: ScoringInputItem["question_format"],
  state: "correct" | "incorrect" | "skipped",
): ScoringInputItem {
  return {
    subject_id: subjectId,
    subject_slug: slug,
    subject_name_mr: slug,
    subject_name_en: slug,
    question_format: format,
    is_correct: state === "skipped" ? null : state === "correct" ? 1 : 0,
    is_skipped: state === "skipped" ? 1 : 0,
    marks_awarded: null,
    time_taken_ms: 5000,
  };
}

describe("Scoring Engine", () => {
  it("computes +1, -0.25, and 0 accurately", () => {
    expect(calculateMarksForAnswer(true, false, defaultCfg)).toBe(1);
    expect(calculateMarksForAnswer(false, false, defaultCfg)).toBe(-0.25);
    expect(calculateMarksForAnswer(false, true, defaultCfg)).toBe(0);
  });

  it("calculates final score, percentage, and accuracy accurately", () => {
    const items: ScoringInputItem[] = [
      ...Array.from({ length: 60 }, () => makeItem(1, "history", "direct_mcq", "correct")),
      ...Array.from({ length: 20 }, () => makeItem(2, "science", "statement_based", "incorrect")),
      ...Array.from({ length: 10 }, () => makeItem(3, "economics", "odd_one_out", "skipped")),
    ];

    const res = computeExamResult(items, defaultCfg);
    expect(res.totalQuestions).toBe(90);
    expect(res.correctCount).toBe(60);
    expect(res.incorrectCount).toBe(20);
    expect(res.skippedCount).toBe(10);
    expect(res.attemptedCount).toBe(80);
    expect(res.positiveMarks).toBe(60);
    expect(res.negativeMarks).toBe(5);
    expect(res.finalScore).toBe(55);
    expect(res.maxMarks).toBe(90);
    expect(res.percentage).toBe(61.11);
    expect(res.accuracy).toBe(75);
    expect(res.performanceLevelMr).toBe("चांगले");
    expect(res.strongestSubjectId).toBe(1);
    expect(res.weakestSubjectId).toBe(2);
  });

  it("handles zero attempted questions without division by zero", () => {
    const items = Array.from({ length: 10 }, () =>
      makeItem(1, "history", "direct_mcq", "skipped"),
    );
    const res = computeExamResult(items, defaultCfg);
    expect(res.attemptedCount).toBe(0);
    expect(res.finalScore).toBe(0);
    expect(res.percentage).toBe(0);
    expect(res.accuracy).toBe(0);
    expect(res.performanceLevelMr).toBe("मूलभूत अभ्यास आवश्यक");
  });

  it("uses historical config snapshot instead of hardcoded marks", () => {
    const items = [
      makeItem(1, "history", "direct_mcq", "correct"),
      makeItem(1, "history", "direct_mcq", "incorrect"),
    ];
    const customCfg = { positiveMarks: 2, negativeMarks: 0.5, unansweredMarks: 0 };
    const res = computeExamResult(items, customCfg);
    expect(res.maxMarks).toBe(4);
    expect(res.finalScore).toBe(1.5);
    expect(res.percentage).toBe(37.5);
  });

  it("classifies all Marathi performance bands correctly", () => {
    expect(classifyPerformanceLevel(95)).toBe("उत्कृष्ट");
    expect(classifyPerformanceLevel(90)).toBe("उत्कृष्ट");
    expect(classifyPerformanceLevel(80)).toBe("अतिशय चांगले");
    expect(classifyPerformanceLevel(75)).toBe("अतिशय चांगले");
    expect(classifyPerformanceLevel(65)).toBe("चांगले");
    expect(classifyPerformanceLevel(60)).toBe("चांगले");
    expect(classifyPerformanceLevel(45)).toBe("अधिक सराव आवश्यक");
    expect(classifyPerformanceLevel(39.99)).toBe("मूलभूत अभ्यास आवश्यक");
  });
});
