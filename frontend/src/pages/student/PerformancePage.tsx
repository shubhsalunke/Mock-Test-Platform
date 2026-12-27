import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { apiRequest } from "../../services/api";
import { Card, EmptyState, ErrorBanner, Spinner } from "../../components/common/UI";

interface PerfData {
  trend: Array<{
    index: number;
    attemptId: string;
    percentage: number;
    accuracy: number;
    score: number;
    completedAt: string;
  }>;
  subjects: Array<{
    subjectSlug: string;
    nameMr: string;
    total: number;
    correct: number;
    incorrect: number;
    skipped: number;
    percentage: number;
    accuracy: number;
  }>;
  formats: Array<{
    format: string;
    labelMr: string;
    total: number;
    correct: number;
    accuracy: number;
  }>;
}

export function PerformancePage() {
  const [data, setData] = useState<PerfData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<PerfData>("/student/performance")
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "प्रगती माहिती लोड करता आली नाही."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (error || !data) return <ErrorBanner message={error || "माहिती उपलब्ध नाही."} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">माझी प्रगती · My Progress</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Score trend, subject &amp; format accuracy (परीक्षा कल व विषयानुसार अचूकता).
        </p>
      </div>

      {data.trend.length === 0 ? (
        <EmptyState
          title="प्रगती आलेखासाठी पुरेसा डेटा नाही."
          description="किमान एक परीक्षा पूर्ण केल्यानंतर तुमची प्रगती इथे दिसेल."
        />
      ) : (
        <>
          <Card className="p-5">
            <h2 className="font-bold text-base mb-4">टक्केवारी व अचूकतेचा आलेख</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trend}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="index" tickFormatter={(v) => `#${v}`} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="percentage" name="टक्केवारी %" stroke="#4f46e5" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="accuracy" name="अचूकता %" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-bold text-base mb-4">विषयानुसार अचूकता (%)</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.subjects} margin={{ bottom: 28 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="nameMr" angle={-18} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="accuracy" name="अचूकता %" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-bold text-base mb-4">प्रश्नप्रकारानुसार कामगिरी</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {data.formats.map((f) => (
                <div key={f.format} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="font-semibold text-sm">{f.labelMr}</p>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    बरोबर: {f.correct}/{f.total} • अचूकता: {f.accuracy}%
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
