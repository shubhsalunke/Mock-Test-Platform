import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
  Legend,
} from "recharts";
import {
  Award,
  Download,
  RefreshCw,
  AlertTriangle,
  BookOpen,
  Home,
  Clock,
  CheckCircle2,
  XCircle,
  MinusCircle,
} from "lucide-react";
import { apiRequest, getApiUrl } from "../../services/api";
import { Badge, Card, ErrorBanner, Spinner } from "../../components/common/UI";
import {
  classifyPerformanceEn,
  FORMAT_LABELS_EN,
  formatDateEn,
  formatDateMr,
  formatDuration,
  SUBJECT_LABELS_EN,
} from "../../utils/format";
import { useLanguage } from "../../context/LanguageContext";

interface ResultData {
  attemptId: string;
  examTitleMr: string;
  mode: string;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  attemptedCount: number;
  positiveMarks: number;
  negativeMarks: number;
  finalScore: number;
  maxMarks: number;
  percentage: number;
  accuracy: number;
  activeTimeMs: number;
  performanceLevelMr: string;
  completedAt: string;
  subjectBreakdown: Array<{
    subjectId: number;
    subjectSlug: string;
    nameMr: string;
    total: number;
    correct: number;
    incorrect: number;
    skipped: number;
    score: number;
    maxMarks: number;
    percentage: number;
    accuracy: number;
  }>;
  formatBreakdown: Array<{
    format: string;
    labelMr: string;
    total: number;
    correct: number;
    incorrect: number;
    skipped: number;
    score: number;
    accuracy: number;
  }>;
  strongestSubject: { nameMr: string; percentage: number } | null;
  weakestSubject: { nameMr: string; percentage: number } | null;
}

