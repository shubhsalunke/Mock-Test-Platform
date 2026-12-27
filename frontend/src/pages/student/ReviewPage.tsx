import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Bookmark, CheckCircle2, XCircle } from "lucide-react";
import { apiRequest } from "../../services/api";
import { Badge, Card, EmptyState, ErrorBanner, Spinner } from "../../components/common/UI";
import { useToast } from "../../context/ToastContext";

interface ReviewItem {
  questionId: number;
  questionOrder: number;
  subjectNameMr: string;
  topicNameMr: string;
  formatLabelMr: string;
  difficultyLabelMr: string;
  questionTextMr: string;
  options: Array<{ key: string; text: string }>;
  selectedOption: string | null;
  correctOption: string;
  isCorrect: boolean;
  isSkipped: boolean;
  marksAwarded: number;
  explanationMr: string;
  sourceReference: string;
  isBookmarked: boolean;
}

export function ReviewPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = searchParams.get("filter") ?? "all";
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  useEffect(() => {
    if (!attemptId) return;
    setLoading(true);
    apiRequest<{ items: ReviewItem[] }>(`/tests/${attemptId}/review?filter=${filter}`)
      .then((d) => setItems(d.items))
      .catch((e) => setError(e instanceof Error ? e.message : "पुनरावलोकन लोड करता आले नाही."))
      .finally(() => setLoading(false));
  }, [attemptId, filter]);

  const toggleBookmark = async (q: ReviewItem) => {
    try {
      if (q.isBookmarked) {
        await apiRequest(`/student/bookmarks/${q.questionId}`, { method: "DELETE" });
      } else {
        await apiRequest("/student/bookmarks", {
          method: "POST",
          body: { questionId: q.questionId },
        });
      }
      setItems((prev) =>
        prev.map((it) =>
          it.questionId === q.questionId
            ? { ...it, isBookmarked: !it.isBookmarked }
            : it,
        ),
      );
      showToast(q.isBookmarked ? "बुकमार्क काढला." : "प्रश्न जतन केला!", "success");
    } catch {
      showToast("कृती पूर्ण करता आली नाही.", "error");
    }
  };

  const tabs = [
    { key: "all", label: "सर्व" },
    { key: "correct", label: "बरोबर" },
    { key: "incorrect", label: "चूक" },
    { key: "skipped", label: "वगळलेले" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to={`/student/results/${attemptId}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> निकालाकडे परत जा
          </Link>
          <h1 className="text-2xl font-bold">सर्व उत्तरांचे स्पष्टीकरण</h1>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setSearchParams(t.key === "all" ? {} : { filter: t.key })}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                filter === t.key
                  ? "bg-indigo-600 text-white"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorBanner message={error} />}
      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState title="या श्रेणीत कोणतेही प्रश्न नाहीत." />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.questionId} className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="slate">#{item.questionOrder}</Badge>
                  <Badge tone="indigo">{item.subjectNameMr}</Badge>
                  <Badge tone="blue">{item.formatLabelMr}</Badge>
                  <Badge
                    tone={
                      item.isCorrect ? "emerald" : item.isSkipped ? "amber" : "rose"
                    }
                  >
                    {item.isCorrect
                      ? `बरोबर (+${item.marksAwarded})`
                      : item.isSkipped
                        ? "वगळलेले (0)"
                        : `चूक (${item.marksAwarded})`}
                  </Badge>
                </div>
                <button
                  onClick={() => void toggleBookmark(item)}
                  className={`p-1.5 rounded-lg border ${
                    item.isBookmarked
                      ? "border-amber-300 bg-amber-50 text-amber-600"
                      : "border-slate-200 dark:border-slate-700 text-slate-400"
                  }`}
                >
                  <Bookmark
                    className="w-4 h-4"
                    fill={item.isBookmarked ? "currentColor" : "none"}
                  />
                </button>
              </div>

              <p className="text-sm sm:text-base font-medium whitespace-pre-line leading-relaxed">
                {item.questionTextMr}
              </p>

              <div className="grid sm:grid-cols-2 gap-2">
                {item.options.map((opt) => {
                  const isCorrect = opt.key === item.correctOption;
                  const isSelectedWrong =
                    opt.key === item.selectedOption && !item.isCorrect;
                  return (
                    <div
                      key={opt.key}
                      className={`rounded-xl border px-3.5 py-2.5 text-sm flex items-center gap-2.5 ${
                        isCorrect
                          ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                          : isSelectedWrong
                            ? "border-rose-400 bg-rose-50 dark:bg-rose-950/40"
                            : "border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <span className="font-bold text-xs">{opt.key}.</span>
                      <span className="flex-1">{opt.text}</span>
                      {isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                      {isSelectedWrong && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                    </div>
                  );
                })}
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5 text-xs sm:text-sm space-y-1">
                <p>
                  <strong>स्पष्टीकरण:</strong> {item.explanationMr}
                </p>
                {item.sourceReference && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    संदर्भ: {item.sourceReference}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
