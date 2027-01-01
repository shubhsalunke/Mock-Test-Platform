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
  ConfirmModal,
  ErrorBanner,
  OfflineBanner,
  Spinner,
} from "../../components/common/UI";
import { playWarningBeep } from "../../utils/sound";
import type { AttemptSnapshot, OptionKey } from "../../types";

const FOCUS_RING =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-1 focus-visible:ring-offset-white dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-[#0F172A]";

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
        showToast(t("वेळ संपली!", "Time's up!"), "info");
        await fetchSnapshot();
      } else {
        setError(err instanceof Error ? err.message : t("उत्तर नोंदवता आले नाही.", "Could not submit answer."));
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
      setError(err instanceof Error ? err.message : t("पुढील प्रश्न लोड करता आला नाही.", "Could not load next question."));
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
      showToast(err instanceof Error ? err.message : t("परीक्षा थांबवता आली नाही.", "Could not pause exam."), "error");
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
      showToast(err instanceof Error ? err.message : t("परीक्षा पुन्हा सुरू करता आली नाही.", "Could not resume exam."), "error");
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
      showToast(err instanceof Error ? err.message : t("परीक्षा पूर्ण करता आली नाही.", "Could not finish exam."), "error");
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
        showToast(t("जतन यादीतून काढले.", "Removed from bookmarks."), "info");
      } else {
        await apiRequest("/student/bookmarks", {
          method: "POST",
          body: { questionId: q.questionId },
        });
        showToast(t("प्रश्न जतन केला!", "Question bookmarked!"), "success");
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
      showToast(t("बुकमार्क बदलता आला नाही.", "Could not update bookmark."), "error");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120]">
        <Spinner label={t("परीक्षा सुरू होत आहे...", "Loading exam...")} />
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div className="max-w-xl mx-auto p-6 mt-12">
        <ErrorBanner message={error || t("परीक्षा आढळली नाही.", "Exam not found.")} onRetry={fetchSnapshot} />
      </div>
    );
  }

  const { attempt, counters, palette, currentQuestion } = snapshot;
  const isPractice = attempt.mode === "practice";
  const isPaused = attempt.status === "paused";
  const progressPct = Math.round(
    (attempt.current_question_order / Math.max(1, attempt.total_questions)) * 100,
  );
  const isLastQuestion = attempt.current_question_order >= attempt.total_questions;

  const timerDisplaySec = currentQuestion?.status === "active" ? Math.ceil(remainingSeconds) : 0;
  const timerIsCritical =
    currentQuestion?.status === "active" && remainingSeconds <= attempt.warningSecondsRed;
  const timerIsWarning =
    currentQuestion?.status === "active" &&
    !timerIsCritical &&
    remainingSeconds <= attempt.warningSecondsOrange;

  const timerPillClass = timerIsCritical
    ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800"
    : timerIsWarning
      ? "bg-amber-50 text-[#B45309] border-amber-200 dark:bg-amber-950/50 dark:text-[#F59E0B] dark:border-amber-800"
      : "bg-[#4F46E5]/10 text-[#4F46E5] border-[#4F46E5]/20 dark:bg-[#4F46E5]/20 dark:text-indigo-300 dark:border-indigo-500/30";

  // Palette strictly uses states supported by the existing backend data:
  // current, answered (correct/incorrect in practice), skipped/timeout, unanswered
  const paletteContent = (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-sm text-[#0F172A] dark:text-white">
          {t("प्रश्न पॅलेट · Palette", "Question Palette")}
        </h3>
        <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
          {attempt.current_question_order}/{attempt.total_questions}
        </span>
      </div>

      {/* Live Summary Counts */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 py-2 px-1">
          <p className="text-sm font-bold tabular-nums text-[#0F172A] dark:text-white">
            {counters.answered}
          </p>
          <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
            {t("सोडवलेले", "Answered")}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 py-2 px-1">
          <p className="text-sm font-bold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
            {counters.skipped}
          </p>
          <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
            {t("वगळलेले", "Skipped")}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 py-2 px-1">
          <p className="text-sm font-bold tabular-nums text-slate-600 dark:text-slate-300">
            {counters.remaining}
          </p>
          <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
            {t("बाकी", "Left")}
          </p>
        </div>
      </div>

      {/* Numbers Grid */}
      <div className="grid grid-cols-5 gap-2 max-h-[360px] overflow-y-auto pr-1">
        {palette.map((item) => {
          let cls =
            "bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
          if (item.questionOrder === attempt.current_question_order) {
            cls =
              "bg-[#4F46E5] text-white border border-[#4F46E5] ring-2 ring-[#4F46E5]/30";
          } else if (item.status === "answered") {
            if (isPractice && item.isCorrect === true) {
              cls = "bg-emerald-600 text-white border border-emerald-600";
            } else if (isPractice && item.isCorrect === false) {
              cls = "bg-rose-600 text-white border border-rose-600";
            } else {
              cls =
                "bg-[#0F172A] text-white border border-[#0F172A] dark:bg-indigo-500/30 dark:text-indigo-200 dark:border-indigo-400/50";
            }
          } else if (item.status === "timeout" || item.status === "skipped") {
            cls = "bg-[#F59E0B] text-[#0F172A] border border-[#F59E0B]";
          }

          return (
            <div
              key={item.questionOrder}
              className={`h-9 rounded-xl text-xs font-bold flex items-center justify-center tabular-nums ${cls}`}
            >
              {item.questionOrder}
            </div>
          );
        })}
      </div>

      {/* Legend (only supported states) */}
      <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-slate-600 dark:text-slate-400 pt-3 border-t border-slate-200 dark:border-slate-800">
        <span className="inline-flex items-center gap-1.5">
          <i className="w-2.5 h-2.5 rounded bg-[#4F46E5] inline-block" />
          {t("सध्याचा", "Current")}
        </span>
        {isPractice ? (
          <>
            <span className="inline-flex items-center gap-1.5">
              <i className="w-2.5 h-2.5 rounded bg-emerald-600 inline-block" />
              {t("बरोबर", "Correct")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="w-2.5 h-2.5 rounded bg-rose-600 inline-block" />
              {t("चूक", "Wrong")}
            </span>
          </>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <i className="w-2.5 h-2.5 rounded bg-[#0F172A] dark:bg-indigo-400 inline-block" />
            {t("सोडवलेले", "Answered")}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <i className="w-2.5 h-2.5 rounded bg-[#F59E0B] inline-block" />
          {t("वगळलेले", "Skipped")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="w-2.5 h-2.5 rounded bg-slate-200 dark:bg-slate-700 inline-block" />
          {t("बाकी", "Unanswered")}
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100 flex flex-col">
      <OfflineBanner online={online} />

      {/* Always-Visible Sticky Exam Header (Timer + Question Number pinned on mobile & desktop) */}
      <header className="sticky top-0 z-30 bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Question Number + Exam Meta */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#0F172A] dark:bg-slate-800 text-white text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap shrink-0">
              {t("प्र.", "Q")} {attempt.current_question_order}/{attempt.total_questions}
            </span>
            <div className="hidden md:block min-w-0">
              <p className="font-bold text-sm text-[#0F172A] dark:text-white truncate">
                {attempt.examTitleMr}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {isPractice ? t("सराव मोड · Practice", "Practice Mode") : t("प्रत्यक्ष परीक्षा · Strict", "Strict Exam Mode")} · +{attempt.positiveMarks} / -{attempt.negativeMarks}
              </p>
            </div>
          </div>

          {/* Center: Always-Visible Timer Pill */}
          {!isPaused && (
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap shrink-0 ${timerPillClass}`}
              aria-live="off"
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>
                {timerDisplaySec}s
              </span>
            </div>
          )}

          {/* Right: Utility Controls + Finish Button */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden sm:block">
              <LanguageToggle compact />
            </div>

            <button
              type="button"
              onClick={toggleSound}
              className={`h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 ${FOCUS_RING}`}
              aria-label={soundEnabled ? "Mute warning sound" : "Enable warning sound"}
              title={soundEnabled ? t("आवाज बंद करा", "Mute sound") : t("आवाज सुरू करा", "Unmute sound")}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>

            <button
              type="button"
              onClick={() => setShowPaletteMobile(true)}
              className={`lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 ${FOCUS_RING}`}
              aria-label="Open question palette"
            >
              <Grid className="w-4 h-4" />
            </button>

            {isPractice && !isPaused && (
              <button
                type="button"
                onClick={handlePause}
                disabled={submitting}
                className={`h-9 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-xl border border-[#F59E0B]/40 bg-amber-50 text-[#B45309] dark:bg-amber-950/40 dark:border-amber-700/60 dark:text-[#F59E0B] text-xs font-semibold whitespace-nowrap ${FOCUS_RING}`}
                aria-label={t("परीक्षा थांबवा", "Pause")}
              >
                <Pause className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t("थांबवा", "Pause")}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowFinishModal(true)}
              className={`h-9 px-3 sm:px-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 dark:bg-[#4F46E5] dark:hover:bg-indigo-500 text-white text-xs font-semibold whitespace-nowrap transition-colors ${FOCUS_RING}`}
            >
              <Flag className="w-3.5 h-3.5 shrink-0" />
              <span>{t("समाप्त", "Submit")}</span>
            </button>
          </div>
        </div>

        {/* Calm Progress Track */}
        <div className="h-1 bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-[#4F46E5] dark:bg-indigo-400"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Distraction-Free Exam Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 grid lg:grid-cols-[1fr_288px] gap-6 items-start">
        <div className="space-y-4 min-w-0">
          {/* Compact Live Counters Bar */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {isPractice ? (
              <>
                <span className="px-2.5 py-1 rounded-lg bg-[#4F46E5]/10 text-[#4F46E5] dark:bg-[#4F46E5]/20 dark:text-indigo-300 tabular-nums">
                  {t("गुण", "Score")}: {counters.liveScore ?? 0}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 tabular-nums">
                  {t("बरोबर", "Correct")}: {counters.correct ?? 0}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 tabular-nums">
                  {t("चूक", "Wrong")}: {counters.incorrect ?? 0}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-[#B45309] dark:bg-amber-950/50 dark:text-[#F59E0B] tabular-nums">
                  {t("वगळलेले", "Skipped")}: {counters.skipped}
                </span>
              </>
            ) : (
              <>
                <span className="px-2.5 py-1 rounded-lg bg-slate-200/80 text-[#0F172A] dark:bg-slate-800 dark:text-slate-100 tabular-nums">
                  {t("उत्तर दिलेले", "Answered")}: {counters.answered}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-[#B45309] dark:bg-amber-950/50 dark:text-[#F59E0B] tabular-nums">
                  {t("वगळलेले", "Skipped")}: {counters.skipped}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300 tabular-nums">
                  {t("उर्वरित", "Remaining")}: {counters.remaining}
                </span>
              </>
            )}
          </div>

          {error && <ErrorBanner message={error} />}

          {/* Paused Overlay (Practice Mode Only) */}
          {isPaused ? (
            <div className="sk-surface p-8 sm:p-12 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F59E0B]/15 flex items-center justify-center">
                <Clock className="w-7 h-7 text-[#B45309] dark:text-[#F59E0B]" />
              </div>
              <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">
                {t("परीक्षा थांबवलेली आहे · Paused", "Exam Paused")}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                {t(
                  "सुरक्षिततेसाठी प्रश्न व पर्याय लपवले आहेत. तुमचा उर्वरित वेळ सुरक्षितपणे जतन केला आहे.",
                  "Questions and options are hidden while paused. Your remaining time is safely saved.",
                )}
              </p>
              <button
                type="button"
                onClick={handleResume}
                disabled={submitting}
                className={`inline-flex items-center gap-2 h-12 px-7 rounded-xl bg-[#4F46E5] hover:bg-indigo-600 text-white font-semibold text-sm ${FOCUS_RING}`}
              >
                <Play className="w-4 h-4" />
                {t("परीक्षा पुन्हा सुरू करा", "Resume Exam")}
              </button>
            </div>
          ) : currentQuestion ? (
            <article className="sk-surface p-5 sm:p-7 md:p-8 space-y-6">
              {/* Question Meta Row + Calm Circular Timer */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-lg bg-[#4F46E5]/10 text-[#4F46E5] dark:bg-[#4F46E5]/20 dark:text-indigo-300 text-xs font-semibold">
                      {currentQuestion.subjectNameMr}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-xs font-medium">
                      {currentQuestion.topicNameMr}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-xs font-medium">
                      {currentQuestion.formatLabelMr}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {t(
                      `प्रश्न क्रमांक ${currentQuestion.questionOrder} / ${attempt.total_questions}`,
                      `Question ${currentQuestion.questionOrder} of ${attempt.total_questions}`,
                    )}
                    <span className="mx-1.5">·</span>
                    {currentQuestion.difficultyLabelMr}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleToggleBookmark}
                    className={`h-10 w-10 inline-flex items-center justify-center rounded-xl border transition-colors ${FOCUS_RING} ${
                      currentQuestion.isBookmarked
                        ? "bg-amber-50 border-[#F59E0B]/60 text-[#B45309] dark:bg-amber-950/50 dark:text-[#F59E0B]"
                        : "border-slate-200 dark:border-slate-700 text-slate-400 hover:text-[#0F172A] dark:hover:text-white"
                    }`}
                    aria-label={t("प्रश्न जतन करा", "Bookmark question")}
                    title={t("प्रश्न जतन करा", "Bookmark question")}
                  >
                    <Bookmark
                      className="w-5 h-5"
                      fill={currentQuestion.isBookmarked ? "currentColor" : "none"}
                    />
                  </button>

                  <div className="hidden sm:block">
                    <CircularTimer
                      remainingSeconds={
                        currentQuestion.status === "active" ? remainingSeconds : 0
                      }
                      totalSeconds={attempt.timePerQuestionSeconds}
                      warningOrange={attempt.warningSecondsOrange}
                      warningRed={attempt.warningSecondsRed}
                      unitLabel={t("से.", "sec")}
                    />
                  </div>
                </div>
              </div>

              {/* Large Readable Question Stem */}
              <div className="text-lg sm:text-xl md:text-[22px] font-semibold leading-[1.65] whitespace-pre-line text-[#0F172A] dark:text-slate-50 max-w-4xl">
                {currentQuestion.questionTextMr}
              </div>

              {/* Large Tap-Target Options */}
              <div className="grid gap-3 pt-1">
                {currentQuestion.options.map((opt) => {
                  const isSelected = currentQuestion.selectedOption === opt.key;
                  const fb = currentQuestion.feedback;
                  const isCorrectOpt = fb && fb.correctOption === opt.key;
                  const isWrongSelected = fb && isSelected && !fb.isCorrect;

                  let optCls =
                    "border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] hover:border-[#4F46E5] hover:bg-[#4F46E5]/[0.03] dark:hover:border-indigo-400 dark:hover:bg-indigo-500/10 text-[#0F172A] dark:text-slate-100";
                  if (isCorrectOpt) {
                    optCls =
                      "border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100 dark:border-emerald-500";
                  } else if (isWrongSelected) {
                    optCls =
                      "border-rose-500 bg-rose-50 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100 dark:border-rose-500";
                  } else if (isSelected) {
                    optCls =
                      "border-[#4F46E5] bg-[#4F46E5]/[0.07] dark:bg-[#4F46E5]/20 dark:border-indigo-400 text-[#0F172A] dark:text-white";
                  }

                  const locked =
                    currentQuestion.status !== "active" || submitting;

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={locked}
                      onClick={() => void handleSelectOption(opt.key)}
                      className={`w-full min-h-[60px] text-left rounded-2xl border-2 px-4 py-3.5 sm:px-5 sm:py-4 flex items-center gap-4 transition-colors disabled:cursor-default ${FOCUS_RING} ${optCls}`}
                    >
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                          isCorrectOpt
                            ? "bg-emerald-600 text-white"
                            : isWrongSelected
                              ? "bg-rose-600 text-white"
                              : isSelected
                                ? "bg-[#4F46E5] text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {opt.key}
                      </span>
                      <span className="flex-1 text-base sm:text-[17px] leading-[1.5]">
                        {opt.text}
                      </span>
                      {isCorrectOpt && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      {isWrongSelected && (
                        <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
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
                    <p className="font-bold text-base text-[#0F172A] dark:text-white">
                      {currentQuestion.feedback.messageMr}
                    </p>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums ${
                        currentQuestion.feedback.isCorrect
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200"
                          : currentQuestion.feedback.isSkipped
                            ? "bg-amber-100 text-[#B45309] dark:bg-amber-900/60 dark:text-amber-200"
                            : "bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200"
                      }`}
                    >
                      {t("गुण", "Marks")}:{" "}
                      {currentQuestion.feedback.marksAwarded > 0
                        ? `+${currentQuestion.feedback.marksAwarded}`
                        : currentQuestion.feedback.marksAwarded}
                    </span>
                  </div>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
                    <strong>{t("स्पष्टीकरण: ", "Explanation: ")}</strong>
                    {currentQuestion.feedback.explanationMr}
                  </p>
                  {currentQuestion.feedback.sourceReference && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t("संदर्भ: ", "Source: ")}
                      {currentQuestion.feedback.sourceReference}
                    </p>
                  )}
                </div>
              )}

              {/* Actions Footer */}
              <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {isPractice
                    ? t("पुढील प्रश्नावर जाण्यासाठी बटण दाबा.", "Select an option to check your answer, then click Next.")
                    : t("उत्तर निवडताच आपोआप पुढील प्रश्न उघडेल.", "Selecting an option locks your answer and advances automatically.")}
                </span>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleNext}
                  className={`w-full sm:w-auto h-11 px-6 rounded-xl bg-[#4F46E5] hover:bg-indigo-600 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${FOCUS_RING}`}
                >
                  <span>
                    {isLastQuestion
                      ? t("परीक्षा पूर्ण करा व निकाल पहा", "Finish & View Result")
                      : t("पुढील प्रश्न · Next", "Next Question")}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </article>
          ) : null}
        </div>

        {/* Desktop Sticky Question Palette */}
        <aside className="hidden lg:block sticky top-20">
          <div className="sk-surface p-4">{paletteContent}</div>
        </aside>
      </main>

      {/* Mobile Palette Drawer */}
      {showPaletteMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-[#0F172A]/50"
            onClick={() => setShowPaletteMobile(false)}
          />
          <div className="relative w-80 max-w-[88vw] bg-white dark:bg-[#0F172A] h-full p-5 shadow-2xl border-l border-slate-200 dark:border-slate-800 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <LanguageToggle compact />
              <button
                type="button"
                onClick={() => setShowPaletteMobile(false)}
                className={`p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                aria-label="Close palette"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {paletteContent}
          </div>
        </div>
      )}

      {/* Confirmation Before Final Submit */}
      <ConfirmModal
        open={showFinishModal}
        title={t("परीक्षा अंतिम सबमिट करायची का?", "Submit Exam?")}
        message={t(
          "परीक्षा समाप्त केल्यानंतर उर्वरित सर्व अनुत्तरित प्रश्न 'वगळलेले' म्हणून नोंदवले जातील आणि अंतिम निकाल तयार होईल.",
          "After submitting, all remaining unanswered questions will be marked as skipped and your final score will be calculated.",
        )}
        confirmLabel={t("होय, निकाल तयार करा", "Yes, Submit Exam")}
        cancelLabel={t("परीक्षा सुरू ठेवा", "Continue Exam")}
        tone="rose"
        busy={submitting}
        onConfirm={handleFinish}
        onCancel={() => setShowFinishModal(false)}
      >
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
            <p className="text-lg font-bold tabular-nums text-[#0F172A] dark:text-white">
              {counters.answered}
            </p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t("सोडवलेले", "Answered")}
            </p>
          </div>
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-3">
            <p className="text-lg font-bold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
              {counters.skipped}
            </p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t("वगळलेले", "Skipped")}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
            <p className="text-lg font-bold tabular-nums text-slate-700 dark:text-slate-200">
              {counters.remaining}
            </p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t("उर्वरित", "Remaining")}
            </p>
          </div>
        </div>
      </ConfirmModal>
    </div>
  );
}
