import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, Search, Download, Check, Archive, Edit3, Eye, X } from "lucide-react";
import { apiRequest, getApiUrl } from "../../services/api";
import { Badge, Card, EmptyState, ErrorBanner, Pagination, Spinner } from "../../components/common/UI";
import { useToast } from "../../context/ToastContext";
import type { PaginationInfo, SubjectItem, TopicItem } from "../../types";

interface QuestionRow {
  id: number;
  subject_id: number;
  topic_id: number;
  subject_name_en: string;
  topic_name_en: string;
  question_format: string;
  difficulty: string;
  verification_status: "draft" | "verified" | "rejected";
  publication_status: "draft" | "published" | "archived";
  question_text_mr: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
  explanation_mr: string;
  source_reference: string;
  source_date: string | null;
}

const emptyForm = {
  subject_id: 0,
  topic_id: 0,
  question_format: "direct_mcq",
  difficulty: "moderate",
  question_text_mr: "",
  option_a: "",
  option_b: "",
  option_c: "",
  option_d: "",
  correct_option: "A" as "A" | "B" | "C" | "D",
  explanation_mr: "",
  source_reference: "",
  source_date: "",
  verification_status: "verified" as "draft" | "verified" | "rejected",
  publication_status: "published" as "draft" | "published" | "archived",
};

