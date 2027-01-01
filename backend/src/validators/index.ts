import { z } from "zod";
import { DIFFICULTY_LEVELS, OPTION_KEYS, QUESTION_FORMATS } from "../config/constants";

const phoneSchema = z
  .string()
  .trim()
  .transform((val) => {
    const cleaned = val.replace(/[\s\-()]/g, "");
    return cleaned.startsWith("+91")
      ? cleaned.slice(3)
      : cleaned.startsWith("91") && cleaned.length === 12
        ? cleaned.slice(2)
        : cleaned;
  })
  .refine((val) => /^[6-9]\d{9}$/.test(val), {
    message: "Enter a valid 10-digit mobile number (वैध 10-अंकी मोबाईल नंबर टाका)",
  });

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
  phone: phoneSchema.optional(),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters")
    .max(128, "Password must be at most 128 characters"),
  preferred_language: z.enum(["mr", "en"]).optional(),
  turnstileToken: z.string().min(1, "Please complete verification").max(2048),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
  password: z.string().min(1, "Password is required").max(128),
  turnstileToken: z.string().min(1, "Please complete verification").max(2048),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z
    .string()
    .min(10, "New password must be at least 10 characters")
    .max(128),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: phoneSchema.nullable().optional(),
  preferred_language: z.enum(["mr", "en"]).optional(),
});

export const createQuestionSchema = z.object({
  subject_id: z.number().int().positive(),
  topic_id: z.number().int().positive(),
  question_format: z.enum(QUESTION_FORMATS),
  difficulty: z.enum(DIFFICULTY_LEVELS).default("moderate"),
  question_text_mr: z.string().trim().min(5).max(4000),
  option_a: z.string().trim().min(1).max(1000),
  option_b: z.string().trim().min(1).max(1000),
  option_c: z.string().trim().min(1).max(1000),
  option_d: z.string().trim().min(1).max(1000),
  correct_option: z.enum(OPTION_KEYS),
  explanation_mr: z.string().trim().min(3).max(4000),
  source_reference: z.string().trim().max(500).default(""),
  source_date: z.string().trim().max(40).nullable().optional(),
  verification_date: z.string().trim().max(40).nullable().optional(),
  verification_status: z.enum(["draft", "verified", "rejected"]).default("draft"),
  publication_status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export const updateQuestionSchema = createQuestionSchema.partial();

export const importQuestionItemSchema = z.object({
  subject: z.string().trim().min(1),
  topic: z.string().trim().min(1),
  question_format: z.enum(QUESTION_FORMATS),
  difficulty: z.enum(DIFFICULTY_LEVELS).default("moderate"),
  question_text_mr: z.string().trim().min(5).max(4000),
  option_a: z.string().trim().min(1).max(1000),
  option_b: z.string().trim().min(1).max(1000),
  option_c: z.string().trim().min(1).max(1000),
  option_d: z.string().trim().min(1).max(1000),
  correct_option: z.enum(OPTION_KEYS),
  explanation_mr: z.string().trim().min(3).max(4000),
  source_reference: z.string().trim().max(500).optional().default(""),
  source_date: z.string().trim().max(40).nullable().optional(),
});

export const bulkQuestionActionSchema = z.object({
  ids: z.array(z.number().int().positive()).min(1).max(200),
  action: z.enum(["verify", "reject", "publish", "unpublish", "archive"]),
});

export const createSubjectSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .min(2)
    .max(60),
  name_mr: z.string().trim().min(1).max(120),
  name_en: z.string().trim().min(1).max(120),
  description_mr: z.string().trim().max(500).default(""),
  display_order: z.number().int().min(0).max(999).default(0),
});

export const updateSubjectSchema = z.object({
  name_mr: z.string().trim().min(1).max(120).optional(),
  name_en: z.string().trim().min(1).max(120).optional(),
  description_mr: z.string().trim().max(500).optional(),
  display_order: z.number().int().min(0).max(999).optional(),
  is_archived: z.boolean().optional(),
});

export const createTopicSchema = z.object({
  subject_id: z.number().int().positive(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .min(2)
    .max(80),
  name_mr: z.string().trim().min(1).max(160),
  name_en: z.string().trim().min(1).max(160),
  display_order: z.number().int().min(0).max(999).default(0),
});

export const updateTopicSchema = z.object({
  name_mr: z.string().trim().min(1).max(160).optional(),
  name_en: z.string().trim().min(1).max(160).optional(),
  display_order: z.number().int().min(0).max(999).optional(),
  is_archived: z.boolean().optional(),
});

const distributionRecord = z.record(z.string(), z.number().int().min(0).max(200));

export const createExamSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/)
    .min(2)
    .max(100),
  title_mr: z.string().trim().min(2).max(200),
  title_en: z.string().trim().min(2).max(200),
  description_mr: z.string().trim().max(1000).default(""),
  exam_type: z.enum(["mock", "practice", "subject", "custom"]).default("mock"),
  selection_mode: z.enum(["dynamic", "fixed"]).default("dynamic"),
  total_questions: z.number().int().min(1).max(200),
  time_per_question_seconds: z.number().int().min(5).max(300),
  positive_marks: z.number().positive().max(20),
  negative_marks: z.number().min(0).max(10),
  unanswered_marks: z.number().min(-5).max(5).default(0),
  subject_distribution: distributionRecord,
  format_distribution: distributionRecord,
  allow_practice_mode: z.boolean().default(true),
  allow_strict_mode: z.boolean().default(true),
  randomize_questions: z.boolean().default(true),
  randomize_options: z.boolean().default(true),
  is_published: z.boolean().default(true),
  is_default: z.boolean().default(false),
});

export const updateExamSchema = createExamSchema.partial();

export const updateStudentStatusSchema = z.object({
  account_status: z.enum(["active", "blocked"]),
  reason: z.string().trim().max(300).optional(),
});

export const updateSettingsSchema = z.record(z.string(), z.unknown());

export const startTestSchema = z.object({
  examId: z.number().int().positive().optional(),
  mode: z.enum(["practice", "strict"]).default("practice"),
  attemptType: z
    .enum([
      "full_mock",
      "refresh",
      "subject_practice",
      "incorrect_practice",
      "bookmarked_practice",
    ])
    .default("full_mock"),
  subjectSlug: z.string().trim().min(1).max(60).optional(),
  questionCount: z.number().int().min(1).max(200).optional(),
  allowReuseAttempted: z.boolean().default(false),
  confirmReplaceActive: z.boolean().default(false),
});

export const answerQuestionSchema = z.object({
  attemptQuestionId: z.number().int().positive(),
  selectedOption: z.enum(OPTION_KEYS),
});

export const bookmarkSchema = z.object({
  questionId: z.number().int().positive(),
  note: z.string().trim().max(500).optional().default(""),
});