export function ResultPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const [data, setData] = useState<ResultData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { t, isEnglish } = useLanguage();

  useEffect(() => {
    if (!attemptId) return;
    apiRequest<ResultData>(`/tests/${attemptId}/result`)
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : t("निकाल लोड करता आला नाही.", "Failed to load result.")))
      .finally(() => setLoading(false));
  }, [attemptId]);

  if (loading) return <Spinner label={t("निकाल तयार होत आहे...", "Preparing result...")} />;
  if (error || !data) return <ErrorBanner message={error || t("निकाल आढळला नाही.", "Result not found.")} />;

  const pieData = [
    { name: t("बरोबर", "Correct"), value: data.correctCount, color: "#10b981" },
    { name: t("चूक", "Incorrect"), value: data.incorrectCount, color: "#f43f5e" },
    { name: t("वगळलेले", "Skipped"), value: data.skippedCount, color: "#f59e0b" },
  ];

  const barData = data.subjectBreakdown.map((s) => {
    const label = isEnglish ? SUBJECT_LABELS_EN[s.subjectSlug] ?? s.subjectSlug : s.nameMr;
    return {
      name: label.length > 12 ? label.slice(0, 12) + "…" : label,
      fullName: label,
      score: s.score,
      maxMarks: s.maxMarks,
      accuracy: s.accuracy,
    };
  });

  const levelTone =
    data.percentage >= 75
      ? "emerald"
      : data.percentage >= 60
        ? "blue"
        : data.percentage >= 40
          ? "amber"
          : "rose";

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <div className="rounded-2xl bg-gradient-to-br from-blue-700 via-indigo-700 to-indigo-900 text-white p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <Badge tone={levelTone}>
              {isEnglish ? classifyPerformanceEn(data.percentage) : data.performanceLevelMr}
            </Badge>
            <h1 className="mt-3 text-2xl sm:text-3xl font-bold">
              {data.examTitleMr}
            </h1>
            <p className="mt-1 text-sm text-blue-100">
              {data.mode === "strict"
                ? t("Strict Exam Mode · प्रत्यक्ष परीक्षा", "Strict Exam Mode")
                : t("Practice Mode · सराव मोड", "Practice Mode")}{" "}
              · {isEnglish ? formatDateEn(data.completedAt) : formatDateMr(data.completedAt)}
            </p>
          </div>
          <div className="flex items-center gap-6 bg-white/10 rounded-2xl px-6 py-4 border border-white/15">
            <div className="text-center">
              <p className="text-3xl sm:text-4xl font-bold tabular-nums">
                {data.finalScore}
                <span className="text-lg font-normal text-blue-200">
                  /{data.maxMarks}
                </span>
              </p>
              <p className="text-xs text-blue-100 mt-1">{t("Final Score · अंतिम गुण", "Final Score")}</p>
            </div>
            <div className="w-px h-12 bg-white/25" />
            <div className="text-center">
              <p className="text-3xl sm:text-4xl font-bold tabular-nums">
                {data.percentage}%
              </p>
              <p className="text-xs text-blue-100 mt-1">{t("Percentage · टक्केवारी", "Percentage")}</p>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="p-4 text-center">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
          <p className="mt-1.5 text-xl font-bold text-emerald-600 tabular-nums">{data.correctCount}</p>
          <p className="text-xs text-slate-500">{t("बरोबर", "Correct")} (+{data.positiveMarks})</p>
        </Card>
        <Card className="p-4 text-center">
          <XCircle className="w-4 h-4 text-rose-500 mx-auto" />
          <p className="mt-1.5 text-xl font-bold text-rose-600 tabular-nums">{data.incorrectCount}</p>
          <p className="text-xs text-slate-500">{t("चूक", "Incorrect")} (-{data.negativeMarks})</p>
        </Card>
        <Card className="p-4 text-center">
          <MinusCircle className="w-4 h-4 text-amber-500 mx-auto" />
          <p className="mt-1.5 text-xl font-bold text-amber-600 tabular-nums">{data.skippedCount}</p>
          <p className="text-xs text-slate-500">{t("वगळलेले", "Skipped")} (0)</p>
        </Card>
        <Card className="p-4 text-center">
          <Award className="w-4 h-4 text-indigo-500 mx-auto" />
          <p className="mt-1.5 text-xl font-bold tabular-nums">{data.accuracy}%</p>
          <p className="text-xs text-slate-500">{t("अचूकता", "Accuracy")}</p>
        </Card>
        <Card className="p-4 text-center">
          <Clock className="w-4 h-4 text-blue-500 mx-auto" />
          <p className="mt-1.5 text-xl font-bold tabular-nums">{formatDuration(data.activeTimeMs)}</p>
          <p className="text-xs text-slate-500">{t("सक्रिय वेळ", "Active Time")}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-slate-500">{t("एकूण प्रश्न", "Total Qs")}</p>
          <p className="mt-2 text-xl font-bold tabular-nums">{data.totalQuestions}</p>
          <p className="text-[11px] text-slate-400">{t("सोडवलेले", "Attempted")}: {data.attemptedCount}</p>
        </Card>
      </div>

      {/* Strongest / Weakest */}
      {(data.strongestSubject || data.weakestSubject) && (
        <div className="grid sm:grid-cols-2 gap-4">
          {data.strongestSubject && (
            <Card className="p-4 border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {t("सर्वात भक्कम विषय", "Strongest Subject")}
              </p>
              <p className="mt-1 text-lg font-bold">
                {data.strongestSubject.nameMr} ({data.strongestSubject.percentage}%)
              </p>
            </Card>
          )}
          {data.weakestSubject && (
            <Card className="p-4 border-rose-200 dark:border-rose-800 bg-rose-50/40 dark:bg-rose-950/20">
              <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                {t("अधिक सरावाची गरज असलेला विषय", "Needs More Practice")}
              </p>
              <p className="mt-1 text-lg font-bold">
                {data.weakestSubject.nameMr} ({data.weakestSubject.percentage}%)
              </p>
            </Card>
          )}
        </div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h2 className="font-bold text-base mb-4">{t("विषयानुसार गुण", "Subject-wise Score")}</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 12, left: -12, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="name" angle={-20} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="score" name={t("मिळालेले गुण", "Score")} fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-bold text-base mb-4">{t("प्रश्नांचे वर्गीकरण", "Question Breakdown")}</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Subject & Format Tables */}
      <Card className="p-5 overflow-x-auto">
        <h2 className="font-bold text-base mb-4">{t("विषयानुसार सविस्तर विश्लेषण", "Detailed Subject Analysis")}</h2>
        <table className="w-full text-sm text-left min-w-[600px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              <th className="py-2 pr-3">{t("विषय", "Subject")}</th>
              <th className="py-2 px-2 text-center">{t("एकूण", "Total")}</th>
              <th className="py-2 px-2 text-center">{t("बरोबर", "Correct")}</th>
              <th className="py-2 px-2 text-center">{t("चूक", "Wrong")}</th>
              <th className="py-2 px-2 text-center">{t("वगळलेले", "Skipped")}</th>
              <th className="py-2 px-2 text-right">{t("गुण", "Score")}</th>
              <th className="py-2 pl-2 text-right">{t("अचूकता", "Accuracy")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.subjectBreakdown.map((s) => (
              <tr key={s.subjectSlug}>
                <td className="py-2.5 pr-3 font-medium">
                  {isEnglish ? SUBJECT_LABELS_EN[s.subjectSlug] ?? s.subjectSlug : s.nameMr}
                </td>
                <td className="py-2.5 px-2 text-center tabular-nums">{s.total}</td>
                <td className="py-2.5 px-2 text-center text-emerald-600 tabular-nums">{s.correct}</td>
                <td className="py-2.5 px-2 text-center text-rose-600 tabular-nums">{s.incorrect}</td>
                <td className="py-2.5 px-2 text-center text-amber-600 tabular-nums">{s.skipped}</td>
                <td className="py-2.5 px-2 text-right font-semibold tabular-nums">
                  {s.score}/{s.maxMarks}
                </td>
                <td className="py-2.5 pl-2 text-right tabular-nums">{s.accuracy}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="p-5 overflow-x-auto">
        <h2 className="font-bold text-base mb-4">{t("प्रश्नप्रकारानुसार कामगिरी", "Performance by Question Format")}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.formatBreakdown.map((f) => (
            <div key={f.format} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
              <p className="font-semibold text-sm">
                {isEnglish ? FORMAT_LABELS_EN[f.format] ?? f.format : f.labelMr}
              </p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                {t("बरोबर", "Correct")}: {f.correct}/{f.total} • {t("चूक", "Wrong")}: {f.incorrect} • {t("अचूकता", "Accuracy")}: {f.accuracy}%
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Post-Exam Actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          to="/student/refresh"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
        >
          <RefreshCw className="w-4 h-4" />
          {t("नवीन प्रश्नांसह पुन्हा परीक्षा", "Retake with New Questions")}
        </Link>
        <Link
          to={`/student/results/${data.attemptId}/review?filter=incorrect`}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold"
        >
          <AlertTriangle className="w-4 h-4" />
          {t("चुकीच्या प्रश्नांचा सराव", "Review Incorrect")}
        </Link>
        <Link
          to={`/student/results/${data.attemptId}/review`}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <BookOpen className="w-4 h-4" />
          {t("सर्व उत्तरांचे स्पष्टीकरण", "View All Explanations")}
        </Link>
        <a
          href={getApiUrl(`/tests/${data.attemptId}/download?format=csv`)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Download className="w-4 h-4" />
          {t("निकाल डाउनलोड करा (CSV)", "Download Result (CSV)")}
        </a>
        <button
          onClick={() => navigate("/student/dashboard")}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Home className="w-4 h-4" />
          {t("मुख्य पृष्ठावर जा", "Back to Dashboard")}
        </button>
      </div>
    </div>
  );
}
