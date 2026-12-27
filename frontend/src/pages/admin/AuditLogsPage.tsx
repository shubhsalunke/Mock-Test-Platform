import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import { Badge, Card, EmptyState, ErrorBanner, Pagination, Spinner } from "../../components/common/UI";
import { formatDateEn } from "../../utils/format";
import type { PaginationInfo } from "../../types";

interface AuditLogRow {
  id: number;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export function AuditLogsPage() {
  const [items, setItems] = useState<AuditLogRow[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const d = await apiRequest<{ items: AuditLogRow[]; pagination: PaginationInfo }>(
        `/admin/audit-logs?page=${page}&limit=25`,
      );
      setItems(d.items);
      setPagination(d.pagination);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load audit logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(1);
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <p className="text-sm text-slate-500">Immutable record of administrative actions (never logs passwords or tokens).</p>
      </div>
      {error && <ErrorBanner message={error} onRetry={() => load(pagination.page)} />}
      {loading ? (
        <Spinner label="Loading audit logs..." />
      ) : items.length === 0 ? (
        <EmptyState title="No audit logs yet." />
      ) : (
        <Card className="p-3 sm:p-4 overflow-hidden">
          <div className="flex flex-col gap-3 md:hidden">
            {items.map((log) => (
              <div key={log.id} className="w-full min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1.5 text-xs overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="blue">{log.action}</Badge>
                  <span className="text-[11px] text-slate-400">{formatDateEn(log.created_at)}</span>
                </div>
                <p className="font-medium text-slate-700 dark:text-slate-200">{log.actor_email}</p>
                <p className="text-slate-500">{log.entity_type}{log.entity_id ? ` #${log.entity_id}` : ""}</p>
                <p className="font-mono text-[10px] text-slate-400 break-all">{JSON.stringify(log.details)}</p>
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3">Action</th>
                <th className="py-2 pr-3">Actor</th>
                <th className="py-2 px-2">Entity</th>
                <th className="py-2 px-2">Details</th>
                <th className="py-2 pl-2">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 pr-3"><Badge tone="blue">{log.action}</Badge></td>
                  <td className="py-2.5 pr-3">{log.actor_email}</td>
                  <td className="py-2.5 px-2">{log.entity_type}{log.entity_id ? ` #${log.entity_id}` : ""}</td>
                  <td className="py-2.5 px-2 font-mono text-[11px] text-slate-500 max-w-xs truncate">
                    {JSON.stringify(log.details)}
                  </td>
                  <td className="py-2.5 pl-2 text-slate-500">{formatDateEn(log.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onChange={(p) => void load(p)}
          />
        </Card>
      )}
    </div>
  );
}
