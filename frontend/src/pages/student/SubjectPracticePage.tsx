import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layers, PlayCircle } from "lucide-react";
import { apiRequest, ApiError } from "../../services/api";
import { Card, ConfirmModal, ErrorBanner, Spinner } from "../../components/common/UI";
import type { SubjectItem } from "../../types";
import { useToast } from "../../context/ToastContext";

export function SubjectPracticePage() {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [questionCount, setQuestionCount] = useState(15);
  const [error, setError] = useState("");
  const [confirmSlug, setConfirmSlug] = useState<string | null>(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    apiRequest<{ subjects: SubjectItem[] }>("/student/dashboard")
      .then((d) => setSubjects(d.subjects))
      .catch((e) => setError(e instanceof Error ? e.message : "विषय लोड करता आले नाहीत."))
      .finally(() => setLoading(false));
  }, []);

  const startSubject = async (slug: string, confirmReplaceActive = false) => {
    setBusySlug(slug);
    setError("");
    try {
      const data = await apiRequest<{ attemptId: string }>("/tests/start", {
        method: "POST",
        body: {
          attemptType: "subject_practice",
          subjectSlug: slug,
          questionCount,
          mode: "practice",
          confirmReplaceActive,
        },
      });
      setConfirmSlug(null);
      showToast("विषयानुसार सराव सुरू झाला!", "success");
      navigate(`/exam/${data.attemptId}`);
    } catch (err) {
      if (err instanceof ApiError && err.code === "ACTIVE_ATTEMPT_EXISTS") {
        setConfirmSlug(slug);
      } else {
        setError(err instanceof Error ? err.message : "सराव सुरू करता आला नाही.");
      }
    } finally {
      setBusySlug(null);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">विषयानुसार सराव · Subject Practice</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Select a subject to start focused practice (सरावासाठी विषय निवडा).
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <label className="text-slate-600 dark:text-slate-400">प्रश्न संख्या:</label>
          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5"
          >
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value={20}>20</option>
            <option value={30}>30</option>
          </select>
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((s) => (
          <Card key={s.id} className="p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between">
                <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {s.published_questions ?? 0} प्रश्न
                </span>
              </div>
              <h3 className="mt-3 font-bold text-base">{s.name_mr}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{s.name_en}</p>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {s.description_mr}
              </p>
            </div>
            <button
              disabled={busySlug !== null || (s.published_questions ?? 0) === 0}
              onClick={() => void startSubject(s.slug)}
              className="w-full h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <PlayCircle className="w-4 h-4" />
              {busySlug === s.slug ? "सुरू होत आहे..." : "सराव सुरू करा"}
            </button>
          </Card>
        ))}
      </div>

      <ConfirmModal
        open={confirmSlug !== null}
        title="सुरू परीक्षा बदलायची का?"
        message="तुमची एक परीक्षा सध्या सुरू आहे. नवीन विषयानुसार सराव सुरू करायचा का?"
        confirmLabel="होय, सुरू करा"
        tone="amber"
        onConfirm={() => confirmSlug && void startSubject(confirmSlug, true)}
        onCancel={() => setConfirmSlug(null)}
      />
    </div>
  );
}
