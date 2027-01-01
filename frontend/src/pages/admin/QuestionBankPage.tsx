import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Search, Download, Check, Archive, Edit3, Eye } from "lucide-react";
import { apiRequest, getApiUrl } from "../../services/api";
import { Pagination } from "../../components/common/UI";
import {
  AdmBadge,
  AdmConfirmDialog,
  AdmEmptyBlock,
  AdmErrorBlock,
  AdmLoadingBlock,
  AdmModal,
  AdmPageHeader,
  admFieldStyle,
  admFilterFieldStyle,
  admIconBtnCls,
  admInputCls,
  admSelectCls,
  admTextareaCls,
} from "../../components/admin/examOffice";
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

const FORMAT_LABELS: Record<string, string> = {
  statement_based: "Statement-based",
  match_following: "Match the following",
  odd_one_out: "Odd one out",
  application_based: "Application-based",
  direct_mcq: "Direct MCQ",
};

function verifyTone(s: QuestionRow["verification_status"]) {
  if (s === "verified") return "success" as const;
  if (s === "rejected") return "danger" as const;
  return "warning" as const;
}

function pubTone(s: QuestionRow["publication_status"]) {
  if (s === "published") return "primary" as const;
  if (s === "archived") return "neutral" as const;
  return "warning" as const;
}

