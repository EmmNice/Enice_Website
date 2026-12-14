import type { ContentKind } from "../src/lib/cms/types";
import { CONTENT_KINDS } from "../src/lib/cms/types";
import { SITE_URL } from "../src/lib/site";
import { PAGE_SEO, canonicalUrl } from "../src/lib/seo";
import { resolveSeo, FALLBACK_SEO_DEFAULTS } from "../src/lib/cms/seo-resolve";
import { errorRef, type ApiRequest, type ApiResponse } from "./lib/http";
import { ensureMigrated, isDatabaseConfigured } from "./lib/db";
import {
  Router,
  buildContext,
  enumValue,
  intParam,
  notFound,
  resolveRequestPath,
  HttpError,
} from "./lib/router";
import { getContentBySlug, listContent, publishDueContent } from "./lib/repo/content";
import { publicContentPath as publicPath } from "./lib/search-discovery";
import { applyAboutPageCopyFix } from "./lib/repo/copy-fixes";
import {
  getPageByPath,
  getSettings,
  listPages,
  listSections,
  publishDuePages,
} from "./lib/repo/website";

let lastContentPublishAt = 0;
async function publishDueContentThrottled(): Promise<void> {
  const now = Date.now();
  if (now - lastContentPublishAt < 60_000) return;
  lastContentPublishAt = now;
  try {
    await publishDueContent();
  } catch (error) {
    console.error("[site] could not publish due content:", error);
  }
}

const CACHE_CONTENT = "public, max-age=0, s-maxage=15, stale-while-revalidate=30";
const CACHE_SETTINGS = "public, max-age=0, s-maxage=15, stale-while-revalidate=30";

const router = new Router<null>();

async function seoContext() {
  const settings = await getSettings();
  return { siteUrl: SITE_URL, defaults: settings.seo ?? FALLBACK_SEO_DEFAULTS };
}

function kindParam(value: string): ContentKind {
  return enumValue(value, CONTENT_KINDS, "Content type");
}

router.add("GET /bootstrap", async ({ res }) => {
  res.setHeader("Cache-Control", CACHE_SETTINGS);

  await applyAboutPageCopyFix();
  const [settings, sections] = await Promise.all([getSettings(), listSections()]);

  const visible = sections
    .filter((section) => section.visible && section.status === "published")
    .map((section) => ({
      key: section.key,
      type: section.type,
      label: section.label,
      group: section.group,
      fields: section.fields,
    }));

  const announcements = await listContent({
    kind: "announcement",
    status: "published",
    limit: 3,
    sort: "published",
  });

  const now = Date.now();
  const live = announcements.items.filter((item) => {
    const startsAt = item.extras.startsAt ? Date.parse(item.extras.startsAt) : null;
    const endsAt = item.extras.endsAt ? Date.parse(item.extras.endsAt) : null;
    if (startsAt && Number.isFinite(startsAt) && startsAt > now) return false;
    if (endsAt && Number.isFinite(endsAt) && endsAt < now) return false;
    return true;
  });

  return {
    header: settings.header,
    footer: settings.footer,
    design: settings.design,
    seoDefaults: settings.seo,
    announcementBarEnabled: settings.announcementBarEnabled,
    maintenanceNotice: settings.maintenanceNotice,
    sections: visible,
    announcements: live.map((item) => ({
      id: item.id,
      title: item.title,
      excerpt: item.excerpt,
      slug: item.slug,
      url: publicPath("announcement", item.slug),
      cta: item.extras.cta ?? null,
      coverImageUrl: item.coverImageUrl,
      publishedAt: item.publishedAt,
    })),
  };
});

router.add("GET /content/:kind", async ({ res, params, query }) => {
  res.setHeader("Cache-Control", CACHE_CONTENT);
  const kind = kindParam(params.kind);
  await publishDueContentThrottled();

  const { items, total } = await listContent({
    kind,
    status: "published",
    category: query.get("category") ?? undefined,
    tag: query.get("tag") ?? undefined,
    limit: intParam(query, "limit", 24, 100) || 24,
    offset: intParam(query, "offset", 0, 10_000),
    sort: "published",
  });

  return {
    items: items.map((item) => ({ ...item, url: publicPath(kind, item.slug) })),
    total,
    categories: [...new Set(items.map((item) => item.category).filter(Boolean))],
  };
});

