export interface AuditEntry {
  actorUserId?: number | null;
  actorEmail?: string;
  action: string;
  entityType: string;
  entityId?: string | number | null;
  details?: Record<string, unknown>;
  ipHash?: string | null;
}

export async function writeAuditLog(
  db: D1Database,
  entry: AuditEntry,
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO audit_logs (actor_user_id, actor_email, action, entity_type, entity_id, details_json, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      entry.actorUserId ?? null,
      entry.actorEmail ?? "system",
      entry.action,
      entry.entityType,
      entry.entityId !== undefined && entry.entityId !== null
        ? String(entry.entityId)
        : null,
      JSON.stringify(entry.details ?? {}),
      entry.ipHash ?? null,
    )
    .run();
}
