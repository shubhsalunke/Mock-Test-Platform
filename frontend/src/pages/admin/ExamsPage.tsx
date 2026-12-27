import { useEffect, useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { apiRequest } from "../../services/api";
import { Badge, Card, ErrorBanner, Spinner } from "../../components/common/UI";
import { useToast } from "../../context/ToastContext";
import type { ExamItem } from "../../types";

const defaultSubjDist = {
  history: 10,
  geography: 10,
  economics: 10,
  science: 14,
  constitution: 14,
  "current-affairs": 16,
  "arithmetic-reasoning": 16,
};
const defaultFmtDist = {
  statement_based: 26,
  match_following: 13,
  odd_one_out: 13,
  application_based: 19,
  direct_mcq: 19,
};

export function ExamsPage() {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ExamItem | null>(null);
  const [form, setForm] = useState({
    slug: "",
    title_mr: "",
    title_en: "",
    description_mr: "",
    total_questions: 90,
    time_per_question_seconds: 25,
    positive_marks: 1,
    negative_marks: 0.25,
    unanswered_marks: 0,
    subject_distribution: JSON.stringify(defaultSubjDist, null, 2),
    format_distribution: JSON.stringify(defaultFmtDist, null, 2),
    allow_practice_mode: true,
    allow_strict_mode: true,
    randomize_questions: true,
    randomize_options: true,
    is_published: true,
    is_default: false,
  });
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      setExams(await apiRequest<ExamItem[]>("/admin/exams"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load exams.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openEdit = (ex: ExamItem) => {
    setEditing(ex);
    setForm({
      slug: ex.slug,
      title_mr: ex.title_mr,
      title_en: ex.title_en,
      description_mr: ex.description_mr,
      total_questions: ex.total_questions,
      time_per_question_seconds: ex.time_per_question_seconds,
      positive_marks: ex.positive_marks,
      negative_marks: ex.negative_marks,
      unanswered_marks: ex.unanswered_marks,
      subject_distribution: JSON.stringify(ex.subject_distribution, null, 2),
      format_distribution: JSON.stringify(ex.format_distribution, null, 2),
      allow_practice_mode: ex.allow_practice_mode,
      allow_strict_mode: ex.allow_strict_mode,
      randomize_questions: ex.randomize_questions ?? true,
      randomize_options: ex.randomize_options ?? true,
      is_published: ex.is_published ?? true,
      is_default: ex.is_default ?? false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        subject_distribution: JSON.parse(form.subject_distribution),
        format_distribution: JSON.parse(form.format_distribution),
      };
      if (editing) {
        await apiRequest(`/admin/exams/${editing.id}`, { method: "PATCH", body: payload });
        showToast("Mock test updated. Existing attempts remain unaffected.", "success");
      } else {
        await apiRequest("/admin/exams", { method: "POST", body: payload });
        showToast("Mock test created.", "success");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Invalid exam JSON or fields.", "error");
    }
  };

  if (loading) return <Spinner label="Loading exams..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Mock Tests</h1>
          <p className="text-sm text-slate-500">Configure question counts, timers, negative marking, and distributions.</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setForm({
              slug: "",
              title_mr: "",
              title_en: "",
              description_mr: "",
              total_questions: 90,
              time_per_question_seconds: 25,
              positive_marks: 1,
              negative_marks: 0.25,
              unanswered_marks: 0,
              subject_distribution: JSON.stringify(defaultSubjDist, null, 2),
              format_distribution: JSON.stringify(defaultFmtDist, null, 2),
              allow_practice_mode: true,
              allow_strict_mode: true,
              randomize_questions: true,
              randomize_options: true,
              is_published: true,
              is_default: false,
            });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
        >
          <Plus className="w-4 h-4" /> Create Mock Test
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={load} />}

      <div className="grid gap-4">
        {exams.map((ex) => (
          <Card key={ex.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-base">{ex.title_en}</h3>
                {ex.is_default && <Badge tone="indigo">Default</Badge>}
                <Badge tone={ex.is_published ? "emerald" : "slate"}>
                  {ex.is_published ? "Published" : "Draft"}
                </Badge>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{ex.title_mr}</p>
              <p className="text-xs text-slate-500">
                {ex.total_questions} Qs · {ex.time_per_question_seconds}s/Q · +{ex.positive_marks} / -{ex.negative_marks} · Attempts: {ex.completed_attempts ?? 0}/{ex.total_attempts ?? 0} · Avg: {ex.avg_percentage ?? 0}%
              </p>
            </div>
            <button
              onClick={() => openEdit(ex)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              Edit Config
            </button>
          </Card>
        ))}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90dvh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden text-xs"
          >
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <h2 className="text-lg font-bold">{editing ? "Edit Mock Test" : "Create Mock Test"}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <input required disabled={!!editing} placeholder="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 disabled:opacity-60" />
              <input required placeholder="English Title" value={form.title_en} onChange={(e) => setForm({ ...form, title_en: e.target.value })} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5" />
              <input required placeholder="Marathi Title" value={form.title_mr} onChange={(e) => setForm({ ...form, title_mr: e.target.value })} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 sm:col-span-2" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div><label className="block mb-1">Total Qs</label><input type="number" min={1} max={200} value={form.total_questions} onChange={(e) => setForm({ ...form, total_questions: Number(e.target.value) })} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2" /></div>
              <div><label className="block mb-1">Seconds / Q</label><input type="number" min={5} max={300} value={form.time_per_question_seconds} onChange={(e) => setForm({ ...form, time_per_question_seconds: Number(e.target.value) })} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2" /></div>
              <div><label className="block mb-1">+Marks</label><input type="number" step="0.05" value={form.positive_marks} onChange={(e) => setForm({ ...form, positive_marks: Number(e.target.value) })} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2" /></div>
              <div><label className="block mb-1">-Marks</label><input type="number" step="0.05" value={form.negative_marks} onChange={(e) => setForm({ ...form, negative_marks: Number(e.target.value) })} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2" /></div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="block mb-1 font-medium">Subject Distribution (JSON)</label><textarea rows={6} value={form.subject_distribution} onChange={(e) => setForm({ ...form, subject_distribution: e.target.value })} className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2" /></div>
              <div><label className="block mb-1 font-medium">Format Distribution (JSON)</label><textarea rows={6} value={form.format_distribution} onChange={(e) => setForm({ ...form, format_distribution: e.target.value })} className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2" /></div>
            </div>
            <div className="flex flex-wrap gap-4">
              {([
                ["allow_practice_mode", "Practice Mode"],
                ["allow_strict_mode", "Strict Mode"],
                ["randomize_questions", "Randomize Questions"],
                ["randomize_options", "Randomize Options"],
                ["is_published", "Published"],
                ["is_default", "Set as Default"],
              ] as const).map(([key, label]) => (
                <label key={key} className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} />
                  {label}
                </label>
              ))}
            </div>
            </div>
            <div className="flex justify-end gap-2 px-5 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 shrink-0">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