router.add("GET /feed", async ({ res, query }) => {
  await publishDueContentThrottled();
  res.setHeader("Cache-Control", CACHE_CONTENT);
  const limit = intParam(query, "limit", 40, 100) || 40;

  const [news, updates, announcements] = await Promise.all([
    listContent({ kind: "news", status: "published", limit, sort: "published" }),
    listContent({ kind: "update", status: "published", limit, sort: "published" }),
    listContent({ kind: "announcement", status: "published", limit, sort: "published" }),
  ]);

  const entries = [...news.items, ...updates.items, ...announcements.items]
    .map((item) => ({
      id: item.id,
      kind: item.kind,
      title: item.title,
      excerpt: item.excerpt,
      slug: item.slug,
      url: publicPath(item.kind, item.slug),
      category: item.category,
      coverImageUrl: item.coverImageUrl,
      icon: item.extras.icon ?? null,
      cta: item.extras.cta ?? null,
      featured: item.extras.featured === true,
      publishedAt: item.publishedAt,
      readingMinutes: item.readingMinutes,
    }))
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return Date.parse(b.publishedAt ?? "") - Date.parse(a.publishedAt ?? "");
    })
    .slice(0, limit);

  return { entries, total: entries.length };
});

router.add("GET /content/:kind/:slug", async ({ res, params }) => {
  await publishDueContentThrottled();
  res.setHeader("Cache-Control", CACHE_CONTENT);
  const kind = kindParam(params.kind);

  const item = await getContentBySlug(kind, params.slug, true);
  if (!item) throw notFound("That article");

  const path = publicPath(kind, item.slug);
  const seo = resolveSeo(
    item.seo,
    { title: item.title, excerpt: item.excerpt, image: item.coverImageUrl, path },
    await seoContext(),
  );

  const related = await listContent({
    kind,
    status: "published",
    category: item.category ?? undefined,
    limit: 4,
    sort: "published",
  });

  return {
    item: { ...item, url: path },
    seo,
    related: related.items
      .filter((candidate) => candidate.id !== item.id)
      .slice(0, 3)
      .map((candidate) => ({ ...candidate, url: publicPath(kind, candidate.slug) })),
  };
});

router.add("GET /page", async ({ res, query }) => {
  res.setHeader("Cache-Control", CACHE_SETTINGS);
  await publishDuePages();

  const path = query.get("path") ?? "/";
  const page = await getPageByPath(path, true);
  if (!page) throw notFound("That page");

  const seo = resolveSeo(
    page.seo,
    { title: page.title, excerpt: page.summary, path: page.path },
    await seoContext(),
  );

  return {
    page: {
      path: page.path,
      title: page.title,
      summary: page.summary,
      sections: page.sections.filter((section) => section.visible),
      publishedAt: page.publishedAt,
      updatedAt: page.updatedAt,
    },
    seo,
  };
});

function staticEntries(): { url: string; lastmod?: string }[] {
  return Object.entries(PAGE_SEO)
    .filter(([, seo]) => !seo.robots?.includes("noindex"))
    .map(([path]) => ({ url: canonicalUrl(path) }));
}

function staticSitemap(): string {
  return renderSitemap(staticEntries());
}

function renderSitemap(entries: { url: string; lastmod?: string }[]): string {
  const seen = new Set<string>();
  const unique = entries.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...unique.map((entry) => {
      const lastmod = entry.lastmod ? `    <lastmod>${entry.lastmod.slice(0, 10)}</lastmod>\n` : "";
      return `  <url>\n    <loc>${escapeXml(entry.url)}</loc>\n${lastmod}  </url>`;
    }),
    "</urlset>",
    "",
  ].join("\n");
}

