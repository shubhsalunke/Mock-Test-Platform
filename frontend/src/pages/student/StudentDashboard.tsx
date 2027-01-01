import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  PlayCircle,
  BookOpen,
  RefreshCw,
  Award,
  CheckCircle2,
  AlertTriangle,
  Bookmark,
  ArrowRight,
  Clock,
  TrendingUp,
} from "lucide-react";
import { apiRequest } from "../../services/api";
import { Badge, Card, ErrorBanner, Spinner } from "../../components/common/UI";
import { formatDateEn, formatDateMr } from "../../utils/format";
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

const SUBJECT_EN: Record<string, string> = {
  history: "History",
  geography: "Geography",
  economics: "Economics",
  science: "Science",
  constitution: "Constitution",
  "current-affairs": "Current Affairs",
  "arithmetic-reasoning": "Math & Reasoning",
};

export function StudentDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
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
          : t("डॅशबोर्ड लोड करता आला नाही. (Failed to load dashboard.)", "Failed to load dashboard."),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  if (loading) return <Spinner label={t("लोड होत आहे... (Loading...)", "Loading...")} />;
  if (error || !data) {
    return (
      <ErrorBanner
        message={error || t("डेटा उपलब्ध नाही. (No data.)", "No data available.")}
        onRetry={load}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome / Quick CTA */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 text-white p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">
            {t("आजच्या सराव परीक्षेसाठी तयार आहात?", "Ready for today's mock test?")}
          </h1>
          <p className="mt-1 text-sm text-blue-100">
            {t(
              "Ready for today's mock test? · 90 Questions · 25s / Q · +1 / -0.25 Marks",
              "90 Questions · 25s / Q · +1 / -0.25 Marks",
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {data.activeAttempt ? (
            <button
              onClick={() => navigate(`/exam/${data.activeAttempt!.id}`)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-sm"
            >
              <PlayCircle className="w-4 h-4" />
              {t(
                `Resume Test · पुढे चालू ठेवा (${data.activeAttempt.currentQuestionOrder}/${data.activeAttempt.totalQuestions})`,
                `Resume Test (${data.activeAttempt.currentQuestionOrder}/${data.activeAttempt.totalQuestions})`,
              )}
            </button>
          ) : (
            <Link
              to="/student/mock-test"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-blue-50 font-bold text-sm"
            >
              <PlayCircle className="w-4 h-4" />
              {t("नवीन परीक्षा · Start Test", "Start Test")}
            </Link>
          )}
          <Link
            to="/student/refresh"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm border border-white/25"
          >
            <RefreshCw className="w-4 h-4" />
            {t("नवीन प्रश्न · Refresh", "Refresh Questions")}
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>{t("पूर्ण परीक्षा · Tests", "Completed Tests")}</span>
            <Award className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{data.stats.completed_tests}</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>{t("सरासरी · Avg Score", "Avg Score")}</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{data.stats.avg_percentage}%</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>{t("सर्वोच्च · Best Score", "Best Score")}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{data.stats.best_percentage}%</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>{t("अचूकता · Accuracy", "Accuracy")}</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{data.stats.avg_accuracy}%</p>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Link to="/student/practice">
          <Card className="p-5 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors h-full">
            <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="mt-3 font-bold text-sm">{t("सराव परीक्षा · Practice Mode", "Practice Mode")}</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t(
                "Pause/Resume, instant feedback & Marathi explanations (त्वरित स्पष्टीकरण).",
                "Pause/Resume, instant feedback & detailed explanations.",
              )}
            </p>
          </Card>
        </Link>
        <Link to="/student/incorrect">
          <Card className="p-5 hover:border-amber-400 dark:hover:border-amber-600 transition-colors h-full">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h3 className="mt-3 font-bold text-sm">
              {t(
                `चुकलेले प्रश्न · Mistakes (${data.stats.incorrect_questions_count})`,
                `Mistakes (${data.stats.incorrect_questions_count})`,
              )}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t(
                "Review & practice incorrect questions (चुकीच्या प्रश्नांचा पुन्हा सराव).",
                "Review & practice questions you answered incorrectly.",
              )}
            </p>
          </Card>
        </Link>
        <Link to="/student/bookmarks">
          <Card className="p-5 hover:border-blue-400 dark:hover:border-blue-600 transition-colors h-full">
            <Bookmark className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="mt-3 font-bold text-sm">
              {t(
                `जतन केलेले · Bookmarks (${data.stats.bookmarks_count})`,
                `Bookmarks (${data.stats.bookmarks_count})`,
              )}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t(
                "Saved questions for quick revision (उजळणीसाठी जतन प्रश्न).",
                "Saved questions for quick revision.",
              )}
            </p>
          </Card>
        </Link>
      </div>

      {/* Available exams & Recent results */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h2 className="font-bold text-base mb-4">{t("उपलब्ध परीक्षा · Available Exams", "Available Exams")}</h2>
          <div className="space-y-3">
            {data.availableExams.map((exam) => (
              <div
                key={exam.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-sm">{isEnglish ? exam.title_en : exam.title_mr}</p>
                  {!isEnglish && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {exam.title_en}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {exam.total_questions} Qs · {exam.time_per_question_seconds}s/Q · +{exam.positive_marks} / -{exam.negative_marks}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {exam.allow_practice_mode && (
                    <Link
                      to={`/student/practice?examId=${exam.id}`}
                      className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100"
                    >
                      {t("सराव · Practice", "Practice")}
                    </Link>
                  )}
                  {exam.allow_strict_mode && (
                    <Link
                      to={`/student/mock-test?examId=${exam.id}`}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                    >
                      Live Test
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base">{t("मागील निकाल · Recent Results", "Recent Results")}</h2>
            <Link
              to="/student/history"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline"
            >
              {t("सर्व पहा · View All", "View All")} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data.recentResults.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              {t("अजून एकही परीक्षा पूर्ण नाही. (No completed exams yet.)", "No completed exams yet.")}
            </p>
          ) : (
            <div className="space-y-2.5">
              {data.recentResults.map((r) => (
                <Link
                  key={r.attempt_id}
                  to={`/student/results/${r.attempt_id}`}
                  className="block rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-sm truncate">{r.exam_title_mr}</p>
                    <Badge tone={r.percentage >= 60 ? "emerald" : r.percentage >= 40 ? "amber" : "rose"}>
                      {r.percentage}%
                    </Badge>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {t("Score / गुण", "Score")}: {r.final_score}/{r.max_marks} ·{" "}
                      {r.mode === "strict"
                        ? t("Strict / प्रत्यक्ष", "Strict")
                        : t("Practice / सराव", "Practice")}
                    </span>
                    <span>{isEnglish ? formatDateEn(r.completed_at) : formatDateMr(r.completed_at)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Subject Progress */}
      {data.subjectProgress.length > 0 && (
        <Card className="p-5">
          <h2 className="font-bold text-base mb-4">{t("विषयानुसार प्रगती · Subject Progress", "Subject Progress")}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.subjectProgress.map((sp) => (
              <div key={sp.slug} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium gap-2">
                  <span className="truncate">
                    {isEnglish ? (
                      SUBJECT_EN[sp.slug] ?? sp.slug
                    ) : (
                      <>
                        {sp.nameMr}{" "}
                        <span className="text-slate-400">({SUBJECT_EN[sp.slug] ?? sp.slug})</span>
                      </>
                    )}
                  </span>
                  <span className="tabular-nums text-indigo-600 dark:text-indigo-400 shrink-0">
                    {sp.accuracy}% accuracy
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${Math.max(4, Math.min(100, sp.accuracy))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
