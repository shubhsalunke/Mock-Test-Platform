export type UserRole = "admin" | "student";
export type AccountStatus = "active" | "blocked";
export type ExamMode = "practice" | "strict";
export type OptionKey = "A" | "B" | "C" | "D";
export type QuestionFormat =
  | "statement_based"
  | "match_following"
  | "odd_one_out"
  | "application_based"
  | "direct_mcq";
export type DifficultyLevel = "easy" | "moderate" | "difficult" | "advanced";
export type VerificationStatus = "draft" | "verified" | "rejected";
export type PublicationStatus = "draft" | "published" | "archived";

export interface Env {
  DB: D1Database;
  ENVIRONMENT: string;
  APP_ORIGIN: string;
  TURNSTILE_SECRET: string;
  SESSION_TTL_SECONDS?: string;
  COOKIE_DOMAIN?: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  account_status: AccountStatus;
  preferred_language: "mr" | "en";
  created_at: string;
  updated_at: string;
}

export interface AppVariables {
  user: AuthUser;
  sessionHash: string;
  csrfToken: string;
  ipHash: string;
  requestId: string;
}

export interface ExamConfigSnapshot {
  examId: number | null;
  examTitleMr: string;
  examTitleEn: string;
  attemptType:
    | "full_mock"
    | "refresh"
    | "subject_practice"
    | "incorrect_practice"
    | "bookmarked_practice";
  mode: ExamMode;
  totalQuestions: number;
  timePerQuestionSeconds: number;
  positiveMarks: number;
  negativeMarks: number;
  unansweredMarks: number;
  subjectDistribution: Record<string, number>;
  formatDistribution: Record<string, number>;
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
  warningSecondsOrange: number;
  warningSecondsRed: number;
}