async function buildSitemap(): Promise<string> {
  const entries = staticEntries();

  if (isDatabaseConfigured()) {
    try {
      await ensureMigrated();
      await publishDuePages();
      const [content, pages, settings] = await Promise.all([
        Promise.all(
          (["blog", "news", "announcement"] as const).map((kind) =>
            listContent({ kind, status: "published", limit: 500, sort: "published" }),
          ),
        ),
        listPages(),
        getSettings(),
      ]);

      const context = { siteUrl: SITE_URL, defaults: settings.seo };

      for (const item of content.flatMap((result) => result.items)) {
        const path = publicPath(item.kind, item.slug);
        const seo = resolveSeo(
          item.seo,
          { title: item.title, excerpt: item.excerpt, image: item.coverImageUrl, path },
          context,
        );
        if (!seo.index) continue;
        entries.push({
          url: canonicalUrl(path),
          lastmod: item.updatedAt ?? item.publishedAt ?? undefined,
        });
      }

      for (const page of pages) {
        if (page.status !== "published" || page.systemRoute) continue;
        const seo = resolveSeo(
          page.seo,
          { title: page.title, excerpt: page.summary, path: page.path },
          context,
        );
        if (!seo.index) continue;
        entries.push({ url: canonicalUrl(page.path), lastmod: page.updatedAt ?? undefined });
      }
    } catch (error) {
      console.error("[api/site] sitemap content omitted:", error);
    }
  }

  return renderSitemap(entries);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

interface RssEntry {
  id: string;
  kind: ContentKind;
  title: string;
  description: string;
  path: string;
  category: string | null;
  publishedAt: string | null;
  updatedAt: string;
}

function renderRssFeed(entries: readonly RssEntry[]): string {
  const newest = entries[0]?.updatedAt ?? entries[0]?.publishedAt;
  const lastBuildDate = newest
    ? `    <lastBuildDate>${escapeXml(new Date(newest).toUTCString())}</lastBuildDate>`
    : null;

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>ENICE Group updates</title>",
    `    <link>${SITE_URL}/news/</link>`,
    "    <description>News, announcements, product updates, and articles from ENICE Group.</description>",
    "    <language>en</language>",
    `    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />`,
    ...(lastBuildDate ? [lastBuildDate] : []),
    ...entries.map((entry) => {
      const url = canonicalUrl(entry.path);
      const published = entry.publishedAt ?? entry.updatedAt;
      const guid =
        entry.kind === "update"
          ? `<guid isPermaLink="false">enice:${entry.kind}:${escapeXml(entry.id)}</guid>`
          : `<guid isPermaLink="true">${escapeXml(url)}</guid>`;
      const category = entry.category
        ? `\n      <category>${escapeXml(entry.category)}</category>`
        : "";

      return [
        "    <item>",
        `      <title>${escapeXml(entry.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      ${guid}`,
        `      <description>${escapeXml(entry.description)}</description>`,
        `      <pubDate>${escapeXml(new Date(published).toUTCString())}</pubDate>${category}`,
        "    </item>",
      ].join("\n");
    }),
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

async function buildRssFeed(): Promise<string> {
  if (!isDatabaseConfigured()) return renderRssFeed([]);

  await ensureMigrated();
  const [collections, settings] = await Promise.all([
    Promise.all(
      CONTENT_KINDS.map((kind) =>
        listContent({ kind, status: "published", limit: 50, sort: "published" }),
      ),
    ),
    getSettings(),
  ]);
  const context = { siteUrl: SITE_URL, defaults: settings.seo };

  const entries = collections
    .flatMap((collection) => collection.items)
    .filter((item) => {
      const path = publicPath(item.kind, item.slug);
      return resolveSeo(
        item.seo,
        { title: item.title, excerpt: item.excerpt, image: item.coverImageUrl, path },
        context,
      ).index;
    })
    .map<RssEntry>((item) => ({
      id: item.id,
      kind: item.kind,
      title: item.title,
      description: item.excerpt,
      path: publicPath(item.kind, item.slug),
      category: item.category,
      publishedAt: item.publishedAt,
      updatedAt: item.updatedAt,
    }))
    .sort(
      (a, b) => Date.parse(b.publishedAt ?? b.updatedAt) - Date.parse(a.publishedAt ?? a.updatedAt),
    )
    .slice(0, 100);

  return renderRssFeed(entries);
}

router.add("GET /urls", async ({ res }) => {
  res.setHeader("Cache-Control", CACHE_SETTINGS);

  const [blog, news, announcements, pagesSettings] = await Promise.all([
    listContent({ kind: "blog", status: "published", limit: 200, sort: "published" }),
    listContent({ kind: "news", status: "published", limit: 200, sort: "published" }),
    listContent({ kind: "announcement", status: "published", limit: 200, sort: "published" }),
    getSettings(),
  ]);

  const context = { siteUrl: SITE_URL, defaults: pagesSettings.seo };

  const entries = [...blog.items, ...news.items, ...announcements.items].map((item) => {
    const path = publicPath(item.kind, item.slug);
    const seo = resolveSeo(
      item.seo,
      { title: item.title, excerpt: item.excerpt, image: item.coverImageUrl, path },
      context,
    );
    return {
      path,
      kind: item.kind,
      title: item.title,
      excerpt: item.excerpt,
      image: seo.ogImage,
      seoTitle: seo.title,
      seoDescription: seo.description,
      index: seo.index,
      publishedAt: item.publishedAt,
      updatedAt: item.updatedAt,
    };
  });

  return { urls: entries };
});

function degradedPayload(path: string): Record<string, unknown> {
  const base = { degraded: true };
  if (path === "/bootstrap") {
    return { ...base, header: null, footer: null, design: null, sections: [], announcements: [] };
  }
  if (path === "/feed") return { ...base, entries: [], total: 0 };
  if (path === "/urls") return { ...base, urls: [] };
  if (path.startsWith("/content")) return { ...base, items: [], total: 0, categories: [] };
  return base;
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const ref = errorRef("SITE");
  const { path, query } = resolveRequestPath(req, "/api/site");
  const method = (req.method ?? "GET").toUpperCase();

  if (method !== "GET" && method !== "HEAD") {
    res.setHeader("Cache-Control", "no-store");
    res.status(405).json({ ok: false, error: "This endpoint is read-only." });
    return;
  }

  if (path === "/sitemap") {
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", CACHE_CONTENT);
    let body: string;
    try {
      body = await buildSitemap();
    } catch (error) {
      console.error(`[api/site:${ref}] sitemap fell back to static routes:`, error);
      body = staticSitemap();
    }
    res.status(200).end(body);
    return;
  }

  if (path === "/rss") {
    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    res.setHeader("Cache-Control", CACHE_CONTENT);
    let body: string;
    try {
      body = await buildRssFeed();
    } catch (error) {
      console.error(`[api/site:${ref}] RSS feed fell back to an empty channel:`, error);
      body = renderRssFeed([]);
    }
    res.status(200).end(body);
    return;
  }

  try {
    if (!isDatabaseConfigured()) {
      res.setHeader("Cache-Control", "public, max-age=0, s-maxage=30");
      res.status(200).json({ ok: true, ...degradedPayload(path) });
      return;
    }

    await ensureMigrated();

    const matched = router.match(method, path);
    if (matched === null || matched === "method_mismatch") {
      res.setHeader("Cache-Control", "no-store");
      res.status(404).json({ ok: false, error: `No such endpoint: ${method} ${path}` });
      return;
    }

    const context = buildContext(req, res, path, query, matched.params, null);
    const payload = await matched.handler(context);

    if (!res.headersSent) res.status(200).json({ ok: true, ...(payload as object) });
  } catch (error) {
    if (res.headersSent) return;

    if (error instanceof HttpError) {
      res.setHeader("Cache-Control", "no-store");
      res.status(error.statusCode).json({ ok: false, error: error.message, code: error.code });
      return;
    }

    console.error(`[api/site:${ref}] falling back to a degraded response:`, error);
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=15");
    res.status(200).json({ ok: true, ...degradedPayload(path), ref });
  }
}
