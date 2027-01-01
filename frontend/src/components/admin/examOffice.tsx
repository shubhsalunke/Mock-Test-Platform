import type { ReactNode } from "react";
import { AlertCircle, RefreshCw, X } from "lucide-react";

const ACTION_LABELS: Record<string, string> = {
  admin_initialized: "Admin account created",
  admin_login: "Admin signed in",
  user_login: "User signed in",
  user_logout: "User signed out",
  user_registered: "Student registered",
  password_changed: "Password changed",
  question_created: "Question added",
  question_updated: "Question updated",
  question_archived: "Question archived",
  question_verified: "Question verified",
  question_published: "Question published",
  question_bulk_verify: "Questions bulk verified",
  question_bulk_publish: "Questions bulk published",
  question_bulk_unpublish: "Questions bulk unpublished",
  question_bulk_archive: "Questions bulk archived",
  questions_imported: "Questions imported",
  subject_created: "Subject created",
  subject_updated: "Subject updated",
  subject_archived: "Subject archived",
  topic_created: "Topic created",
  topic_updated: "Topic updated",
  topic_archived: "Topic archived",
  exam_created: "Mock test created",
  exam_updated: "Mock test updated",
  student_blocked: "Student blocked",
  student_unblocked: "Student unblocked",
  settings_updated: "Exam settings updated",
};

const ACTOR_LABELS: Record<string, string> = {
  "cli:initialize-admin": "System setup",
  "cli:import-questions": "Bulk import CLI",
  system: "System",
};

/** Display-only formatter: never alters stored audit data. */
export function formatAuditAction(action: string): string {
  const exact = ACTION_LABELS[action];
  if (exact) return exact;
  const cleaned = action.replace(/[:_-]+/g, " ").trim();
  if (!cleaned) return "Activity";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
}

/** Display-only formatter: never alters stored audit data. */
export function formatAuditActor(actor: string): string {
  const exact = ACTOR_LABELS[actor];
  if (exact) return exact;
  if (actor.startsWith("cli:")) {
    const rest = actor.slice(4).replace(/[:_-]+/g, " ").trim();
    return rest ? `System (${rest})` : "System setup";
  }
  return actor;
}

export function AdmPageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h1
            className="text-[24px] font-bold leading-tight tracking-tight"
            style={{ color: "var(--adm-text)" }}
          >
            {title}
          </h1>
          {subtitle && (
            <span className="text-[14px]" style={{ color: "var(--adm-muted)" }}>
              {subtitle}
            </span>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full sm:shrink-0">{actions}</div>
      )}
    </div>
  );
}

export function AdmBadge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "primary" | "success" | "warning" | "danger" | "neutral";
}) {
  const styles: Record<string, { bg: string; color: string; border?: string }> = {
    primary: { bg: "var(--adm-primary-soft)", color: "var(--adm-primary)" },
    success: { bg: "var(--adm-success-soft)", color: "var(--adm-success)" },
    warning: { bg: "var(--adm-warning-soft)", color: "var(--adm-warning)" },
    danger: { bg: "var(--adm-danger-soft)", color: "var(--adm-danger)" },
    neutral: {
      bg: "var(--adm-surface-muted)",
      color: "var(--adm-muted)",
    },
  };
  const s = styles[tone];
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-[4px] text-[12px] font-semibold whitespace-nowrap"
      style={{ backgroundColor: s.bg, color: s.color }}
    >
      {children}
    </span>
  );
}

export function AdmLoadingBlock({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="adm-surface p-6 space-y-3" aria-busy="true" aria-label={label}>
      <div
        className="h-5 w-48 rounded-[4px] animate-pulse"
        style={{ backgroundColor: "var(--adm-surface-muted)" }}
      />
      <div
        className="h-11 w-full rounded-[4px] animate-pulse"
        style={{ backgroundColor: "var(--adm-surface-muted)" }}
      />
      <div
        className="h-11 w-full rounded-[4px] animate-pulse"
        style={{ backgroundColor: "var(--adm-surface-muted)" }}
      />
      <div
        className="h-11 w-5/6 rounded-[4px] animate-pulse"
        style={{ backgroundColor: "var(--adm-surface-muted)" }}
      />
    </div>
  );
}

