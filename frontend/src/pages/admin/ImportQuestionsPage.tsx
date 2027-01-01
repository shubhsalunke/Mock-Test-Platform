import { useState, type ChangeEvent, type FormEvent } from "react";
import { Upload } from "lucide-react";
import { apiRequest } from "../../services/api";
import {
  AdmErrorBlock,
  AdmPageHeader,
  admFilterFieldStyle,
  admTextareaCls,
} from "../../components/admin/examOffice";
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
    <div className="max-w-4xl space-y-4">
      <AdmPageHeader
        title="Import questions"
        subtitle="Max 500 per batch · imported as draft until verified"
      />

      {error && <AdmErrorBlock message={error} />}

      <form onSubmit={handleSubmit} className="adm-surface p-5 space-y-4">
        <div
          className="flex flex-wrap items-center gap-3 pb-3"
          style={{ borderBottom: "1px solid var(--adm-border)" }}
        >
          <div
            role="radiogroup"
            aria-label="Import format"
            className="inline-flex items-center p-0.5 rounded-[6px]"
            style={{
              backgroundColor: "var(--adm-bg)",
              border: "1px solid var(--adm-border)",
            }}
          >
            <button
              type="button"
              role="radio"
              aria-checked={format === "json"}
              onClick={() => setFormat("json")}
              className="adm-focus px-3 h-7 rounded-[4px] text-[13px] font-medium transition-colors"
              style={{
                backgroundColor: format === "json" ? "var(--adm-surface)" : "transparent",
                color: format === "json" ? "var(--adm-primary)" : "var(--adm-muted)",
                border:
                  format === "json" ? "1px solid var(--adm-border)" : "1px solid transparent",
              }}
            >
              JSON array
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={format === "csv"}
              onClick={() => setFormat("csv")}
              className="adm-focus px-3 h-7 rounded-[4px] text-[13px] font-medium transition-colors"
              style={{
                backgroundColor: format === "csv" ? "var(--adm-surface)" : "transparent",
                color: format === "csv" ? "var(--adm-primary)" : "var(--adm-muted)",
                border:
                  format === "csv" ? "1px solid var(--adm-border)" : "1px solid transparent",
              }}
            >
              CSV file
            </button>
          </div>

          <label className="adm-btn-secondary adm-focus ml-auto cursor-pointer">
            <Upload className="w-4 h-4 shrink-0" />
            Choose file
            <input
              type="file"
              accept=".json,.csv"
              onChange={onFile}
              className="sr-only"
            />
          </label>
        </div>

        <div>
          <label
            htmlFor="import-raw-input"
            className="block text-[13px] font-semibold mb-1.5"
            style={{ color: "var(--adm-text)" }}
          >
            {format === "json" ? "Paste JSON array" : "Paste CSV rows"}
          </label>
          <textarea
            id="import-raw-input"
            required
            rows={12}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={
              format === "json"
                ? '[{"subject":"history","topic":"shivaji-maharaj","question_format":"direct_mcq","difficulty":"easy","question_text_mr":"...","option_a":"...","option_b":"...","option_c":"...","option_d":"...","correct_option":"A","explanation_mr":"...","source_reference":"..."}]'
                : "subject,topic,question_format,difficulty,question_text_mr,option_a,option_b,option_c,option_d,correct_option,explanation_mr,source_reference"
            }
            className={`${admTextareaCls} font-mono !text-[13px]`}
            style={admFilterFieldStyle}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[13px]" style={{ color: "var(--adm-muted)" }}>
            Duplicate question text is skipped automatically during validation.
          </p>
          <button
            type="submit"
            disabled={busy}
            className="adm-btn-primary adm-focus disabled:opacity-60"
          >
            <Upload className="w-4 h-4 shrink-0" />
            {busy ? "Importing..." : "Validate & import to draft"}
          </button>
        </div>
      </form>

      {result && (
        <section className="adm-surface overflow-hidden">
          <div
            className="px-5 h-11 flex items-center"
            style={{ borderBottom: "1px solid var(--adm-border)" }}
          >
            <h2 className="text-[15px] font-bold" style={{ color: "var(--adm-text)" }}>
              Import summary
            </h2>
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x"
            style={{ borderColor: "var(--adm-border)" }}
          >
            <div className="p-4" style={{ borderColor: "var(--adm-border)" }}>
              <p className="text-[12px] font-medium" style={{ color: "var(--adm-muted)" }}>
                Total
              </p>
              <p
                className="text-[28px] font-bold tabular-nums leading-none mt-1"
                style={{ color: "var(--adm-text)" }}
              >
                {result.total}
              </p>
            </div>
            <div className="p-4" style={{ borderColor: "var(--adm-border)" }}>
              <p className="text-[12px] font-medium" style={{ color: "var(--adm-muted)" }}>
                Imported
              </p>
              <p
                className="text-[28px] font-bold tabular-nums leading-none mt-1"
                style={{ color: "var(--adm-success)" }}
              >
                {result.imported}
              </p>
            </div>
            <div className="p-4" style={{ borderColor: "var(--adm-border)" }}>
              <p className="text-[12px] font-medium" style={{ color: "var(--adm-muted)" }}>
                Duplicates
              </p>
              <p
                className="text-[28px] font-bold tabular-nums leading-none mt-1"
                style={{ color: "var(--adm-warning)" }}
              >
                {result.duplicates}
              </p>
            </div>
            <div className="p-4" style={{ borderColor: "var(--adm-border)" }}>
              <p className="text-[12px] font-medium" style={{ color: "var(--adm-muted)" }}>
                Failed
              </p>
              <p
                className="text-[28px] font-bold tabular-nums leading-none mt-1"
                style={{ color: "var(--adm-danger)" }}
              >
                {result.failed}
              </p>
            </div>
          </div>

          <div
            className="px-5 py-3 space-y-2"
            style={{ borderTop: "1px solid var(--adm-border)" }}
          >
            <p className="text-[13px]" style={{ color: "var(--adm-muted)" }}>
              {result.note}
            </p>
            {result.errors.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead
                    className="text-[13px] font-semibold"
                    style={{
                      backgroundColor: "var(--adm-surface-muted)",
                      borderBottom: "1px solid var(--adm-border)",
                      color: "var(--adm-muted)",
                    }}
                  >
                    <tr className="h-9">
                      <th className="px-3 w-20 font-semibold">Row</th>
                      <th className="px-3 font-semibold">Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.errors.map((err, i) => (
                      <tr
                        key={i}
                        className="h-[44px]"
                        style={{ borderBottom: "1px solid var(--adm-border)" }}
                      >
                        <td
                          className="px-3 text-[13px] tabular-nums font-semibold"
                          style={{ color: "var(--adm-text)" }}
                        >
                          {err.row}
                        </td>
                        <td
                          className="px-3 text-[13px]"
                          style={{ color: "var(--adm-danger)" }}
                        >
                          {err.message}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