export function QuestionBankPage() {
  const [searchParams, setSearchParams] = useSearchParams();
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

  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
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

  const [archiveTargetId, setArchiveTargetId] = useState<number | null>(null);
  const [bulkArchiveOpen, setBulkArchiveOpen] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const handledActionRef = useRef(false);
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
      .catch(() => {});
  }, []);

  const openCreate = useCallback(() => {
    setEditingId(null);
    const defaultSubj = subjects[0]?.id ?? 0;
    const defaultTopic = topics.find((t) => t.subject_id === defaultSubj)?.id ?? 0;
    setForm({ ...emptyForm, subject_id: defaultSubj, topic_id: defaultTopic });
    setModalOpen(true);
  }, [subjects, topics]);

  // Honor ?action=add directly (from Dashboard "Add question" button)
  useEffect(() => {
    const wantAdd = searchParams.get("action") === "add";
    if (!wantAdd) {
      handledActionRef.current = false;
      return;
    }
    if (handledActionRef.current || subjects.length === 0) return;
    handledActionRef.current = true;
    openCreate();
    const next = new URLSearchParams(searchParams);
    next.delete("action");
    setSearchParams(next, { replace: true });
  }, [searchParams, subjects, openCreate, setSearchParams]);

  // Sync top-bar search param (?q=...)
  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null && q !== search) {
      setSearch(q);
    }
  }, [searchParams]);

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
    setArchiving(action === "archive");
    try {
      await apiRequest("/admin/questions/bulk", {
        method: "POST",
        body: { ids: selectedIds, action },
      });
      showToast(`Bulk ${action} completed for ${selectedIds.length} questions.`, "success");
      setBulkArchiveOpen(false);
      await load(pagination.page);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Bulk action failed.", "error");
    } finally {
      setArchiving(false);
    }
  };

  const verifyOne = async (id: number) => {
    try {
      await apiRequest(`/admin/questions/${id}`, {
        method: "PATCH",
        body: { verification_status: "verified" },
      });
      showToast("Question verified.", "success");
      await load(pagination.page);
    } catch {
      showToast("Failed to verify.", "error");
    }
  };

  const confirmArchiveOne = async () => {
    if (archiveTargetId === null) return;
    setArchiving(true);
    try {
      await apiRequest(`/admin/questions/${archiveTargetId}`, { method: "DELETE" });
      showToast("Question archived.", "info");
      setArchiveTargetId(null);
      await load(pagination.page);
    } catch {
      showToast("Failed to archive.", "error");
    } finally {
      setArchiving(false);
    }
  };

  const filteredTopicsForModal = topics.filter((t) => t.subject_id === form.subject_id);
  const filteredTopicsForFilter = filterSubject
    ? topics.filter((t) => t.subject_id === Number(filterSubject))
    : topics;

  return (
    <div className="space-y-4">
      <AdmPageHeader
        title="Question bank"
        subtitle={`${pagination.total} total`}
        actions={
          <>
            <a
              href={getApiUrl("/admin/questions/export?format=json")}
              className="adm-btn-secondary adm-focus"
            >
              <Download className="w-4 h-4 shrink-0" />
              Export JSON
            </a>
            <a
              href={getApiUrl("/admin/questions/export?format=csv")}
              className="adm-btn-secondary adm-focus"
            >
              <Download className="w-4 h-4 shrink-0" />
              Export CSV
            </a>
            <button
              type="button"
              onClick={openCreate}
              className="adm-btn-primary adm-focus"
            >
              <Plus className="w-4 h-4 shrink-0" />
              Add question
            </button>
          </>
        }
      />

      {/* Existing search and filters */}
      <div className="adm-surface p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="relative sm:col-span-2">
          <Search
            className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: "var(--adm-muted)" }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search question text or source..."
            aria-label="Search questions"
            className={`${admInputCls} pl-8 !text-[13px]`}
            style={admFilterFieldStyle}
          />
        </div>
        <select
          value={filterSubject}
          onChange={(e) => {
            setFilterSubject(e.target.value);
            setFilterTopic("");
          }}
          aria-label="Filter by subject"
          className={`${admSelectCls} !text-[13px]`}
          style={admFilterFieldStyle}
        >
          <option value="">All subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name_en}
            </option>
          ))}
        </select>
        <select
          value={filterTopic}
          onChange={(e) => setFilterTopic(e.target.value)}
          aria-label="Filter by topic"
          className={`${admSelectCls} !text-[13px]`}
          style={admFilterFieldStyle}
        >
          <option value="">All topics</option>
          {filteredTopicsForFilter.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name_en}
            </option>
          ))}
        </select>
        <select
          value={filterFormat}
          onChange={(e) => setFilterFormat(e.target.value)}
          aria-label="Filter by format"
          className={`${admSelectCls} !text-[13px]`}
          style={admFilterFieldStyle}
        >
          <option value="">All formats</option>
          <option value="statement_based">Statement-based</option>
          <option value="match_following">Match the following</option>
          <option value="odd_one_out">Odd one out</option>
          <option value="application_based">Application-based</option>
          <option value="direct_mcq">Direct MCQ</option>
        </select>
        <select
          value={filterDifficulty}
          onChange={(e) => setFilterDifficulty(e.target.value)}
          aria-label="Filter by difficulty"
          className={`${admSelectCls} !text-[13px]`}
          style={admFilterFieldStyle}
        >
          <option value="">All difficulties</option>
          <option value="easy">Easy</option>
          <option value="moderate">Moderate</option>
          <option value="difficult">Difficult</option>
          <option value="advanced">Advanced</option>
        </select>
        <select
          value={filterVerify}
          onChange={(e) => setFilterVerify(e.target.value)}
          aria-label="Filter by verification status"
          className={`${admSelectCls} !text-[13px]`}
          style={admFilterFieldStyle}
        >
          <option value="">Any verification</option>
          <option value="draft">Draft / unverified</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          value={filterPub}
          onChange={(e) => setFilterPub(e.target.value)}
          aria-label="Filter by publication status"
          className={`${admSelectCls} !text-[13px]`}
          style={admFilterFieldStyle}
        >
          <option value="">Any publication</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Bulk actions bar */}
      {selectedIds.length > 0 && (
        <div
          className="adm-surface px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
          style={{
            backgroundColor: "var(--adm-primary-soft)",
            borderColor: "var(--adm-primary)",
          }}
        >
          <span className="text-[13px] font-semibold" style={{ color: "var(--adm-primary)" }}>
            {selectedIds.length} selected
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleBulk("verify")}
              className="adm-focus h-8 px-3 rounded-[6px] text-[13px] font-semibold text-white"
              style={{ backgroundColor: "var(--adm-success)" }}
            >
              Verify
            </button>
            <button
              type="button"
              onClick={() => void handleBulk("publish")}
              className="adm-btn-primary adm-focus !h-8 !px-3 !text-[13px]"
            >
              Publish
            </button>
            <button
              type="button"
              onClick={() => void handleBulk("unpublish")}
              className="adm-focus h-8 px-3 rounded-[6px] text-[13px] font-semibold text-white"
              style={{ backgroundColor: "var(--adm-warning)" }}
            >
              Unpublish
            </button>
            <button
              type="button"
              onClick={() => setBulkArchiveOpen(true)}
              className="adm-focus h-8 px-3 rounded-[6px] text-[13px] font-semibold text-white"
              style={{ backgroundColor: "#b42318" }}
            >
              Archive
            </button>
          </div>
        </div>
      )}

      {error && <AdmErrorBlock message={error} onRetry={() => void load(pagination.page)} />}

      {loading ? (
        <AdmLoadingBlock label="Loading questions..." />
      ) : items.length === 0 ? (
        <AdmEmptyBlock
          title="No questions match the current filters."
          description="Adjust your search text or clear one of the filters above."
        />
      ) : (
        <div className="adm-surface overflow-hidden">
          {/* Mobile stacked cards (< md) */}
          <div className="divide-y md:hidden" style={{ borderColor: "var(--adm-border)" }}>
            {items.map((q) => (
              <div
                key={q.id}
                className="p-4 space-y-2.5 min-w-0"
                style={{ borderColor: "var(--adm-border)" }}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Select question ${q.id}`}
                    className="mt-1 shrink-0"
                    checked={selectedIds.includes(q.id)}
                    onChange={(e) =>
                      setSelectedIds((prev) =>
                        e.target.checked ? [...prev, q.id] : prev.filter((id) => id !== q.id),
                      )
                    }
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="text-[12px] font-semibold tabular-nums"
                        style={{ color: "var(--adm-muted)" }}
                      >
                        #{q.id}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        <AdmBadge tone={verifyTone(q.verification_status)}>
                          {q.verification_status}
                        </AdmBadge>
                        <AdmBadge tone={pubTone(q.publication_status)}>
                          {q.publication_status}
                        </AdmBadge>
                      </div>
                    </div>
                    <p
                      className="text-[14px] font-medium whitespace-pre-line break-words leading-relaxed"
                      style={{ color: "var(--adm-text)" }}
                    >
                      {q.question_text_mr}
                    </p>
                    <p className="text-[12px] break-words" style={{ color: "var(--adm-muted)" }}>
                      {q.subject_name_en} · {q.topic_name_en} ·{" "}
                      {FORMAT_LABELS[q.question_format] ?? q.question_format}
                    </p>
                  </div>
                </div>
                <div
                  className="flex flex-wrap items-center justify-end gap-2 pt-2"
                  style={{ borderTop: "1px solid var(--adm-border)" }}
                >
                  <button
                    type="button"
                    onClick={() => setPreviewItem(q)}
                    className="adm-btn-secondary adm-focus !h-8 !px-2.5 !text-[13px]"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(q)}
                    className="adm-btn-secondary adm-focus !h-8 !px-2.5 !text-[13px]"
                    style={{ color: "var(--adm-primary)" }}
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  {q.verification_status !== "verified" && (
                    <button
                      type="button"
                      onClick={() => void verifyOne(q.id)}
                      className="adm-btn-secondary adm-focus !h-8 !px-2.5 !text-[13px]"
                      style={{ color: "var(--adm-success)" }}
                    >
                      <Check className="w-3.5 h-3.5" /> Verify
                    </button>
                  )}
                  {q.publication_status !== "archived" && (
                    <button
                      type="button"
                      onClick={() => setArchiveTargetId(q.id)}
                      aria-label={`Archive question ${q.id}`}
                      className="adm-btn-secondary adm-focus !h-8 !w-8 !px-0"
                      style={{ color: "var(--adm-danger)" }}
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table (>= md) — Sticky sentence-case header, 44px+ rows */}
          <div className="hidden md:block overflow-x-auto max-h-[68vh] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead
                className="sticky top-0 z-10 text-[13px] font-semibold"
                style={{
                  backgroundColor: "var(--adm-surface-muted)",
                  borderBottom: "1px solid var(--adm-border)",
                  color: "var(--adm-muted)",
                }}
              >
                <tr className="h-10">
                  <th className="px-3 w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all questions"
                      checked={selectedIds.length === items.length && items.length > 0}
                      onChange={(e) =>
                        setSelectedIds(e.target.checked ? items.map((i) => i.id) : [])
                      }
                    />
                  </th>
                  <th className="px-3 w-16 font-semibold">Id</th>
                  <th className="px-3 font-semibold">Question (Marathi)</th>
                  <th className="px-3 w-44 font-semibold">Subject / topic</th>
                  <th className="px-3 w-40 font-semibold">Format</th>
                  <th className="px-3 w-28 font-semibold">Status</th>
                  <th className="px-3 w-36 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((q) => (
                  <tr
                    key={q.id}
                    className="min-h-[44px] align-top transition-colors hover:bg-[var(--adm-surface-muted)]"
                    style={{ borderBottom: "1px solid var(--adm-border)" }}
                  >
                    <td className="px-3 py-2.5">
                      <input
                        type="checkbox"
                        aria-label={`Select question ${q.id}`}
                        className="mt-1"
                        checked={selectedIds.includes(q.id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked ? [...prev, q.id] : prev.filter((id) => id !== q.id),
                          )
                        }
                      />
                    </td>
                    <td
                      className="px-3 py-2.5 text-[13px] font-semibold tabular-nums"
                      style={{ color: "var(--adm-muted)" }}
                    >
                      #{q.id}
                    </td>
                    <td className="px-3 py-2.5 min-w-[260px] max-w-[460px]">
                      <p
                        className="text-[14px] font-medium whitespace-pre-line break-words leading-relaxed"
                        style={{ color: "var(--adm-text)" }}
                      >
                        {q.question_text_mr}
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <p
                        className="text-[13px] font-semibold break-words"
                        style={{ color: "var(--adm-text)" }}
                      >
                        {q.subject_name_en}
                      </p>
                      <p
                        className="text-[12px] break-words"
                        style={{ color: "var(--adm-muted)" }}
                      >
                        {q.topic_name_en}
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <AdmBadge tone="neutral">
                        {FORMAT_LABELS[q.question_format] ?? q.question_format}
                      </AdmBadge>
                    </td>
                    <td className="px-3 py-2.5 space-y-1">
                      <div>
                        <AdmBadge tone={verifyTone(q.verification_status)}>
                          {q.verification_status}
                        </AdmBadge>
                      </div>
                      <div>
                        <AdmBadge tone={pubTone(q.publication_status)}>
                          {q.publication_status}
                        </AdmBadge>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => setPreviewItem(q)}
                          title="Preview"
                          aria-label={`Preview question ${q.id}`}
                          className={admIconBtnCls}
                          style={{ color: "var(--adm-text)" }}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(q)}
                          title="Edit"
                          aria-label={`Edit question ${q.id}`}
                          className={admIconBtnCls}
                          style={{ color: "var(--adm-primary)" }}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {q.verification_status !== "verified" && (
                          <button
                            type="button"
                            onClick={() => void verifyOne(q.id)}
                            title="Verify"
                            aria-label={`Verify question ${q.id}`}
                            className={admIconBtnCls}
                            style={{ color: "var(--adm-success)" }}
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        {q.publication_status !== "archived" && (
                          <button
                            type="button"
                            onClick={() => setArchiveTargetId(q.id)}
                            title="Archive"
                            aria-label={`Archive question ${q.id}`}
                            className={admIconBtnCls}
                            style={{ color: "var(--adm-danger)" }}
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 pb-3" style={{ borderTop: "1px solid var(--adm-border)" }}>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onChange={(p) => void load(p)}
            />
          </div>
        </div>
      )}

      {/* Add / Edit Question Modal */}
      <AdmModal
        open={modalOpen}
        title={editingId ? `Edit question #${editingId}` : "Add new question"}
        subtitle="Saving records a new version in the database."
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="adm-btn-secondary adm-focus"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="adm-question-form"
              disabled={saving}
              className="adm-btn-primary adm-focus disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save new version"
                  : "Create question"}
            </button>
          </>
        }
      >
        <form id="adm-question-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label
                className="block text-[13px] font-semibold mb-1"
                style={{ color: "var(--adm-text)" }}
              >
                Subject
              </label>
              <select
                required
                value={form.subject_id}
                onChange={(e) => {
                  const nextS = Number(e.target.value);
                  const nextT = topics.find((t) => t.subject_id === nextS)?.id ?? 0;
                  setForm((f) => ({ ...f, subject_id: nextS, topic_id: nextT }));
                }}
                className={admSelectCls}
                style={admFieldStyle}
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name_en} ({s.name_mr})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                className="block text-[13px] font-semibold mb-1"
                style={{ color: "var(--adm-text)" }}
              >
                Topic
              </label>
              <select
                required
                value={form.topic_id}
                onChange={(e) => setForm((f) => ({ ...f, topic_id: Number(e.target.value) }))}
                className={admSelectCls}
                style={admFieldStyle}
              >
                {filteredTopicsForModal.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name_en} ({t.name_mr})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                className="block text-[13px] font-semibold mb-1"
                style={{ color: "var(--adm-text)" }}
              >
                Format
              </label>
              <select
                value={form.question_format}
                onChange={(e) => setForm((f) => ({ ...f, question_format: e.target.value }))}
                className={admSelectCls}
                style={admFieldStyle}
              >
                <option value="statement_based">Statement-based</option>
                <option value="match_following">Match the following</option>
                <option value="odd_one_out">Odd one out</option>
                <option value="application_based">Application-based</option>
                <option value="direct_mcq">Direct MCQ</option>
              </select>
            </div>
            <div>
              <label
                className="block text-[13px] font-semibold mb-1"
                style={{ color: "var(--adm-text)" }}
              >
                Difficulty
              </label>
              <select
                value={form.difficulty}
                onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}
                className={admSelectCls}
                style={admFieldStyle}
              >
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="difficult">Difficult</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label
              className="block text-[13px] font-semibold mb-1"
              style={{ color: "var(--adm-text)" }}
            >
              Question text (Marathi)
            </label>
            <textarea
              required
              rows={4}
              value={form.question_text_mr}
              onChange={(e) => setForm((f) => ({ ...f, question_text_mr: e.target.value }))}
              className={`${admTextareaCls} break-words`}
              style={admFieldStyle}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {(["option_a", "option_b", "option_c", "option_d"] as const).map((key, idx) => (
              <div key={key}>
                <label
                  className="block text-[13px] font-semibold mb-1"
                  style={{ color: "var(--adm-text)" }}
                >
                  Option {String.fromCharCode(65 + idx)}
                </label>
                <input
                  required
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  className={admInputCls}
                  style={admFieldStyle}
                />
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label
                className="block text-[13px] font-semibold mb-1"
                style={{ color: "var(--adm-text)" }}
              >
                Correct option
              </label>
              <select
                value={form.correct_option}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    correct_option: e.target.value as "A" | "B" | "C" | "D",
                  }))
                }
                className={admSelectCls}
                style={admFieldStyle}
              >
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
              </select>
            </div>
            <div>
              <label
                className="block text-[13px] font-semibold mb-1"
                style={{ color: "var(--adm-text)" }}
              >
                Verification
              </label>
              <select
                value={form.verification_status}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    verification_status: e.target.value as "draft" | "verified" | "rejected",
                  }))
                }
                className={admSelectCls}
                style={admFieldStyle}
              >
                <option value="draft">Draft</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label
                className="block text-[13px] font-semibold mb-1"
                style={{ color: "var(--adm-text)" }}
              >
                Publication
              </label>
              <select
                value={form.publication_status}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    publication_status: e.target.value as "draft" | "published" | "archived",
                  }))
                }
                className={admSelectCls}
                style={admFieldStyle}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label
              className="block text-[13px] font-semibold mb-1"
              style={{ color: "var(--adm-text)" }}
            >
              Explanation (Marathi)
            </label>
            <textarea
              required
              rows={3}
              value={form.explanation_mr}
              onChange={(e) => setForm((f) => ({ ...f, explanation_mr: e.target.value }))}
              className={`${admTextareaCls} break-words`}
              style={admFieldStyle}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label
                className="block text-[13px] font-semibold mb-1"
                style={{ color: "var(--adm-text)" }}
              >
                Source reference
              </label>
              <input
                value={form.source_reference}
                onChange={(e) => setForm((f) => ({ ...f, source_reference: e.target.value }))}
                placeholder="e.g., NCERT Class 10 / Constitution of India"
                className={admInputCls}
                style={admFieldStyle}
              />
            </div>
            <div>
              <label
                className="block text-[13px] font-semibold mb-1"
                style={{ color: "var(--adm-text)" }}
              >
                Source date (optional)
              </label>
              <input
                type="date"
                value={form.source_date}
                onChange={(e) => setForm((f) => ({ ...f, source_date: e.target.value }))}
                className={admInputCls}
                style={admFieldStyle}
              />
            </div>
          </div>
        </form>
      </AdmModal>

      {/* Preview Modal */}
      <AdmModal
        open={previewItem !== null}
        title={previewItem ? `Preview question #${previewItem.id}` : ""}
        subtitle={
          previewItem ? `${previewItem.subject_name_en} · ${previewItem.topic_name_en}` : undefined
        }
        maxWidth="max-w-xl"
        onClose={() => setPreviewItem(null)}
        footer={
          <button
            type="button"
            onClick={() => setPreviewItem(null)}
            className="adm-btn-secondary adm-focus"
          >
            Close
          </button>
        }
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              <AdmBadge tone={verifyTone(previewItem.verification_status)}>
                {previewItem.verification_status}
              </AdmBadge>
              <AdmBadge tone={pubTone(previewItem.publication_status)}>
                {previewItem.publication_status}
              </AdmBadge>
              <AdmBadge tone="neutral">
                {FORMAT_LABELS[previewItem.question_format] ?? previewItem.question_format}
              </AdmBadge>
              <AdmBadge tone="neutral">{previewItem.difficulty}</AdmBadge>
            </div>
            <p
              className="text-[15px] font-semibold whitespace-pre-line break-words leading-relaxed"
              style={{ color: "var(--adm-text)" }}
            >
              {previewItem.question_text_mr}
            </p>
            <div className="grid gap-1.5 text-[14px]">
              {(["A", "B", "C", "D"] as const).map((k) => {
                const text = previewItem[
                  `option_${k.toLowerCase()}` as keyof QuestionRow
                ] as string;
                const isAns = previewItem.correct_option === k;
                return (
                  <div
                    key={k}
                    className="rounded-[6px] px-3 py-2 break-words"
                    style={{
                      backgroundColor: isAns ? "var(--adm-success-soft)" : "var(--adm-surface)",
                      border: `1px solid ${isAns ? "var(--adm-success)" : "var(--adm-border)"}`,
                      color: isAns ? "var(--adm-success)" : "var(--adm-text)",
                      fontWeight: isAns ? 600 : 400,
                    }}
                  >
                    {k}. {text}
                  </div>
                );
              })}
            </div>
            <div
              className="rounded-[6px] p-3 text-[14px] whitespace-pre-line break-words leading-relaxed"
              style={{
                backgroundColor: "var(--adm-surface-muted)",
                border: "1px solid var(--adm-border)",
                color: "var(--adm-text)",
              }}
            >
              <strong>Explanation: </strong>
              {previewItem.explanation_mr}
            </div>
            {previewItem.source_reference && (
              <p className="text-[12px] break-words" style={{ color: "var(--adm-muted)" }}>
                Source: {previewItem.source_reference}
              </p>
            )}
          </div>
        )}
      </AdmModal>

      <AdmConfirmDialog
        open={archiveTargetId !== null}
        title="Archive question?"
        message={`Question #${archiveTargetId ?? ""} will be archived and excluded from future mock tests.`}
        confirmLabel="Archive"
        busy={archiving}
        onConfirm={() => void confirmArchiveOne()}
        onCancel={() => setArchiveTargetId(null)}
      />

      <AdmConfirmDialog
        open={bulkArchiveOpen}
        title="Archive selected questions?"
        message={`${selectedIds.length} selected question${selectedIds.length === 1 ? "" : "s"} will be archived and excluded from future mock tests.`}
        confirmLabel="Archive all"
        busy={archiving}
        onConfirm={() => void handleBulk("archive")}
        onCancel={() => setBulkArchiveOpen(false)}
      />
    </div>
  );
}
