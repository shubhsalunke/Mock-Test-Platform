import { useEffect, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { apiRequest } from "../../services/api";
import { Badge, Card, ErrorBanner, Spinner } from "../../components/common/UI";
import { useToast } from "../../context/ToastContext";
import type { SubjectItem, TopicItem } from "../../types";

export function TopicsPage() {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [topics, setTopics] = useState<TopicItem[]>([]);
  const [filterSubj, setFilterSubj] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ subject_id: 0, slug: "", name_mr: "", name_en: "" });
  const { showToast } = useToast();

  const load = async (subjectId = filterSubj) => {
    setLoading(true);
    try {
      const [s, t] = await Promise.all([
        apiRequest<SubjectItem[]>("/admin/subjects"),
        apiRequest<TopicItem[]>(subjectId ? `/admin/topics?subject_id=${subjectId}` : "/admin/topics"),
      ]);
      setSubjects(s);
      setTopics(t);
      if (form.subject_id === 0 && s[0]) setForm((f) => ({ ...f, subject_id: s[0].id }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load topics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/admin/topics", { method: "POST", body: form });
      setForm((f) => ({ ...f, slug: "", name_mr: "", name_en: "" }));
      showToast("Topic created.", "success");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to create topic.", "error");
    }
  };

  if (loading) return <Spinner label="Loading topics..." />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Topics</h1>
          <p className="text-sm text-slate-500">Manage subject-linked syllabus topics.</p>
        </div>
        <select
          value={filterSubj}
          onChange={(e) => {
            setFilterSubj(e.target.value);
            void load(e.target.value);
          }}
          className="h-10 w-full sm:w-auto rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs"
        >
          <option value="">All Subjects</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
        </select>
      </div>
      {error && <ErrorBanner message={error} onRetry={() => load()} />}

      <Card className="p-4 sm:p-5">
        <h2 className="font-bold text-sm mb-3">Add New Topic</h2>
        <form onSubmit={handleCreate} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <select value={form.subject_id} onChange={(e) => setForm({ ...form, subject_id: Number(e.target.value) })} className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3">
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
          </select>
          <input required placeholder="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
          <input required placeholder="Marathi name" value={form.name_mr} onChange={(e) => setForm({ ...form, name_mr: e.target.value })} className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
          <input required placeholder="English name" value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
          <button type="submit" className="h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold inline-flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" /> Add Topic
          </button>
        </form>
      </Card>

      {/* Mobile Cards (< md) */}
      <div className="grid gap-3 md:hidden">
        {topics.map((t) => (
          <Card key={t.id} className="p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-sm text-slate-900 dark:text-white">{t.name_mr}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.name_en}</p>
              </div>
              <Badge tone={t.is_archived === 1 ? "slate" : "emerald"}>
                {t.is_archived === 1 ? "Archived" : "Active"}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
              <span>{t.subject_name_en} · <span className="font-mono">{t.slug}</span></span>
              <span className="tabular-nums font-semibold text-slate-700 dark:text-slate-200">{t.question_count ?? 0} Qs</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Desktop Table (>= md) */}
      <Card className="hidden md:block p-5 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              <th className="py-2 pr-3">Subject</th>
              <th className="py-2 pr-3">Slug</th>
              <th className="py-2 pr-3">Marathi</th>
              <th className="py-2 pr-3">English</th>
              <th className="py-2 px-2 text-center">Questions</th>
              <th className="py-2 pl-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {topics.map((t) => (
              <tr key={t.id}>
                <td className="py-2 pr-3 text-xs font-medium">{t.subject_name_en}</td>
                <td className="py-2 pr-3 font-mono text-xs">{t.slug}</td>
                <td className="py-2 pr-3">{t.name_mr}</td>
                <td className="py-2 pr-3 text-slate-600 dark:text-slate-400">{t.name_en}</td>
                <td className="py-2 px-2 text-center tabular-nums">{t.question_count ?? 0}</td>
                <td className="py-2 pl-2">
                  <Badge tone={t.is_archived === 1 ? "slate" : "emerald"}>
                    {t.is_archived === 1 ? "Archived" : "Active"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
