/**
 * Single source of truth for per-page SEO metadata.
 *
 * Two consumers read this, which is the whole point:
 *
 *  1. Each route's `head()` calls `pageHead()`, so the browser gets the right tags.
 *  2. `scripts/prerender.mjs` writes the same tags into a static HTML file per route at build
 *     time, so crawlers that do not execute JavaScript, Facebook, LinkedIn, Slack, WhatsApp,
 *     X, see the correct title, description and preview image.
 *
 * Before this existed, every route repeated ~30 lines of near-identical Open Graph and
 * Twitter boilerplate, and link previews fell back to one generic card for the whole site.
 *
 * This module must stay free of React and browser APIs so the Node build script can import it.
 */
import { SITE_URL } from "./site";

export const SITE_NAME = "ENICE Group";
export const LEGAL_NAME = "ENICE Technology Limited";
export const TWITTER_HANDLE = "@ENICEHQ";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og.png`;
export const CORPORATE_EMAIL = "corporate@enicehq.com";

/**
 * Official social profiles, in one place.
 *
 * Used by the footer for links and by the Organization structured data as `sameAs`, which is
 * how a search engine connects this domain to those accounts and treats them as the same
 * entity. Without `sameAs` there is nothing tying the site to the brand's profiles.
 */
export const SOCIAL_PROFILES = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/enice-technology-ltd/" },
  { label: "X (Twitter)", href: "https://x.com/ENICEHQ" },
  { label: "Instagram", href: "https://www.instagram.com/enicehq" },
  { label: "Facebook", href: "https://www.facebook.com/share/18CwCS1iYf/" },
] as const;

/**
 * PulsePay's own social handles, separate from the ENICE Group profiles above.
 * Shown on the PulsePay waitlist so people can follow the product while they wait.
 * The Instagram link is the bare profile URL with the share-tracking query removed.
 */
export const PULSEPAY_SOCIALS = {
  tiktok: "https://www.tiktok.com/@pulsepay0",
  instagram: "https://www.instagram.com/pulsepay.ng",
} as const;

/**
 * Organization entity for the homepage.
 *
 * Kept deliberately complete, name, logo, contact, location, founding date and `sameAs`, as
 * these are the properties a search engine reads when deciding whether it knows enough about a
 * brand to show a panel for it.
 */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: "ENICE",
    legalName: LEGAL_NAME,
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/brand/enice-mark.svg`,
      contentUrl: `${SITE_URL}/brand/enice-mark.svg`,
    },
    image: DEFAULT_OG_IMAGE,
    description:
      "ENICE Group builds, owns, and operates technology products for financial services, commerce, and business communication.",
    email: CORPORATE_EMAIL,
    foundingDate: "2026",
    address: {
      "@type": "PostalAddress",
      addressRegion: "FCT",
      addressCountry: "NG",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: CORPORATE_EMAIL,
        availableLanguage: ["English"],
      },
    ],
    sameAs: SOCIAL_PROFILES.map((p) => p.href),
  };
}

/**
 * WebSite entity. Declaring the site's name is what allows a search engine to show
 * "ENICE Group" as the site name in results instead of falling back to the bare domain.
 */
export function webSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: "ENICE",
    url: `${SITE_URL}/`,
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "en",
  };
}

export type PageSeo = {
  title: string;
  description: string;
  /** Defaults to "website". Articles set this to "article". */
  ogType?: string;
  /** Absolute URL. Defaults to the site-wide preview image. */
  image?: string;
  /** Set for pages that should not be indexed. Defaults to "index, follow". */
  robots?: string;
};

/**
 * Every indexable route, keyed by canonical pathname.
 *
 * This is the single source of truth: `sitemap.xml` is generated from these entries plus whatever
 * is published in the CMS (see the `sitemap` route in `api-src/site.ts`), so adding a page here
 * puts it in the sitemap automatically. A route carrying a `noindex` in `robots` is excluded from
 * the sitemap, since listing a page while asking robots to skip it is contradictory.
 */
