import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, Rss } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { Reveal } from "@/components/site/Reveal";
import { Container, Panel, Section, SectionIntro } from "@/components/site/primitives";
import { ORGANIZATION_REF, pageHead } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import {
  categoryBadgeClasses,
  fetchContentList,
  formatPublishedDate,
  type PublicSummary,
} from "@/lib/cms/public-client";
import { cn } from "@/lib/utils";

function PostCard({ post }: { post: PublicSummary }) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className="panel panel-interactive group flex h-full w-full flex-col p-6"
    >
      {post.coverImageUrl && (
        <div className="mb-5 overflow-hidden rounded-lg border border-border">
          <img
            src={post.coverImageUrl}
            alt={post.title}
            loading="lazy"
            decoding="async"
            className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}

      {post.category && (
        <span
          className={cn(
            "mb-3 inline-flex w-fit items-center rounded-full border px-2.5 py-0.5",
            "text-[10px] font-semibold tracking-[0.18em]",
            categoryBadgeClasses(post.category),
          )}
        >
          {post.category.toUpperCase()}
        </span>
      )}

      <h2 className="text-base leading-snug font-semibold tracking-tight text-foreground transition-colors group-hover:text-electric">
        {post.title}
      </h2>

      <p className="type-meta tnum mt-2 mb-3 flex items-center gap-2">
        <span>{formatPublishedDate(post.publishedAt)}</span>
        {post.readingMinutes > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span>{post.readingMinutes} min read</span>
          </>
        )}
      </p>

      <p className="line-clamp-2 flex-1 text-sm leading-relaxed text-bone-soft">{post.excerpt}</p>

      <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-bone-faint transition-colors group-hover:text-electric">
        Read article
        <ArrowUpRight
          aria-hidden
          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-px group-hover:translate-x-px"
        />
      </span>
    </Link>
  );
}

function EmptyState() {
  return (
    <Panel tone="quiet" className="flex flex-col items-center px-8 py-20 text-center">
      <span
        aria-hidden
        className="mb-5 grid h-14 w-14 place-items-center rounded-xl border border-electric/20 bg-electric/[0.07] text-electric"
      >
        <Rss className="h-6 w-6" strokeWidth={1.75} />
      </span>
      <h2 className="type-h3 text-foreground">No posts yet</h2>
      <p className="mt-3 max-w-xs text-sm leading-relaxed text-bone-soft">
        Content is on the way. Check back soon for the first update.
      </p>
    </Panel>
  );
}

function LoadingGrid() {
  return (
    <div role="status" aria-label="Loading posts">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
        {[1, 2, 3].map((index) => (
          <div key={index} className="panel-quiet h-72 animate-pulse" />
        ))}
      </div>
    </div>
  );
}

function BlogPage() {
  const [posts, setPosts] = useState<PublicSummary[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("ALL");

  useEffect(() => {
    let cancelled = false;

    fetchContentList("blog", { limit: 60 }).then((result) => {
      if (cancelled) return;
      setPosts(result.items);
      setCategories(result.categories);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered =
    activeCategory === "ALL" ? posts : posts.filter((post) => post.category === activeCategory);

  return (
    <SiteShell>
      <Section spacing="loose" grid glow="spread" aria-labelledby="blog-heading">
        <SectionIntro
          level={1}
          id="blog-heading"
          eyebrow="ENICE Group Dispatch"
          heading="Blog and Changelog"
          className="max-w-5xl"
          leadClassName="max-w-4xl"
          lead="Updates on our products, infrastructure changes, and platform launches, and everything happening inside ENICE Group."
        />
      </Section>

      {!loading && categories.length > 1 && (
        <div className="sticky top-16 z-30 border-y border-border bg-background/85 backdrop-blur-xl">
          <Container>
            <div
              role="group"
              aria-label="Filter posts by category"
              className="flex gap-1 overflow-x-auto py-3"
            >
              {["ALL", ...categories].map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    aria-pressed={active}
                    className={cn(
                      "shrink-0 rounded-full border px-4 py-1.5",
                      "text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors",
                      active
                        ? "border-electric/25 bg-electric/[0.08] text-electric"
                        : "border-transparent text-bone-soft hover:text-foreground",
                    )}
                  >
                    {category === "ALL" ? "ALL" : category.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </Container>
        </div>
      )}

      <Section>
        {loading ? (
          <LoadingGrid />
        ) : filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post, index) => (
              <Reveal key={post.id} delay={Math.min(index, 5) * 50} className="flex">
                <PostCard post={post} />
              </Reveal>
            ))}
          </div>
        )}
      </Section>
    </SiteShell>
  );
}

export const Route = createFileRoute("/blog/")({
  head: () =>
    pageHead("/blog/", [
      {
        "@context": "https://schema.org",
        "@type": "Blog",
        name: "ENICE Group Blog",
        description: "Product updates, changelog entries, and announcements from ENICE Group.",
        url: `${SITE_URL}/blog`,
        publisher: ORGANIZATION_REF,
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
        ],
      },
    ]),
  component: BlogPage,
});
