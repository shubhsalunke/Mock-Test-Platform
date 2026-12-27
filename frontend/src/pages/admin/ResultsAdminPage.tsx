import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import { Badge, Card, EmptyState, ErrorBanner, Pagination, Spinner } from "../../components/common/UI";
import { formatDateEn } from "../../utils/format";
import type { PaginationInfo } from "../../types";

interface AdminResultRow {
  attempt_id: string;
  student_name: string;
  student_email: string;
  exam_title: string;
  mode: string;
  correct_count: number;
  incorrect_count: number;
  skipped_count: number;
  final_score: number;
  max_marks: number;
  percentage: number;
  accuracy: number;
  completed_at: string;
}

export function ResultsAdminPage() {
  const [items, setItems] = useState<AdminResultRow[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const d = await apiRequest<{ items: AdminResultRow[]; pagination: PaginationInfo }>(
        `/admin/results?page=${page}&limit=20`,
      );
      setItems(d.items);
      setPagination(d.pagination);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load results.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(1);
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Student Results</h1>
        <p className="text-sm text-slate-500">All finalized student mock test attempts stored in D1.</p>
      </div>
      {error && <ErrorBanner message={error} onRetry={() => load(pagination.page)} />}
      {loading ? (
        <Spinner label="Loading results..." />
      ) : items.length === 0 ? (
        <EmptyState title="No student attempts completed yet." />
      ) : (
        <Card className="p-3 sm:p-4 overflow-hidden">
          <div className="flex flex-col gap-3 md:hidden">
            {items.map((r) => (
              <div key={r.attempt_id} className="w-full min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2 text-xs overflow-hidden">
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate">{r.student_name}</p>
                    <p className="text-slate-500 break-words leading-snug">{r.exam_title}</p>
                  </div>
                  <div className="shrink-0">
                    <Badge tone={r.mode === "strict" ? "rose" : "blue"}>{r.mode}</Badge>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 tabular-nums">
                  <span>Score: <strong>{r.final_score}/{r.max_marks}</strong> ({r.percentage}%)</span>
                  <span className="text-slate-500">C:{r.correct_count} I:{r.incorrect_count} S:{r.skipped_count}</span>
                </div>
                <p className="text-[11px] text-slate-400">{formatDateEn(r.completed_at)}</p>
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3">Student</th>
                <th className="py-2 pr-3">Exam</th>
                <th className="py-2 px-2">Mode</th>
                <th className="py-2 px-2 text-center">C / I / S</th>
                <th className="py-2 px-2 text-right">Score</th>
                <th className="py-2 px-2 text-right">%</th>
                <th className="py-2 px-2 text-right">Accuracy</th>
                <th className="py-2 pl-2">Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((r) => (
                <tr key={r.attempt_id}>
                  <td className="py-2.5 pr-3">
                    <p className="font-medium">{r.student_name}</p>
                    <p className="text-slate-400">{r.student_email}</p>
                  </td>
                  <td className="py-2.5 pr-3">{r.exam_title}</td>
                  <td className="py-2.5 px-2"><Badge tone={r.mode === "strict" ? "rose" : "blue"}>{r.mode}</Badge></td>
                  <td className="py-2.5 px-2 text-center tabular-nums">{r.correct_count}/{r.incorrect_count}/{r.skipped_count}</td>
                  <td className="py-2.5 px-2 text-right font-semibold tabular-nums">{r.final_score}/{r.max_marks}</td>
                  <td className="py-2.5 px-2 text-right tabular-nums">{r.percentage}%</td>
                  <td className="py-2.5 px-2 text-right tabular-nums">{r.accuracy}%</td>
                  <td className="py-2.5 pl-2 text-slate-500">{formatDateEn(r.completed_at)}</td>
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
