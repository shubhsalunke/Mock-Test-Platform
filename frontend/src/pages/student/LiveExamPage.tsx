import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Bookmark,
  CheckCircle2,
  XCircle,
  Pause,
  Play,
  Volume2,
  VolumeX,
  ArrowRight,
  Flag,
  Clock,
  Grid,
  X,
} from "lucide-react";
import { apiRequest, ApiError } from "../../services/api";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import { useToast } from "../../context/ToastContext";
import { LanguageToggle } from "../../components/common/LanguageToggle";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";
import { CircularTimer } from "../../components/exam/CircularTimer";
import {
  Badge,
  Card,
  ConfirmModal,
  ErrorBanner,
  OfflineBanner,
  Spinner,
} from "../../components/common/UI";
import { playWarningBeep } from "../../utils/sound";
import type { AttemptSnapshot, OptionKey } from "../../types";

export function LiveExamPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();
  const { soundEnabled, toggleSound } = useTheme();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const online = useOnlineStatus();

  const [snapshot, setSnapshot] = useState<AttemptSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(25);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [showPaletteMobile, setShowPaletteMobile] = useState(false);
  const [timeoutHandledFor, setTimeoutHandledFor] = useState<number | null>(null);

  const clockOffsetRef = useRef<number>(0);
  const lastBeepSecondRef = useRef<number | null>(null);
  const submittingRef = useRef(false);

  const fetchSnapshot = useCallback(async () => {
    if (!attemptId) return;
    try {
      const data = await apiRequest<AttemptSnapshot>(`/tests/${attemptId}`);
      clockOffsetRef.current = data.serverNow - Date.now();
      setSnapshot(data);
      setError("");

      if (data.attempt.status === "completed") {
        navigate(`/student/results/${attemptId}`, { replace: true });
      }
      if (
        data.currentQuestion?.status === "active" &&
        data.currentQuestion.deadlineAt
      ) {
        setRemainingSeconds(
          Math.max(0, (data.currentQuestion.deadlineAt - data.serverNow) / 1000),
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "परीक्षा माहिती लोड करता आली नाही.",
      );
    } finally {
      setLoading(false);
    }
  }, [attemptId, navigate]);

  useEffect(() => {
    void fetchSnapshot();
  }, [fetchSnapshot]);

  // Warn before unloading tab while strict exam is active
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (snapshot?.attempt.status === "in_progress") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [snapshot?.attempt.status]);

  // Sync on tab visibility restore (handles tab switching & sleep)
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && attemptId) {
        void fetchSnapshot();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [attemptId, fetchSnapshot]);

  // Local smooth countdown driven by server deadline (NO per-second API calls!)
  useEffect(() => {
    if (
      !snapshot ||
      snapshot.attempt.status !== "in_progress" ||
      !snapshot.currentQuestion ||
      snapshot.currentQuestion.status !== "active" ||
      !snapshot.currentQuestion.deadlineAt
    ) {
      return;
    }

    const qId = snapshot.currentQuestion.attemptQuestionId;
    const deadlineAt = snapshot.currentQuestion.deadlineAt;
    lastBeepSecondRef.current = null;

    const tick = () => {
      const serverNowEst = Date.now() + clockOffsetRef.current;
      const remSec = Math.max(0, (deadlineAt - serverNowEst) / 1000);
      setRemainingSeconds(remSec);

      // Optional beep during final 3 seconds
      const ceilSec = Math.ceil(remSec);
      if (
        soundEnabled &&
        ceilSec >= 1 &&
        ceilSec <= 3 &&
        lastBeepSecondRef.current !== ceilSec
      ) {
        lastBeepSecondRef.current = ceilSec;
        playWarningBeep(ceilSec === 1);
      }

      if (remSec <= 0 && timeoutHandledFor !== qId) {
        setTimeoutHandledFor(qId);
        // Trigger a single server sync to lock expired question & auto-advance in strict mode
        void fetchSnapshot();
      }
    };

    tick();
    const timer = window.setInterval(tick, 120);
    return () => window.clearInterval(timer);
  }, [snapshot, soundEnabled, fetchSnapshot, timeoutHandledFor]);

  const handleSelectOption = async (option: OptionKey) => {
    if (!attemptId || !snapshot?.currentQuestion) return;
    if (
      submittingRef.current ||
      snapshot.attempt.status !== "in_progress" ||
      snapshot.currentQuestion.status !== "active"
    ) {
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    setError("");
    try {
      const res = await apiRequest<{
        accepted: boolean;
        mode: "practice" | "strict";
        completed?: boolean;
        serverNow: number;
      }>(`/tests/${attemptId}/answer`, {
        method: "POST",
        body: {
          attemptQuestionId: snapshot.currentQuestion.attemptQuestionId,
          selectedOption: option,
        },
      });
      if (res.completed) {
        navigate(`/student/results/${attemptId}`, { replace: true });
        return;
      }
      await fetchSnapshot();
    } catch (err) {
      if (err instanceof ApiError && err.code === "TIME_EXPIRED") {
        showToast("वेळ संपली!", "info");
        await fetchSnapshot();
      } else {
        setError(err instanceof Error ? err.message : "उत्तर नोंदवता आले नाही.");
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleNext = async () => {
    if (!attemptId || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await apiRequest<{ completed: boolean }>(
        `/tests/${attemptId}/next`,
        { method: "POST" },
      );
      if (res.completed) {
        navigate(`/student/results/${attemptId}`, { replace: true });
      } else {
        await fetchSnapshot();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "पुढील प्रश्न लोड करता आला नाही.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handlePause = async () => {
    if (!attemptId) return;
    setSubmitting(true);
    try {
      await apiRequest(`/tests/${attemptId}/pause`, { method: "POST" });
      await fetchSnapshot();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "परीक्षा थांबवता आली नाही.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResume = async () => {
    if (!attemptId) return;
    setSubmitting(true);
    try {
      await apiRequest(`/tests/${attemptId}/resume`, { method: "POST" });
      await fetchSnapshot();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "परीक्षा पुन्हा सुरू करता आली नाही.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinish = async () => {
    if (!attemptId) return;
    setSubmitting(true);
    try {
      await apiRequest(`/tests/${attemptId}/finish`, { method: "POST" });
      navigate(`/student/results/${attemptId}`, { replace: true });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "परीक्षा पूर्ण करता आली नाही.", "error");
    } finally {
      setSubmitting(false);
      setShowFinishModal(false);
    }
  };

  const handleToggleBookmark = async () => {
    const q = snapshot?.currentQuestion;
    if (!q) return;
    try {
      if (q.isBookmarked) {
        await apiRequest(`/student/bookmarks/${q.questionId}`, {
          method: "DELETE",
        });
        showToast("जतन यादीतून काढले.", "info");
      } else {
        await apiRequest("/student/bookmarks", {
          method: "POST",
          body: { questionId: q.questionId },
        });
        showToast("प्रश्न जतन केला!", "success");
      }
      setSnapshot((prev) =>
        prev?.currentQuestion
          ? {
              ...prev,
              currentQuestion: {
                ...prev.currentQuestion,
                isBookmarked: !q.isBookmarked,
              },
            }
          : prev,
      );
    } catch {
      showToast("बुकमार्क बदलता आला नाही.", "error");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Spinner label="परीक्षा सुरू होत आहे..." />
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div className="max-w-xl mx-auto p-6 mt-12">
        <ErrorBanner message={error || "परीक्षा आढळली नाही."} onRetry={fetchSnapshot} />
      </div>
    );
  }

  const { attempt, counters, palette, currentQuestion } = snapshot;
  const isPractice = attempt.mode === "practice";
  const isPaused = attempt.status === "paused";
  const progressPct = Math.round(
    ((attempt.current_question_order) / Math.max(1, attempt.total_questions)) * 100,
  );
  const isLastQuestion = attempt.current_question_order >= attempt.total_questions;

  const paletteContent = (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm">प्रश्न पॅलेट</h3>
        <span className="text-xs text-slate-500">
          {attempt.current_question_order}/{attempt.total_questions}
        </span>
      </div>
      <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 max-h-[380px] overflow-y-auto pr-1">
        {palette.map((item) => {
          let cls =
            "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400";
          if (item.questionOrder === attempt.current_question_order) {
            cls = "bg-indigo-600 text-white ring-2 ring-indigo-300";
          } else if (item.status === "answered") {
            if (isPractice && item.isCorrect === true) {
              cls = "bg-emerald-500 text-white";
            } else if (isPractice && item.isCorrect === false) {
              cls = "bg-rose-500 text-white";
            } else {
              cls = "bg-blue-600 text-white";
            }
          } else if (item.status === "timeout" || item.status === "skipped") {
            cls = "bg-amber-400 text-slate-900";
          }
          return (
            <div
              key={item.questionOrder}
              className={`h-8 rounded-lg text-xs font-bold flex items-center justify-center tabular-nums ${cls}`}
            >
              {item.questionOrder}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
        {isPractice ? (
          <>
            <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block" /> बरोबर</span>
            <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded bg-rose-500 inline-block" /> चूक</span>
          </>
        ) : (
          <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded bg-blue-600 inline-block" /> सोडवलेले</span>
        )}
        <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded bg-amber-400 inline-block" /> वगळलेले</span>
        <span className="flex items-center gap-1"><i className="w-2.5 h-2.5 rounded bg-slate-200 dark:bg-slate-700 inline-block" /> बाकी</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <OfflineBanner online={online} />

      {/* Top Exam Bar */}
      <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-bold text-sm sm:text-base truncate">
                {attempt.examTitleMr}
              </p>
              <Badge tone={isPractice ? "blue" : "rose"}>
                {isPractice ? t("सराव मोड", "Practice") : t("प्रत्यक्ष परीक्षा", "Strict Exam")}
              </Badge>
            </div>
            <div className="mt-1 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>{t("प्रश्न", "Q")} {attempt.current_question_order} / {attempt.total_questions}</span>
              <span>+{attempt.positiveMarks} / -{attempt.negativeMarks}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle compact />
            <button
              onClick={toggleSound}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label={soundEnabled ? "Mute warning sound" : "Enable warning sound"}
              title={soundEnabled ? "आवाज बंद करा" : "आवाज सुरू करा"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>

            <button
              onClick={() => setShowPaletteMobile(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700"
              aria-label="Open question palette"
            >
              <Grid className="w-4 h-4" />
            </button>

            {isPractice && !isPaused && (
              <button
                onClick={handlePause}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-300 text-xs font-semibold"
              >
                <Pause className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t("परीक्षा थांबवा", "Pause")}</span>
              </button>
            )}

            <button
              onClick={() => setShowFinishModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
            >
              <Flag className="w-3.5 h-3.5" />
              {t("समाप्त करा", "Finish")}
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="max-w-7xl mx-auto mt-2.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 grid lg:grid-cols-[1fr_270px] gap-6">
        <div className="space-y-4">
          {/* Live counters bar (Strict mode hides correctness/score!) */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {isPractice ? (
              <>
                <Badge tone="indigo">{t("गुण", "Score")}: {counters.liveScore ?? 0}</Badge>
                <Badge tone="emerald">{t("बरोबर", "Correct")}: {counters.correct ?? 0}</Badge>
                <Badge tone="rose">{t("चूक", "Wrong")}: {counters.incorrect ?? 0}</Badge>
                <Badge tone="amber">{t("वगळलेले", "Skipped")}: {counters.skipped}</Badge>
              </>
            ) : (
              <>
                <Badge tone="blue">{t("उत्तर दिलेले", "Answered")}: {counters.answered}</Badge>
                <Badge tone="amber">{t("वगळलेले", "Skipped")}: {counters.skipped}</Badge>
                <Badge tone="slate">{t("उर्वरित", "Remaining")}: {counters.remaining}</Badge>
              </>
            )}
          </div>

          {error && <ErrorBanner message={error} />}

          {/* Paused Overlay (Practice Mode Only) */}
          {isPaused ? (
            <Card className="p-10 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center">
                <Clock className="w-7 h-7 text-amber-600 dark:text-amber-400" />
              </div>
              <h2 className="text-xl font-bold">परीक्षा थांबवलेली आहे</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                सुरक्षिततेसाठी प्रश्न व पर्याय लपवले आहेत. तुमचा उर्वरित वेळ सुरक्षितपणे जतन केला आहे.
              </p>
              <button
                onClick={handleResume}
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
              >
                <Play className="w-4 h-4" />
                परीक्षा पुन्हा सुरू करा
              </button>
            </Card>
          ) : currentQuestion ? (
            <Card className="p-5 sm:p-7 space-y-6">
              {/* Question Header + Timer */}
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="indigo">{currentQuestion.subjectNameMr}</Badge>
                    <Badge tone="slate">{currentQuestion.topicNameMr}</Badge>
                    <Badge tone="blue">{currentQuestion.formatLabelMr}</Badge>
                    <Badge tone="amber">{currentQuestion.difficultyLabelMr}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    प्रश्न क्रमांक <strong className="text-slate-900 dark:text-white">{currentQuestion.questionOrder}</strong> / {attempt.total_questions}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleToggleBookmark}
                    className={`p-2 rounded-xl border transition-colors ${
                      currentQuestion.isBookmarked
                        ? "bg-amber-50 border-amber-300 text-amber-600 dark:bg-amber-950/50 dark:border-amber-700"
                        : "border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500"
                    }`}
                    aria-label="Bookmark question"
                    title="प्रश्न जतन करा"
                  >
                    <Bookmark
                      className="w-5 h-5"
                      fill={currentQuestion.isBookmarked ? "currentColor" : "none"}
                    />
                  </button>
                  <CircularTimer
                    remainingSeconds={
                      currentQuestion.status === "active" ? remainingSeconds : 0
                    }
                    totalSeconds={attempt.timePerQuestionSeconds}
                    warningOrange={attempt.warningSecondsOrange}
                    warningRed={attempt.warningSecondsRed}
                  />
                </div>
              </div>

              {/* Marathi Question Stem */}
              <div className="text-base sm:text-lg font-medium leading-relaxed whitespace-pre-line text-slate-900 dark:text-slate-100">
                {currentQuestion.questionTextMr}
              </div>

              {/* Options */}
              <div className="grid gap-3">
                {currentQuestion.options.map((opt) => {
                  const isSelected = currentQuestion.selectedOption === opt.key;
                  const fb = currentQuestion.feedback;
                  const isCorrectOpt = fb && fb.correctOption === opt.key;
                  const isWrongSelected = fb && isSelected && !fb.isCorrect;

                  let optCls =
                    "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30";
                  if (isCorrectOpt) {
                    optCls =
                      "border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100";
                  } else if (isWrongSelected) {
                    optCls =
                      "border-rose-500 bg-rose-50 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100";
                  } else if (isSelected) {
                    optCls =
                      "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50";
                  }

                  const locked =
                    currentQuestion.status !== "active" || submitting;

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={locked}
                      onClick={() => void handleSelectOption(opt.key)}
                      className={`w-full text-left rounded-2xl border-2 px-4 py-3.5 sm:py-4 flex items-center gap-3.5 transition-all disabled:cursor-default ${optCls}`}
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                          isCorrectOpt
                            ? "bg-emerald-600 text-white"
                            : isWrongSelected
                              ? "bg-rose-600 text-white"
                              : isSelected
                                ? "bg-indigo-600 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {opt.key}
                      </span>
                      <span className="flex-1 text-sm sm:text-base leading-snug">
                        {opt.text}
                      </span>
                      {isCorrectOpt && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      {isWrongSelected && (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Practice Mode Immediate Feedback */}
              {isPractice && currentQuestion.feedback && (
                <div
                  className={`rounded-2xl p-4 sm:p-5 border space-y-2 ${
                    currentQuestion.feedback.isCorrect
                      ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800"
                      : currentQuestion.feedback.isSkipped
                        ? "bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800"
                        : "bg-rose-50 border-rose-200 dark:bg-rose-950/30 dark:border-rose-800"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-base">
                      {currentQuestion.feedback.messageMr}
                    </p>
                    <Badge
                      tone={
                        currentQuestion.feedback.isCorrect
                          ? "emerald"
                          : currentQuestion.feedback.isSkipped
                            ? "amber"
                            : "rose"
                      }
                    >
                      गुण: {currentQuestion.feedback.marksAwarded > 0 ? `+${currentQuestion.feedback.marksAwarded}` : currentQuestion.feedback.marksAwarded}
                    </Badge>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    <strong>स्पष्टीकरण: </strong>
                    {currentQuestion.feedback.explanationMr}
                  </p>
                  {currentQuestion.feedback.sourceReference && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      संदर्भ: {currentQuestion.feedback.sourceReference}
                    </p>
                  )}
                </div>
              )}

              {/* Actions Footer */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {isPractice
                    ? t("पुढील प्रश्नावर जाण्यासाठी उजवीकडील बटण दाबा.", "Click the button on the right for the next question.")
                    : t("उत्तर निवडताच आपोआप पुढील प्रश्न उघडेल.", "Auto-advances immediately after selecting an option.")}
                </span>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold"
                >
                  {isLastQuestion
                    ? t("परीक्षा पूर्ण करा व निकाल पहा", "Finish & View Result")
                    : t("पुढील प्रश्न", "Next Question")}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ) : null}
        </div>

        {/* Desktop Palette Sidebar */}
        <aside className="hidden lg:block">
          <Card className="p-4 sticky top-28">{paletteContent}</Card>
        </aside>
      </main>

      {/* Mobile Palette Drawer */}
      {showPaletteMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setShowPaletteMobile(false)}
          />
          <div className="relative w-72 bg-white dark:bg-slate-900 h-full p-5 shadow-2xl">
            <button
              onClick={() => setShowPaletteMobile(false)}
              className="absolute top-3 right-3 p-1.5 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="mt-6">{paletteContent}</div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={showFinishModal}
        title={t("परीक्षा पूर्ण करायची का?", "Finish Exam?")}
        message={t(
          "परीक्षा समाप्त केल्यानंतर उर्वरित सर्व अनुत्तरित प्रश्न 'वगळलेले' म्हणून नोंदवले जातील आणि अंतिम निकाल तयार होईल.",
          "Remaining unanswered questions will be marked as skipped and your final result will be generated.",
        )}
        confirmLabel={t("होय, निकाल तयार करा", "Yes, Finish & Score")}
        cancelLabel={t("परीक्षा सुरू ठेवा", "Continue Exam")}
        tone="rose"
        busy={submitting}
        onConfirm={handleFinish}
        onCancel={() => setShowFinishModal(false)}
      />
    </div>
  );
}
