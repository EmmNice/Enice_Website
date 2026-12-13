import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { build } from "esbuild";
import postgres from "postgres";

const ROOT = process.cwd();
const DIST = join(ROOT, "dist");

function attr(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeText(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function loadModule(entry, name) {
  const outfile = join(ROOT, "node_modules", ".cache", `prerender-${name}.mjs`);
  await mkdir(dirname(outfile), { recursive: true });
  await build({
    entryPoints: [join(ROOT, entry)],
    outfile,
    bundle: true,
    format: "esm",
    platform: "node",
    logLevel: "silent",
  });
  return import(`file://${outfile}?t=${Date.now()}`);
}

function renderHead(meta, canonical, jsonLd = []) {
  const lines = [];
  const mark = "data-prerendered";
  for (const tag of meta) {
    if (tag.title !== undefined) {
      lines.push(`    <title ${mark}>${escapeText(tag.title)}</title>`);
    } else if (tag.name) {
      lines.push(`    <meta ${mark} name="${attr(tag.name)}" content="${attr(tag.content)}" />`);
    } else if (tag.property) {
      lines.push(
        `    <meta ${mark} property="${attr(tag.property)}" content="${attr(tag.content)}" />`,
      );
    }
  }
  lines.push(`    <link ${mark} rel="canonical" href="${attr(canonical)}" />`);
  for (const data of jsonLd) {
    const json = JSON.stringify(data).replace(/<\//g, "<\\/");
    lines.push(`    <script ${mark} type="application/ld+json">${json}</script>`);
  }
  return lines.join("\n");
}

function injectHead(shell, headHtml) {
  let html = shell;

  html = html.replace(/[ \t]*<title\s+data-prerendered\s*>[\s\S]*?<\/title>\n?/gi, "");
  html = html.replace(/[ \t]*<meta\s+data-prerendered[^>]*>\n?/gi, "");
  html = html.replace(/[ \t]*<link\s+data-prerendered[^>]*>\n?/gi, "");
  html = html.replace(/[ \t]*<script\s+data-prerendered[^>]*>[\s\S]*?<\/script>\n?/gi, "");

  html = html.replace(/[ \t]*<title(?:\s[^>]*)?>[\s\S]*?<\/title>\n?/i, "");
  html = html.replace(
    /[ \t]*<meta\s+(?:property|name)="(?:og:site_name|og:image|twitter:card|twitter:site|twitter:image)"[^>]*>\n?/gi,
    "",
  );

  const marker = "  </head>";
  const index = html.indexOf(marker);
  if (index === -1) throw new Error("Could not find </head> in dist/index.html");

  return html.slice(0, index) + headHtml + "\n" + html.slice(index);
}

async function fetchPublishedArticles() {
  const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!databaseUrl) {
    console.log("[prerender] DATABASE_URL is not set — skipping article pages");
    return [];
  }

  const sql = postgres(databaseUrl, {
    max: 1,
    prepare: false,
    connect_timeout: 15,
    ssl: /[?&]sslmode=/.test(databaseUrl)
      ? undefined
      : ["localhost", "127.0.0.1"].includes(new URL(databaseUrl).hostname)
        ? false
        : "require",
    onnotice: () => {},
  });

  try {
    const rows = await sql`
      SELECT kind, slug, title, excerpt, cover_image_url, seo, published_at
      FROM content_items
      WHERE kind <> 'update'
        AND (
          status = 'published'
          OR (status = 'scheduled' AND scheduled_for IS NOT NULL AND scheduled_for <= now())
        )
      ORDER BY published_at DESC NULLS LAST
      LIMIT 500
    `;

    const PREFIX = { blog: "/blog", news: "/news", announcement: "/announcements" };

    return rows.flatMap((row) => {
      const prefix = PREFIX[row.kind];
      if (!prefix || !row.slug) return [];
      const seo = row.seo ?? {};
      return [
        {
          pathname: `${prefix}/${row.slug}`,
          title: seo.title || row.title || row.slug,
          excerpt: seo.description || row.excerpt || "",
          image: seo.ogImage || row.cover_image_url || "",
          index: seo.index !== false,
        },
      ];
    });
  } finally {
    await sql.end();
  }
}

function homeNavigationMarkup() {
  return `<header data-prerendered-navigation class="fixed inset-x-0 top-0 z-50 border-b border-transparent bg-background/60 backdrop-blur-sm">
    <div class="page-shell flex h-16 items-center justify-between gap-4">
      <a href="/" aria-label="ENICE Group home" class="flex shrink-0 items-center gap-2.5 rounded-sm">
        <img src="/brand/enice-mark.svg" alt="" width="32" height="32" class="logo-mark-dark h-8 w-auto" />
        <img src="/brand/enice-mark-light.svg" alt="" width="32" height="32" class="logo-mark-light h-8 w-auto" />
        <span class="flex items-baseline text-[1.3rem] tracking-tight"><span class="font-extrabold text-foreground">E</span><span class="-ml-px font-light tracking-[0.28em] text-foreground">NICE</span></span>
        <span class="border-l border-border pl-2.5 text-[10px] font-semibold uppercase tracking-[0.32em] text-bone-faint">Group</span>
      </a>
      <nav aria-label="Main navigation" class="hidden items-center gap-1 lg:flex">
        <a href="/" class="rounded-md px-3.5 py-2 text-[13px] font-medium text-bone-strong">Home</a>
        <a href="/portfolio" class="rounded-md px-3.5 py-2 text-[13px] font-medium text-bone-strong">Products</a>
        <a href="/about" class="rounded-md px-3.5 py-2 text-[13px] font-medium text-bone-strong">Company</a>
        <a href="/docs" class="rounded-md px-3.5 py-2 text-[13px] font-medium text-bone-strong">Resources</a>
      </nav>
      <div class="flex items-center gap-2.5">
        <a href="/contact" class="btn btn-primary btn-sm hidden lg:inline-flex">Contact <span aria-hidden="true">↗</span></a>
        <details class="relative lg:hidden">
          <summary aria-label="Open navigation menu" class="grid h-11 w-11 cursor-pointer list-none place-items-center rounded-md border border-border text-foreground">
            <span aria-hidden="true" class="text-xl leading-none">☰</span>
          </summary>
          <nav aria-label="Mobile navigation" class="absolute right-0 top-12 z-[60] grid min-w-48 gap-1 rounded-lg border border-border bg-background p-3 shadow-xl">
            <a class="rounded-md px-3 py-2 text-sm text-foreground" href="/">Home</a>
            <a class="rounded-md px-3 py-2 text-sm text-foreground" href="/portfolio">Products</a>
            <a class="rounded-md px-3 py-2 text-sm text-foreground" href="/about">Company</a>
            <a class="rounded-md px-3 py-2 text-sm text-foreground" href="/docs">Resources</a>
            <a class="rounded-md px-3 py-2 text-sm text-foreground" href="/contact">Contact</a>
          </nav>
        </details>
      </div>
    </div>
  </header>
  <div data-prerendered-header-spacer aria-hidden="true" class="h-16 shrink-0"></div>`;
}

async function fetchHomeHero() {
  const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!databaseUrl) {
    console.log("[prerender] DATABASE_URL is not set — the hero falls back to built-in copy");
    return null;
  }

  const sql = postgres(databaseUrl, {
    max: 1,
    prepare: false,
    connect_timeout: 15,
    ssl: /[?&]sslmode=/.test(databaseUrl)
      ? undefined
      : ["localhost", "127.0.0.1"].includes(new URL(databaseUrl).hostname)
        ? false
        : "require",
    onnotice: () => {},
  });

  try {
    const rows = await sql`
      SELECT fields FROM site_sections WHERE key = 'home.hero' LIMIT 1
    `;
    return rows[0]?.fields ?? null;
  } finally {
    await sql.end();
  }
}

function withEmphasis(value, className) {
  return escapeText(value)
    .replace(/\[\[([^\]]+)\]\]/g, `<span class="${className}">$1</span>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function heroMarkup(fields) {
  const text = (key, fallback) => {
    const value = fields?.[key];
    return typeof value === "string" && value.trim() ? value : fallback;
  };

  const eyebrow = text("eyebrow", "Financial technology & digital infrastructure");
  const heading = text("heading", "Building the infrastructure behind modern finance.");
  const lead = text(
    "subheading",
    "ENICE develops financial technology and digital asset infrastructure through PulsePay and PrideTrade, creating solutions that simplify payments and expand access to digital financial services.",
  );
  const primaryLabel = text("primaryCtaLabel", "Discover our solutions");
  const primaryUrl = text("primaryCtaUrl", "/portfolio");
  const secondaryLabel = text("secondaryCtaLabel", "Contact ENICE");
  const secondaryUrl = text("secondaryCtaUrl", "/contact");

  return `<section data-prerendered-home-hero class="hero-brand relative overflow-hidden" aria-labelledby="hero-heading"><div class="page-shell relative flex min-h-[68vh] flex-col justify-center py-20 sm:py-24 lg:py-28"><div class="mx-auto max-w-3xl text-center"><p class="animate-hero-up text-[11px] font-semibold uppercase tracking-[0.16em] text-electric sm:text-[11.5px]" style="animation-delay:20ms">${escapeText(eyebrow)}</p><h1 id="hero-heading" class="animate-hero-up mt-5 text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.035em] text-white sm:text-[2.875rem] lg:text-[3.5rem]" style="animation-delay:60ms;text-wrap:balance">${withEmphasis(heading, "text-electric")}</h1><p class="animate-hero-up mx-auto mt-6 max-w-2xl text-[1.0625rem] leading-relaxed text-white sm:text-lg" style="animation-delay:120ms">${withEmphasis(lead, "text-white")}</p><div class="animate-hero-up btn-stack mt-9 flex flex-wrap justify-center gap-3" style="animation-delay:180ms"><a class="btn btn-primary btn-lg group" href="${attr(primaryUrl)}">${escapeText(primaryLabel)}</a><a class="btn btn-secondary btn-lg group" href="${attr(secondaryUrl)}">${escapeText(secondaryLabel)}</a></div><p class="animate-hero-up mt-6 text-[11.5px] text-bone-faint" style="animation-delay:220ms">ENICE Group is the technology brand of ENICE Technology Limited.</p></div></div></section>`;
}

function injectBody(shell, bodyHtml) {
  if (!bodyHtml) return shell;
  const marker = '<div id="root"></div>';
  if (!shell.includes(marker)) throw new Error("Could not find the app root in dist/index.html");
  return shell.replace(marker, `<div id="root">${bodyHtml}</div>`);
}

async function writePage(pathname, headHtml, shell, bodyHtml = "") {
  const target =
    pathname === "/"
      ? join(DIST, "index.html")
      : join(DIST, pathname.replace(/^\/|\/$/g, ""), "index.html");
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, injectBody(injectHead(shell, headHtml), bodyHtml), "utf8");
  return target.replace(DIST + "/", "");
}

async function main() {
  if (!existsSync(join(DIST, "index.html"))) {
    console.error("[prerender] dist/index.html not found — run the client build first.");
    process.exit(1);
  }

  const { PAGE_SEO, buildMeta, canonicalUrl, DEFAULT_OG_IMAGE, prerenderJsonLd } = await loadModule(
    "src/lib/seo.ts",
    "seo",
  );
  const shell = await readFile(join(DIST, "index.html"), "utf8");

  const heroFields = await fetchHomeHero().catch((err) => {
    console.warn(
      `[prerender] could not read the hero section (${err instanceof Error ? err.message : err})`,
    );
    return null;
  });
  const homeBody = `${homeNavigationMarkup()}${heroMarkup(heroFields)}`;

  let written = 0;

  for (const [pathname, seo] of Object.entries(PAGE_SEO)) {
    const url = canonicalUrl(pathname);
    const head = renderHead(buildMeta(seo, url), url, prerenderJsonLd(pathname));
    const file = await writePage(pathname, head, shell, pathname === "/" ? homeBody : "");
    console.log(`[prerender] ${pathname.padEnd(26)} -> ${file}`);
    written++;
  }

  try {
    const articles = await fetchPublishedArticles();
    for (const article of articles) {
      const seo = {
        title: article.title,
        description: article.excerpt.trim() || `Read "${article.title}" from ENICE Group.`,
        ogType: "article",
        image: article.image || DEFAULT_OG_IMAGE,
        robots: article.index ? undefined : "noindex, nofollow",
      };
      const url = canonicalUrl(article.pathname);
      const file = await writePage(article.pathname, renderHead(buildMeta(seo, url), url), shell);
      console.log(`[prerender] ${article.pathname.padEnd(26)} -> ${file}`);
      written++;
    }
    if (articles.length === 0) console.log("[prerender] no published articles found");
  } catch (err) {
    console.warn(
      `[prerender] skipping article pages — could not read the Website Manager database ` +
        `(${err instanceof Error ? err.message : err}). Those pages will fall back to the generic ` +
        `preview card.`,
    );
  }

  console.log(`[prerender] wrote ${written} pages`);
}

main().catch((err) => {
  console.error("[prerender] failed:", err);
  process.exit(1);
});
