import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, PlayCircle } from "lucide-react";
import { apiRequest, ApiError } from "../../services/api";
import { Badge, Card, ConfirmModal, EmptyState, ErrorBanner, Spinner } from "../../components/common/UI";
import { useToast } from "../../context/ToastContext";
import { useLanguage } from "../../context/LanguageContext";

interface BookmarkItem {
  id: number;
  question_id: number;
  subject_name_mr: string;
  topic_name_mr: string;
  question_text_mr: string;
  correct_option: string;
  explanation_mr: string;
  source_reference: string;
}

export function BookmarksPage() {
  const [items, setItems] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmReplace, setConfirmReplace] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t } = useLanguage();

  const load = async () => {
    setLoading(true);
    try {
      setItems(await apiRequest<BookmarkItem[]>("/student/bookmarks"));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("जतन केलेले प्रश्न लोड करता आले नाहीत.", "Failed to load bookmarked questions."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const remove = async (id: number) => {
    try {
      await apiRequest(`/student/bookmarks/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((x) => x.id !== id));
      showToast(t("बुकमार्क काढला.", "Bookmark removed."), "info");
    } catch {
      showToast(t("काढता आले नाही.", "Could not remove bookmark."), "error");
    }
  };

  const startPractice = async (confirmReplaceActive = false) => {
    try {
      const data = await apiRequest<{ attemptId: string }>("/tests/start", {
        method: "POST",
        body: {
          attemptType: "bookmarked_practice",
          mode: "practice",
          questionCount: Math.min(30, Math.max(1, items.length)),
          confirmReplaceActive,
        },
      });
      setConfirmReplace(false);
      navigate(`/exam/${data.attemptId}`);
    } catch (err) {
      if (err instanceof ApiError && err.code === "ACTIVE_ATTEMPT_EXISTS") {
        setConfirmReplace(true);
      } else {
        showToast(err instanceof Error ? err.message : t("सराव सुरू करता आला नाही.", "Failed to start practice."), "error");
      }
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t("जतन केलेले प्रश्न · Bookmarks", "Bookmarks")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t("Questions saved for revision (उजळणीसाठी बुकमार्क केलेले प्रश्न).", "Questions saved for quick revision.")}
          </p>
        </div>
        {items.length > 0 && (
          <button
            onClick={() => void startPractice(false)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            <PlayCircle className="w-4 h-4" />
            {t(`यांचा सराव करा (${items.length})`, `Practice Bookmarks (${items.length})`)}
          </button>
        )}
      </div>

      {error && <ErrorBanner message={error} onRetry={load} />}
      {items.length === 0 ? (
        <EmptyState
          title={t("कोणतेही जतन केलेले प्रश्न नाहीत.", "No bookmarked questions yet.")}
          description={t("परीक्षा देताना किंवा उत्तरांच्या स्पष्टीकरणात बुकमार्क आयकॉन दाबा.", "Click the bookmark icon during an exam or review to save questions.")}
        />
      ) : (
        <div className="space-y-4">
          {items.map((b) => (
            <Card key={b.id} className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <Badge tone="indigo">{b.subject_name_mr}</Badge>
                  <Badge tone="slate">{b.topic_name_mr}</Badge>
                </div>
                <button
                  onClick={() => void remove(b.id)}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  aria-label="Remove bookmark"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm sm:text-base font-medium whitespace-pre-line">
                {b.question_text_mr}
              </p>
              <div className="text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
                <p className="font-semibold">{t("योग्य उत्तर", "Correct Answer")}: {b.correct_option}</p>
                <p className="mt-1">{b.explanation_mr}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmModal
        open={confirmReplace}
        title={t("सुरू परीक्षा बदलायची का?", "Replace Active Exam?")}
        message={t("तुमची एक परीक्षा सुरू आहे. जतन केलेल्या प्रश्नांचा सराव सुरू करायचा का?", "You have an exam in progress. Start bookmarked questions practice instead?")}
        tone="amber"
        onConfirm={() => void startPractice(true)}
        onCancel={() => setConfirmReplace(false)}
      />
    </div>
  );
}
