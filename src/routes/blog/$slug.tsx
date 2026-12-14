import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { ArticleView } from "@/components/site/ArticleView";
import { Section } from "@/components/site/primitives";
import { ORGANIZATION_REF } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import {
  categoryBadgeClasses,
  fetchArticle,
  formatPublishedDate,
  type PublicArticle,
} from "@/lib/cms/public-client";
import { cn } from "@/lib/utils";

function RelatedPosts({ related }: { related: PublicArticle["related"] }) {
  if (related.length === 0) return null;

  return (
    <section className="mt-16 border-t border-border pt-10" aria-labelledby="related-heading">
      <h2 id="related-heading" className="eyebrow mb-6">
        More from ENICE Group
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {related.map((post) => (
          <Link
            key={post.id}
            to="/blog/$slug"
            params={{ slug: post.slug }}
            className="panel panel-interactive group flex flex-col p-5"
          >
            {post.category && (
              <span
                className={cn(
                  "mb-2 inline-flex w-fit items-center rounded-full border px-2 py-0.5",
                  "text-[9px] font-semibold tracking-[0.16em]",
                  categoryBadgeClasses(post.category),
                )}
              >
                {post.category.toUpperCase()}
              </span>
            )}
            <h3 className="text-sm leading-snug font-semibold tracking-tight text-foreground transition-colors group-hover:text-electric">
              {post.title}
            </h3>
            <p className="type-meta tnum mt-1.5 mb-2">{formatPublishedDate(post.publishedAt)}</p>
            <p className="line-clamp-2 text-[13px] leading-relaxed text-bone-soft">
              {post.excerpt}
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-bone-faint transition-colors group-hover:text-electric">
              Read <ArrowUpRight aria-hidden className="h-3 w-3" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function ArticlePage() {
  const { item, related } = Route.useLoaderData();

  return (
    <SiteShell>
      <Section spacing="loose" container="prose">
        <ArticleView
          article={{
            title: item.title,
            excerpt: item.excerpt,
            category: item.category,
            tags: item.tags,
            coverImageUrl: item.coverImageUrl,
            author: item.author,
            publishedAt: item.publishedAt,
            body: item.body,
          }}
          theme="dark"
          backLink={{ label: "Back to Blog", href: "/blog/" }}
          footerSlot={<RelatedPosts related={related} />}
        />
      </Section>
    </SiteShell>
  );
}

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const article = await fetchArticle("blog", params.slug);
    if (!article) throw notFound();
    return article;
  },

  head: ({ params, loaderData }) => {
    const url = loaderData?.item.url
      ? `${SITE_URL}${loaderData.item.url}`
      : `${SITE_URL}/blog/${params.slug}`;
    const seo = loaderData?.seo;
    const title = seo?.title ?? params.slug.replace(/-/g, " ");
    const description = seo?.description ?? "An article from the ENICE Group blog.";
    const image = seo?.ogImage ?? `${SITE_URL}/og.png`;
    const published = loaderData?.item.publishedAt;
    const updated = loaderData?.item.updatedAt;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "robots", content: seo?.index === false ? "noindex, nofollow" : "index, follow" },
        { property: "og:title", content: seo?.ogTitle ?? title },
        { property: "og:description", content: seo?.ogDescription ?? description },
        { property: "og:type", content: "article" },
        { property: "og:site_name", content: "ENICE Group" },
        { property: "og:url", content: url },
        { property: "og:image", content: image },
        { property: "og:image:alt", content: loaderData?.item.title ?? title },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:site", content: "@ENICEHQ" },
        { name: "twitter:image", content: image },
        { name: "twitter:title", content: seo?.ogTitle ?? title },
        { name: "twitter:description", content: seo?.ogDescription ?? description },
      ],
      links: [{ rel: "canonical", href: seo?.canonicalUrl ?? url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: loaderData?.item.title ?? title,
            description,
            url,
            mainEntityOfPage: url,
            image,
            ...(published ? { datePublished: published } : {}),
            ...(updated ? { dateModified: updated } : {}),
            ...(loaderData?.item.category ? { articleSection: loaderData.item.category } : {}),
            ...(loaderData?.item.author?.name
              ? { author: { "@type": "Person", name: loaderData.item.author.name } }
              : {}),
            publisher: ORGANIZATION_REF,
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
              { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog/` },
              {
                "@type": "ListItem",
                position: 3,
                name: loaderData?.item.title ?? title,
                item: url,
              },
            ],
          }),
        },
      ],
    };
  },

  component: ArticlePage,
});
