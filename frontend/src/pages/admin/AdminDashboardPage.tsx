import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Database,
  CheckCircle2,
  FileCheck2,
  ClipboardList,
  TrendingUp,
  Upload,
  Plus,
  Activity,
  ArrowUpRight,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { apiRequest } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { Badge, ErrorBanner, Spinner } from "../../components/common/UI";
import { formatDateEn } from "../../utils/format";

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

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function AdminDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<AdminDashData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chartMetric, setChartMetric] = useState<"questions" | "accuracy">("questions");

  const load = async () => {
    setLoading(true);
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

  if (loading) return <Spinner label="Loading dashboard..." />;
  if (error || !data) return <ErrorBanner message={error || "No data"} onRetry={load} />;

  const s = data.stats;
  const draftCount = Math.max(0, s.total_questions - s.published_questions);

  const donutData = [
    { name: "Published", value: s.published_questions, color: "#0ea5e9" },
    { name: "Verified", value: Math.max(0, s.verified_questions - s.published_questions), color: "#10b981" },
    { name: "Draft / Review", value: draftCount, color: "#f59e0b" },
    { name: "Unverified", value: s.unverified_questions, color: "#f97316" },
  ].filter((d) => d.value > 0);

  const finalDonut =
    donutData.length > 0
      ? donutData
      : [{ name: "No data", value: 1, color: "#cbd5e1" }];

  const chartData = data.subjectPerformance.map((sp) => ({
    name: sp.name_en.length > 11 ? `${sp.name_en.slice(0, 10)}…` : sp.name_en,
    fullName: sp.name_en,
    published_questions: sp.published_questions,
    accuracy: sp.accuracy,
  }));

  const kpis = [
    {
      label: "Total Students",
      value: s.total_students,
      sub: `${s.active_students} active · ${s.blocked_students} blocked`,
      pill: `${s.active_students} active`,
      pillTone: "emerald" as const,
      icon: Users,
      iconBg: "bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300",
    },
    {
      label: "Total Questions",
      value: s.total_questions,
      sub: `${s.published_questions} live in exams`,
      pill: `${s.published_questions} live`,
      pillTone: "indigo" as const,
      icon: Database,
      iconBg: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950/70 dark:text-cyan-300",
    },
    {
      label: "Verified Rate",
      value:
        s.total_questions > 0
          ? `${Math.round((s.verified_questions / s.total_questions) * 100)}%`
          : "0%",
      sub: `${s.verified_questions} verified · ${s.unverified_questions} pending`,
      pill: s.unverified_questions === 0 ? "100% ready" : `${s.unverified_questions} pending`,
      pillTone: s.unverified_questions === 0 ? ("emerald" as const) : ("amber" as const),
      icon: CheckCircle2,
      iconBg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300",
    },
    {
      label: "Mock Tests",
      value: s.total_exams,
      sub: "Configured exam patterns",
      pill: "Active",
      pillTone: "blue" as const,
      icon: FileCheck2,
      iconBg: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300",
    },
    {
      label: "Completed Attempts",
      value: s.completed_attempts,
      sub: `Avg score: ${s.avg_score} marks`,
      pill: `${s.avg_score} avg`,
      pillTone: "slate" as const,
      icon: ClipboardList,
      iconBg: "bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300",
    },
    {
      label: "Average Percentage",
      value: `${s.avg_percentage}%`,
      sub: `Avg accuracy: ${s.avg_accuracy}%`,
      pill: `${s.avg_accuracy}% acc`,
      pillTone: s.avg_percentage >= 60 ? ("emerald" as const) : ("amber" as const),
      icon: TrendingUp,
      iconBg: "bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300",
    },
  ];

  const firstName = user?.name?.split(" ")[0] ?? "Admin";

  return (
    <div className="space-y-6">
      {/* Greeting & Pill Actions (V2 Header) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 v2-fade-up">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {getGreeting()}, {firstName}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600/90 dark:text-slate-400">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}{" "}
            · Live analytics from Cloudflare D1
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/audit-logs"
            className="v2-pill-light h-10 px-4 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold"
          >
            <Activity className="w-4 h-4 text-slate-500 dark:text-slate-300" />
            Activity Log
          </Link>
          <Link
            to="/admin/import"
            className="v2-pill-light h-10 px-4 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold"
          >
            <Upload className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            Import
          </Link>
          <Link
            to="/admin/questions"
            className="v2-pill-dark h-10 px-5 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Manage Questions
          </Link>
        </div>
      </div>

      {/* Hero Analytics Row (8 / 4 grid) */}
      <div className="grid lg:grid-cols-12 gap-5 v2-fade-up" style={{ animationDelay: "60ms" }}>
        {/* Left Wide Bar Chart Card */}
        <div className="lg:col-span-8 rounded-[24px] v2-glass-card p-5 sm:p-6 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {chartMetric === "questions" ? "Questions by Subject" : "Accuracy by Subject"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {chartMetric === "questions"
                  ? `${s.published_questions} published questions across ${data.subjectPerformance.length} subjects`
                  : `Average student accuracy across ${data.subjectPerformance.length} subjects`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center p-1 rounded-full bg-slate-200/60 dark:bg-slate-800/80 border border-white/70 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setChartMetric("questions")}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                    chartMetric === "questions"
                      ? "bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Questions
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric("accuracy")}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                    chartMetric === "accuracy"
                      ? "bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  Accuracy %
                </button>
              </div>
              <Link
                to="/admin/analytics"
                className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline px-1.5"
              >
                Details <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 6, right: 8, left: -16, bottom: 20 }}>
                <defs>
                  <linearGradient id="skyBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1fb0dc" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#7dd3ec" stopOpacity={0.75} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.22} />
                <XAxis
                  dataKey="name"
                  angle={-16}
                  textAnchor="end"
                  interval={0}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  domain={chartMetric === "accuracy" ? [0, 100] : [0, "auto"]}
                />
                <Tooltip
                  cursor={{ fill: "rgba(14, 165, 233, 0.08)", radius: 8 }}
                  contentStyle={{
                    borderRadius: 14,
                    border: "1px solid rgba(255,255,255,0.8)",
                    background: "rgba(255,255,255,0.94)",
                    boxShadow: "0 10px 25px -8px rgba(15,23,42,0.18)",
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey={chartMetric === "questions" ? "published_questions" : "accuracy"}
                  name={chartMetric === "questions" ? "Published Questions" : "Accuracy %"}
                  fill="url(#skyBarGrad)"
                  radius={[10, 10, 6, 6]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Donut Chart Card */}
        <div className="lg:col-span-4 rounded-[24px] v2-glass-card p-5 sm:p-6 flex flex-col">
          <div className="mb-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Question Status
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Distribution of bank readiness
            </p>
          </div>

          <div className="relative h-48 flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={finalDonut}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={80}
                  paddingAngle={3}
                  stroke="none"
                >
                  {finalDonut.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "none",
                    boxShadow: "0 10px 25px -8px rgba(15,23,42,0.2)",
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {s.total_questions}
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Total Qs
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-2 pt-3 border-t border-slate-200/60 dark:border-white/10">
            {donutData.map((d) => (
              <div key={d.name} className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: d.color }}
                  />
                  <span className="truncate">{d.name}</span>
                </span>
                <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                  {d.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards Grid (3x2 = 6 frosted glass cards with hover lift) */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 v2-fade-up" style={{ animationDelay: "120ms" }}>
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="rounded-[22px] v2-glass-card v2-card-lift p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`w-10 h-10 rounded-2xl flex items-center justify-center ${k.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <Badge tone={k.pillTone}>{k.pill}</Badge>
              </div>
              <div>
                <p className="text-3xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                  {k.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {k.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {k.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="rounded-[24px] v2-glass-card p-5 sm:p-6 v2-fade-up" style={{ animationDelay: "180ms" }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-bold text-base text-slate-900 dark:text-white">Recent Activity</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Latest admin &amp; system audit events
            </p>
          </div>
          <Link
            to="/admin/audit-logs"
            className="v2-pill-light px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
          >
            View All <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {data.recentActivity.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">No recent audit logs.</p>
        ) : (
          <div className="divide-y divide-slate-200/60 dark:divide-white/10 max-h-72 overflow-y-auto">
            {data.recentActivity.map((a) => (
              <div
                key={a.id}
                className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs hover:bg-white/40 dark:hover:bg-white/5 px-2 -mx-2 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Badge tone="blue">{a.action}</Badge>
                  <span className="text-slate-700 dark:text-slate-200 font-medium truncate">
                    {a.actor_email}
                  </span>
                </div>
                <span className="text-slate-400 tabular-nums shrink-0">
                  {formatDateEn(a.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
