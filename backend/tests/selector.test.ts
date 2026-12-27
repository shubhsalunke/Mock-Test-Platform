import { describe, it, expect } from "vitest";
import {
  DEFAULT_FORMAT_DISTRIBUTION,
  DEFAULT_SUBJECT_DISTRIBUTION,
} from "../src/config/constants";
import {
  selectConstrainedQuestions,
  type CandidateQuestion,
} from "../src/utils/questionSelector";
import type { QuestionFormat } from "../src/types";

const MATRIX: Record<string, Record<QuestionFormat, number>> = {
  history: { statement_based: 3, match_following: 2, odd_one_out: 1, application_based: 2, direct_mcq: 2 },
  geography: { statement_based: 3, match_following: 2, odd_one_out: 1, application_based: 2, direct_mcq: 2 },
  economics: { statement_based: 3, match_following: 2, odd_one_out: 2, application_based: 2, direct_mcq: 1 },
  science: { statement_based: 4, match_following: 2, odd_one_out: 2, application_based: 3, direct_mcq: 3 },
  constitution: { statement_based: 5, match_following: 2, odd_one_out: 2, application_based: 2, direct_mcq: 3 },
  "current-affairs": { statement_based: 5, match_following: 2, odd_one_out: 2, application_based: 3, direct_mcq: 4 },
  "arithmetic-reasoning": { statement_based: 3, match_following: 1, odd_one_out: 3, application_based: 5, direct_mcq: 4 },
};

function buildPool(sets: number, markFirstSetAttempted = false): CandidateQuestion[] {
  const pool: CandidateQuestion[] = [];
  let id = 1;
  let subjId = 1;
  for (const [subject, fmts] of Object.entries(MATRIX)) {
    for (const [format, count] of Object.entries(fmts) as Array<[QuestionFormat, number]>) {
      for (let set = 0; set < sets; set++) {
        for (let k = 0; k < count; k++) {
          pool.push({
            id: id++,
            current_version_id: id,
            subject_id: subjId,
            subject_slug: subject,
            question_format: format,
            difficulty: "moderate",
            correct_option: "B",
            was_attempted: markFirstSetAttempted && set === 0,
          });
        }
      }
    }
    subjId++;
  }
  return pool;
}

describe("selectConstrainedQuestions (Max-Flow Subject x Format)", () => {
  it("selects exactly 90 unique questions matching both subject and format distributions", () => {
    const pool = buildPool(2, false);
    const res = selectConstrainedQuestions(pool, {
      subjectDistribution: DEFAULT_SUBJECT_DISTRIBUTION,
      formatDistribution: DEFAULT_FORMAT_DISTRIBUTION,
      allowReuseAttempted: false,
      randomizeQuestions: true,
      randomizeOptions: true,
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.selected).toHaveLength(90);
    expect(new Set(res.selected.map((s) => s.question.id)).size).toBe(90);

    const bySubj: Record<string, number> = {};
    const byFmt: Record<string, number> = {};
    for (const s of res.selected) {
      bySubj[s.question.subject_slug] = (bySubj[s.question.subject_slug] ?? 0) + 1;
      byFmt[s.question.question_format] = (byFmt[s.question.question_format] ?? 0) + 1;
      // Option permutation preserves exact correct answer mapping
      const displayIdx = ["A", "B", "C", "D"].indexOf(s.correctOptionDisplay);
      expect(s.optionOrder[displayIdx]).toBe(s.question.correct_option);
      expect(new Set(s.optionOrder).size).toBe(4);
    }

    expect(bySubj).toEqual(DEFAULT_SUBJECT_DISTRIBUTION);
    expect(byFmt).toEqual(DEFAULT_FORMAT_DISTRIBUTION);
  });

  it("avoids previously attempted questions during refresh when a second fresh set exists", () => {
    const pool = buildPool(2, true);
    const res = selectConstrainedQuestions(pool, {
      subjectDistribution: DEFAULT_SUBJECT_DISTRIBUTION,
      formatDistribution: DEFAULT_FORMAT_DISTRIBUTION,
      allowReuseAttempted: false,
      randomizeQuestions: true,
      randomizeOptions: true,
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.reusedCount).toBe(0);
    expect(res.selected.every((s) => !s.question.was_attempted)).toBe(true);
  });

  it("returns structured shortage details when unused questions are insufficient", () => {
    const pool = buildPool(1, true); // all 90 already attempted
    const res = selectConstrainedQuestions(pool, {
      subjectDistribution: DEFAULT_SUBJECT_DISTRIBUTION,
      formatDistribution: DEFAULT_FORMAT_DISTRIBUTION,
      allowReuseAttempted: false,
      randomizeQuestions: true,
      randomizeOptions: true,
    });

    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.shortage.totalRequired).toBe(90);
    expect(res.shortage.totalUnattemptedSelectable).toBe(0);
    expect(res.shortage.canReuseAttempted).toBe(true);
    expect(res.shortage.bySubject.length).toBe(7);
    expect(res.shortage.byFormat.length).toBe(5);
  });

  it("allows explicit reuse when allowReuseAttempted is true", () => {
    const pool = buildPool(1, true);
    const res = selectConstrainedQuestions(pool, {
      subjectDistribution: DEFAULT_SUBJECT_DISTRIBUTION,
      formatDistribution: DEFAULT_FORMAT_DISTRIBUTION,
      allowReuseAttempted: true,
      randomizeQuestions: true,
      randomizeOptions: true,
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.selected).toHaveLength(90);
    expect(res.reusedCount).toBe(90);
  });

  it("rejects mismatched subject and format totals", () => {
    expect(() =>
      selectConstrainedQuestions(buildPool(1), {
        subjectDistribution: { history: 10 },
        formatDistribution: { direct_mcq: 9 },
        allowReuseAttempted: false,
        randomizeQuestions: false,
        randomizeOptions: false,
      }),
    ).toThrow(/must equal/);
  });
});
