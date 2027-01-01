import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Database,
  CheckCircle2,
  FileCheck2,
  ClipboardList,
  Clock,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { apiRequest } from "../../services/api";
import { Badge, Card, ErrorBanner, Spinner } from "../../components/common/UI";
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

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const kpis = [
    { label: "Total Students", value: s.total_students, sub: `${s.active_students} active · ${s.blocked_students} blocked`, icon: Users, color: "text-blue-600" },
    { label: "Total Questions", value: s.total_questions, sub: `${s.published_questions} published`, icon: Database, color: "text-indigo-600" },
    { label: "Verified / Unverified", value: `${s.verified_questions} / ${s.unverified_questions}`, sub: "Draft questions need review", icon: CheckCircle2, color: "text-emerald-600" },
    { label: "Mock Tests", value: s.total_exams, sub: "Configured exams", icon: FileCheck2, color: "text-blue-600" },
    { label: "Completed Attempts", value: s.completed_attempts, sub: `Avg score: ${s.avg_score}`, icon: ClipboardList, color: "text-indigo-600" },
    { label: "Average Percentage", value: `${s.avg_percentage}%`, sub: `Avg accuracy: ${s.avg_accuracy}%`, icon: Clock, color: "text-amber-600" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Live database-driven statistics from Cloudflare D1.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/questions"
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
          >
            Manage Questions
          </Link>
          <Link
            to="/admin/import"
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Import Questions
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label} className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {k.label}
                </span>
                <Icon className={`w-4 h-4 ${k.color}`} />
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums">{k.value}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{k.sub}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5 min-w-0 overflow-hidden">
          <h2 className="font-bold text-base mb-4">Published Questions by Subject</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.subjectPerformance} margin={{ bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="name_en" angle={-20} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="published_questions" name="Published Questions" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base">Recent Activity</h2>
            <Link to="/admin/audit-logs" className="text-xs font-semibold text-blue-600 hover:underline">
              View All
            </Link>
          </div>
          {data.recentActivity.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No recent audit logs.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
              {data.recentActivity.map((a) => (
                <div key={a.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge tone="blue">{a.action}</Badge>
                      <span className="text-slate-600 dark:text-slate-300 truncate">{a.actor_email}</span>
                    </div>
                  </div>
                  <span className="text-slate-400 shrink-0">{formatDateEn(a.created_at)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
