import type { ResolvedSeo, SeoDefaults, SeoFields } from "./types";

const MAX_TITLE_LENGTH = 60;
const MAX_DESCRIPTION_LENGTH = 160;

export interface SeoSource {
  title: string;
  excerpt?: string;
  image?: string | null;
  path: string;
}

export interface SeoContext {
  siteUrl: string;
  defaults: SeoDefaults;
}

function truncate(value: string, maxLength: number): string {
  const collapsed = value.replace(/\s+/g, " ").trim();
  if (collapsed.length <= maxLength) return collapsed;

  const window = collapsed.slice(0, maxLength - 1);
  const lastSpace = window.lastIndexOf(" ");
  return `${(lastSpace > maxLength * 0.6 ? window.slice(0, lastSpace) : window).trimEnd()}…`;
}

export function absoluteUrl(siteUrl: string, path: string): string {
  const origin = siteUrl.replace(/\/+$/, "");
  if (/^https?:\/\//i.test(path)) return path;
  return `${origin}/${path.replace(/^\/+/, "")}`;
}

export function resolveSeo(
  fields: SeoFields | null | undefined,
  source: SeoSource,
  context: SeoContext,
): ResolvedSeo {
  const seo = fields ?? {};
  const { defaults, siteUrl } = context;

  const baseTitle = seo.title?.trim() || source.title.trim();
  const suffix = defaults.titleSuffix?.trim() ?? "";
  const withSuffix =
    suffix && !baseTitle.toLowerCase().includes(suffix.toLowerCase().replace(/^[\s|·—-]+/, ""))
      ? `${baseTitle}${suffix.startsWith(" ") ? suffix : ` ${suffix}`}`
      : baseTitle;

  const title = truncate(withSuffix, MAX_TITLE_LENGTH + suffix.length);
  const description = truncate(
    seo.description?.trim() || source.excerpt?.trim() || defaults.defaultDescription,
    MAX_DESCRIPTION_LENGTH,
  );

  const image = seo.ogImage?.trim() || source.image || defaults.defaultOgImage;

  return {
    title,
    description,
    canonicalUrl: seo.canonicalUrl?.trim() || absoluteUrl(siteUrl, source.path),
    ogTitle: seo.ogTitle?.trim() || title,
    ogDescription: seo.ogDescription?.trim() || description,
    ogImage: absoluteUrl(siteUrl, image),
    index: defaults.indexSite === false ? false : seo.index !== false,
  };
}

export function robotsValue(seo: ResolvedSeo, extra = ""): string {
  const base = seo.index ? "index, follow" : "noindex, nofollow";
  return extra.trim() ? `${base}, ${extra.trim()}` : base;
}

export const FALLBACK_SEO_DEFAULTS: SeoDefaults = {
  titleSuffix: " | ENICE Group",
  defaultDescription:
    "ENICE Group builds, owns, and operates technology products for financial services, commerce, and business communication.",
  defaultOgImage: "/og.png",
  indexSite: true,
  robotsExtra: "",
};
