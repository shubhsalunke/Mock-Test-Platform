import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api";
import { Badge, Card, EmptyState, ErrorBanner, Pagination, Spinner } from "../../components/common/UI";
import { formatDateEn, formatDateMr, formatDuration } from "../../utils/format";
import { useLanguage } from "../../context/LanguageContext";
import type { PaginationInfo } from "../../types";

interface HistoryItem {
  attempt_id: string;
  exam_title_mr: string;
  mode: string;
  attempt_type: string;
  total_questions: number;
  correct_count: number;
  incorrect_count: number;
  skipped_count: number;
  final_score: number;
  max_marks: number;
  percentage: number;
  accuracy: number;
  active_time_ms: number;
  performance_level_mr: string;
  completed_at: string;
}

export function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t, isEnglish } = useLanguage();

  const load = async (page = 1) => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest<{ items: HistoryItem[]; pagination: PaginationInfo }>(
        `/student/history?page=${page}&limit=15`,
      );
      setItems(data.items);
      setPagination(data.pagination);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("इतिहास लोड करता आला नाही.", "Failed to load history."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(1);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("मागील परीक्षा · Exam History", "Exam History")}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("All completed practice and mock tests (पूर्ण केलेल्या सर्व परीक्षांचे निकाल).", "All completed practice and mock tests.")}
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={() => load(pagination.page)} />}
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState
          title={t("अजून कोणतीही परीक्षा पूर्ण केलेली नाही.", "No completed exams yet.")}
          description={t("तुमची पहिली मॉक टेस्ट सुरू करून प्रगती तपासा.", "Start your first mock test to track your progress.")}
          action={
            <Link
              to="/student/mock-test"
              className="inline-flex px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
            >
              {t("परीक्षा सुरू करा", "Start Exam")}
            </Link>
          }
        />
      ) : (
        <Card className="p-3 sm:p-5 overflow-hidden">
          {/* Mobile Cards (< md) */}
          <div className="flex flex-col gap-3 md:hidden">
            {items.map((r) => (
              <Link
                key={r.attempt_id}
                to={`/student/results/${r.attempt_id}`}
                className="block w-full min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 overflow-hidden"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-sm leading-snug">{r.exam_title_mr}</p>
                  <Badge tone={r.percentage >= 60 ? "emerald" : r.percentage >= 40 ? "amber" : "rose"}>
                    {r.percentage}%
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                  <span>Score: <strong className="text-slate-800 dark:text-slate-200">{r.final_score}/{r.max_marks}</strong> · {r.mode === "strict" ? "Strict" : "Practice"}</span>
                  <span>{formatDuration(r.active_time_ms)}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-100 dark:border-slate-800">
                  <span className="tabular-nums">
                    <span className="text-emerald-600">✓ {r.correct_count}</span> ·{" "}
                    <span className="text-rose-600">✗ {r.incorrect_count}</span> ·{" "}
                    <span className="text-amber-600">− {r.skipped_count}</span>
                  </span>
                  <span className="text-slate-400">{isEnglish ? formatDateEn(r.completed_at) : formatDateMr(r.completed_at)}</span>
                </div>
              </Link>
            ))}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="py-2 pr-3">{t("परीक्षा", "Exam")}</th>
                <th className="py-2 px-2">{t("मोड", "Mode")}</th>
                <th className="py-2 px-2 text-center">{t("बरोबर / चूक / वग.", "C / I / S")}</th>
                <th className="py-2 px-2 text-right">{t("गुण", "Score")}</th>
                <th className="py-2 px-2 text-right">{t("टक्केवारी", "Percentage")}</th>
                <th className="py-2 px-2 text-center">{t("वेळ", "Time")}</th>
                <th className="py-2 px-2">{t("तारीख", "Date")}</th>
                <th className="py-2 pl-2 text-right">{t("कृती", "Action")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((r) => (
                <tr key={r.attempt_id}>
                  <td className="py-3 pr-3 font-medium">{r.exam_title_mr}</td>
                  <td className="py-3 px-2">
                    <Badge tone={r.mode === "strict" ? "rose" : "blue"}>
                      {r.mode === "strict" ? t("प्रत्यक्ष", "Strict") : t("सराव", "Practice")}
                    </Badge>
                  </td>
                  <td className="py-3 px-2 text-center text-xs tabular-nums">
                    <span className="text-emerald-600">{r.correct_count}</span> /{" "}
                    <span className="text-rose-600">{r.incorrect_count}</span> /{" "}
                    <span className="text-amber-600">{r.skipped_count}</span>
                  </td>
                  <td className="py-3 px-2 text-right font-semibold tabular-nums">
                    {r.final_score}/{r.max_marks}
                  </td>
                  <td className="py-3 px-2 text-right tabular-nums">
                    <Badge tone={r.percentage >= 60 ? "emerald" : r.percentage >= 40 ? "amber" : "rose"}>
                      {r.percentage}%
                    </Badge>
                  </td>
                  <td className="py-3 px-2 text-center text-xs tabular-nums">
                    {formatDuration(r.active_time_ms)}
                  </td>
                  <td className="py-3 px-2 text-xs text-slate-500">
                    {isEnglish ? formatDateEn(r.completed_at) : formatDateMr(r.completed_at)}
                  </td>
                  <td className="py-3 pl-2 text-right">
                    <Link
                      to={`/student/results/${r.attempt_id}`}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {t("निकाल पहा", "View Result")}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onChange={(p) => void load(p)}
          />
        </Card>
      )}
    </div>
  );
}
