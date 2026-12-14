import { SITE_URL } from "./site";

export const SITE_NAME = "ENICE Group";
export const LEGAL_NAME = "ENICE Technology Limited";
export const TWITTER_HANDLE = "@ENICEHQ";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og.png`;
export const CORPORATE_EMAIL = "corporate@enicehq.com";

export const SOCIAL_PROFILES = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/enice-technology-ltd/" },
  { label: "X (Twitter)", href: "https://x.com/ENICEHQ" },
  { label: "Instagram", href: "https://www.instagram.com/enicehq" },
  { label: "Facebook", href: "https://www.facebook.com/share/18CwCS1iYf/" },
] as const;

export const PULSEPAY_SOCIALS = {
  tiktok: "https://www.tiktok.com/@pulsepay0",
  instagram: "https://www.instagram.com/pulsepay.ng",
} as const;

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
  ogType?: string;
  image?: string;
  robots?: string;
};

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
      "PulsePay offers digital payments, money transfers, virtual cards, bill payments and money management services.",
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

export function canonicalUrl(pathname: string): string {
  return pathname === "/" ? `${SITE_URL}/` : `${SITE_URL}${pathname}`;
}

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

export const ORGANIZATION_REF = { "@id": `${SITE_URL}/#organization` } as const;

export function prerenderJsonLd(pathname: string) {
  if (pathname === "/") return [organizationJsonLd(), webSiteJsonLd()];
  return [];
}
