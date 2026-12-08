import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import type { LucideIcon } from "lucide-react";
import {
  Wifi,
  Boxes,
  CreditCard,
  Check,
  ShieldCheck,
  Zap,
  Globe,
  Users,
  BarChart3,
  Lock,
  Landmark,
  Receipt,
  Send,
  Sparkles,
  Vault,
  PieChart,
  Shield,
} from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { PulsePaySurface, SurfaceNote } from "@/components/site/ProductSurfaces";
import {
  Cta,
  Eyebrow,
  IconTile,
  Metric,
  Panel,
  Section,
  SectionIntro,
  Tag,
} from "@/components/site/primitives";
import { PRODUCTS } from "@/components/site/navigation";
import { useSectionFields, fieldItems, fieldText } from "@/lib/cms/use-section";
import { ORGANIZATION_REF, breadcrumbJsonLd, pageHead } from "@/lib/seo";

export const Route = createFileRoute("/portfolio/pulsepay")({
  head: () =>
    pageHead("/portfolio/pulsepay", [
      breadcrumbJsonLd([
        { name: "Products", path: "/portfolio" },
        { name: "PulsePay", path: "/portfolio/pulsepay" },
      ]),
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "PulsePay",
        description:
          "ENICE Group's digital banking platform: instant Naira accounts, fast transfers, Naira and USD virtual cards, bill payments, built-in KYC, and Fin, a built-in AI financial assistant.",
        url: `${SITE_URL}/portfolio/pulsepay`,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web, iOS, Android",
        offers: {
          "@type": "Offer",
          availability: "https://schema.org/InStock",
          description: "Request access via corporate@enicehq.com",
        },
        author: ORGANIZATION_REF,
        featureList: [
          "Instant Transfer and Payments",
          "Bills, airtime and utilities",
          "Virtual Dollar Cards",
          "Money Manager",
          "Smart Vault",
          "Financial AI Assistant",
          "Financial Security and Protection",
        ],
      },
    ]),
  component: PulsePayPage,
});

/**
 * The payment-card mock, retoned onto the surface ramp.
 *
 * Was `linear-gradient(135deg, #1a2e6b …)` plus a grey `#c5cad4` card behind it, the old navy
 * brand colour and a light-theme grey. Both are built from the shared surface constants now, so
 * the card reads as the same material as the panels around it and cannot drift from them.
 */

// ─── Fallback content ─────────────────────────────────────────────────────────
//
// The three blocks below are the *fallbacks* for the page's CMS sections, not its only source of
// content. Each band reads `portfolio.pulsepay.*` and overlays whatever an administrator has
// published, so the copy here is what paints before the CMS answers and what survives an outage ,
// `useSectionFields` treats a degraded bootstrap as "not loaded" on purpose. See
// `src/lib/cms/use-section.ts`.

/**
 * Icons an editor may name on a CMS-managed capability card.
 *
 * A curated map rather than importing all of lucide, which would add a large amount of JavaScript
 * to the public bundle for the sake of a handful of names. Anything unrecognised falls back to a
 * neutral icon, so a typo degrades instead of leaving an empty tile. Same approach as
 * `CARD_ICONS` in src/routes/index.tsx.
 */
const CARD_ICONS: Record<string, LucideIcon> = {
  BarChart3,
  Boxes,
  Check,
  CreditCard,
  Globe,
  Landmark,
  Lock,
  Receipt,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
  Zap,
  Vault,
  PieChart,
};

function cardIcon(name: string): LucideIcon {
  return CARD_ICONS[name] ?? Boxes;
}

const FEATURES = [
  {
    icon: Send,
    title: "Instant Transfer and Payments",
    desc: "Send and receive money instantly across Nigerian bank accounts or between PulsePay wallets with zero friction.",
  },
  {
    icon: Receipt,
    title: "Bills, Airtime & Utilities",
    desc: "Pay electricity, cable TV, internet, airtime, and data bills in seconds with instant receipts and automated recurring schedules.",
  },
  {
    icon: CreditCard,
    title: "Virtual Dollar Cards",
    desc: "Issue virtual USD cards in seconds for seamless international subscriptions, global checkouts, and secure online payments.",
  },
  {
    icon: PieChart,
    title: "Money Manager",
    desc: "Track spending, categorize expenses, and monitor your cashflow in real time to stay in complete control of your personal finances.",
  },

  {
    icon: Vault,
    title: "Smart Vault",
    desc: "Automate your savings and lock away funds toward specific financial goals while managing your money effortlessly.",
  },
  {
    icon: Sparkles,
    title: "Financial AI Assistant",
    desc: "Get personalized financial insights and execute transfers, savings, or bill payments using natural voice and text commands.",
  },
  {
    icon: ShieldCheck,
    title: "Financial Security and Protection",
    desc: "Tiered identity verification, real-time transaction screening, and dual-control security protecting every account and transfer.",
  },
];

