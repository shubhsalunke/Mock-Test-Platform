import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Moon,
  ShieldCheck,
  Sun,
  Target,
  BarChart3,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "../../services/api";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { FORMAT_LABELS_MR } from "../../utils/format";

interface CatalogResponse {
  platformNameMr: string;
  platformNameEn: string;
  subjects: Array<{
    id: number;
    slug: string;
    name_mr: string;
    name_en: string;
    description_mr: string;
    published_count: number;
  }>;
  examPattern: {
    titleMr: string;
    totalQuestions: number;
    timePerQuestionSeconds: number;
    positiveMarks: number;
    negativeMarks: number;
    unansweredMarks: number;
    subjectDistribution: Record<string, number>;
    formatDistribution: Record<string, number>;
  } | null;
  stats: {
    verified_questions: number;
    active_students: number;
    completed_attempts: number;
  };
}

export function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);

  useEffect(() => {
    apiRequest<CatalogResponse>("/public/catalog")
      .then(setCatalog)
      .catch(() => {});
  }, []);

  const pattern = catalog?.examPattern;
  const totalSeconds = pattern
    ? pattern.totalQuestions * pattern.timePerQuestionSeconds
    : 90 * 25;
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/icons/logo.jpg"
              alt="SIES Logo"
              className="w-10 h-10 rounded-full object-cover bg-white ring-1 ring-slate-200 dark:ring-slate-700"
            />
            <div className="leading-tight">
              <p className="font-bold text-sm sm:text-base">
                MPSC व तलाठी भरती
              </p>
              <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                Mock Test Platform
              </p>
            </div>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <a
              href="#subjects"
              className="hidden md:inline text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600"
            >
              विषय (Subjects)
            </a>
            <a
              href="#pattern"
              className="hidden md:inline text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600"
            >
              परीक्षा पद्धत (Pattern)
            </a>
            <a
              href="#instructions"
              className="hidden md:inline text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600"
            >
              सूचना (Rules)
            </a>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            {user ? (
              <Link
                to={
                  user.role === "admin"
                    ? "/admin/dashboard"
                    : "/student/dashboard"
                }
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
              >
                डॅशबोर्ड · Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  लॉगिन · Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  नोंदणी · Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            महाराष्ट्र स्पर्धा परीक्षांसाठी समर्पित प्लॅटफॉर्म
          </span>
          <h1 className="mt-5 text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            MPSC व तलाठी भरती{" "}
            <span className="text-indigo-600 dark:text-indigo-400">
              ऑनलाइन सराव परीक्षा
            </span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            खऱ्या परीक्षेच्या धर्तीवर 90 प्रश्नांची संपूर्ण मॉक टेस्ट, 25 सेकंद प्रति प्रश्न अचूक टायमर, नकारात्मक गुणपद्धती (-0.25), त्वरित स्पष्टीकरण आणि विषयानुसार सखोल प्रगती विश्लेषण.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm"
            >
              मोफत नोंदणी · Free Register
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              लॉगिन करा · Sign In
            </Link>
          </div>
        </div>

        {/* Highlight Stats */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <Target className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <p className="mt-3 text-2xl font-bold tabular-nums">
              {pattern?.totalQuestions ?? 90} प्रश्न
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              एकूण गुण: {pattern ? pattern.totalQuestions * pattern.positiveMarks : 90}
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <p className="mt-3 text-2xl font-bold tabular-nums">
              {pattern?.timePerQuestionSeconds ?? 25} सेकंद
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              एकूण सक्रिय वेळ: {mins} मि. {secs} से.
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <p className="mt-3 text-2xl font-bold tabular-nums">
              {catalog?.stats?.verified_questions ?? "—"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              पडताळलेले प्रकाशित प्रश्न
            </p>
          </div>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <p className="mt-3 text-2xl font-bold tabular-nums">
              +{pattern?.positiveMarks ?? 1} / -{pattern?.negativeMarks ?? 0.25}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              नकारात्मक गुणपद्धती लागू
            </p>
          </div>
        </div>
      </section>

      {/* Exam Pattern */}
      <section id="pattern" className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <h2 className="text-2xl font-bold">परीक्षा पद्धत व प्रश्न वितरण</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          प्रत्येक 90-प्रश्नांच्या मॉक टेस्टमध्ये विषय व प्रश्नप्रकाराचे अचूक प्रमाण पाळले जाते.
        </p>
        <div className="mt-6 grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h3 className="font-bold text-base mb-4">विषयानुसार प्रश्न वितरण</h3>
            <div className="space-y-2.5">
              {(catalog?.subjects ?? []).map((subj) => {
                const quota = pattern?.subjectDistribution?.[subj.slug] ?? 0;
                return (
                  <div
                    key={subj.id}
                    className="flex items-center justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0"
                  >
                    <span className="font-medium">
                      {subj.name_mr}{" "}
                      <span className="text-slate-400 text-xs">
                        ({subj.name_en})
                      </span>
                    </span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {quota} प्रश्न
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h3 className="font-bold text-base mb-4">प्रश्नप्रकारानुसार वितरण</h3>
            <div className="space-y-2.5">
              {Object.entries(pattern?.formatDistribution ?? {}).map(
                ([fmt, count]) => (
                  <div
                    key={fmt}
                    className="flex items-center justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0"
                  >
                    <span className="font-medium">
                      {FORMAT_LABELS_MR[fmt] ?? fmt}
                    </span>
                    <span className="font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                      {count} प्रश्न
                    </span>
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Subjects */}
      <section id="subjects" className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <h2 className="text-2xl font-bold">उपलब्ध विषय</h2>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(catalog?.subjects ?? []).map((subj) => (
            <div
              key={subj.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-base">{subj.name_mr}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {subj.name_en}
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-semibold tabular-nums">
                  {subj.published_count} प्रश्न
                </span>
              </div>
              <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {subj.description_mr}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Instructions */}
      <section id="instructions" className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
          <h2 className="text-2xl font-bold">परीक्षेच्या महत्त्वाच्या सूचना</h2>
          <div className="mt-5 grid sm:grid-cols-2 gap-4 text-sm text-slate-700 dark:text-slate-300">
            {[
              "प्रत्येक प्रश्नासाठी 25 सेकंद वेळ दिला जाईल; वेळ संपल्यावर प्रश्न आपोआप लॉक होतो.",
              "बरोबर उत्तरास +1 गुण आणि चुकीच्या उत्तरास -0.25 गुण (नकारात्मक गुणपद्धती) लागू आहे.",
              "सराव मोडमध्ये (Practice Mode) परीक्षा थांबवून पुन्हा सुरू करता येते व त्वरित स्पष्टीकरण मिळते.",
              "प्रत्यक्ष परीक्षा मोडमध्ये (Strict Mode) थांबण्याची सोय नाही व निकालानंतरच उत्तरे दिसतात.",
              "नवीन प्रश्न (Refresh Questions) बटणाने विषयानुसार व प्रश्नप्रकारानुसार नवीन संच मिळवता येतो.",
              "सर्व गुणमोजणी आणि टायमर पूर्णपणे सर्वर-आधारित व सुरक्षित आहेत.",
            ].map((text) => (
              <div key={text} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Cloudflare Pages + Workers + D1 वर सुरक्षित होस्टिंगसाठी डिझाइन केलेले</span>
            </div>
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
            >
              सराव सुरू करा
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
        © {new Date().getFullYear()} MPSC व महाराष्ट्र तलाठी भरती सराव परीक्षा प्लॅटफॉर्म.
      </footer>
    </div>
  );
}
