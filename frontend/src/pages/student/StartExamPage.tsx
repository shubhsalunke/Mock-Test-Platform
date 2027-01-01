import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  Clock,
  AlertCircle,
  CheckCircle2,
  BookOpen,
} from "lucide-react";
import { apiRequest, ApiError } from "../../services/api";
import { ConfirmModal, ErrorBanner, Spinner } from "../../components/common/UI";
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

const FOCUS_RING =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-1 focus-visible:ring-offset-white dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-[#0F172A]";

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
      ? t("मॉक टेस्ट · Live Mock Test", "Live Mock Test")
      : t("सराव परीक्षा · Practice Mode", "Practice Mode");

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Compact Header Banner */}
      <section className="sk-hero px-5 py-4 sm:px-6 sm:py-5 text-white">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              {title}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
              {isRefresh
                ? t(
                    "प्रश्नसंचातील न सोडवलेले नवीन 90 प्रश्न निवडून विषय व प्रकारानुसार संतुलित परीक्षा सुरू होते.",
                    "Generates a balanced 90-question test using unattempted questions matching subject and format quotas.",
                  )
                : defaultMode === "strict"
                  ? t(
                      "खऱ्या परीक्षेप्रमाणे — थांबण्याची सुविधा नाही, उत्तरे शेवटीच दिसतील.",
                      "Real exam conditions — no pause, answers stay hidden until you finish.",
                    )
                  : t(
                      "थांबवा/पुन्हा सुरू करा आणि प्रत्येक प्रश्नानंतर त्वरित मराठी स्पष्टीकरण पहा.",
                      "Pause/resume anytime and view instant explanations after every question.",
                    )}
            </p>
          </div>
          <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            {isRefresh ? (
              <RefreshCw className="w-5 h-5 text-[#F59E0B]" />
            ) : defaultMode === "strict" ? (
              <ShieldCheck className="w-5 h-5 text-[#F59E0B]" />
            ) : (
              <BookOpen className="w-5 h-5 text-indigo-300" />
            )}
          </span>
        </div>
      </section>

      {error && <ErrorBanner message={error} />}

      {shortage && (
        <div className="sk-surface p-5 border-[#F59E0B]/40 bg-amber-50/80 dark:bg-amber-950/25 space-y-4">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#F59E0B]/20 text-[#B45309] dark:text-[#F59E0B] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-bold text-sm text-[#0F172A] dark:text-amber-200">
                {t(
                  `नवीन न सोडवलेले प्रश्न अपुरे आहेत (${shortage.totalSelectable} / ${shortage.totalRequired})`,
                  `Insufficient unattempted questions (${shortage.totalSelectable} / ${shortage.totalRequired})`,
                )}
              </h3>
              <p className="text-xs text-amber-900/80 dark:text-amber-300/90 mt-1">
                {t(
                  "प्रश्न वितरण कोणत्याही परिस्थितीत परस्पर बदलले जाणार नाही. खालील श्रेणींत तूट आहे:",
                  "Question distribution quotas are never altered automatically. Deficits below:",
                )}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            {shortage.bySubject.length > 0 && (
              <div className="rounded-xl bg-white dark:bg-[#0F172A] p-3 border border-amber-200 dark:border-amber-800/60 space-y-1">
                <p className="font-semibold text-[#0F172A] dark:text-white">{t("विषयानुसार तूट:", "Subject Deficit:")}</p>
                {shortage.bySubject.map((s) => (
                  <p key={s.subject} className="text-slate-600 dark:text-slate-300 tabular-nums">
                    {isEnglish ? SUBJECT_LABELS_EN[s.subject] ?? s.subject : SUBJECT_LABELS_MR[s.subject] ?? s.subject}: {s.available}/{s.required} ({t("कमतरता", "short")} {s.deficit})
                  </p>
                ))}
              </div>
            )}
            {shortage.byFormat.length > 0 && (
              <div className="rounded-xl bg-white dark:bg-[#0F172A] p-3 border border-amber-200 dark:border-amber-800/60 space-y-1">
                <p className="font-semibold text-[#0F172A] dark:text-white">{t("प्रश्नप्रकारानुसार तूट:", "Format Deficit:")}</p>
                {shortage.byFormat.map((f) => (
                  <p key={f.format} className="text-slate-600 dark:text-slate-300 tabular-nums">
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
              className={`h-10 px-4 rounded-xl bg-[#F59E0B] hover:bg-amber-400 text-[#0F172A] text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors ${FOCUS_RING}`}
            >
              <RefreshCw className="w-4 h-4 shrink-0" />
              {t(
                "पूर्वी सोडवलेल्या प्रश्नांचा पुन्हा वापर करून परीक्षा सुरू करा",
                "Start exam by reusing previously attempted questions",
              )}
            </button>
          )}
        </div>
      )}

      {/* Setup Card */}
      <div className="sk-surface p-5 sm:p-6 space-y-5">
        <div>
          <label
            htmlFor="exam-select"
            className="block text-sm font-semibold text-[#0F172A] dark:text-white mb-2"
          >
            {t("परीक्षा निवडा · Select Exam", "Select Exam")}
          </label>
          <select
            id="exam-select"
            value={selectedExamId ?? ""}
            onChange={(e) => setSelectedExamId(Number(e.target.value))}
            className={`w-full h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-[#0F172A] dark:text-white px-3.5 text-sm ${FOCUS_RING}`}
          >
            {exams.map((exam) => {
              const titleText = isEnglish ? exam.title_en : exam.title_mr;
              const hasCount = titleText.includes(String(exam.total_questions));
              return (
                <option key={exam.id} value={exam.id}>
                  {hasCount ? titleText : `${titleText} (${exam.total_questions} ${t("प्रश्न", "Questions")})`}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <p className="text-sm font-semibold text-[#0F172A] dark:text-white mb-2">
            {t("परीक्षा मोड निवडा · Select Mode", "Select Mode")}
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode("practice")}
              className={`text-left rounded-2xl p-4 border-2 transition-colors ${FOCUS_RING} ${
                mode === "practice"
                  ? "border-[#4F46E5] bg-[#4F46E5]/[0.06] dark:bg-[#4F46E5]/15"
                  : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-sm text-[#0F172A] dark:text-white">
                  {t("सराव मोड · Practice", "Practice Mode")}
                </p>
                {mode === "practice" && (
                  <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-indigo-400 shrink-0" />
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                {t(
                  "Pause/Resume सुविधा, त्वरित उत्तर व मराठी स्पष्टीकरण.",
                  "Pause/resume anytime, instant answers & explanations.",
                )}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode("strict")}
              className={`text-left rounded-2xl p-4 border-2 transition-colors ${FOCUS_RING} ${
                mode === "strict"
                  ? "border-[#4F46E5] bg-[#4F46E5]/[0.06] dark:bg-[#4F46E5]/15"
                  : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-sm text-[#0F172A] dark:text-white">
                  {t("प्रत्यक्ष परीक्षा · Strict", "Strict Exam Mode")}
                </p>
                {mode === "strict" && (
                  <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-indigo-400 shrink-0" />
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                {t(
                  "थांबण्याची सुविधा नाही, आपोआप पुढील प्रश्न, निकाल शेवटी.",
                  "No pause, auto-advance on selection, results at the end.",
                )}
              </p>
            </button>
          </div>
        </div>

        {selectedExam && (
          <div className="rounded-2xl bg-slate-50 dark:bg-[#0F172A]/70 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-lg font-bold tabular-nums text-[#0F172A] dark:text-white">
                  {selectedExam.total_questions}
                </p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t("प्रश्न · Questions", "Questions")}
                </p>
              </div>
              <div className="border-x border-slate-200 dark:border-slate-800">
                <p className="text-lg font-bold tabular-nums text-[#0F172A] dark:text-white">
                  {selectedExam.time_per_question_seconds}s
                </p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t("प्रति प्रश्न · / Q", "Per Question")}
                </p>
              </div>
              <div>
                <p className="text-base sm:text-lg font-bold tabular-nums text-[#0F172A] dark:text-white whitespace-nowrap">
                  +{selectedExam.positive_marks} / -{selectedExam.negative_marks}
                </p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t("गुण योजना · Marks", "Marking")}
                </p>
              </div>
            </div>
            {!isEnglish && selectedExam.description_mr && (
              <p className="text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-slate-800 leading-relaxed">
                {selectedExam.description_mr}
              </p>
            )}
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
              <Clock className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
              <span>
                {t(
                  "सर्व्हर-सत्यापित टायमर प्रत्येक प्रश्नासाठी लागू असतो.",
                  "Server-verified timer runs independently for every question.",
                )}
              </span>
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={busy || !selectedExam}
          onClick={() => void launch()}
          className={`w-full h-12 rounded-xl bg-[#4F46E5] hover:bg-indigo-600 disabled:opacity-60 text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors ${FOCUS_RING}`}
        >
          {isRefresh ? <RefreshCw className="w-4 h-4 shrink-0" /> : <PlayCircle className="w-5 h-5 shrink-0" />}
          <span>
            {busy
              ? t("प्रश्न संच तयार होत आहे...", "Generating question set...")
              : isRefresh
                ? t("नवीन प्रश्नांसह परीक्षा सुरू करा", "Start Exam with New Questions")
                : t("मॉक टेस्ट सुरू करा · Start Mock Test", "Start Mock Test")}
          </span>
        </button>
      </div>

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
