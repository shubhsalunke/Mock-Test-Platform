import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Database,
  FileCheck2,
  Info,
  Plus,
  RefreshCw,
  Upload,
  Users,
} from "lucide-react";
import { apiRequest } from "../../services/api";
import { formatDateEn } from "../../utils/format";
import {
  formatAuditAction,
  formatAuditActor,
} from "../../components/admin/examOffice";

interface AdminDashData {
  stats: {
    total_students: number;
    active_students: number;
    blocked_students: number;
    total_questions: number;
    verified_questions: number;
    unverified_questions: number;
    published_questions: number;
    total_exams: number;
    completed_attempts: number;
    avg_percentage: number;
    avg_score: number;
    avg_accuracy: number;
  };
  subjectPerformance: Array<{
    id: number;
    slug: string;
    name_mr: string;
    name_en: string;
    published_questions: number;
    total_answers: number;
    correct_answers: number;
    accuracy: number;
  }>;
  recentActivity: Array<{
    id: number;
    actor_email: string;
    action: string;
    entity_type: string;
    entity_id: string | null;
    created_at: string;
  }>;
}

interface AttentionItem {
  key: string;
  title: string;
  detail: string;
  tone: "warning" | "primary";
  actionLabel?: string;
  to?: string;
}

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chartMetric, setChartMetric] = useState<"questions" | "accuracy">("questions");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setData(await apiRequest<AdminDashData>("/admin/dashboard"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const todayStr = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true" aria-label="Loading dashboard">
        <div
          className="h-9 w-64 rounded-[6px] animate-pulse"
          style={{ backgroundColor: "var(--adm-border)" }}
        />
        <div
          className="adm-surface h-[98px] animate-pulse"
          style={{ backgroundColor: "var(--adm-surface-muted)" }}
        />
        <div className="grid lg:grid-cols-3 gap-5">
          <div
            className="lg:col-span-2 adm-surface h-[340px] animate-pulse"
            style={{ backgroundColor: "var(--adm-surface-muted)" }}
          />
          <div
            className="adm-surface h-[340px] animate-pulse"
            style={{ backgroundColor: "var(--adm-surface-muted)" }}
          />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        role="alert"
        className="adm-surface p-5 flex flex-wrap items-center justify-between gap-4"
        style={{ borderColor: "var(--adm-danger)" }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <AlertCircle className="w-5 h-5 shrink-0" style={{ color: "var(--adm-danger)" }} />
          <div>
            <p className="text-[15px] font-semibold" style={{ color: "var(--adm-text)" }}>
              Could not load dashboard
            </p>
            <p className="text-[13px]" style={{ color: "var(--adm-muted)" }}>
              {error || "No data returned from the server."}
            </p>
          </div>
        </div>
        <button type="button" onClick={() => void load()} className="adm-btn-secondary adm-focus">
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      </div>
    );
  }

  const s = data.stats;
  const unpublishedCount = Math.max(0, s.total_questions - s.published_questions);
  const hasAttempts = s.completed_attempts > 0;
  const hasAnswerData =
    hasAttempts && data.subjectPerformance.some((sp) => sp.total_answers > 0);
  const publishedTotal = data.subjectPerformance.reduce(
    (sum, sp) => sum + sp.published_questions,
    0,
  );
  const readinessPct =
    s.total_questions > 0
      ? Math.round((s.published_questions / s.total_questions) * 100)
      : 0;

  // Built strictly from existing real API stats
  const attentionItems: AttentionItem[] = [];
  if (s.unverified_questions > 0) {
    attentionItems.push({
      key: "unverified",
      title: `${s.unverified_questions} question${s.unverified_questions === 1 ? "" : "s"} awaiting verification`,
      detail: "Draft questions cannot be served in live tests.",
      tone: "warning",
      actionLabel: "Review",
      to: "/admin/questions",
    });
  }
  if (unpublishedCount > 0) {
    attentionItems.push({
      key: "unpublished",
      title: `${unpublishedCount} unpublished question${unpublishedCount === 1 ? "" : "s"}`,
      detail: "Publish ready questions to expand the mock bank.",
      tone: "warning",
      actionLabel: "Publish",
      to: "/admin/questions",
    });
  }
  if (s.completed_attempts === 0) {
    attentionItems.push({
      key: "attempts",
      title: "No completed attempts yet",
      detail: "Student accuracy and scores appear after first submission.",
      tone: "primary",
    });
  }
  if (s.total_exams <= 1) {
    attentionItems.push({
      key: "exams",
      title:
        s.total_exams === 0
          ? "No mock tests configured"
          : "Only 1 mock test configured",
      detail: "Add or adjust exam patterns in Mock Tests.",
      tone: "warning",
      actionLabel: "Configure",
      to: "/admin/exams",
    });
  }
  if (s.blocked_students > 0) {
    attentionItems.push({
      key: "blocked",
      title: `${s.blocked_students} blocked student account${s.blocked_students === 1 ? "" : "s"}`,
      detail: "Review account status in the student directory.",
      tone: "primary",
      actionLabel: "Manage",
      to: "/admin/students",
    });
  }

  const statCells = [
    {
      label: "Students",
      value: s.total_students,
      meta: `${s.active_students} active · ${s.blocked_students} blocked`,
      to: "/admin/students",
      icon: Users,
    },
    {
      label: "Questions",
      value: s.total_questions,
      meta: `${s.published_questions} published · ${s.verified_questions} verified`,
      to: "/admin/questions",
      icon: Database,
    },
    {
      label: "Mock tests",
      value: s.total_exams,
      meta: s.total_exams === 1 ? "1 exam pattern" : `${s.total_exams} exam patterns`,
      to: "/admin/exams",
      icon: FileCheck2,
    },
    {
      label: "Completed attempts",
      value: s.completed_attempts,
      meta: hasAttempts
        ? `${s.avg_percentage}% avg · ${s.avg_accuracy}% accuracy`
        : "No attempts yet",
      to: "/admin/results",
      icon: ClipboardList,
    },
  ];

  const maxBarValue =
    chartMetric === "accuracy"
      ? 100
      : Math.max(1, ...data.subjectPerformance.map((sp) => sp.published_questions));
  const midTick = Math.round(maxBarValue / 2);

  return (
    <div className="space-y-5">
      {/* One-line Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 min-w-0">
          <h1
            className="text-[24px] font-bold leading-tight tracking-tight"
            style={{ color: "var(--adm-text)" }}
          >
            Dashboard
          </h1>
          <span
            className="text-[14px] whitespace-nowrap"
            style={{ color: "var(--adm-muted)" }}
          >
            {todayStr}
          </span>
        </div>

        <div className="flex items-center gap-2 min-w-0 max-w-full sm:shrink-0">
          <Link to="/admin/import" className="adm-btn-secondary adm-focus">
            <Upload className="w-4 h-4 shrink-0" />
            Import questions
          </Link>
          <Link to="/admin/questions?action=add" className="adm-btn-primary adm-focus">
            <Plus className="w-4 h-4 shrink-0" />
            Add question
          </Link>
        </div>
      </div>

      {/* Compact 4-Cell Stat Strip (~96–104px tall, clickable cells with subtle icon & arrow) */}
      <section
        aria-label="Key metrics"
        className="adm-surface grid grid-cols-2 lg:grid-cols-4 overflow-hidden"
      >
        {statCells.map((cell, idx) => {
          const Icon = cell.icon;
          return (
            <Link
              key={cell.label}
              to={cell.to}
              className={`group adm-focus min-h-[96px] px-4 sm:px-5 py-4 flex flex-col justify-between transition-colors hover:bg-[var(--adm-surface-muted)] ${
                idx >= 2 ? "border-t lg:border-t-0" : ""
              } ${idx % 2 === 1 ? "border-l" : ""} ${idx >= 2 && idx % 2 === 0 ? "lg:border-l" : ""}`}
              style={{ borderColor: "var(--adm-border)" }}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className="text-[13px] font-medium leading-tight flex items-center gap-1 pt-0.5"
                  style={{ color: "var(--adm-muted)" }}
                >
                  {cell.label}
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 hidden sm:inline" />
                </span>
                <span
                  className="w-7 h-7 rounded-[6px] inline-flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: "var(--adm-primary-soft)",
                    color: "var(--adm-primary)",
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="mt-2">
                <span
                  className="block text-[28px] font-bold tabular-nums leading-none"
                  style={{ color: "var(--adm-text)" }}
                >
                  {cell.value}
                </span>
                <span
                  className="block text-[12px] leading-snug mt-1.5"
                  style={{ color: "var(--adm-muted)" }}
                >
                  {cell.meta}
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Two Columns (2:1): Questions by Subject + Needs Attention */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {/* Left (2/3): Thin Horizontal Bars with Scale Ticks & Share % */}
        <div className="lg:col-span-2 adm-surface p-5 flex flex-col min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4" style={{ borderBottom: "1px solid var(--adm-border)" }}>
            <div>
              <h2
                className="text-[16px] font-bold leading-tight"
                style={{ color: "var(--adm-text)" }}
              >
                {chartMetric === "questions"
                  ? "Questions by subject"
                  : "Accuracy by subject"}
              </h2>
              <p className="text-[12px] mt-0.5 tabular-nums" style={{ color: "var(--adm-muted)" }}>
                {chartMetric === "questions"
                  ? `${publishedTotal} published across ${data.subjectPerformance.length} subjects`
                  : "Average accuracy across completed student answers"}
              </p>
            </div>

            <div
              role="group"
              aria-label="Chart metric"
              className="inline-flex items-center p-0.5 rounded-[6px]"
              style={{
                backgroundColor: "var(--adm-bg)",
                border: "1px solid var(--adm-border)",
              }}
            >
              <button
                type="button"
                onClick={() => setChartMetric("questions")}
                className="adm-focus px-3 h-7 rounded-[4px] text-[13px] font-semibold transition-colors"
                style={{
                  backgroundColor:
                    chartMetric === "questions" ? "var(--adm-surface)" : "transparent",
                  color:
                    chartMetric === "questions" ? "var(--adm-primary)" : "var(--adm-muted)",
                  border:
                    chartMetric === "questions"
                      ? "1px solid var(--adm-border)"
                      : "1px solid transparent",
                }}
              >
                Questions
              </button>
              <button
                type="button"
                onClick={() => setChartMetric("accuracy")}
                className="adm-focus px-3 h-7 rounded-[4px] text-[13px] font-semibold transition-colors"
                style={{
                  backgroundColor:
                    chartMetric === "accuracy" ? "var(--adm-surface)" : "transparent",
                  color:
                    chartMetric === "accuracy" ? "var(--adm-primary)" : "var(--adm-muted)",
                  border:
                    chartMetric === "accuracy"
                      ? "1px solid var(--adm-border)"
                      : "1px solid transparent",
                }}
              >
                Accuracy %
              </button>
            </div>
          </div>

          {data.subjectPerformance.length === 0 ? (
            <div
              className="flex-1 min-h-[220px] mt-4 flex items-center justify-center text-[14px] rounded-[6px]"
              style={{
                border: "1px dashed var(--adm-border)",
                color: "var(--adm-muted)",
              }}
            >
              No subjects configured yet.
            </div>
          ) : chartMetric === "accuracy" && !hasAnswerData ? (
            <div
              className="flex-1 min-h-[220px] mt-4 flex flex-col items-center justify-center text-center px-4 rounded-[6px]"
              style={{
                border: "1px dashed var(--adm-border)",
                color: "var(--adm-muted)",
              }}
            >
              <p className="text-[15px] font-semibold" style={{ color: "var(--adm-text)" }}>
                No student answers yet
              </p>
              <p className="text-[13px] mt-1">
                Subject accuracy will appear once students complete an exam.
              </p>
            </div>
          ) : (
            <div className="pt-3 flex-1 flex flex-col justify-between">
              <ul className="space-y-1.5 sm:space-y-1">
                {data.subjectPerformance.map((sp) => {
                  const rawValue =
                    chartMetric === "questions" ? sp.published_questions : sp.accuracy;
                  const sharePct =
                    publishedTotal > 0
                      ? Math.round((sp.published_questions / publishedTotal) * 100)
                      : 0;
                  const widthPct = Math.max(0, Math.min(100, (rawValue / maxBarValue) * 100));

                  return (
                    <li key={sp.id}>
                      <Link
                        to="/admin/questions"
                        className="adm-focus flex flex-col gap-1.5 sm:grid sm:grid-cols-[minmax(140px,172px)_1fr_auto] sm:items-center sm:gap-3 px-2 py-2 -mx-2 rounded-[6px] transition-colors hover:bg-[var(--adm-surface-muted)] min-w-0"
                      >
                        <div className="flex items-center justify-between gap-2 sm:contents">
                          <span
                            className="text-[14px] font-medium truncate"
                            style={{ color: "var(--adm-text)" }}
                            title={`${sp.name_en} (${sp.name_mr})`}
                          >
                            {sp.name_en}
                          </span>
                          <span className="flex items-center justify-end gap-2 tabular-nums whitespace-nowrap sm:order-3 sm:min-w-[74px]">
                            <span
                              className="text-[14px] font-bold"
                              style={{ color: "var(--adm-text)" }}
                            >
                              {chartMetric === "questions" ? rawValue : `${rawValue}%`}
                            </span>
                            {chartMetric === "questions" && (
                              <span
                                className="text-[12px] w-8 text-right"
                                style={{ color: "var(--adm-muted)" }}
                              >
                                {sharePct}%
                              </span>
                            )}
                          </span>
                        </div>
                        <div
                          className="h-2.5 w-full rounded-[3px] overflow-hidden sm:order-2"
                          style={{ backgroundColor: "var(--adm-surface-muted)" }}
                        >
                          <div
                            className="h-full rounded-[3px] transition-[width] duration-300"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: "var(--adm-primary)",
                            }}
                          />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {/* Subtle axis reference line (desktop/tablet) */}
              <div
                className="hidden sm:grid grid-cols-[minmax(140px,172px)_1fr_auto] items-center gap-3 pt-2.5 mt-2 text-[11px] tabular-nums"
                style={{
                  borderTop: "1px solid var(--adm-border)",
                  color: "var(--adm-muted)",
                }}
              >
                <span />
                <div className="flex items-center justify-between">
                  <span>0</span>
                  <span>{chartMetric === "accuracy" ? "50%" : midTick}</span>
                  <span>{chartMetric === "accuracy" ? "100%" : maxBarValue}</span>
                </div>
                <span className="min-w-[74px] text-right">
                  {chartMetric === "questions" ? "Count · %" : "Score"}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right (1/3): Needs Attention + Bank Readiness Summary */}
        <div className="adm-surface p-5 flex flex-col justify-between min-w-0">
          <div>
            <div
              className="flex items-center justify-between gap-2 pb-3"
              style={{ borderBottom: "1px solid var(--adm-border)" }}
            >
              <div>
                <h2
                  className="text-[16px] font-bold leading-tight"
                  style={{ color: "var(--adm-text)" }}
                >
                  Needs attention
                </h2>
                <p className="text-[12px] mt-0.5" style={{ color: "var(--adm-muted)" }}>
                  Live review checklist
                </p>
              </div>
              {attentionItems.length > 0 && (
                <span
                  className="text-[12px] font-bold tabular-nums px-2 py-0.5 rounded-[4px]"
                  style={{
                    backgroundColor: "var(--adm-warning-soft)",
                    color: "var(--adm-warning)",
                  }}
                >
                  {attentionItems.length}
                </span>
              )}
            </div>

            {attentionItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-8">
                <CheckCircle2
                  className="w-6 h-6 mb-2"
                  style={{ color: "var(--adm-success)" }}
                />
                <p className="text-[14px] font-semibold" style={{ color: "var(--adm-text)" }}>
                  All clear
                </p>
                <p className="text-[13px] mt-0.5" style={{ color: "var(--adm-muted)" }}>
                  No pending items right now.
                </p>
              </div>
            ) : (
              <ul className="divide-y" style={{ borderColor: "var(--adm-border)" }}>
                {attentionItems.map((item) => {
                  const isWarn = item.tone === "warning";
                  return (
                    <li
                      key={item.key}
                      className="py-3.5 flex items-start justify-between gap-3"
                      style={{ borderColor: "var(--adm-border)" }}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className="w-6 h-6 rounded-[4px] inline-flex items-center justify-center shrink-0 mt-0.5"
                          style={{
                            backgroundColor: isWarn
                              ? "var(--adm-warning-soft)"
                              : "var(--adm-primary-soft)",
                            color: isWarn ? "var(--adm-warning)" : "var(--adm-primary)",
                          }}
                        >
                          {isWarn ? (
                            <AlertTriangle className="w-3.5 h-3.5" />
                          ) : (
                            <Info className="w-3.5 h-3.5" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p
                            className="text-[14px] font-semibold leading-snug"
                            style={{ color: "var(--adm-text)" }}
                          >
                            {item.title}
                          </p>
                          <p
                            className="text-[12px] leading-snug mt-0.5"
                            style={{ color: "var(--adm-muted)" }}
                          >
                            {item.detail}
                          </p>
                        </div>
                      </div>

                      {item.actionLabel && item.to && (
                        <Link
                          to={item.to}
                          className="adm-btn-secondary adm-focus shrink-0 !h-8 !px-2.5 !text-[13px]"
                        >
                          {item.actionLabel}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Real-data Bank Readiness Footer (balances card height naturally) */}
          <div
            className="pt-4 mt-4 space-y-2"
            style={{ borderTop: "1px solid var(--adm-border)" }}
          >
            <div className="flex items-center justify-between text-[12px] tabular-nums">
              <span className="font-semibold" style={{ color: "var(--adm-text)" }}>
                Question bank readiness
              </span>
              <span className="font-semibold" style={{ color: "var(--adm-success)" }}>
                {readinessPct}% published
              </span>
            </div>
            <div
              className="h-2 w-full rounded-[3px] overflow-hidden"
              style={{ backgroundColor: "var(--adm-surface-muted)" }}
            >
              <div
                className="h-full rounded-[3px]"
                style={{
                  width: `${readinessPct}%`,
                  backgroundColor: "var(--adm-success)",
                }}
              />
            </div>
            <p className="text-[12px] tabular-nums" style={{ color: "var(--adm-muted)" }}>
              {s.verified_questions} verified · {s.published_questions} live of {s.total_questions} total
            </p>
          </div>
        </div>
      </section>

      {/* Recent Activity — Dense 44px Table Rows, Sentence-Case Sticky Header */}
      <section className="adm-surface overflow-hidden">
        <div
          className="px-5 h-12 flex items-center justify-between gap-2"
          style={{ borderBottom: "1px solid var(--adm-border)" }}
        >
          <h2
            className="text-[16px] font-bold leading-tight"
            style={{ color: "var(--adm-text)" }}
          >
            Recent activity
          </h2>
          <Link
            to="/admin/audit-logs"
            className="adm-focus text-[13px] font-semibold rounded-[4px] px-1 hover:underline"
            style={{ color: "var(--adm-primary)" }}
          >
            View all
          </Link>
        </div>

        {data.recentActivity.length === 0 ? (
          <div
            className="px-5 py-8 text-center text-[14px]"
            style={{ color: "var(--adm-muted)" }}
          >
            No recent activity recorded.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[264px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead
                className="sticky top-0 z-10 text-[13px] font-semibold"
                style={{
                  backgroundColor: "var(--adm-surface-muted)",
                  borderBottom: "1px solid var(--adm-border)",
                  color: "var(--adm-muted)",
                }}
              >
                <tr className="h-9">
                  <th className="px-5 whitespace-nowrap font-semibold">Action</th>
                  <th className="px-4 whitespace-nowrap font-semibold">Actor</th>
                  <th className="px-4 whitespace-nowrap font-semibold">Entity</th>
                  <th className="px-5 text-right whitespace-nowrap font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {data.recentActivity.map((row) => (
                  <tr
                    key={row.id}
                    className="h-[44px] transition-colors hover:bg-[var(--adm-surface-muted)]"
                    style={{ borderBottom: "1px solid var(--adm-border)" }}
                  >
                    <td className="px-5 whitespace-nowrap">
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-[4px] text-[12px] font-semibold"
                        style={{
                          backgroundColor: "var(--adm-primary-soft)",
                          color: "var(--adm-primary)",
                        }}
                      >
                        {formatAuditAction(row.action)}
                      </span>
                    </td>
                    <td
                      className="px-4 text-[14px] whitespace-nowrap sm:whitespace-normal sm:break-words"
                      style={{ color: "var(--adm-text)" }}
                    >
                      {formatAuditActor(row.actor_email)}
                    </td>
                    <td
                      className="px-4 text-[13px] whitespace-nowrap"
                      style={{ color: "var(--adm-muted)" }}
                    >
                      {row.entity_type.charAt(0).toUpperCase() + row.entity_type.slice(1)}
                      {row.entity_id ? ` #${row.entity_id}` : ""}
                    </td>
                    <td
                      className="px-5 text-[13px] text-right tabular-nums whitespace-nowrap"
                      style={{ color: "var(--adm-muted)" }}
                    >
                      {formatDateEn(row.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