export function QuestionsPage() {
  const [items, setItems] = useState<QuestionRow[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [topics, setTopics] = useState<TopicItem[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [search, setSearch] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [filterTopic, setFilterTopic] = useState("");
  const [filterFormat, setFilterFormat] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("");
  const [filterVerify, setFilterVerify] = useState("");
  const [filterPub, setFilterPub] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [previewItem, setPreviewItem] = useState<QuestionRow | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    Promise.all([
      apiRequest<SubjectItem[]>("/admin/subjects"),
      apiRequest<TopicItem[]>("/admin/topics"),
    ])
      .then(([s, t]) => {
        setSubjects(s);
        setTopics(t);
      })
      .catch(() => { });
  }, []);

  const load = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ page: String(page), limit: "20" });
        if (search.trim()) params.set("search", search.trim());
        if (filterSubject) params.set("subject_id", filterSubject);
        if (filterTopic) params.set("topic_id", filterTopic);
        if (filterFormat) params.set("question_format", filterFormat);
        if (filterDifficulty) params.set("difficulty", filterDifficulty);
        if (filterVerify) params.set("verification_status", filterVerify);
        if (filterPub) params.set("publication_status", filterPub);
        const data = await apiRequest<{
          items: QuestionRow[];
          pagination: PaginationInfo;
        }>(`/admin/questions?${params.toString()}`);
        setItems(data.items);
        setPagination(data.pagination);
        setSelectedIds([]);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load questions.");
      } finally {
        setLoading(false);
      }
    },
    [search, filterSubject, filterTopic, filterFormat, filterDifficulty, filterVerify, filterPub],
  );

  useEffect(() => {
    void load(1);
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    const defaultSubj = subjects[0]?.id ?? 0;
    const defaultTopic = topics.find((t) => t.subject_id === defaultSubj)?.id ?? 0;
    setForm({ ...emptyForm, subject_id: defaultSubj, topic_id: defaultTopic });
    setModalOpen(true);
  };

  const openEdit = (q: QuestionRow) => {
    setEditingId(q.id);
    setForm({
      subject_id: q.subject_id,
      topic_id: q.topic_id,
      question_format: q.question_format,
      difficulty: q.difficulty,
      question_text_mr: q.question_text_mr,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_option: q.correct_option,
      explanation_mr: q.explanation_mr,
      source_reference: q.source_reference ?? "",
      source_date: q.source_date ?? "",
      verification_status: q.verification_status,
      publication_status: q.publication_status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, source_date: form.source_date.trim() || null };
      if (editingId) {
        await apiRequest(`/admin/questions/${editingId}`, { method: "PATCH", body: payload });
        showToast("Question updated (new version saved).", "success");
      } else {
        await apiRequest("/admin/questions", { method: "POST", body: payload });
        showToast("Question created successfully.", "success");
      }
      setModalOpen(false);
      await load(pagination.page);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save question.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleBulk = async (action: "verify" | "publish" | "unpublish" | "archive") => {
    if (selectedIds.length === 0) return;
    try {
      await apiRequest("/admin/questions/bulk", {
        method: "POST",
        body: { ids: selectedIds, action },
      });
      showToast(`Bulk ${action} completed for ${selectedIds.length} questions.`, "success");
      await load(pagination.page);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Bulk action failed.", "error");
    }
  };

  const filteredTopicsForModal = topics.filter((t) => t.subject_id === form.subject_id);
  const filteredTopicsForFilter = filterSubject
    ? topics.filter((t) => t.subject_id === Number(filterSubject))
    : topics;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Question Bank</h1>
          <p className="text-sm text-slate-500">
            Paginated Marathi question management with versioning, verification, and duplicate checks.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={getApiUrl("/admin/questions/export?format=json")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </a>
          <a
            href={getApiUrl("/admin/questions/export?format=csv")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </a>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Question
          </button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search text or source..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
          />
        </div>
        <select value={filterSubject} onChange={(e) => { setFilterSubject(e.target.value); setFilterTopic(""); }} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs">
          <option value="">All Subjects</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
        </select>
        <select value={filterTopic} onChange={(e) => setFilterTopic(e.target.value)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs">
          <option value="">All Topics</option>
          {filteredTopicsForFilter.map((t) => <option key={t.id} value={t.id}>{t.name_en}</option>)}
        </select>
        <select value={filterFormat} onChange={(e) => setFilterFormat(e.target.value)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs">
          <option value="">All Formats</option>
          <option value="statement_based">Statement-Based</option>
          <option value="match_following">Match the Following</option>
          <option value="odd_one_out">Odd One Out</option>
          <option value="application_based">Application-Based</option>
          <option value="direct_mcq">Direct MCQ</option>
        </select>
        <select value={filterDifficulty} onChange={(e) => setFilterDifficulty(e.target.value)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs">
          <option value="">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="moderate">Moderate</option>
          <option value="difficult">Difficult</option>
          <option value="advanced">Advanced</option>
        </select>
        <select value={filterVerify} onChange={(e) => setFilterVerify(e.target.value)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs">
          <option value="">Any Verification</option>
          <option value="draft">Draft / Unverified</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
        <select value={filterPub} onChange={(e) => setFilterPub(e.target.value)} className="h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs">
          <option value="">Any Publication</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </Card>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 px-4 py-2.5 text-xs">
          <span className="font-semibold text-blue-800 dark:text-blue-200">{selectedIds.length} selected</span>
          <button onClick={() => void handleBulk("verify")} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold">Verify</button>
          <button onClick={() => void handleBulk("publish")} className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold">Publish</button>
          <button onClick={() => void handleBulk("unpublish")} className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-semibold">Unpublish</button>
          <button onClick={() => void handleBulk("archive")} className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold">Archive</button>
        </div>
      )}

      {error && <ErrorBanner message={error} onRetry={() => load(pagination.page)} />}

      {loading ? (
        <Spinner label="Loading questions..." />
      ) : items.length === 0 ? (
        <EmptyState title="No questions match the current filters." />
      ) : (
        <Card className="p-3 sm:p-4 overflow-hidden">
          <div className="flex flex-col gap-3 md:hidden">
            {items.map((q) => (
              <div key={q.id} className="w-full min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5 text-xs overflow-hidden">
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    className="mt-1 shrink-0"
                    checked={selectedIds.includes(q.id)}
                    onChange={(e) => setSelectedIds((prev) => e.target.checked ? [...prev, q.id] : prev.filter((id) => id !== q.id))}
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-500">#{q.id}</span>
                      <div className="flex flex-wrap gap-1">
                        <Badge tone={q.verification_status === "verified" ? "emerald" : q.verification_status === "rejected" ? "rose" : "amber"}>{q.verification_status}</Badge>
                        <Badge tone={q.publication_status === "published" ? "blue" : q.publication_status === "archived" ? "slate" : "amber"}>{q.publication_status}</Badge>
                      </div>
                    </div>
                    <p className="font-medium text-sm text-slate-900 dark:text-slate-100 line-clamp-3 break-words">{q.question_text_mr}</p>
                    <p className="text-[11px] text-slate-500 break-words">{q.subject_name_en} · {q.topic_name_en} · {q.question_format.replace("_", " ")}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button onClick={() => setPreviewItem(q)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold"><Eye className="w-3.5 h-3.5" /> Preview</button>
                  <button onClick={() => openEdit(q)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 font-semibold"><Edit3 className="w-3.5 h-3.5" /> Edit</button>
                  {q.verification_status !== "verified" && (
                    <button onClick={() => apiRequest(`/admin/questions/${q.id}`, { method: "PATCH", body: { verification_status: "verified" } }).then(() => { showToast("Question verified.", "success"); void load(pagination.page); }).catch(() => showToast("Failed to verify.", "error"))} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 text-emerald-600 font-semibold"><Check className="w-3.5 h-3.5" /> Verify</button>
                  )}
                  {q.publication_status !== "archived" && (
                        <button
                          onClick={() =>
                            apiRequest(`/admin/questions/${q.id}`, { method: "DELETE" })
                              .then(() => {
                                showToast("Question archived.", "info");
                                void load(pagination.page);
                              })
                              .catch(() => showToast("Failed to archive.", "error"))
                  <button
                    onClick={() => setPreviewItem(q)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                  <button
                    onClick={() => openEdit(q)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 font-semibold"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  {q.publication_status !== "archived" && (
                    <button onClick={() => apiRequest(`/admin/questions/${q.id}`, { method: "DELETE" }).then(() => { showToast("Question archived.", "info"); void load(pagination.page); }).catch(() => showToast("Failed to archive.", "error"))} className="p-1.5 rounded-lg text-rose-500 border border-rose-200 dark:border-rose-900" title="Archive"><Archive className="w-3.5 h-3.5" /></button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-2 w-8"><input type="checkbox" checked={selectedIds.length === items.length && items.length > 0} onChange={(e) => setSelectedIds(e.target.checked ? items.map((i) => i.id) : [])} /></th>
                  <th className="py-2 pr-3">ID</th>
                  <th className="py-2 pr-3">Question (Marathi)</th>
                  <th className="py-2 px-2">Subject / Topic</th>
                  <th className="py-2 px-2">Format</th>
                  <th className="py-2 px-2">Status</th>
                  <th className="py-2 pl-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((q) => (
                  <tr key={q.id}>
                    <td className="py-2.5 pr-2"><input type="checkbox" checked={selectedIds.includes(q.id)} onChange={(e) => setSelectedIds((prev) => e.target.checked ? [...prev, q.id] : prev.filter((id) => id !== q.id))} /></td>
                    <td className="py-2.5 pr-3 tabular-nums font-medium">#{q.id}</td>
                    <td className="py-2.5 pr-3 max-w-sm"><p className="line-clamp-2 font-medium text-slate-800 dark:text-slate-200">{q.question_text_mr}</p></td>
                    <td className="py-2.5 px-2"><p className="font-medium">{q.subject_name_en}</p><p className="text-slate-400">{q.topic_name_en}</p></td>
                    <td className="py-2.5 px-2"><Badge tone="slate">{q.question_format.replace("_", " ")}</Badge></td>
                    <td className="py-2.5 px-2 space-y-1">
                      <div><Badge tone={q.verification_status === "verified" ? "emerald" : q.verification_status === "rejected" ? "rose" : "amber"}>{q.verification_status}</Badge></div>
                      <div><Badge tone={q.publication_status === "published" ? "blue" : q.publication_status === "archived" ? "slate" : "amber"}>{q.publication_status}</Badge></div>
                    </td>
                    <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button onClick={() => setPreviewItem(q)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" title="Preview"><Eye className="w-4 h-4" /></button>
                        <button onClick={() => openEdit(q)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600" title="Edit"><Edit3 className="w-4 h-4" /></button>
                        {q.verification_status !== "verified" && (
                          <button onClick={() => apiRequest(`/admin/questions/${q.id}`, { method: "PATCH", body: { verification_status: "verified" } }).then(() => { showToast("Question verified.", "success"); void load(pagination.page); }).catch(() => showToast("Failed to verify.", "error"))} className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600" title="Verify"><Check className="w-4 h-4" /></button>
                        )}
                        {q.publication_status !== "archived" && (
                          <button onClick={() => apiRequest(`/admin/questions/${q.id}`, { method: "DELETE" }).then(() => { showToast("Question archived.", "info"); void load(pagination.page); }).catch(() => showToast("Failed to archive.", "error"))} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500" title="Archive"><Archive className="w-4 h-4" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
              </tbody>
            </table>
          </div>
          <p className="font-medium text-sm text-slate-900 dark:text-slate-100 line-clamp-3">
            {q.question_text_mr}
          </p>
          <p className="text-[11px] text-slate-500">
            {q.subject_name_en} · {q.topic_name_en} · {q.question_format.replace("_", " ")}
          </p>
          <Card className="p-3 sm:p-4 overflow-hidden">
            {/* Mobile Cards (< md) */}
            <div className="flex flex-col gap-3 md:hidden">
              {items.map((q) => (
                <div key={q.id} className="w-full min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5 text-xs overflow-hidden">
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      className="mt-1 shrink-0"
                      checked={selectedIds.includes(q.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked ? [...prev, q.id] : prev.filter((id) => id !== q.id),
                        )
                      }
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-500">#{q.id}</span>
                        <div className="flex gap-1">
                          <Badge tone={q.verification_status === "verified" ? "emerald" : q.verification_status === "rejected" ? "rose" : "amber"}>
                            {q.verification_status}
                          </Badge>
                          <Badge tone={q.publication_status === "published" ? "blue" : q.publication_status === "archived" ? "slate" : "amber"}>
                            {q.publication_status}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <button
                          onClick={() => setPreviewItem(q)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold"
                        >
                          <Eye className="w-3.5 h-3.5" /> Preview
                        </button>
                        <button
                          onClick={() => openEdit(q)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 font-semibold"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        {q.publication_status !== "archived" && (
                          <button
                            onClick={() =>
                              apiRequest(`/admin/questions/${q.id}`, { method: "DELETE" })
                                .then(() => {
                                  showToast("Question archived.", "info");
                                  void load(pagination.page);
                                })
                                .catch(() => showToast("Failed to archive.", "error"))
                              < Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onChange={(p) => void load(p)} />
        </Card>
      )}

                      {/* Create / Edit Modal */}
                      {modalOpen && (
                        <div
                          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-5"
                          role="dialog"
                          aria-modal="true"
                        >
                          <form
                            onSubmit={handleSave}
                            className="w-full max-w-2xl max-h-[90dvh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
                            {modalOpen && (
                              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-5" role="dialog" aria-modal="true">
                                <form onSubmit={handleSave} className="w-full max-w-2xl max-h-[90dvh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
                                  <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
                                    <h2 className="text-lg font-bold">{editingId ? `Edit Question #${editingId}` : "Add New Question"}</h2>
                                    <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close modal"><X className="w-5 h-5" /></button>
                                  </div>
                                  <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
                                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                                      <div>
                                        <label className="block font-medium mb-1">Subject</label>
                                        <select required value={form.subject_id} onChange={(e) => { const nextS = Number(e.target.value); const nextT = topics.find((t) => t.subject_id === nextS)?.id ?? 0; setForm((f) => ({ ...f, subject_id: nextS, topic_id: nextT })); }} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5">
                                          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name_en} ({s.name_mr})</option>)}
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block font-medium mb-1">Topic</label>
                                        <select required value={form.topic_id} onChange={(e) => setForm((f) => ({ ...f, topic_id: Number(e.target.value) }))} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5">
                                          {filteredTopicsForModal.map((t) => <option key={t.id} value={t.id}>{t.name_en} ({t.name_mr})</option>)}
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block font-medium mb-1">Format</label>
                                        <select value={form.question_format} onChange={(e) => setForm((f) => ({ ...f, question_format: e.target.value }))} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5">
                                          <option value="statement_based">Statement-Based</option>
                                          <option value="match_following">Match the Following</option>
                                          <option value="odd_one_out">Odd One Out</option>
                                          <option value="application_based">Application-Based</option>
                                          <option value="direct_mcq">Direct MCQ</option>
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block font-medium mb-1">Difficulty</label>
                                        <select value={form.difficulty} onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5">
                                          <option value="easy">Easy</option>
                                          <option value="moderate">Moderate</option>
                                          <option value="difficult">Difficult</option>
                                          <option value="advanced">Advanced</option>
                                        </select>
                                      </div>
                                    </div>
                                    <div className="text-xs">
                                      <label className="block font-medium mb-1">Question Text (Marathi)</label>
                                      <textarea required rows={4} value={form.question_text_mr} onChange={(e) => setForm((f) => ({ ...f, question_text_mr: e.target.value }))} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5" />
                                    </div>
                                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                                      {(["option_a", "option_b", "option_c", "option_d"] as const).map((key) => (
                                        <div key={key}>
                                          <label className="block font-medium mb-1 uppercase">{key.replace("_", " ")}</label>
                                          <input required value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5" />
                                        </div>
                                      ))}
                                    </div>
                                    <div className="grid sm:grid-cols-3 gap-3 text-xs">
                                      <div>
                                        <label className="block font-medium mb-1">Correct Option</label>
                                        <select value={form.correct_option} onChange={(e) => setForm((f) => ({ ...f, correct_option: e.target.value as "A" | "B" | "C" | "D" }))} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5">
                                          <option value="A">A</option>
                                          <option value="B">B</option>
                                          <option value="C">C</option>
                                          <option value="D">D</option>
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block font-medium mb-1">Verification</label>
                                        <select value={form.verification_status} onChange={(e) => setForm((f) => ({ ...f, verification_status: e.target.value as "draft" | "verified" | "rejected" }))} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5">
                                          <option value="draft">Draft</option>
                                          <option value="verified">Verified</option>
                                          <option value="rejected">Rejected</option>
                                        </select>
                                      </div>
                                      <div>
                                        <label className="block font-medium mb-1">Publication</label>
                                        <select value={form.publication_status} onChange={(e) => setForm((f) => ({ ...f, publication_status: e.target.value as "draft" | "published" | "archived" }))} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5">
                                          <option value="draft">Draft</option>
                                          <option value="published">Published</option>
                                          <option value="archived">Archived</option>
                                        </select>
                                      </div>
                                    </div>
                                    <div className="text-xs">
                                      <label className="block font-medium mb-1">Explanation (Marathi)</label>
                                      <textarea required rows={3} value={form.explanation_mr} onChange={(e) => setForm((f) => ({ ...f, explanation_mr: e.target.value }))} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5" />
                                    </div>
                                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                                      <div>
                                        <label className="block font-medium mb-1">Source Reference</label>
                                        <input value={form.source_reference} onChange={(e) => setForm((f) => ({ ...f, source_reference: e.target.value }))} placeholder="e.g., NCERT Class 10 / Constitution of India" className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5" />
                                      </div>
                                      <div>
                                        <label className="block font-medium mb-1">Source Date (optional)</label>
                                        <input type="date" value={form.source_date} onChange={(e) => setForm((f) => ({ ...f, source_date: e.target.value }))} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5" />
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex justify-end gap-2 px-5 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 shrink-0">
                                    <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-700">Cancel</button>
                                    <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-60">{saving ? "Saving..." : editingId ? "Save New Version" : "Create Question"}</button>
                                  </div>
                                </form>
                              </div>
                            )}

                            {previewItem && (
                              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4" role="dialog" aria-modal="true">
                                <div className="w-full max-w-xl max-h-[88dvh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
                                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
                                    <h3 className="font-bold">Preview #{previewItem.id}</h3>
                                    <button onClick={() => setPreviewItem(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-5 h-5" /></button>
                                  </div>
                                  <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                                    <p className="text-sm whitespace-pre-line font-medium">{previewItem.question_text_mr}</p>
                                    <div className="grid gap-1.5 text-xs">
                                      {(["A", "B", "C", "D"] as const).map((k) => {
                                        const text = previewItem[`option_${k.toLowerCase()}` as keyof QuestionRow] as string;
                                        const isAns = previewItem.correct_option === k;
                                        return (
                                          <div key={k} className={`rounded-lg px-3 py-2 border ${isAns ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 font-semibold" : "border-slate-200 dark:border-slate-800"}`}>
                                            {k}. {text}
                                          </div>
                                        );
                                      })}
                                    </div>
                                    <p className="text-xs bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3"><strong>स्पष्टीकरण:</strong> {previewItem.explanation_mr}</p>
                                    {previewItem.source_reference && <p className="text-[11px] text-slate-500">Source: {previewItem.source_reference}</p>}
                                  </div>
                                </div>
                              </div>
                            )}
    </div>
                      );
                        )}

                      {/* Preview Modal */}
                      {previewItem && (
                        <div
                          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
                          role="dialog"
                          aria-modal="true"
                        >
                          <div className="w-full max-w-xl max-h-[88dvh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
                            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
                              <h3 className="font-bold">Preview #{previewItem.id}</h3>
                              <button onClick={() => setPreviewItem(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                                <X className="w-5 h-5" />
                              </button>
                            </div>
                            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                              <p className="text-sm whitespace-pre-line font-medium">{previewItem.question_text_mr}</p>
                              <div className="grid gap-1.5 text-xs">
                                {(["A", "B", "C", "D"] as const).map((k) => {
                                  const text = previewItem[`option_${k.toLowerCase()}` as keyof QuestionRow] as string;
                                  const isAns = previewItem.correct_option === k;
                                  return (
                                    <div key={k} className={`rounded-lg px-3 py-2 border ${isAns ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 font-semibold" : "border-slate-200 dark:border-slate-800"}`}>
                                      {k}. {text}
                                    </div>
                                  );
                                })}
                              </div>
                              <p className="text-xs bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3">
                                <strong>स्पष्टीकरण:</strong> {previewItem.explanation_mr}
                              </p>
                              {previewItem.source_reference && (
                                <p className="text-[11px] text-slate-500">Source: {previewItem.source_reference}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    );
}
