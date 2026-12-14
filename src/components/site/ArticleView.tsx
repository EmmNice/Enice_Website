import { ArrowLeft, Calendar, Clock, Tag, User } from "lucide-react";
import { asDoc, readingMinutes as computeReadingMinutes } from "@/lib/cms/doc";
import type { ContentAuthor } from "@/lib/cms/types";
import { categoryBadgeClasses, formatPublishedDate } from "@/lib/cms/public-client";
import { cn } from "@/lib/utils";
import { DocRenderer, DocTableOfContents, type DocTheme } from "./DocRenderer";

export interface ArticleViewModel {
  title: string;
  excerpt: string;
  category: string | null;
  tags: string[];
  coverImageUrl: string | null;
  author: ContentAuthor | null;
  publishedAt: string | null;
  body: unknown;
  readingMinutes?: number;
}

export interface ArticleViewProps {
  article: ArticleViewModel;
  theme?: DocTheme;
  backLink?: { label: string; onClick?: () => void; href?: string } | null;
  footerSlot?: React.ReactNode;
  showTableOfContents?: boolean;
}

interface ViewClasses {
  scope: string;
  backLink: string;
  meta: string;
  badge: string | null;
  title: string;
  lead: string;
  authorName: string;
  authorRole: string;
  authorFallback: string;
  divider: string;
  empty: { frame: string; title: string; body: string };
  tags: { frame: string; chip: string };
}

const THEMES: Record<DocTheme, ViewClasses> = {
  dark: {
    scope: "site",
    backLink:
      "type-meta mb-10 inline-flex items-center gap-1.5 font-semibold transition-colors hover:text-electric",
    meta: "type-meta tnum inline-flex items-center gap-1.5",
    badge: null, // supplied per-category by `categoryBadgeClasses`
    title: "type-display mb-5 text-foreground",
    lead: "type-lead mb-8",
    authorName: "text-sm font-semibold text-foreground",
    authorRole: "type-meta",
    authorFallback: "bg-surface-1 text-bone-soft",
    divider: "bg-border",
    empty: {
      frame: "panel-quiet px-8 py-10 text-center",
      title: "text-base font-semibold text-foreground",
      body: "mt-2 text-sm text-bone-soft",
    },
    tags: {
      frame: "border-border",
      chip: "rounded-full border border-border bg-surface-1 px-3 py-1 text-xs text-bone-soft",
    },
  },
  light: {
    scope: "",
    backLink:
      "mb-10 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground",
    meta: "inline-flex items-center gap-1.5 text-xs text-muted-foreground",
    badge: "border-border bg-secondary text-foreground",
    title: "mb-5 text-3xl leading-tight font-extrabold tracking-tight text-foreground",
    lead: "mb-8 text-lg leading-relaxed text-muted-foreground",
    authorName: "text-sm font-semibold text-foreground",
    authorRole: "text-xs text-muted-foreground",
    authorFallback: "bg-secondary text-muted-foreground",
    divider: "bg-border",
    empty: {
      frame: "rounded-xl border border-border bg-secondary px-8 py-10 text-center",
      title: "text-base font-semibold text-foreground",
      body: "mt-2 text-sm text-muted-foreground",
    },
    tags: {
      frame: "border-border",
      chip: "rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground",
    },
  },
};

export function ArticleView({
  article,
  theme = "dark",
  backLink = null,
  footerSlot = null,
  showTableOfContents = true,
}: ArticleViewProps) {
  const t = THEMES[theme];
  const doc = asDoc(article.body);
  const minutes = article.readingMinutes ?? computeReadingMinutes(doc);
  const badgeClasses = t.badge ?? categoryBadgeClasses(article.category);

  return (
    <article data-allow-select className={t.scope || undefined}>
      {backLink && (
        <a
          href={backLink.href ?? "#"}
          onClick={
            backLink.onClick
              ? (event) => {
                  event.preventDefault();
                  backLink.onClick?.();
                }
              : undefined
          }
          className={t.backLink}
        >
          <ArrowLeft aria-hidden className="h-3.5 w-3.5" /> {backLink.label}
        </a>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-3">
        {article.category && (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1",
              "text-[10px] font-semibold tracking-[0.18em]",
              badgeClasses,
            )}
          >
            <Tag aria-hidden className="h-3 w-3" />
            {article.category.toUpperCase()}
          </span>
        )}
        {article.publishedAt && (
          <span className={t.meta}>
            <Calendar aria-hidden className="h-3.5 w-3.5" />
            {formatPublishedDate(article.publishedAt)}
          </span>
        )}
        {minutes > 0 && (
          <span className={t.meta}>
            <Clock aria-hidden className="h-3.5 w-3.5" />
            {minutes} min read
          </span>
        )}
      </div>

      <h1 className={t.title}>{article.title || "Untitled"}</h1>

      {article.excerpt && <p className={t.lead}>{article.excerpt}</p>}

      {article.author?.name && (
        <div className="mb-10 flex items-center gap-3">
          {article.author.avatarUrl ? (
            <img
              src={article.author.avatarUrl}
              alt={article.author.name}
              width={36}
              height={36}
              loading="lazy"
              decoding="async"
              className="h-9 w-9 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full",
                t.authorFallback,
              )}
            >
              <User className="h-4 w-4" />
            </span>
          )}
          <div className="min-w-0">
            <p className={t.authorName}>{article.author.name}</p>
            {article.author.role && <p className={t.authorRole}>{article.author.role}</p>}
          </div>
        </div>
      )}

      {article.coverImageUrl && (
        <img
          src={article.coverImageUrl}
          alt={article.title}
          loading="lazy"
          decoding="async"
          className="mb-10 aspect-[16/9] w-full rounded-lg border border-border object-cover"
        />
      )}

      <div className={cn("mb-10 h-px", t.divider)} />

      {showTableOfContents && <DocTableOfContents doc={doc} theme={theme} />}

      {doc.blocks.length > 0 ? (
        <DocRenderer doc={doc} theme={theme} />
      ) : (
        <div className={t.empty.frame}>
          <p className={t.empty.title}>This article is being prepared.</p>
          <p className={t.empty.body}>
            The full piece will be published here shortly. Check back soon.
          </p>
        </div>
      )}

      {article.tags.length > 0 && (
        <div className={cn("mt-12 flex flex-wrap items-center gap-2 border-t pt-8", t.tags.frame)}>
          {article.tags.map((tag) => (
            <span key={tag} className={t.tags.chip}>
              {tag}
            </span>
          ))}
        </div>
      )}

      {footerSlot}
    </article>
  );
}
