import { useCallback, useEffect, useState } from "react";
import { Search, ShieldBan, ShieldCheck, Eye, X } from "lucide-react";
import { apiRequest } from "../../services/api";
import { Badge, Card, EmptyState, ErrorBanner, Pagination, Spinner } from "../../components/common/UI";
import { formatDateEn } from "../../utils/format";
import { useToast } from "../../context/ToastContext";
import type { PaginationInfo } from "../../types";

interface StudentRow {
  id: number;
  name: string;
  email: string;
  account_status: "active" | "blocked";
  completed_tests: number;
  avg_percentage: number;
  last_attempt_at: string | null;
  created_at: string;
}

export function StudentsPage() {
  const [items, setItems] = useState<StudentRow[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState<{
    student: StudentRow;
    results: Array<{
      attempt_id: string;
      exam_title_mr: string;
      mode: string;
      final_score: number;
      max_marks: number;
      percentage: number;
      completed_at: string;
    }>;
  } | null>(null);
  const { showToast } = useToast();

  const load = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      const data = await apiRequest<{ items: StudentRow[]; pagination: PaginationInfo }>(
        `/admin/students?${params.toString()}`,
      );
      setItems(data.items);
      setPagination(data.pagination);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load students.");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    void load(1);
  }, [load]);

  const toggleStatus = async (student: StudentRow) => {
    const next = student.account_status === "active" ? "blocked" : "active";
    try {
      await apiRequest(`/admin/students/${student.id}/status`, {
        method: "PATCH",
        body: { account_status: next },
      });
      showToast(
        next === "blocked"
          ? `${student.email} blocked & active sessions revoked.`
          : `${student.email} unblocked.`,
        "success",
      );
      await load(pagination.page);
    } catch {
      showToast("Failed to update student status.", "error");
    }
  };

  const viewDetail = async (id: number) => {
    try {
      setDetail(await apiRequest(`/admin/students/${id}`));
    } catch {
      showToast("Failed to load student details.", "error");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Students</h1>
        <p className="text-sm text-slate-500">View registered students, test histories, and manage access.</p>
      </div>

      <Card className="p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
      </Card>

      {error && <ErrorBanner message={error} onRetry={() => load(pagination.page)} />}
      {loading ? (
        <Spinner label="Loading students..." />
      ) : items.length === 0 ? (
        <EmptyState title="No students found." />
      ) : (
        <Card className="p-3 sm:p-4 overflow-hidden">
          {/* Mobile Cards (< md) */}
          <div className="flex flex-col gap-3 md:hidden">
            {items.map((st) => (
              <div key={st.id} className="w-full min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5 overflow-hidden">
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate">{st.name}</p>
                    <p className="text-xs text-slate-500 break-all">{st.email}</p>
                  </div>
                  <div className="shrink-0">
                    <Badge tone={st.account_status === "active" ? "emerald" : "rose"}>
                      {st.account_status}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  <span>Tests: <strong>{st.completed_tests}</strong> · Avg: <strong>{st.avg_percentage}%</strong></span>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => void viewDetail(st.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                  >
                    <Eye className="w-3.5 h-3.5" /> History
                  </button>
                  <button
                    onClick={() => void toggleStatus(st)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold ${
                      st.account_status === "active"
                        ? "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                        : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                    }`}
                  >
                    {st.account_status === "active" ? (
                      <><ShieldBan className="w-3.5 h-3.5" /> Block</>
                    ) : (
                      <><ShieldCheck className="w-3.5 h-3.5" /> Unblock</>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 px-2 text-center">Tests</th>
                <th className="py-2 px-2 text-center">Avg %</th>
                <th className="py-2 px-2">Status</th>
                <th className="py-2 px-2">Joined</th>
                <th className="py-2 pl-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((st) => (
                <tr key={st.id}>
                  <td className="py-2.5 pr-3 font-medium">{st.name}</td>
                  <td className="py-2.5 pr-3 text-xs text-slate-600 dark:text-slate-400">{st.email}</td>
                  <td className="py-2.5 px-2 text-center tabular-nums">{st.completed_tests}</td>
                  <td className="py-2.5 px-2 text-center tabular-nums">{st.avg_percentage}%</td>
                  <td className="py-2.5 px-2">
                    <Badge tone={st.account_status === "active" ? "emerald" : "rose"}>
                      {st.account_status}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-2 text-xs text-slate-500">{formatDateEn(st.created_at)}</td>
                  <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => void viewDetail(st.id)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="View History"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => void toggleStatus(st)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          st.account_status === "active"
                            ? "bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300"
                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300"
                        }`}
                      >
                        {st.account_status === "active" ? (
                          <><ShieldBan className="w-3.5 h-3.5" /> Block</>
                        ) : (
                          <><ShieldCheck className="w-3.5 h-3.5" /> Unblock</>
                        )}
                      </button>
                    </div>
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

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">{detail.student.name}</h3>
                <p className="text-xs text-slate-500">{detail.student.email}</p>
              </div>
              <button onClick={() => setDetail(null)}><X className="w-5 h-5" /></button>
            </div>
            {detail.results.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center">No completed exams yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
                {detail.results.map((r) => (
                  <div key={r.attempt_id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-medium">{r.exam_title_mr}</p>
                      <p className="text-slate-400">{r.mode} · {formatDateEn(r.completed_at)}</p>
                    </div>
                    <Badge tone={r.percentage >= 60 ? "emerald" : "amber"}>
                      {r.final_score}/{r.max_marks} ({r.percentage}%)
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