/**
 * Only figures that can be checked.
 *
 * `< 5s, Card issuance time` was removed: it is a measured-sounding performance figure with no
 * published benchmark behind it, exactly the kind of claim the homepage stats strip was cleaned
 * up for. What the product does is still described in the capabilities below.
 */
const STATS = [
  { value: "Naira & USD", label: "Card currencies" },
  { value: "2", label: "Currency rails (NGN + USD)" },
  { value: "Every account", label: "KYC screening" },
];

const COMPLIANCE_MECHANISMS = [
  "Row-Level Security",
  "Tenant Isolation",
  "Audit Logging",
  "KYC Screening",
];

/** Product lifecycle, from the shared registry, never a hand-written status string. */
const STAGE_LABEL = { available: "Available", building: "In development" } as const;
const STAGE = PRODUCTS.find((p) => p.to === "/portfolio/pulsepay")?.stage ?? "building";

function PulsePayPage() {
  // Page header, editable through the `portfolio.pulsepay` section.
  //const header = useSectionFields("portfolio.pulsepay");
  const header = useSectionFields("portfolio.pulsepay");
  const rawHeading = fieldText(header, "heading", "Pulse[[Pay]]");
  const headingText = rawHeading === "PulsePay" ? "Pulse[[Pay]]" : rawHeading;
  const factsSection = useSectionFields("portfolio.pulsepay.stats");
  const featuresSection = useSectionFields("portfolio.pulsepay.features");
  const complianceSection = useSectionFields("portfolio.pulsepay.compliance");

  // The facts strip. Rows without a value are skipped rather than rendered blank.
  const stats = fieldItems(factsSection, "items", STATS, (row) => {
    const value = typeof row.value === "string" ? row.value.trim() : "";
    const label = typeof row.label === "string" ? row.label.trim() : "";
    return value ? { value, label } : null;
  });

  // The capability cards. `icon` is a lucide name resolved through the curated map above.
  const features = fieldItems(featuresSection, "items", FEATURES, (row) => {
    const title = typeof row.title === "string" ? row.title.trim() : "";
    if (!title) return null;
    return {
      icon: cardIcon(typeof row.icon === "string" ? row.icon.trim() : ""),
      title,
      desc: typeof row.description === "string" ? row.description.trim() : "",
    };
  });

  // The compliance pills are a plain list of mechanism names, so only each row's title is read.
  const complianceMechanisms = fieldItems<string>(
    complianceSection,
    "items",
    COMPLIANCE_MECHANISMS,
    (row) => (typeof row.title === "string" && row.title.trim() ? row.title.trim() : null),
  );

  return (
    <SiteShell className="product-theme-pulsepay">
      {/* ═══ HERO ═══════════════════════════════════════════════════════════ */}
      {/* ═══ HERO ═══════════════════════════════════════════════════════════ */}
      <Section spacing="loose" grid glow="spread" aria-labelledby="pulsepay-heading">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
          {/* ── Copy ── */}
          <div className="min-w-0">
            <SectionIntro
              id="pulsepay-heading"
              level={1}
              eyebrow={fieldText(header, "eyebrow", "Digital Banking & Financial Platform")}
              heading={headingText}
              className="pulsepay-wordmark"
              leadClassName="max-w-3xl"
              lead={fieldText(
                header,
                "subheading",
                "A modern financial technology platform that makes everyday payments, money management and financial control easier.",
              )}
            />

            <div className="mt-6 flex flex-wrap gap-2 sm:mt-8">
              <Tag tone={STAGE === "available" ? "positive" : "accent"}>{STAGE_LABEL[STAGE]}</Tag>
              <Tag>
                <Globe aria-hidden className="h-3 w-3 shrink-0" />
                Nigeria
              </Tag>
            </div>

            <div className="btn-stack mt-6 flex flex-wrap gap-3 sm:mt-8">
              <Cta to="/waitlist" icon="arrow">
                Join the waitlist
              </Cta>
              <Cta to="/portfolio" variant="secondary">
                All Products
              </Cta>
            </div>
          </div>

          {/* ── Product surface ── */}
          <div aria-hidden className="min-w-0 w-full max-w-full overflow-x-auto">
            <PulsePaySurface />
            <SurfaceNote />
          </div>
        </div>
      </Section>

      {/* ═══ FACTS STRIP ════════════════════════════════════════════════════ */}
      {/* A wrapping row rather than a fixed four-column grid: the grid was sized for four figures
          and there are three, which left a quarter of the band empty. */}
      <Section spacing="tight" container="narrow" divider>
        <div className="flex flex-wrap justify-center gap-x-16 gap-y-8 sm:gap-x-24">
          {stats.map((s, i) => (
            <Metric key={`${s.label}-${i}`} value={s.value} label={s.label} align="center" />
          ))}
        </div>
      </Section>

      {/* ═══ PLATFORM CAPABILITIES ══════════════════════════════════════════ */}
      <Section divider glow="center" aria-labelledby="capabilities-heading">
        <SectionIntro
          id="capabilities-heading"
          align="center"
          eyebrow={fieldText(featuresSection, "eyebrow", "Platform Capabilities")}
          heading={fieldText(
            featuresSection,
            "heading",
            "Everything a modern payments stack should be.",
          )}
          lead={fieldText(
            featuresSection,
            "subheading",
            "PulsePay covers the whole of everyday money: accounts, transfers, cards, bills, protection and a built-in assistant, in one platform.",
          )}
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Panel key={f.title} interactive className="flex gap-4 p-6">
              <IconTile icon={f.icon} size="sm" className="h-11 w-11" />
              <div>
                <h3 className="text-[15px] font-semibold text-foreground">{f.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-bone-soft">{f.desc}</p>
              </div>
            </Panel>
          ))}
        </div>
      </Section>

      {/* ═══ COMPLIANCE ═════════════════════════════════════════════════════ */}
      <Section container="narrow" tone="recessed" divider aria-labelledby="compliance-heading">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(15rem,0.8fr)] lg:items-center lg:gap-12">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <IconTile icon={ShieldCheck} className="h-14 w-14 shrink-0" />
            <div className="min-w-0">
              <Eyebrow muted>
                {fieldText(complianceSection, "eyebrow", "Compliance & Regulation")}
              </Eyebrow>
              <h2 id="compliance-heading" className="type-h3 mt-2 text-foreground">
                {fieldText(
                  complianceSection,
                  "heading",
                  "Built for regulated markets from the ground up.",
                )}
              </h2>
              <p data-allow-select className="type-body mt-2 max-w-2xl">
                {fieldText(
                  complianceSection,
                  "subheading",
                  "PulsePay operates within Nigeria's regulatory framework, with row-level security, KYC screening on every account, and audit logging of privileged actions.",
                )}
              </p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-2 lg:grid lg:grid-cols-2">
            {complianceMechanisms.map((b) => (
              <li key={b}>
                <Tag>
                  <Check aria-hidden className="h-3 w-3 shrink-0 text-electric" strokeWidth={2.5} />
                  {b}
                </Tag>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* ═══ CTA ════════════════════════════════════════════════════════════ */}
      <Section container="prose" divider glow="center" aria-labelledby="cta-heading">
        {/*Remove Ready to integrate
         <SectionIntro
          id="cta-heading"
          align="center"
          eyebrow="Get Started"
          heading="Ready to integrate PulsePay?"
          lead="Contact our enterprise team to discuss integration options, pricing, and access to the PulsePay platform."
        /> */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Cta to="/waitlist" size="lg" icon="arrow">
            Join the waitlist
          </Cta>
          <Cta to="/portfolio" variant="secondary" size="lg">
            View All Products
          </Cta>
        </div>
      </Section>
    </SiteShell>
  );
}
