import type { ActivityAction, ActivityEntry } from "../../src/lib/cms/types";
import type { AdminIdentity } from "./auth";
import { db, isoOrNull, json, newId } from "./db";
import { clientIp, type ApiRequest } from "./http";

export interface AuditTarget {
  entityType?: string;
  entityId?: string;
  entityLabel?: string;
  metadata?: Record<string, unknown>;
  outcome?: "success" | "failure";
}

export async function recordActivity(
  req: ApiRequest,
  actor: AdminIdentity | { id?: string; email?: string; name?: string } | null,
  action: ActivityAction,
  target: AuditTarget = {},
): Promise<void> {
  try {
    await db()`
      INSERT INTO activity_log (
        id, actor_id, actor_email, actor_name, action,
        entity_type, entity_id, entity_label, outcome, ip_address, metadata
      ) VALUES (
        ${newId()}, ${actor?.id ?? null}, ${actor?.email ?? null}, ${actor?.name ?? null},
        ${action}, ${target.entityType ?? null}, ${target.entityId ?? null},
        ${target.entityLabel ?? null}, ${target.outcome ?? "success"},
        ${clientIp(req)}, ${json(target.metadata ?? {})}
      )
    `;
  } catch (error) {
    console.error(`[cms] failed to record activity "${action}":`, error);
  }
}

interface ActivityRow {
  id: string;
  actor_email: string | null;
  actor_name: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  entity_label: string | null;
  outcome: string;
  ip_address: string | null;
  metadata: Record<string, unknown> | null;
  created_at: Date;
}

function toEntry(row: ActivityRow): ActivityEntry {
  return {
    id: row.id,
    actorEmail: row.actor_email,
    actorName: row.actor_name,
    action: row.action as ActivityAction,
    entityType: row.entity_type,
    entityId: row.entity_id,
    entityLabel: row.entity_label,
    outcome: row.outcome === "failure" ? "failure" : "success",
    ipAddress: row.ip_address,
    metadata: row.metadata ?? {},
    createdAt: isoOrNull(row.created_at) ?? new Date().toISOString(),
  };
}

export interface ActivityQuery {
  limit?: number;
  offset?: number;
  action?: string;
  actorEmail?: string;
  entityId?: string;
  search?: string;
}

export async function listActivity(
  query: ActivityQuery = {},
): Promise<{ entries: ActivityEntry[]; total: number }> {
  const sql = db();
  const limit = Math.min(Math.max(query.limit ?? 50, 1), 200);
  const offset = Math.max(query.offset ?? 0, 0);
  const search = query.search?.trim();

  const filters = [
    query.action ? sql`AND action = ${query.action}` : sql``,
    query.actorEmail ? sql`AND actor_email = ${query.actorEmail}` : sql``,
    query.entityId ? sql`AND entity_id = ${query.entityId}` : sql``,
    search
      ? sql`AND (
            actor_email ILIKE ${`%${search}%`}
            OR entity_label ILIKE ${`%${search}%`}
            OR action ILIKE ${`%${search}%`}
          )`
      : sql``,
  ];

  const rows = await sql<ActivityRow[]>`
    SELECT id, actor_email, actor_name, action, entity_type, entity_id, entity_label,
           outcome, ip_address, metadata, created_at
    FROM activity_log
    WHERE true ${filters[0]} ${filters[1]} ${filters[2]} ${filters[3]}
    ORDER BY created_at DESC
    LIMIT ${limit} OFFSET ${offset}
  `;

  const counted = await sql<{ count: string }[]>`
    SELECT count(*)::text AS count
    FROM activity_log
    WHERE true ${filters[0]} ${filters[1]} ${filters[2]} ${filters[3]}
  `;

  return { entries: rows.map(toEntry), total: Number(counted[0]?.count ?? "0") };
}

export async function recentActivity(limit = 8): Promise<ActivityEntry[]> {
  const { entries } = await listActivity({ limit });
  return entries;
}

export async function activityForEntity(entityId: string, limit = 20): Promise<ActivityEntry[]> {
  const { entries } = await listActivity({ entityId, limit });
  return entries;
}
