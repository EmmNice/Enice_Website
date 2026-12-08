// About-page editorial content. Kept separate from route composition for maintainability.

// ─── Data ─────────────────────────────────────────────────────────────────────

export const PRINCIPLES = [
  {
    index: "01",
    title: "Long-Term Thinking",
    body: "We evaluate decisions against decades, not quarters. We want companies that outlast trends and survive economic cycles. We won't trade long-term integrity for short-term convenience.",
  },
  {
    index: "02",
    title: "Engineering Excellence",
    body: "We hold our engineering to the standards of regulated industries. Our codebases are documented, our APIs are versioned and backward-compatible, and our system designs favour resilience over novelty.",
  },
  {
    index: "03",
    title: "Security by Design",
    body: "Security isn't added after a product ships. It's built in from the start. Per-tenant data isolation with row-level security, encryption in transit and at rest, and audit logging of privileged actions are standard across every product we run. We treat our partners' data as our responsibility.",
  },
  {
    index: "04",
    title: "Customer Obsession",
    body: "We measure ourselves by outcomes for the people we serve, not feature counts. Every product decision traces back to a real constraint facing a specific type of business, and our job is to remove it.",
  },
  {
    index: "05",
    title: "Responsible AI",
    body: "AI can help or cause real harm. Our AI systems ship with clear guardrails, full auditability, and ongoing human oversight. We don't release a capability until we're confident in its reliability and we can explain how it works.",
  },
];

/**
 * The sector tiles under "What We Build".
 *
 * Mapped onto the `featureGrid` row shape: `title` is the small uppercase label, `description` the
 * line beneath it. The grid renders no heading of its own, so `about.verticals` seeds one for the
 * admin list only, nothing on the page reads it.
 */
export const VERTICALS = [
  {
    label: "Financial Infrastructure",
    description:
      "Core transaction rails, digital banking architecture, and payment processing systems.",
  },
  {
    label: "Enterprise AI",
    description: "Automated communication and process automation for enterprise teams.",
  },
  {
    label: "Developer Infrastructure",
    description: "APIs, SDKs, and tooling that give builders a reliable foundation to scale on.",
  },
  {
    label: "Digital Commerce",
    description:
      "Commerce platforms built for high transaction volume and institutional standards.",
  },
  {
    label: "Cloud Infrastructure",
    description:
      "Region-aware deployment systems with security and compliance built into the architecture.",
  },
  {
    label: "Future Technology",
    description:
      "Long-horizon research programmes exploring what comes after our current products.",
  },
];

/**
 * The founding team cards.
 *
 * Mapped onto the `featureGrid` row shape: `title` is the role, `description` the scope, and
 * `kicker` the three letters in the avatar tile.
 */
export const LEADERSHIP = [
  {
    role: "Founder & Chief Executive Officer",
    scope: "Corporate strategy, venture direction, and ecosystem growth.",
    initial: "CEO",
  },
  {
    role: "Chief Technology Officer",
    scope: "Platform architecture, engineering standards, and infrastructure design.",
    initial: "CTO",
  },
  {
    role: "Chief Operations Officer",
    scope: "Product delivery, partner operations, and compliance execution.",
    initial: "COO",
  },
];

/** Where executive contact goes. The address is code, not copy, the link has to keep working. */
export const CORPORATE_EMAIL = "corporate@enicehq.com";

/**
 * The note under the founding team cards, carried on `about.leadership`'s `subheading`.
 *
 * It contains a link, and no CMS text field can carry markup, `StyledText` deliberately
 * interprets no HTML. So the anchor stays in code: the sentence is editable, and whichever part of
 * it happens to be the email address is rendered as the `mailto:` link. An edit that drops the
 * address simply renders as plain text rather than breaking.
 */
export const LEADERSHIP_NOTE = `Our founding team prefers to let the work speak. Executive contact is available through ${CORPORATE_EMAIL} for qualified enterprise and partnership inquiries.`;

/**
 * The "What We Build" band's paragraphs.
 *
 * Two things this copy has to keep doing, now that it lives in the CMS:
 *
 *   * `{liveProducts}` is replaced at render with the number of products whose stage is
 *     `available`, read from the shared registry in `navigation.ts`. The figure used to be written
 *     by hand, which is exactly how it goes stale the day a product ships.
 *   * `**PulsePay**` and `**PRIDE**` are `StyledText`'s bold marker. A plain text field
 *     cannot carry a `<strong>`, and it should not be able to; the marker renders one with the
 *     same classes the band has always used.
 */
export const PRODUCT_COUNT_TOKEN = "{liveProducts}";

export const BUILD_COPY = [
  "We find a real gap, design a product around what it takes to close it, build it to a high standard, launch it, and then operate it with the same discipline we used to build it. We don't hand products off. We own the full lifecycle.",
  "We work across areas where technical complexity meets real-world consequence: financial infrastructure and digital banking, AI-powered enterprise communication and automation, developer tools and API infrastructure, digital commerce systems, cloud infrastructure, and longer-horizon research.",
  `Our current products are the foundation of this. **PulsePay** is our financial infrastructure platform, a Naira-native payment processing and digital banking system built for Nigerian businesses, from high-frequency transactions to compliance. **PRIDE** is our digital asset platform, bringing trading and custody into the same account and the same ledger.`,
  "These are the first two products in a lineup we plan to grow the same way: deliberately, and to a high standard.",
];

/** How the band's `<strong>` runs have always been styled. Passed to `StyledText` explicitly. */
export const BUILD_BOLD_CLASS = "font-semibold text-foreground";

/**
 * The closing statement and its attribution.
 *
 * A `prose` section carries a heading and a body and nothing else, so the quote is the body and
 * the attribution is the heading, it is the one remaining string in the band, and leaving it in
 * code would mean the sentence is editable and the signature under it is not.
 */
export const CLOSING_QUOTE = `"The infrastructure a society depends on is the most durable thing it can build. That's what we're here to build."`;
export const CLOSING_ATTRIBUTION = "— The Founders, ENICE Group";

/**
 * What the name stands for.
 *
 * Only the five words, with no gloss under any of them. The acronym is the company's own, and a
 * sentence invented here to pad each letter would be marketing copy passing itself off as meaning.
 * The `description` field is wired through regardless, so whoever owns the brand can add a line per
 * letter from the Website Manager without a deploy, and until they do, the words stand alone.
 */
export const ACRONYM: { word: string; description: string }[] = [
  { word: "Enabling", description: "" },
  { word: "Next-Generation", description: "" },
  { word: "Innovations", description: "" },
  { word: "Customer", description: "" },
  { word: "Experience", description: "" },
];

/**
 * The name read as one line, connective "in" included. The list drops it, a per-letter column
 * cannot carry a linking word, so the full phrase is shown once, above the breakdown, and is the
 * only place a reader sees the acronym as the sentence it actually forms.
 */
export const ACRONYM_PHRASE = "Enabling Next-Generation Innovations in Customer Experience.";
