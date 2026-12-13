import type {
  ContentItem,
  ContentKind,
  ContentSummary,
  DesignSettings,
  FooterSettings,
  HeaderSettings,
  PageSection,
  ResolvedSeo,
  SectionType,
  SeoDefaults,
} from "./types";

const BASE = "/api/site";

const REQUEST_TIMEOUT_MS = 10_000;

async function get<T>(path: string, fallback: T): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${BASE}${path}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return fallback;

    const body = (await response.json()) as { ok?: boolean } & T;
    if (body?.ok !== true) return fallback;
    return body;
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

export interface PublicSection {
  key: string;
  type: SectionType;
  label: string;
  group: string;
  fields: Record<string, unknown>;
}

export interface PublicAnnouncement {
  id: string;
  title: string;
  excerpt: string;
  slug: string;
  url: string;
  cta: { label: string; url: string } | null;
  coverImageUrl: string | null;
  publishedAt: string | null;
}

export interface SiteBootstrap {
  header: HeaderSettings | null;
  footer: FooterSettings | null;
  design: DesignSettings | null;
  seoDefaults?: SeoDefaults;
  announcementBarEnabled?: boolean;
  maintenanceNotice?: string;
  sections: PublicSection[];
  announcements: PublicAnnouncement[];
  degraded?: boolean;
}

const EMPTY_BOOTSTRAP: SiteBootstrap = {
  header: null,
  footer: null,
  design: null,
  sections: [],
  announcements: [],
  degraded: true,
};

export function fetchBootstrap(): Promise<SiteBootstrap> {
  return get<SiteBootstrap>("/bootstrap", EMPTY_BOOTSTRAP);
}

export function sectionFields(
  bootstrap: SiteBootstrap | null,
  key: string,
): Record<string, unknown> | null {
  return bootstrap?.sections.find((section) => section.key === key)?.fields ?? null;
}

export function sectionText(
  bootstrap: SiteBootstrap | null,
  key: string,
  field: string,
  fallback: string,
): string {
  const value = sectionFields(bootstrap, key)?.[field];
  return typeof value === "string" && value.trim() ? value : fallback;
}

export interface PublicSummary extends ContentSummary {
  url: string;
}

export interface ContentList {
  items: PublicSummary[];
  total: number;
  categories: string[];
  degraded?: boolean;
}

const EMPTY_LIST: ContentList = { items: [], total: 0, categories: [], degraded: true };

export function fetchContentList(
  kind: ContentKind,
  options: { limit?: number; offset?: number; category?: string; tag?: string } = {},
): Promise<ContentList> {
  const query = new URLSearchParams();
  if (options.limit) query.set("limit", String(options.limit));
  if (options.offset) query.set("offset", String(options.offset));
  if (options.category) query.set("category", options.category);
  if (options.tag) query.set("tag", options.tag);

  const suffix = query.toString() ? `?${query}` : "";
  return get<ContentList>(`/content/${kind}${suffix}`, EMPTY_LIST);
}

export interface FeedEntry {
  id: string;
  kind: ContentKind;
  title: string;
  excerpt: string;
  slug: string;
  url: string;
  category: string | null;
  coverImageUrl: string | null;
  icon: string | null;
  cta: { label: string; url: string } | null;
  featured: boolean;
  publishedAt: string | null;
  readingMinutes: number;
}

export interface FeedResult {
  entries: FeedEntry[];
  total: number;
  degraded?: boolean;
}

export function fetchFeed(limit = 40): Promise<FeedResult> {
  return get<FeedResult>(`/feed?limit=${limit}`, { entries: [], total: 0, degraded: true });
}

export interface PublicArticle {
  item: ContentItem & { url: string };
  seo: ResolvedSeo;
  related: PublicSummary[];
}

export async function fetchArticle(kind: ContentKind, slug: string): Promise<PublicArticle | null> {
  const result = await get<PublicArticle | null>(
    `/content/${kind}/${encodeURIComponent(slug)}`,
    null,
  );
  return result && "item" in result ? result : null;
}

export interface PublicPage {
  page: {
    path: string;
    title: string;
    summary: string;
    sections: PageSection[];
    publishedAt: string | null;
    updatedAt: string;
  };
  seo: ResolvedSeo;
}

export async function fetchPage(path: string): Promise<PublicPage | null> {
  const result = await get<PublicPage | null>(`/page?path=${encodeURIComponent(path)}`, null);
  return result && "page" in result ? result : null;
}

export function formatPublishedDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" });
}

export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86_400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 2_592_000) return `${Math.floor(seconds / 86_400)}d ago`;
  return formatShortDate(iso);
}

const BADGE_NEUTRAL = "border-border bg-surface-1 text-bone-strong";
const BADGE_ACCENT = "border-electric/25 bg-electric/[0.08] text-electric";
const BADGE_POSITIVE = "border-positive/25 bg-positive/[0.08] text-positive";

export const CATEGORY_BADGE: Record<string, string> = {
  BLOG: BADGE_NEUTRAL,
  ANNOUNCEMENT: BADGE_ACCENT,
  NEW: BADGE_POSITIVE,
  UPDATE: BADGE_ACCENT,
  PARTNERSHIP: BADGE_NEUTRAL,
  MILESTONE: BADGE_NEUTRAL,
  NEWS: BADGE_NEUTRAL,
  PRODUCT: BADGE_NEUTRAL,
  SERVICE: BADGE_NEUTRAL,
  COMPANY: BADGE_NEUTRAL,
  LAUNCH: BADGE_ACCENT,
};

export function categoryBadgeClasses(category: string | null | undefined): string {
  if (!category) return BADGE_NEUTRAL;
  return CATEGORY_BADGE[category.toUpperCase()] ?? BADGE_NEUTRAL;
}
