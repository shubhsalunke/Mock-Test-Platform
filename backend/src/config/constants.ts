import type { DifficultyLevel, QuestionFormat } from "../types";

export const SESSION_COOKIE_NAME = "mpsc_session";
export const CSRF_COOKIE_NAME = "mpsc_csrf";
export const DEFAULT_SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours
export const PBKDF2_ITERATIONS = 100_000;

export const OPTION_KEYS = ["A", "B", "C", "D"] as const;

export const QUESTION_FORMATS = [
  "statement_based",
  "match_following",
  "odd_one_out",
  "application_based",
  "direct_mcq",
] as const;

export const DIFFICULTY_LEVELS = [
  "easy",
  "moderate",
  "difficult",
  "advanced",
] as const;

export const FORMAT_LABELS_MR: Record<QuestionFormat, string> = {
  statement_based: "विधान-आधारित",
  match_following: "जोड्या जुळवा",
  odd_one_out: "विसंगत / नकारात्मक",
  application_based: "उपयोजन-आधारित",
  direct_mcq: "थेट बहुपर्यायी",
};

export const DIFFICULTY_LABELS_MR: Record<DifficultyLevel, string> = {
  easy: "सोपे",
  moderate: "मध्यम",
  difficult: "कठीण",
  advanced: "अतिशय कठीण",
};

export const DEFAULT_SUBJECT_DISTRIBUTION: Record<string, number> = {
  history: 10,
  geography: 10,
  economics: 10,
  science: 14,
  constitution: 14,
  "current-affairs": 16,
  "arithmetic-reasoning": 16,
};

export const DEFAULT_FORMAT_DISTRIBUTION: Record<QuestionFormat, number> = {
  statement_based: 26,
  match_following: 13,
  odd_one_out: 13,
  application_based: 19,
  direct_mcq: 19,
};

export const DEFAULT_EXAM_CONFIG = {
  totalQuestions: 90,
  timePerQuestionSeconds: 25,
  positiveMarks: 1,
  negativeMarks: 0.25,
  unansweredMarks: 0,
  warningSecondsOrange: 10,
  warningSecondsRed: 5,
};

export const RATE_LIMITS = {
  login: { maxAttempts: 10, windowSeconds: 900, lockSeconds: 900 },
  register: { maxAttempts: 6, windowSeconds: 3600, lockSeconds: 1800 },
  changePassword: { maxAttempts: 5, windowSeconds: 900, lockSeconds: 900 },
};

export const MAX_JSON_BODY_BYTES = 2 * 1024 * 1024; // 2 MB (supports bulk question imports)