export function AdmErrorBlock({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="adm-surface px-4 py-3.5 flex flex-wrap items-center justify-between gap-3"
      style={{ borderColor: "var(--adm-danger)" }}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <AlertCircle
          className="w-4 h-4 shrink-0"
          style={{ color: "var(--adm-danger)" }}
        />
        <span className="text-[14px]" style={{ color: "var(--adm-text)" }}>
          {message}
        </span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="adm-btn-secondary adm-focus !h-8 !px-3 !text-[13px]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}

export function AdmEmptyBlock({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div
      className="adm-surface py-12 px-4 text-center"
      style={{ borderStyle: "dashed" }}
    >
      <p className="text-[15px] font-semibold" style={{ color: "var(--adm-text)" }}>
        {title}
      </p>
      {description && (
        <p className="text-[13px] mt-1" style={{ color: "var(--adm-muted)" }}>
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function AdmModal({
  open,
  title,
  subtitle,
  maxWidth = "max-w-2xl",
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidth} max-h-[90dvh] flex flex-col rounded-[8px] overflow-hidden`}
        style={{
          backgroundColor: "var(--adm-surface)",
          border: "1px solid var(--adm-border)",
        }}
      >
        <div
          className="flex items-start justify-between gap-3 px-5 py-3.5 shrink-0"
          style={{ borderBottom: "1px solid var(--adm-border)" }}
        >
          <div className="min-w-0">
            <h2
              className="text-[18px] font-bold leading-tight"
              style={{ color: "var(--adm-text)" }}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-[13px] mt-0.5" style={{ color: "var(--adm-muted)" }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="adm-focus h-8 w-8 inline-flex items-center justify-center rounded-[6px] hover:bg-[var(--adm-surface-muted)] shrink-0"
            style={{ color: "var(--adm-muted)" }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-4">
          {children}
        </div>

        {footer && (
          <div
            className="flex flex-wrap items-center justify-end gap-2 px-5 py-3 shrink-0"
            style={{
              backgroundColor: "var(--adm-surface-muted)",
              borderTop: "1px solid var(--adm-border)",
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function AdmConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = true,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md rounded-[8px] p-5 space-y-3"
        style={{
          backgroundColor: "var(--adm-surface)",
          border: "1px solid var(--adm-border)",
        }}
      >
        <h3 className="text-[17px] font-bold" style={{ color: "var(--adm-text)" }}>
          {title}
        </h3>
        <p className="text-[14px] leading-relaxed" style={{ color: "var(--adm-muted)" }}>
          {message}
        </p>
        <div className="pt-2 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="adm-btn-secondary adm-focus"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="adm-focus h-9 px-3.5 rounded-[6px] text-[14px] font-semibold text-white disabled:opacity-60"
            style={{
              backgroundColor: danger ? "#b42318" : "var(--adm-primary)",
            }}
          >
            {busy ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export const admFieldStyle = {
  backgroundColor: "var(--adm-surface)",
  border: "1px solid var(--adm-border)",
  color: "var(--adm-text)",
} as const;

export const admFilterFieldStyle = {
  backgroundColor: "var(--adm-bg)",
  border: "1px solid var(--adm-border)",
  color: "var(--adm-text)",
} as const;

export const admInputCls = "adm-focus w-full h-9 px-3 rounded-[6px] text-[14px]";
export const admSelectCls = "adm-focus w-full h-9 px-2.5 rounded-[6px] text-[14px]";
export const admTextareaCls = "adm-focus w-full p-2.5 rounded-[6px] text-[14px] leading-relaxed";
export const admIconBtnCls =
  "adm-focus h-8 w-8 inline-flex items-center justify-center rounded-[6px] transition-colors hover:bg-[var(--adm-surface-muted)]";
