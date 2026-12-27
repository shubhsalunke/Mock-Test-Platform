import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BANK_DIR = join(__dirname, "../question-bank");

export const VALID_FORMATS = [
  "statement_based",
  "match_following",
  "odd_one_out",
  "application_based",
  "direct_mcq",
] as const;

export const VALID_DIFFICULTIES = [
  "easy",
  "moderate",
  "difficult",
  "advanced",
] as const;

export const VALID_OPTIONS = ["A", "B", "C", "D"] as const;

export const DEFAULT_SUBJECT_QUOTAS: Record<string, number> = {
  history: 10,
  geography: 10,
  economics: 10,
  science: 14,
  constitution: 14,
  "current-affairs": 16,
  "arithmetic-reasoning": 16,
};

export const DEFAULT_FORMAT_QUOTAS: Record<string, number> = {
  statement_based: 26,
  match_following: 13,
  odd_one_out: 13,
  application_based: 19,
  direct_mcq: 19,
};

export interface QuestionEntry {
  subject: string;
  topic: string;
  question_format: (typeof VALID_FORMATS)[number];
  difficulty: (typeof VALID_DIFFICULTIES)[number];
  question_text_mr: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: (typeof VALID_OPTIONS)[number];
  explanation_mr: string;
  source_reference: string;
  source_date?: string | null;
  verification_date?: string | null;
  verification_status: "draft" | "verified" | "rejected";
  publication_status: "draft" | "published" | "archived";
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[।,.;:!?'"()[\]{}\-–—]/g, "")
    .trim();
}

export function fingerprintQuestion(subject: string, text: string): string {
  return createHash("sha256")
    .update(`${subject}::${normalizeText(text)}`)
    .digest("hex");
}

export function loadAllQuestions(): QuestionEntry[] {
  const files = readdirSync(BANK_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();
  const all: QuestionEntry[] = [];
  for (const file of files) {
    const raw = readFileSync(join(BANK_DIR, file), "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      throw new Error(`${file}: expected JSON array`);
    }
    for (const item of parsed) {
      all.push(item as QuestionEntry);
    }
  }
  return all;
}

function validate(): void {
  const questions = loadAllQuestions();
  const errors: string[] = [];
  const fingerprints = new Map<string, number>();
  const bySubject: Record<string, number> = {};
  const byFormat: Record<string, number> = {};
  const byCell: Record<string, number> = {};
  const byDifficulty: Record<string, number> = {};

  questions.forEach((q, idx) => {
    const label = `Q#${idx + 1} (${q.subject}/${q.topic})`;
    if (!DEFAULT_SUBJECT_QUOTAS[q.subject]) {
      errors.push(`${label}: invalid subject '${q.subject}'`);
    }
    if (!q.topic || typeof q.topic !== "string") {
      errors.push(`${label}: missing topic slug`);
    }
    if (!VALID_FORMATS.includes(q.question_format)) {
      errors.push(`${label}: invalid format '${q.question_format}'`);
    }
    if (!VALID_DIFFICULTIES.includes(q.difficulty)) {
      errors.push(`${label}: invalid difficulty '${q.difficulty}'`);
    }
    if (!VALID_OPTIONS.includes(q.correct_option)) {
      errors.push(`${label}: invalid correct_option '${q.correct_option}'`);
    }
    if (!q.question_text_mr || q.question_text_mr.trim().length < 5) {
      errors.push(`${label}: question_text_mr too short`);
    }
    for (const optKey of ["option_a", "option_b", "option_c", "option_d"] as const) {
      if (!q[optKey] || q[optKey].trim().length < 1) {
        errors.push(`${label}: missing ${optKey}`);
      }
    }
    const opts = [q.option_a, q.option_b, q.option_c, q.option_d].map((o) =>
      o.trim().toLowerCase(),
    );
    if (new Set(opts).size !== 4) {
      errors.push(`${label}: duplicate option text detected`);
    }
    if (!q.explanation_mr || q.explanation_mr.trim().length < 5) {
      errors.push(`${label}: explanation_mr too short`);
    }
    const fp = fingerprintQuestion(q.subject, q.question_text_mr);
    if (fingerprints.has(fp)) {
      errors.push(
        `${label}: duplicate question text of Q#${fingerprints.get(fp)}`,
      );
    } else {
      fingerprints.set(fp, idx + 1);
    }

    if (q.verification_status === "verified" && q.publication_status === "published") {
      bySubject[q.subject] = (bySubject[q.subject] ?? 0) + 1;
      byFormat[q.question_format] = (byFormat[q.question_format] ?? 0) + 1;
      const cell = `${q.subject}:${q.question_format}`;
      byCell[cell] = (byCell[cell] ?? 0) + 1;
      byDifficulty[q.difficulty] = (byDifficulty[q.difficulty] ?? 0) + 1;
    }
  });

  console.log(`Total questions loaded: ${questions.length}`);
  console.log("Published & verified by subject:", bySubject);
  console.log("Published & verified by format:", byFormat);
  console.log("Published & verified by difficulty:", byDifficulty);

  for (const [subj, quota] of Object.entries(DEFAULT_SUBJECT_QUOTAS)) {
    const have = bySubject[subj] ?? 0;
    if (have < quota) {
      errors.push(`Subject '${subj}': have ${have}, need at least ${quota}`);
    }
  }
  for (const [fmt, quota] of Object.entries(DEFAULT_FORMAT_QUOTAS)) {
    const have = byFormat[fmt] ?? 0;
    if (have < quota) {
      errors.push(`Format '${fmt}': have ${have}, need at least ${quota}`);
    }
  }

  if (errors.length > 0) {
    console.error("\nValidation FAILED:");
    for (const e of errors) console.error("  - " + e);
    process.exit(1);
  }
  console.log("\nAll questions validated cleanly with zero errors!");
}

const isMain = process.argv[1] && process.argv[1].endsWith("validate-questions.ts");
if (isMain) {
  validate();
}
