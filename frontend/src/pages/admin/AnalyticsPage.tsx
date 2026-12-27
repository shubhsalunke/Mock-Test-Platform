import { useEffect, useState } from "react";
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
import { Card, ErrorBanner, Spinner } from "../../components/common/UI";

interface AnalyticsData {
  bySubject: Array<{
    name_en: string;
    published_count: number;
    total_answers: number;
    accuracy: number;
  }>;
  byFormat: Array<{
    question_format: string;
    published_count: number;
    total_answers: number;
  }>;
  byDifficulty: Array<{ difficulty: string; count: number }>;
  scoreDistribution: Record<string, number | null> | null;
}

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<AnalyticsData>("/admin/analytics")
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load analytics."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading analytics..." />;
  if (error || !data) return <ErrorBanner message={error || "No data"} />;

  const scoreBands = [
    { band: "90–100%", count: data.scoreDistribution?.band_90_100 ?? 0 },
    { band: "75–89%", count: data.scoreDistribution?.band_75_89 ?? 0 },
    { band: "60–74%", count: data.scoreDistribution?.band_60_74 ?? 0 },
    { band: "40–59%", count: data.scoreDistribution?.band_40_59 ?? 0 },
    { band: "<40%", count: data.scoreDistribution?.band_0_39 ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-sm text-slate-500">Question bank coverage and student performance distributions.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h2 className="font-bold text-base mb-4">Subject Accuracy (%)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.bySubject} margin={{ bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="name_en" angle={-20} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-bold text-base mb-4">Score Band Distribution</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreBands}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="band" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Attempts" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-5">
          <h2 className="font-bold text-base mb-3">Published Questions by Format</h2>
          <div className="space-y-2 text-sm">
            {data.byFormat.map((f) => (
              <div key={f.question_format} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <span className="capitalize">{f.question_format.replace("_", " ")}</span>
                <span className="font-semibold tabular-nums">{f.published_count}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-bold text-base mb-3">Questions by Difficulty</h2>
          <div className="space-y-2 text-sm">
            {data.byDifficulty.map((d) => (
              <div key={d.difficulty} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <span className="capitalize">{d.difficulty}</span>
                <span className="font-semibold tabular-nums">{d.count}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
