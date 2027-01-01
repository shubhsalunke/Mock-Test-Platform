export type UserRole = "admin" | "student";
export type ExamMode = "practice" | "strict";
export type OptionKey = "A" | "B" | "C" | "D";

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  account_status: "active" | "blocked";
  preferred_language: "mr" | "en";
  created_at: string;
  updated_at: string;
}

export interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface SubjectItem {
  id: number;
  slug: string;
  name_mr: string;
  name_en: string;
  description_mr: string;
  published_questions?: number;
  published_count?: number;
  topic_count?: number;
  question_count?: number;
  is_archived?: number;
  display_order?: number;
}

export interface TopicItem {
  id: number;
  subject_id: number;
  slug: string;
  name_mr: string;
  name_en: string;
  subject_name_mr?: string;
  subject_name_en?: string;
  question_count?: number;
  is_archived?: number;
  display_order?: number;
}

export interface ExamItem {
  id: number;
  slug: string;
  title_mr: string;
  title_en: string;
  description_mr: string;
  exam_type: string;
  total_questions: number;
  time_per_question_seconds: number;
  positive_marks: number;
  negative_marks: number;
  unanswered_marks: number;
  subject_distribution: Record<string, number>;
  format_distribution: Record<string, number>;
  allow_practice_mode: boolean;
  allow_strict_mode: boolean;
  randomize_questions?: boolean;
  randomize_options?: boolean;
  is_published?: boolean;
  is_default?: boolean;
  total_attempts?: number;
  completed_attempts?: number;
  avg_percentage?: number;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ExamAttemptQuestion {
  attemptQuestionId: number;
  questionId: number;
  questionOrder: number;
  subjectSlug: string;
  subjectNameMr: string;
  topicNameMr: string;
  questionFormat: string;
  formatLabelMr: string;
  difficulty: string;
  difficultyLabelMr: string;
  questionTextMr: string;
  options: Array<{ key: OptionKey; text: string }>;
  status: "pending" | "active" | "answered" | "skipped" | "timeout";
  startedAt: number | null;
  deadlineAt: number | null;
  remainingMs: number;
  isBookmarked: boolean;
  selectedOption: OptionKey | null;
  feedback: {
    isCorrect: boolean;
    isSkipped: boolean;
    correctOption: OptionKey;
    marksAwarded: number;
    explanationMr: string;
    sourceReference: string;
    messageMr: string;
  } | null;
}

export interface AttemptSnapshot {
  attempt: {
    id: string;
    exam_id: number | null;
    attempt_type: string;
    mode: ExamMode;
    status: "in_progress" | "paused" | "completed" | "abandoned";
    current_question_order: number;
    total_questions: number;
    paused_at: number | null;
    started_at: number;
    completed_at: number | null;
    active_time_ms: number;
    examTitleMr: string;
    examTitleEn: string;
    timePerQuestionSeconds: number;
    positiveMarks: number;
    negativeMarks: number;
    unansweredMarks: number;
    warningSecondsOrange: number;
    warningSecondsRed: number;
  };
  counters: {
    answered: number;
    correct?: number;
    incorrect?: number;
    skipped: number;
    remaining: number;
    liveScore?: number;
  };
  palette: Array<{
    questionOrder: number;
    status: string;
    isCorrect?: boolean | null;
    isSkipped?: boolean;
  }>;
  currentQuestion: ExamAttemptQuestion | null;
  serverNow: number;
}
