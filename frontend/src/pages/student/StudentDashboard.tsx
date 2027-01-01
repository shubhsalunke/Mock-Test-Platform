import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  PlayCircle,
  BookOpen,
  ArrowRight,
  Clock,
  Award,
  TrendingUp,
  Target,
  AlertTriangle,
  Bookmark,
  ChevronRight,
  Sparkles,
  Landmark,
  Globe2,
  FlaskConical,
  Scale,
  Newspaper,
  Calculator,
  LineChart,
} from "lucide-react";
import { apiRequest } from "../../services/api";
import { ErrorBanner, Spinner } from "../../components/common/UI";
import { formatDateEn, formatDateMr } from "../../utils/format";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import type { ExamItem, SubjectItem } from "../../types";

interface DashboardData {
  stats: {
    completed_tests: number;
    avg_percentage: number;
    best_percentage: number;
    avg_accuracy: number;
    total_correct: number;
    total_incorrect: number;
    incorrect_questions_count: number;
    bookmarks_count: number;
  };
  activeAttempt: {
    id: string;
    mode: "practice" | "strict";
    status: string;
    currentQuestionOrder: number;
    totalQuestions: number;
    attemptType: string;
  } | null;
  recentResults: Array<{
    attempt_id: string;
    mode: string;
    total_questions: number;
    final_score: number;
    max_marks: number;
    percentage: number;
    accuracy: number;
    performance_level_mr: string;
    completed_at: string;
    exam_title_mr: string;
  }>;
  availableExams: ExamItem[];
  subjects: SubjectItem[];
  subjectProgress: Array<{
    slug: string;
    nameMr: string;
    total: number;
    correct: number;
    percentage: number;
    accuracy: number;
  }>;
}

const DEFAULT_QUOTA: Record<string, number> = {
  history: 10,
  geography: 10,
  economics: 10,
  science: 14,
  constitution: 14,
  "current-affairs": 16,
  "arithmetic-reasoning": 16,
};

const SUBJECT_META: Record<
  string,
  { icon: typeof BookOpen; chipClass: string }
