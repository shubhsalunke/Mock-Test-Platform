import { useEffect, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { apiRequest } from "../../services/api";
import { Badge, Card, ErrorBanner, Spinner } from "../../components/common/UI";
import { useToast } from "../../context/ToastContext";
import type { SubjectItem } from "../../types";

export function SubjectsPage() {
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ slug: "", name_mr: "", name_en: "", description_mr: "", display_order: 10 });
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      setSubjects(await apiRequest<SubjectItem[]>("/admin/subjects"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load subjects.");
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
      await apiRequest("/admin/subjects", { method: "POST", body: form });
      setForm({ slug: "", name_mr: "", name_en: "", description_mr: "", display_order: 10 });
      showToast("Subject created.", "success");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to create subject.", "error");
    }
  };

  const toggleArchive = async (s: SubjectItem) => {
    try {
      await apiRequest(`/admin/subjects/${s.id}`, {
        method: "PATCH",
        body: { is_archived: s.is_archived !== 1 },
      });
      showToast(s.is_archived === 1 ? "Subject restored." : "Subject archived.", "info");
      await load();
    } catch {
      showToast("Update failed.", "error");
    }
  };

  if (loading) return <Spinner label="Loading subjects..." />;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Subjects</h1>
        <p className="text-sm text-slate-500">Create, organize, and archive subjects without breaking past exams.</p>
      </div>
      {error && <ErrorBanner message={error} onRetry={load} />}

      <Card className="p-4 sm:p-5">
        <h2 className="font-bold text-sm mb-3">Add New Subject</h2>
        <form onSubmit={handleCreate} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <input required placeholder="slug (e.g. marathi)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
          <input required placeholder="Marathi name" value={form.name_mr} onChange={(e) => setForm({ ...form, name_mr: e.target.value })} className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
          <input required placeholder="English name" value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
          <input placeholder="Description (Marathi)" value={form.description_mr} onChange={(e) => setForm({ ...form, description_mr: e.target.value })} className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3" />
          <button type="submit" className="h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold inline-flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" /> Add Subject
          </button>
        </form>
      </Card>

      {/* Mobile Cards (< md) */}
      <div className="grid gap-3 md:hidden">
        {subjects.map((s) => (
          <Card key={s.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-sm text-slate-900 dark:text-white">{s.name_mr}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{s.name_en}</p>
                <p className="text-[11px] font-mono text-slate-400 mt-0.5">{s.slug}</p>
              </div>
              <Badge tone={s.is_archived === 1 ? "slate" : "emerald"}>
                {s.is_archived === 1 ? "Archived" : "Active"}
              </Badge>
            </div>
            <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-4 text-slate-600 dark:text-slate-300 tabular-nums">
                <span>Topics: <strong>{s.topic_count ?? 0}</strong></span>
                <span>Questions: <strong>{s.question_count ?? 0}</strong></span>
              </div>
              <button
                onClick={() => void toggleArchive(s)}
                className="px-3 py-1 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 font-semibold"
              >
                {s.is_archived === 1 ? "Restore" : "Archive"}
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Desktop Table (>= md) */}
      <Card className="hidden md:block p-5 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              <th className="py-2 pr-3">Slug</th>
              <th className="py-2 pr-3">Marathi Name</th>
              <th className="py-2 pr-3">English Name</th>
              <th className="py-2 px-2 text-center">Topics</th>
              <th className="py-2 px-2 text-center">Questions</th>
              <th className="py-2 px-2">Status</th>
              <th className="py-2 pl-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {subjects.map((s) => (
              <tr key={s.id}>
                <td className="py-2.5 pr-3 font-mono text-xs">{s.slug}</td>
                <td className="py-2.5 pr-3 font-medium">{s.name_mr}</td>
                <td className="py-2.5 pr-3">{s.name_en}</td>
                <td className="py-2.5 px-2 text-center tabular-nums">{s.topic_count ?? 0}</td>
                <td className="py-2.5 px-2 text-center tabular-nums">{s.question_count ?? 0}</td>
                <td className="py-2.5 px-2">
                  <Badge tone={s.is_archived === 1 ? "slate" : "emerald"}>
                    {s.is_archived === 1 ? "Archived" : "Active"}
                  </Badge>
                </td>
                <td className="py-2.5 pl-2 text-right">
                  <button
                    onClick={() => void toggleArchive(s)}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    {s.is_archived === 1 ? "Restore" : "Archive"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