export const PAGE_SEO: Record<string, PageSeo> = {
  "/": {
    title: "ENICE Group | Payments and Digital Asset Infrastructure",
    description:
      "ENICE Group builds and operates payment and digital asset platforms: PulsePay for cards, wallets and transfers, PrideTrade for trading and custody. Each runs on its own infrastructure.",
  },
  "/about": {
    title: "About ENICE Group | A Technology Company Building African Infrastructure",
    description:
      "ENICE Group builds and operates software platforms for digital commerce, financial services, and enterprise AI. Here is our story, our mission, and how we work.",
  },
  "/waitlist": {
    title: "Join the waitlist | ENICE Group",
    description:
      "Join the PulsePay waitlist for launch updates, early access and priority onboarding when general availability opens.",
  },
  "/contact": {
    title: "Contact ENICE Group",
    description:
      "Reach ENICE Group about product access, platform integration, enterprise licensing, partnerships, or general inquiries at corporate@enicehq.com.",
  },
  "/portfolio": {
    title: "Products | ENICE Group",
    description: "PulsePay and PrideTrade: the products built and operated by ENICE Group.",
  },
  "/portfolio/pulsepay": {
    title: "PulsePay | Virtual Payment Platform by ENICE Group",
    description:
      "PulsePay by ENICE Group: virtual Naira and USD card issuance, built-in KYC, programmable wallets, peer-to-peer transfers, and fraud monitoring for modern commerce.",
  },
  "/portfolio/pride": {
    title: "PrideTrade | Digital Asset Platform by ENICE Group",
    description:
      "PrideTrade is ENICE Group's digital asset platform for trading, secure custody and transfers, built on its own ledger and compliance controls.",
  },
  "/roadmap": {
    title: "Product Roadmap | ENICE Group",
    description:
      "The ENICE Group product roadmap: milestones completed for PulsePay, the PrideTrade launch, and the shared ENICE Core underneath both.",
  },
  "/blog/": {
    title: "Blog and Updates | ENICE Group",
    description:
      "Product updates, changelog entries, and announcements from ENICE Group across PulsePay, PrideTrade, and the platform underneath them.",
  },
  "/news/": {
    title: "News and Changelog | ENICE Group",
    description:
      "Announcements, new services, partnerships, milestones, and platform updates from ENICE Group.",
  },
  "/announcements/": {
    title: "Announcements | ENICE Group",
    description:
      "Company announcements, product launches, new services, partnerships and events from ENICE Group.",
  },
  "/docs": {
    title: "API Documentation · ENICE Group",
    description:
      "ENICE Core API reference: authentication, endpoints, rate limits, and webhooks for verified integrators.",
  },
  "/status": {
    title: "System Status | ENICE Group",
    description:
      "Live availability of the ENICE Group public API and website, checked from your browser.",
  },
  "/privacy": {
    title: "Privacy Policy · ENICE Group",
    description:
      "How ENICE Group collects, processes, and protects personal and corporate data across its product ecosystem.",
  },
  "/terms": {
    title: "Terms of Service · ENICE Group",
    description:
      "Terms governing access to and use of ENICE Group platforms, APIs, and infrastructure services.",
  },
  "/compliance": {
    title: "Regulatory Compliance · ENICE Group",
    description: "Regulatory posture, registrations, and compliance program of ENICE Group.",
  },
};

export type MetaTag = Record<string, string>;

/** Absolute canonical URL for a pathname. The root is kept as a bare trailing slash. */
export function canonicalUrl(pathname: string): string {
  return pathname === "/" ? `${SITE_URL}/` : `${SITE_URL}${pathname}`;
}

/**
 * Builds the complete meta tag list for a page. Shared by the router's `head()` and the
 * prerender script so the two can never disagree.
 */
export function buildMeta(seo: PageSeo, url: string): MetaTag[] {
  const image = seo.image ?? DEFAULT_OG_IMAGE;
  return [
    { title: seo.title },
    { name: "description", content: seo.description },
    { name: "robots", content: seo.robots ?? "index, follow" },

    { property: "og:title", content: seo.title },
    { property: "og:description", content: seo.description },
    { property: "og:type", content: seo.ogType ?? "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: seo.title },

    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: TWITTER_HANDLE },
    { name: "twitter:title", content: seo.title },
    { name: "twitter:description", content: seo.description },
    { name: "twitter:image", content: image },
  ];
}

/**
 * Produces a route `head()` object for a known page.
 *
 * `jsonLd` entries are rendered as `application/ld+json` script tags. They are only consumed
 * by crawlers that execute JavaScript (Google does), so they deliberately live here rather
 * than in the prerendered HTML, where they would add weight for no benefit to social crawlers.
 */
export function pageHead(pathname: string, jsonLd: unknown[] = []) {
  const seo = PAGE_SEO[pathname];
  if (!seo) {
    throw new Error(`No SEO entry for "${pathname}". Add it to PAGE_SEO in src/lib/seo.ts.`);
  }
  const url = canonicalUrl(pathname);

  return {
    meta: buildMeta(seo, url),
    links: [{ rel: "canonical", href: url }],
    scripts: jsonLd.map((data) => ({
      type: "application/ld+json",
      children: JSON.stringify(data),
    })),
  };
}

/**
 * Breadcrumb trail for a page.
 *
 * Two purposes: it tells a search engine how pages relate to each other, and it is what
 * produces the `enicehq.com › Products › PulsePay` line in a result instead of a bare URL.
 * Pass the trail without the site root, which is prepended here.
 */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

/**
 * FAQ markup built from the questions already on the page.
 *
 * Only valid because those questions and answers are genuinely visible to visitors ,
 * declaring FAQ markup for content that is not on the page is a guidelines violation.
 */
export function faqJsonLd(faqs: readonly { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
}

/**
 * Reference to the Organization entity rather than a fresh copy of it.
 *
 * Every product page previously declared its own inline `Organization`, which reads to a
 * search engine as several loosely-related organisations that happen to share a name. Pointing
 * at one `@id` instead ties the products to a single brand, which is what allows them to be
 * understood, and surfaced, as that brand's product family.
 */
export const ORGANIZATION_REF = { "@id": `${SITE_URL}/#organization` } as const;

/**
 * Structured data worth baking into the static HTML, keyed by pathname.
 *
 * Most JSON-LD is left to client injection because only crawlers that execute JavaScript read
 * it. The Organization and WebSite entities are the exception: they describe the brand itself,
 * so they are cheap insurance against any indexer that does not run scripts.
 */
/**
 * The structured data baked into a page's static HTML.
 *
 * FAQ markup is intentionally not included. The homepage FAQ is editable, so the only way to keep
 * the markup and the visible answers in step is to generate it from the questions the component
 * renders, which it does itself. Baking a copy here would describe the previous answers as soon
 * as someone edited them, and mismatched FAQ markup breaches search guidelines.
 */
export function prerenderJsonLd(pathname: string) {
  if (pathname === "/") return [organizationJsonLd(), webSiteJsonLd()];
  return [];
}
