import { useEffect, useState, type FormEvent } from "react";
import { apiRequest } from "../../services/api";
import { Card, ErrorBanner, Spinner } from "../../components/common/UI";
import { useToast } from "../../context/ToastContext";

export function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, unknown> | null>(null);
  const [subjDist, setSubjDist] = useState("");
  const [fmtDist, setFmtDist] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  useEffect(() => {
    apiRequest<Record<string, unknown>>("/admin/settings")
      .then((d) => {
        setSettings(d);
        setSubjDist(JSON.stringify(d.default_subject_distribution ?? {}, null, 2));
        setFmtDist(JSON.stringify(d.default_format_distribution ?? {}, null, 2));
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load settings."))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...settings,
        default_total_questions: Number(settings.default_total_questions),
        default_time_per_question_seconds: Number(settings.default_time_per_question_seconds),
        default_positive_marks: Number(settings.default_positive_marks),
        default_negative_marks: Number(settings.default_negative_marks),
        default_unanswered_marks: Number(settings.default_unanswered_marks),
        warning_seconds_orange: Number(settings.warning_seconds_orange),
        warning_seconds_red: Number(settings.warning_seconds_red),
        default_subject_distribution: JSON.parse(subjDist),
        default_format_distribution: JSON.parse(fmtDist),
      };
      const updated = await apiRequest<Record<string, unknown>>("/admin/settings", {
        method: "PATCH",
        body: payload,
      });
      setSettings(updated);
      showToast("Exam settings saved. Existing attempts remain unchanged.", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) return <Spinner label="Loading settings..." />;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Exam Settings</h1>
        <p className="text-sm text-slate-500">
          Global default pattern stored in D1. Changes apply only to new attempts.
        </p>
      </div>
      {error && <ErrorBanner message={error} />}
      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium mb-1">Total Questions</label>
              <input type="number" value={String(settings.default_total_questions ?? 90)} onChange={(e) => setSettings({ ...settings, default_total_questions: Number(e.target.value) })} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5" />
            </div>
            <div>
              <label className="block font-medium mb-1">Seconds / Question</label>
              <input type="number" value={String(settings.default_time_per_question_seconds ?? 25)} onChange={(e) => setSettings({ ...settings, default_time_per_question_seconds: Number(e.target.value) })} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5" />
            </div>
            <div>
              <label className="block font-medium mb-1">Positive Marks</label>
              <input type="number" step="0.05" value={String(settings.default_positive_marks ?? 1)} onChange={(e) => setSettings({ ...settings, default_positive_marks: Number(e.target.value) })} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5" />
            </div>
            <div>
              <label className="block font-medium mb-1">Negative Marks</label>
              <input type="number" step="0.05" value={String(settings.default_negative_marks ?? 0.25)} onChange={(e) => setSettings({ ...settings, default_negative_marks: Number(e.target.value) })} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5" />
            </div>
            <div>
              <label className="block font-medium mb-1">Orange Warning (sec)</label>
              <input type="number" value={String(settings.warning_seconds_orange ?? 10)} onChange={(e) => setSettings({ ...settings, warning_seconds_orange: Number(e.target.value) })} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5" />
            </div>
            <div>
              <label className="block font-medium mb-1">Red Critical (sec)</label>
              <input type="number" value={String(settings.warning_seconds_red ?? 5)} onChange={(e) => setSettings({ ...settings, warning_seconds_red: Number(e.target.value) })} className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1">Default Subject Distribution (JSON)</label>
              <textarea rows={7} value={subjDist} onChange={(e) => setSubjDist(e.target.value)} className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5" />
            </div>
            <div>
              <label className="block font-medium mb-1">Default Format Distribution (JSON)</label>
              <textarea rows={7} value={fmtDist} onChange={(e) => setFmtDist(e.target.value)} className="w-full font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5" />
            </div>
          </div>

          <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-60">
            {saving ? "Saving..." : "Save Global Settings"}
          </button>
        </form>
      </Card>
    </div>
  );
}
