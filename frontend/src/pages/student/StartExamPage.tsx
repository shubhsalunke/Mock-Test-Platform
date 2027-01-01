import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  Clock,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { apiRequest, ApiError } from "../../services/api";
import { Card, ConfirmModal, ErrorBanner, Spinner } from "../../components/common/UI";
import {
  FORMAT_LABELS_EN,
  FORMAT_LABELS_MR,
  SUBJECT_LABELS_EN,
  SUBJECT_LABELS_MR,
} from "../../utils/format";
import type { ExamItem, ExamMode } from "../../types";
import { useToast } from "../../context/ToastContext";
import { useLanguage } from "../../context/LanguageContext";

interface ShortageDetails {
  totalRequired: number;
  totalSelectable: number;
  totalUnattemptedSelectable: number;
  bySubject: Array<{ subject: string; required: number; available: number; deficit: number }>;
  byFormat: Array<{ format: string; required: number; available: number; deficit: number }>;
  canReuseAttempted: boolean;
}

export function StartExamPage({
  defaultMode,
  isRefresh = false,
}: {
  defaultMode: ExamMode;
  isRefresh?: boolean;
}) {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<number | undefined>();
  const [mode, setMode] = useState<ExamMode>(defaultMode);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [replaceModalOpen, setReplaceModalOpen] = useState(false);
  const [shortage, setShortage] = useState<ShortageDetails | null>(null);
  const [pendingReuse, setPendingReuse] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t, isEnglish } = useLanguage();

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  useEffect(() => {
    apiRequest<ExamItem[]>("/student/exams")
      .then((list) => {
        setExams(list);
        const qId = Number(searchParams.get("examId"));
        const match = list.find((e) => e.id === qId) ?? list.find((e) => e.is_default) ?? list[0];
        if (match) setSelectedExamId(match.id);
      })
      .catch((e) => setError(e instanceof Error ? e.message : t("परीक्षा माहिती लोड करता आली नाही.", "Failed to load exams.")))
      .finally(() => setLoading(false));
  }, [searchParams]);

  const selectedExam = exams.find((e) => e.id === selectedExamId);

  const launch = async (opts: {
    confirmReplaceActive?: boolean;
    allowReuseAttempted?: boolean;
  } = {}) => {
    setBusy(true);
    setError("");
    setShortage(null);
    try {
      const endpoint = isRefresh ? "/tests/refresh" : "/tests/start";
      const data = await apiRequest<{
        attemptId: string;
        totalQuestions: number;
        reusedCount: number;
      }>(endpoint, {
        method: "POST",
        body: {
          examId: selectedExamId,
          mode,
          attemptType: isRefresh ? "refresh" : "full_mock",
          confirmReplaceActive: opts.confirmReplaceActive ?? false,
          allowReuseAttempted: opts.allowReuseAttempted ?? pendingReuse,
        },
      });
      setReplaceModalOpen(false);
      showToast(
        data.reusedCount > 0
          ? t(
              `परीक्षा सुरू झाली (${data.reusedCount} पूर्वीचे प्रश्न पुन्हा वापरले).`,
              `Exam started (${data.reusedCount} previously attempted questions reused).`,
            )
          : t("नवीन परीक्षा सुरू झाली आहे!", "New exam started!"),
        "success",
      );
      navigate(`/exam/${data.attemptId}`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === "ACTIVE_ATTEMPT_EXISTS") {
          setReplaceModalOpen(true);
          return;
        }
        if (err.code === "INSUFFICIENT_QUESTIONS" && err.details) {
          setShortage(err.details as unknown as ShortageDetails);
          setError(err.message);
          return;
        }
        setError(err.message);
      } else {
        setError(t("परीक्षा सुरू करता आली नाही.", "Failed to start exam."));
      }
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner />;

  const title = isRefresh
    ? t("नवीन प्रश्न · Refresh Questions", "Refresh Questions")
    : defaultMode === "strict"
      ? t("Live Mock Test · प्रत्यक्ष परीक्षा", "Live Mock Test")
      : t("सराव परीक्षा · Practice Mode", "Practice Mode");

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {isRefresh
            ? t(
                "प्रश्नसंचातील न सोडवलेले नवीन 90 प्रश्न निवडून विषय व प्रकारानुसार संतुलित परीक्षा सुरू होते.",
                "Starts a balanced 90-question exam using unattempted questions matching subject and format quotas.",
              )
            : defaultMode === "strict"
              ? t(
                  "खऱ्या परीक्षेप्रमाणे — थांबण्याची सुविधा नाही, उत्तरे शेवटीच दिसतील.",
                  "Simulates a real exam — no pause, answers are shown only at the end.",
                )
              : t(
                  "थांबवा/पुन्हा सुरू करा आणि प्रत्येक प्रश्नानंतर त्वरित मराठी स्पष्टीकरण पहा.",
                  "Pause/resume anytime and view instant explanations after each question.",
                )}
        </p>
      </div>

      {error && <ErrorBanner message={error} />}

      {shortage && (
        <Card className="p-5 border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 space-y-4">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm text-amber-900 dark:text-amber-200">
                {t(
                  `नवीन न सोडवलेले प्रश्न अपुरे आहेत (${shortage.totalSelectable} / ${shortage.totalRequired})`,
                  `Insufficient unattempted questions (${shortage.totalSelectable} / ${shortage.totalRequired})`,
                )}
              </h3>
              <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                {t(
                  "प्रश्न वितरण कोणत्याही परिस्थितीत परस्पर बदलले जाणार नाही. खालील श्रेणींत तूट आहे:",
                  "Question distribution quotas are never altered automatically. Deficits below:",
                )}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            {shortage.bySubject.length > 0 && (
              <div className="rounded-xl bg-white dark:bg-slate-900 p-3 border border-amber-200 dark:border-amber-800">
                <p className="font-semibold mb-1.5">{t("विषयानुसार तूट:", "Subject Deficit:")}</p>
                {shortage.bySubject.map((s) => (
                  <p key={s.subject}>
                    {isEnglish ? SUBJECT_LABELS_EN[s.subject] ?? s.subject : SUBJECT_LABELS_MR[s.subject] ?? s.subject}: {s.available}/{s.required} ({t("कमतरता", "short")} {s.deficit})
                  </p>
                ))}
              </div>
            )}
            {shortage.byFormat.length > 0 && (
              <div className="rounded-xl bg-white dark:bg-slate-900 p-3 border border-amber-200 dark:border-amber-800">
                <p className="font-semibold mb-1.5">{t("प्रश्नप्रकारानुसार तूट:", "Format Deficit:")}</p>
                {shortage.byFormat.map((f) => (
                  <p key={f.format}>
                    {isEnglish ? FORMAT_LABELS_EN[f.format] ?? f.format : FORMAT_LABELS_MR[f.format] ?? f.format}: {f.available}/{f.required} ({t("कमतरता", "short")} {f.deficit})
                  </p>
                ))}
              </div>
            )}
          </div>

          {shortage.canReuseAttempted && (
            <button
              disabled={busy}
              onClick={() => {
                setPendingReuse(true);
                void launch({ allowReuseAttempted: true, confirmReplaceActive: true });
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold"
            >
              <RefreshCw className="w-4 h-4" />
              {t(
                "पूर्वी सोडवलेल्या प्रश्नांचा पुन्हा वापर करून परीक्षा सुरू करा",
                "Start exam by reusing previously attempted questions",
              )}
            </button>
          )}
        </Card>
      )}

      <Card className="p-6 space-y-5">
        <div>
          <label className="block text-sm font-semibold mb-2">{t("परीक्षा निवडा", "Select Exam")}</label>
          <select
            value={selectedExamId ?? ""}
            onChange={(e) => setSelectedExamId(Number(e.target.value))}
            className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
          >
            {exams.map((exam) => (
              <option key={exam.id} value={exam.id}>
                {isEnglish ? exam.title_en : exam.title_mr} ({exam.total_questions} {t("प्रश्न", "Questions")})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">{t("परीक्षा मोड निवडा", "Select Mode")}</label>
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode("practice")}
              className={`text-left rounded-xl p-4 border-2 transition-colors ${
                mode === "practice"
                  ? "border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/40"
                  : "border-slate-200 dark:border-slate-800"
              }`}
            >
              <p className="font-bold text-sm">{t("सराव मोड (Practice Mode)", "Practice Mode")}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t(
                  "Pause/Resume सुविधा, त्वरित उत्तर व मराठी स्पष्टीकरण.",
                  "Pause/Resume support, instant answers & explanations.",
                )}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setMode("strict")}
              className={`text-left rounded-xl p-4 border-2 transition-colors ${
                mode === "strict"
                  ? "border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/40"
                  : "border-slate-200 dark:border-slate-800"
              }`}
            >
              <p className="font-bold text-sm">{t("प्रत्यक्ष परीक्षा मोड (Strict Mode)", "Strict Exam Mode")}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t(
                  "थांबण्याची सुविधा नाही, आपोआप पुढील प्रश्न, निकाल शेवटी.",
                  "No pause, auto-advance to next question, results at end.",
                )}
              </p>
            </button>
          </div>
        </div>

        {selectedExam && (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4 space-y-2 text-sm">
            <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {t("एकूण प्रश्न", "Total Questions")}: {selectedExam.total_questions}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-600" />
                {t("वेळ", "Timer")}: {selectedExam.time_per_question_seconds} {t("सेकंद/प्रश्न", "sec/question")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                {t("गुण", "Marks")}: +{selectedExam.positive_marks} / -{selectedExam.negative_marks}
              </span>
            </div>
            {!isEnglish && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selectedExam.description_mr}
              </p>
            )}
          </div>
        )}

        <button
          disabled={busy || !selectedExam}
          onClick={() => void launch()}
          className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          {isRefresh ? <RefreshCw className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
          {busy
            ? t("प्रश्न संच तयार होत आहे...", "Generating question set...")
            : isRefresh
              ? t("नवीन प्रश्नांसह परीक्षा सुरू करा", "Start Exam with New Questions")
              : t("परीक्षा सुरू करा", "Start Exam")}
        </button>
      </Card>

      <ConfirmModal
        open={replaceModalOpen}
        title={t("सुरू परीक्षा बदलायची का?", "Replace Active Exam?")}
        message={t(
          "तुमची एक परीक्षा आधीच सुरू आहे. नवीन परीक्षा सुरू केल्यास जुनी परीक्षा रद्द होईल. पुढे जायचे का?",
          "You already have an exam in progress. Starting a new one will cancel the previous attempt. Continue?",
        )}
        confirmLabel={t("होय, नवीन परीक्षा सुरू करा", "Yes, Start New Exam")}
        cancelLabel={t("नाही, थांबा", "Cancel")}
        tone="amber"
        busy={busy}
        onConfirm={() => void launch({ confirmReplaceActive: true })}
        onCancel={() => setReplaceModalOpen(false)}
      />
    </div>
  );
}