> = {
  history: {
    icon: Landmark,
    chipClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  },
  geography: {
    icon: Globe2,
    chipClass:
      "bg-teal-100 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300",
  },
  economics: {
    icon: LineChart,
    chipClass:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
  },
  science: {
    icon: FlaskConical,
    chipClass:
      "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
  },
  constitution: {
    icon: Scale,
    chipClass:
      "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  },
  "current-affairs": {
    icon: Newspaper,
    chipClass:
      "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  },
  "arithmetic-reasoning": {
    icon: Calculator,
    chipClass:
      "bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300",
  },
};

const DEFAULT_SUBJECT_META = {
  icon: BookOpen,
  chipClass: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

const FOCUS_RING =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-1 focus-visible:ring-offset-white dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-[#0F172A]";

function getGreetingEn(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function useCountUp(target: number, durationMs = 600): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || target === 0) {
      setValue(target);
      return;
    }

    let frameId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, durationMs]);

  return value;
}

function StatCard({
  label,
  value,
  suffix = "",
  sub,
  icon: Icon,
  isAccent = false,
}: {
  label: string;
  value: number;
  suffix?: string;
  sub?: React.ReactNode;
  icon: typeof Award;
  isAccent?: boolean;
}) {
  const animated = useCountUp(value);

  return (
    <div className="sk-surface sk-card-hover p-4 flex flex-col justify-between gap-2.5 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
          {label}
        </span>
        <span
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
            isAccent
              ? "bg-[#F59E0B]/15 text-[#B45309] dark:text-[#F59E0B]"
              : "bg-[#4F46E5]/10 text-[#4F46E5] dark:bg-[#4F46E5]/20 dark:text-indigo-300"
          }`}
        >
          <Icon className="w-4 h-4" />
        </span>
      </div>
      <div>
        <p className="text-2xl font-bold tracking-tight tabular-nums text-[#0F172A] dark:text-white leading-none">
          {animated}
          {suffix}
        </p>
        {sub && (
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

export function StudentDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, isEnglish } = useLanguage();

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setData(await apiRequest<DashboardData>("/student/dashboard"));
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : t("डॅशबोर्ड लोड करता आला नाही.", "Failed to load dashboard."),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  if (loading) return <Spinner label={t("लोड होत आहे...", "Loading...")} />;
  if (error || !data) {
    return (
      <ErrorBanner
        message={error || t("डेटा उपलब्ध नाही.", "No data available.")}
        onRetry={load}
      />
    );
  }

  const isNewStudent = data.stats.completed_tests === 0;
  const userName = user?.name?.trim() || "";
  const progressBySlug = new Map(data.subjectProgress.map((sp) => [sp.slug, sp]));

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 1. Compact Hero Card — Fits comfortably above fold on 1366x768 */}
      <section className="sk-hero px-5 py-4 sm:px-6 sm:py-5 text-white sk-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight leading-snug">
              {t(
                userName ? `नमस्कार, ${userName}` : "नमस्कार",
                userName ? `${getGreetingEn()}, ${userName}` : getGreetingEn(),
              )}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-200">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 whitespace-nowrap tabular-nums">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                90 Q
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 whitespace-nowrap tabular-nums">
                25s / Q
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 whitespace-nowrap tabular-nums">
                +1 / -0.25
              </span>
            </div>
          </div>

          <div className="shrink-0">
            {data.activeAttempt ? (
              <button
                type="button"
                onClick={() => navigate(`/exam/${data.activeAttempt!.id}`)}
                className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-[#0F172A] font-bold text-sm inline-flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 shadow-lg shadow-amber-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
              >
                <PlayCircle className="w-4 h-4 shrink-0" />
                <span>
                  {t(
                    `पुढे सुरू ठेवा (${data.activeAttempt.currentQuestionOrder}/${data.activeAttempt.totalQuestions})`,
                    `Resume Test (${data.activeAttempt.currentQuestionOrder}/${data.activeAttempt.totalQuestions})`,
                  )}
                </span>
              </button>
            ) : (
              <Link
                to="/student/mock-test"
                className="w-full sm:w-auto h-11 px-7 rounded-xl bg-[#4F46E5] hover:bg-indigo-500 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 shadow-lg shadow-indigo-600/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
              >
                <PlayCircle className="w-4 h-4 shrink-0" />
                <span>{t("मॉक टेस्ट सुरू करा", "Start Mock Test")}</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 2. Compact Stats / New Student Prompt */}
      <section className="sk-fade-in" style={{ animationDelay: "50ms" }}>
        {isNewStudent ? (
          <div className="sk-surface px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[#F59E0B]/15 text-[#B45309] dark:text-[#F59E0B] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0F172A] dark:text-white leading-snug">
                  {t("तुमची पहिली परीक्षा द्या · Take your first test", "Take your first test")}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t(
                    "पहिली चाचणी पूर्ण केल्यावर तुमचा स्कोर आणि अचूकता येथे दिसेल.",
                    "Complete one test to unlock your score, best score, and accuracy stats.",
                  )}
                </p>
              </div>
            </div>
            <Link
              to="/student/practice"
              className={`shrink-0 h-9 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#4F46E5] dark:hover:border-indigo-400 text-xs font-semibold text-[#0F172A] dark:text-white inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${FOCUS_RING}`}
            >
              <BookOpen className="w-3.5 h-3.5 text-[#4F46E5] dark:text-indigo-400" />
              {t("सराव मोड", "Try Practice")}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label={t("पूर्ण परीक्षा · Tests", "Tests Completed")}
              value={data.stats.completed_tests}
              icon={Award}
            />
            <StatCard
              label={t("सरासरी · Avg Score", "Avg Score")}
              value={Math.round(data.stats.avg_percentage)}
              suffix="%"
              icon={TrendingUp}
            />
            <StatCard
              label={t("सर्वोच्च · Best Score", "Best Score")}
              value={Math.round(data.stats.best_percentage)}
              suffix="%"
              icon={Sparkles}
              isAccent
            />
            <StatCard
              label={t("अचूकता · Accuracy", "Accuracy")}
              value={Math.round(data.stats.avg_accuracy)}
              suffix="%"
              icon={Target}
              sub={
                <span className="tabular-nums">
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                    {data.stats.total_correct} {t("बरोबर", "correct")}
                  </span>
                  {" · "}
                  <span className="text-rose-700 dark:text-rose-400 font-medium">
                    {data.stats.total_incorrect} {t("चूक", "wrong")}
                  </span>
                </span>
              }
            />
          </div>
        )}
      </section>

      {/* 3. Responsive Subject Card Grid (3 desktop, 2 tablet, 1 mobile) */}
      <section className="space-y-3 sk-fade-in" style={{ animationDelay: "100ms" }}>
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
            {t("विषयानुसार सराव · Subjects", "Subjects")}
          </h2>
          <Link
            to="/student/subjects"
            className={`inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] dark:text-indigo-400 hover:underline rounded-lg px-1.5 py-0.5 whitespace-nowrap ${FOCUS_RING}`}
          >
            {t("सर्व पहा", "View all")}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.subjects.map((subject) => {
            const prog = progressBySlug.get(subject.slug);
            const pct = prog ? Math.round(prog.accuracy) : 0;
            const bankCount = subject.published_questions ?? DEFAULT_QUOTA[subject.slug] ?? 0;
            const meta = SUBJECT_META[subject.slug] ?? DEFAULT_SUBJECT_META;
            const SubjectIcon = meta.icon;

            return (
              <div
                key={subject.id}
                className="sk-surface sk-card-hover p-4 flex flex-col gap-3 min-w-0"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.chipClass}`}
                    >
                      <SubjectIcon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white truncate">
                        {isEnglish ? subject.name_en : subject.name_mr}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                        {bankCount} {t("प्रश्न", "questions")}
                        {!isEnglish && (
                          <span className="text-slate-400 dark:text-slate-500"> · {subject.name_en}</span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress Bar + single-line status */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 rounded-full bg-slate-200/80 dark:bg-slate-700/70 overflow-hidden min-w-0">
                    <div
                      className="h-full rounded-full bg-[#4F46E5] dark:bg-indigo-400 transition-[width] duration-500 ease-out"
                      style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap shrink-0">
                    {prog ? `${pct}%` : t("नवीन", "Not started")}
                  </span>
                </div>

                {/* Practice Button */}
                <Link
                  to="/student/subjects"
                  className={`mt-auto h-9 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/80 hover:border-[#4F46E5] hover:text-[#4F46E5] dark:hover:border-indigo-400 dark:hover:text-indigo-300 text-xs font-semibold text-[#0F172A] dark:text-slate-200 inline-flex items-center justify-center gap-1.5 transition-colors ${FOCUS_RING}`}
                >
                  <span>{t("सराव · Practice", "Practice")}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Secondary Row — Available Exams & Quick Review / Recent Results */}
      <section className="grid lg:grid-cols-2 gap-4 sm:gap-5 sk-fade-in" style={{ animationDelay: "150ms" }}>
        {/* Available Exams */}
        <div className="sk-surface p-4 sm:p-5 space-y-3 min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-[#0F172A] dark:text-white">
            {t("उपलब्ध परीक्षा · Available Exams", "Available Exams")}
          </h2>
          <div className="space-y-3">
            {data.availableExams.map((exam) => (
              <div
                key={exam.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-white leading-snug">
                    {isEnglish ? exam.title_en : exam.title_mr}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 tabular-nums flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {exam.total_questions} Q · {exam.time_per_question_seconds}s/Q · +{exam.positive_marks} / -{exam.negative_marks}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {exam.allow_practice_mode && (
                    <Link
                      to={`/student/practice?examId=${exam.id}`}
                      className={`h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center whitespace-nowrap ${FOCUS_RING}`}
                    >
                      {t("सराव", "Practice")}
                    </Link>
                  )}
                  {exam.allow_strict_mode && (
                    <Link
                      to={`/student/mock-test?examId=${exam.id}`}
                      className={`h-9 px-3.5 rounded-xl bg-[#0F172A] dark:bg-[#4F46E5] text-white text-xs font-semibold hover:opacity-90 inline-flex items-center transition-opacity whitespace-nowrap ${FOCUS_RING}`}
                    >
                      {t("परीक्षा", "Live Test")}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Results or Quick Revision */}
        <div className="sk-surface p-4 sm:p-5 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-bold text-[#0F172A] dark:text-white">
              {data.recentResults.length > 0
                ? t("मागील निकाल · Recent Results", "Recent Results")
                : t("उजळणी साधने · Revision", "Quick Revision")}
            </h2>
            {data.recentResults.length > 0 && (
              <Link
                to="/student/history"
                className={`inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] dark:text-indigo-400 hover:underline rounded-lg px-1.5 py-0.5 whitespace-nowrap ${FOCUS_RING}`}
              >
                {t("सर्व पहा", "View all")}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {data.recentResults.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <Link
                to="/student/incorrect"
                className={`flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors ${FOCUS_RING}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#F59E0B]/15 text-[#B45309] dark:text-[#F59E0B] flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-white truncate">
                      {t("चुकलेले प्रश्न · Mistakes", "Mistakes Review")}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                      {data.stats.incorrect_questions_count} {t("प्रश्न पुनरावलोकनासाठी", "questions saved to retry")}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </Link>

              <Link
                to="/student/bookmarks"
                className={`flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors ${FOCUS_RING}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#4F46E5]/10 text-[#4F46E5] dark:bg-[#4F46E5]/20 dark:text-indigo-300 flex items-center justify-center shrink-0">
                    <Bookmark className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-white truncate">
                      {t("जतन केलेले · Bookmarks", "Saved Bookmarks")}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                      {data.stats.bookmarks_count} {t("जतन केलेले प्रश्न", "bookmarked questions")}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.recentResults.map((r) => {
                const isPass = r.percentage >= 60;
                return (
                  <Link
                    key={r.attempt_id}
                    to={`/student/results/${r.attempt_id}`}
                    className={`flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${FOCUS_RING}`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-white truncate">
                        {r.exam_title_mr}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums truncate">
                        {r.final_score}/{r.max_marks} · {isEnglish ? formatDateEn(r.completed_at) : formatDateMr(r.completed_at)}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold tabular-nums shrink-0 ${
                        isPass
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                      }`}
                    >
                      {r.percentage}%
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
