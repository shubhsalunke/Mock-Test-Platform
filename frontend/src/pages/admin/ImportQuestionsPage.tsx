import { useState, type ChangeEvent, type FormEvent } from "react";
import { Upload } from "lucide-react";
import { apiRequest } from "../../services/api";
import { Card, ErrorBanner } from "../../components/common/UI";
import { useToast } from "../../context/ToastContext";

interface ImportResult {
  total: number;
  imported: number;
  duplicates: number;
  failed: number;
  errors: Array<{ row: number; message: string }>;
  note: string;
}

export function ImportQuestionsPage() {
  const [format, setFormat] = useState<"json" | "csv">("json");
  const [rawText, setRawText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const { showToast } = useToast();

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.name.endsWith(".csv")) setFormat("csv");
    else setFormat("json");
    const text = await file.text();
    setRawText(text);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setBusy(true);
    try {
      const payload =
        format === "json"
          ? { format: "json", questions: JSON.parse(rawText) }
          : { format: "csv", csv: rawText };
      const res = await apiRequest<ImportResult>("/admin/questions/import", {
        method: "POST",
        body: payload,
      });
      setResult(res);
      showToast(`Imported ${res.imported} questions into draft status.`, "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed. Check JSON/CSV format.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Import Questions</h1>
        <p className="text-sm text-slate-500">
          Bulk import JSON or CSV questions (max 500 per batch). All imported questions enter in{" "}
          <strong>draft</strong> status until verified and published.
        </p>
      </div>

      {error && <ErrorBanner message={error} />}

      <Card className="p-6 space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input type="radio" checked={format === "json"} onChange={() => setFormat("json")} />
              JSON Array
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="radio" checked={format === "csv"} onChange={() => setFormat("csv")} />
              CSV File
            </label>
            <label className="ml-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800">
              <Upload className="w-3.5 h-3.5" /> Choose File
              <input type="file" accept=".json,.csv" onChange={onFile} className="hidden" />
            </label>
          </div>

          <textarea
            required
            rows={12}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={
              format === "json"
                ? '[{"subject":"history","topic":"shivaji-maharaj","question_format":"direct_mcq","difficulty":"easy","question_text_mr":"...","option_a":"...","option_b":"...","option_c":"...","option_d":"...","correct_option":"A","explanation_mr":"...","source_reference":"..."}]'
                : "subject,topic,question_format,difficulty,question_text_mr,option_a,option_b,option_c,option_d,correct_option,explanation_mr,source_reference"
            }
            className="w-full font-mono text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3"
          />

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60"
          >
            <Upload className="w-4 h-4" />
            {busy ? "Importing..." : "Validate & Import to Draft"}
          </button>
        </form>
      </Card>

      {result && (
        <Card className="p-5 space-y-3 text-sm">
          <h2 className="font-bold">Import Summary</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3">
              <p className="text-xl font-bold tabular-nums">{result.total}</p>
              <p className="text-xs text-slate-500">Total</p>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-3">
              <p className="text-xl font-bold text-emerald-600 tabular-nums">{result.imported}</p>
              <p className="text-xs text-slate-500">Imported</p>
            </div>
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-3">
              <p className="text-xl font-bold text-amber-600 tabular-nums">{result.duplicates}</p>
              <p className="text-xs text-slate-500">Duplicates</p>
            </div>
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 p-3">
              <p className="text-xl font-bold text-rose-600 tabular-nums">{result.failed}</p>
              <p className="text-xs text-slate-500">Failed</p>
            </div>
          </div>
          <p className="text-xs text-slate-500">{result.note}</p>
          {result.errors.length > 0 && (
            <ul className="text-xs text-rose-600 list-disc pl-5 space-y-0.5">
              {result.errors.map((err, i) => (
                <li key={i}>Row {err.row}: {err.message}</li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
