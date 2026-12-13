import type { ContentKind, DashboardSnapshot, SearchHit } from "../../../src/lib/cms/types";
import { CONTENT_KIND_META, CONTENT_KINDS } from "../../../src/lib/cms/types";
import { isDatabaseConfigured, db } from "../db";
import { recentActivity } from "../audit";
import { contentCounts, lastPublishedAt, listContent, publishDueContent } from "./content";
import { knowledgeStats } from "./knowledge";

export async function dashboardSnapshot(): Promise<DashboardSnapshot> {
  await publishDueContent();

  const [
    counts,
    recentContent,
    recentAnnouncements,
    recentUpdates,
    upcoming,
    activity,
    knowledge,
    published,
  ] = await Promise.all([
    contentCounts(),
    listContent({ limit: 6, sort: "recent" }),
    listContent({ kind: "announcement", limit: 4, sort: "recent" }),
    listContent({ kind: "update", limit: 5, sort: "recent" }),
    listContent({ status: "scheduled", limit: 5, sort: "recent" }),
    recentActivity(10),
    knowledgeStats(),
    lastPublishedAt(),
  ]);

  const totalFor = (status: string) =>
    counts.filter((row) => row.status === status).reduce((sum, row) => sum + row.count, 0);

  const byKind = Object.fromEntries(
    CONTENT_KINDS.map((kind) => [
      kind,
      {
        published: counts.find((r) => r.kind === kind && r.status === "published")?.count ?? 0,
        drafts: counts.find((r) => r.kind === kind && r.status === "draft")?.count ?? 0,
        scheduled: counts.find((r) => r.kind === kind && r.status === "scheduled")?.count ?? 0,
      },
    ]),
  ) as DashboardSnapshot["byKind"];

  return {
    counts: {
      published: totalFor("published"),
      drafts: totalFor("draft"),
      scheduled: totalFor("scheduled"),
      archived: totalFor("archived"),
      knowledge: knowledge.active,
    },
    byKind,
    recentContent: recentContent.items,
    recentAnnouncements: recentAnnouncements.items,
    recentUpdates: recentUpdates.items,
    upcoming: upcoming.items,
    activity,
    site: {
      apiHealthy: true,
      databaseConfigured: isDatabaseConfigured(),
      lastPublishedAt: published,
    },
  };
}

export async function globalSearch(rawQuery: string, limit = 30): Promise<SearchHit[]> {
  const query = rawQuery.trim();
  if (query.length < 2) return [];

  const sql = db();
  const like = `%${query}%`;
  const perArea = Math.max(6, Math.ceil(limit / 2));

  const [content, knowledge] = await Promise.all([
    sql<
      {
        id: string;
        kind: string;
        title: string;
        slug: string;
        excerpt: string;
        status: string;
        updated_at: Date;
        exact: boolean;
      }[]
    >`
      SELECT id, kind, title, slug, excerpt, status, updated_at,
             (title ILIKE ${like}) AS exact
      FROM content_items
      WHERE title ILIKE ${like}
         OR slug ILIKE ${like}
         OR to_tsvector('english', search_text) @@ websearch_to_tsquery('english', ${query})
      ORDER BY exact DESC, updated_at DESC
      LIMIT ${perArea}
    `,
    sql<{ id: string; title: string; tags: string[]; updated_at: Date }[]>`
      SELECT id, title, tags, updated_at FROM knowledge_entries
      WHERE title ILIKE ${like} OR body ILIKE ${like}
      ORDER BY updated_at DESC LIMIT ${perArea}
    `,
  ]);

  const hits: SearchHit[] = [
    ...content.map((row) => {
      const kind = row.kind as ContentKind;
      const meta = CONTENT_KIND_META[kind];
      return {
        id: row.id,
        type: "content" as const,
        kind: meta?.singular ?? row.kind,
        title: row.title || "(untitled)",
        subtitle: row.excerpt || `/${row.slug}`,
        status: row.status as SearchHit["status"],
        href: `${meta?.route ?? "/admin/content/blog"}/${row.id}`,
        updatedAt: row.updated_at.toISOString(),
      };
    }),
    ...knowledge.map((row) => ({
      id: row.id,
      type: "knowledge" as const,
      kind: "Knowledge",
      title: row.title || "(untitled)",
      subtitle: row.tags?.length ? row.tags.join(" · ") : "Assistant knowledge",
      status: null,
      href: "/admin/knowledge",
      updatedAt: row.updated_at.toISOString(),
    })),
  ];

  return hits.slice(0, limit);
}
