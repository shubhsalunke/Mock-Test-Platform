import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlayCircle } from "lucide-react";
import { apiRequest, ApiError } from "../../services/api";
import { Badge, Card, ConfirmModal, EmptyState, ErrorBanner, Spinner } from "../../components/common/UI";
import { useToast } from "../../context/ToastContext";
import { useLanguage } from "../../context/LanguageContext";

interface IncorrectQuestion {
  question_id: number;
  subject_name_mr: string;
  topic_name_mr: string;
  question_text_mr: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  explanation_mr: string;
  source_reference: string;
}

export function IncorrectPracticePage() {
  const [items, setItems] = useState<IncorrectQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    apiRequest<IncorrectQuestion[]>("/student/incorrect-questions")
      .then(setItems)
      .catch((e) => setError(e instanceof Error ? e.message : t("प्रश्न लोड करता आले नाहीत.", "Failed to load questions.")))
      .finally(() => setLoading(false));
  }, []);

  const startPractice = async (confirmReplaceActive = false) => {
    setBusy(true);
    try {
      const data = await apiRequest<{ attemptId: string }>("/tests/start", {
        method: "POST",
        body: {
          attemptType: "incorrect_practice",
          mode: "practice",
          questionCount: Math.min(30, Math.max(1, items.length)),
          confirmReplaceActive,
        },
      });
      setConfirmReplace(false);
      showToast(t("चुकीच्या प्रश्नांचा सराव सुरू झाला!", "Incorrect questions practice started!"), "success");
      navigate(`/exam/${data.attemptId}`);
    } catch (err) {
      if (err instanceof ApiError && err.code === "ACTIVE_ATTEMPT_EXISTS") {
        setConfirmReplace(true);
      } else {
        showToast(err instanceof Error ? err.message : t("सराव सुरू करता आला नाही.", "Failed to start practice."), "error");
      }
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t("चुकलेले प्रश्न · Incorrect Questions", "Incorrect Questions")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t("Review and practice questions you missed (चुकलेल्या प्रश्नांचा पुन्हा सराव).", "Review and practice questions you missed.")}
          </p>
        </div>
        {items.length > 0 && (
          <button
            disabled={busy}
            onClick={() => void startPractice(false)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold"
          >
            <PlayCircle className="w-4 h-4" />
            {t(`या प्रश्नांची सराव परीक्षा घ्या (${items.length})`, `Practice These Questions (${items.length})`)}
          </button>
        )}
      </div>

      {error && <ErrorBanner message={error} />}

      {items.length === 0 ? (
        <EmptyState
          title={t("चुकीचे प्रश्न आढळले नाहीत!", "No incorrect questions found!")}
          description={t("तुम्ही परीक्षा दिल्यावर चुकलेले प्रश्न येथे आपोआप दिसतील.", "Questions you answer incorrectly in exams will appear here automatically.")}
        />
      ) : (
        <div className="space-y-4">
          {items.map((q) => (
            <Card key={q.question_id} className="p-5 space-y-3">
              <div className="flex flex-wrap gap-2">
                <Badge tone="indigo">{q.subject_name_mr}</Badge>
                <Badge tone="slate">{q.topic_name_mr}</Badge>
              </div>
              <p className="text-sm sm:text-base font-medium whitespace-pre-line">
                {q.question_text_mr}
              </p>
              <div className="text-xs sm:text-sm rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3">
                <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                  {t("योग्य उत्तर", "Correct Answer")}: {q.correct_option}
                </p>
                <p className="mt-1 text-slate-700 dark:text-slate-300">{q.explanation_mr}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmModal
        open={confirmReplace}
        title={t("सुरू परीक्षा बदलायची का?", "Replace Active Exam?")}
        message={t("तुमची एक परीक्षा सुरू आहे. चुकीच्या प्रश्नांचा सराव सुरू करायचा का?", "You have an exam in progress. Start incorrect questions practice instead?")}
        tone="amber"
        onConfirm={() => void startPractice(true)}
        onCancel={() => setConfirmReplace(false)}
      />
    </div>
  );
}
