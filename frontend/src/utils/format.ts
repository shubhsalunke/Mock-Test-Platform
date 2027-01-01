export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

export function formatDateMr(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("mr-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function formatDateEn(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function computeMarks(
  correct: number,
  incorrect: number,
  skipped: number,
  positive = 1,
  negative = 0.25,
  unanswered = 0,
): number {
  const raw = correct * positive - incorrect * negative + skipped * unanswered;
  return Math.round((raw + Number.EPSILON) * 100) / 100;
}

export function classifyPerformanceMr(percentage: number): string {
  if (percentage >= 90) return "उत्कृष्ट";
  if (percentage >= 75) return "अतिशय चांगले";
  if (percentage >= 60) return "चांगले";
  if (percentage >= 40) return "अधिक सराव आवश्यक";
  return "मूलभूत अभ्यास आवश्यक";
}

export const FORMAT_LABELS_MR: Record<string, string> = {
  statement_based: "विधान-आधारित",
  match_following: "जोड्या जुळवा",
  odd_one_out: "विसंगत / नकारात्मक",
  application_based: "उपयोजन-आधारित",
  direct_mcq: "थेट बहुपर्यायी",
};

export const FORMAT_LABELS_EN: Record<string, string> = {
  statement_based: "Statement-Based",
  match_following: "Match the Following",
  odd_one_out: "Odd One Out",
  application_based: "Application-Based",
  direct_mcq: "Direct MCQ",
};

export const DIFFICULTY_LABELS_MR: Record<string, string> = {
  easy: "सोपे",
  moderate: "मध्यम",
  difficult: "कठीण",
  advanced: "अतिशय कठीण",
};

export const DIFFICULTY_LABELS_EN: Record<string, string> = {
  easy: "Easy",
  moderate: "Moderate",
  difficult: "Difficult",
  advanced: "Advanced",
};

export const SUBJECT_LABELS_MR: Record<string, string> = {
  history: "इतिहास",
  geography: "भूगोल",
  economics: "अर्थशास्त्र",
  science: "सामान्य विज्ञान",
  constitution: "भारतीय राज्यघटना",
  "current-affairs": "चालू घडामोडी",
  "arithmetic-reasoning": "अंकगणित व बुद्धिमत्ता",
};

export const SUBJECT_LABELS_EN: Record<string, string> = {
  history: "History",
  geography: "Geography",
  economics: "Economics",
  science: "General Science",
  constitution: "Indian Constitution",
  "current-affairs": "Current Affairs",
  "arithmetic-reasoning": "Arithmetic & Reasoning",
};

export function classifyPerformanceEn(percentage: number): string {
  if (percentage >= 90) return "Excellent";
  if (percentage >= 75) return "Very Good";
  if (percentage >= 60) return "Good";
  if (percentage >= 40) return "Needs More Practice";
  return "Needs Foundational Study";
}
