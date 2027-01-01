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
import { FORMAT_LABELS_EN, SUBJECT_LABELS_EN } from "../../utils/format";
import { useLanguage } from "../../context/LanguageContext";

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
  const { t, isEnglish } = useLanguage();

  useEffect(() => {
    apiRequest<PerfData>("/student/performance")
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : t("प्रगती माहिती लोड करता आली नाही.", "Failed to load progress data.")))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (error || !data) return <ErrorBanner message={error || t("माहिती उपलब्ध नाही.", "No data available.")} />;

  const chartSubjects = data.subjects.map((s) => ({
    ...s,
    label: isEnglish ? SUBJECT_LABELS_EN[s.subjectSlug] ?? s.subjectSlug : s.nameMr,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("माझी प्रगती · My Progress", "My Progress")}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t("Score trend, subject & format accuracy (परीक्षा कल व विषयानुसार अचूकता).", "Score trend, subject & format accuracy.")}
        </p>
      </div>

      {data.trend.length === 0 ? (
        <EmptyState
          title={t("प्रगती आलेखासाठी पुरेसा डेटा नाही.", "Not enough data for progress charts.")}
          description={t("किमान एक परीक्षा पूर्ण केल्यानंतर तुमची प्रगती इथे दिसेल.", "Complete at least one exam to see your progress here.")}
        />
      ) : (
        <>
          <Card className="p-5">
            <h2 className="font-bold text-base mb-4">{t("टक्केवारी व अचूकतेचा आलेख", "Percentage & Accuracy Trend")}</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trend}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="index" tickFormatter={(v) => `#${v}`} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="percentage" name={t("टक्केवारी %", "Percentage %")} stroke="#4f46e5" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="accuracy" name={t("अचूकता %", "Accuracy %")} stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-bold text-base mb-4">{t("विषयानुसार अचूकता (%)", "Subject-wise Accuracy (%)")}</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartSubjects} margin={{ bottom: 28 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="label" angle={-18} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="accuracy" name={t("अचूकता %", "Accuracy %")} fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-bold text-base mb-4">{t("प्रश्नप्रकारानुसार कामगिरी", "Performance by Question Format")}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {data.formats.map((f) => (
                <div key={f.format} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <p className="font-semibold text-sm">{isEnglish ? FORMAT_LABELS_EN[f.format] ?? f.format : f.labelMr}</p>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    {t("बरोबर", "Correct")}: {f.correct}/{f.total} • {t("अचूकता", "Accuracy")}: {f.accuracy}%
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
