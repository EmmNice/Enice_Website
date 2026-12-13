import { useState, type ElementType } from "react";
import { Clock, CheckCircle2, Circle, Zap } from "lucide-react";
import {
  HairlineGrid,
  Panel,
  Section,
  SectionIntro,
  Tag,
  TextLink,
} from "@/components/site/primitives";
import { useSectionFields, fieldItems, fieldText } from "@/lib/cms/use-section";

type Status = "completed" | "in-progress" | "planned";

interface Milestone {
  when: string;
  quarter: string;
  status: Status;
  product: string;
  title: string;
  body: string;
  tags: string[];
}

const MILESTONES: Milestone[] = [
  {
    when: "Q1 2026",
    quarter: "Q1 2026",
    status: "completed",
    product: "ENICE Core",
    title: "Shared Ecosystem Framework",
    body: "The unified AI pipeline, ledger, and compliance backbone that now underpins every ENICE product.",
    tags: ["Infrastructure", "AI", "Compliance"],
  },
  {
    when: "Q3 2026",
    quarter: "Q3 2026",
    status: "completed",
    product: "PulsePay",
    title: "Extended Pilot with Regional Treasury Partners",
    body: "PulsePay's digital payment and money transfer services, including virtual cards and bill payments, extended to regional treasury partners.",
    tags: ["Payments", "Transfers", "Virtual Cards"],
  },
  {
    when: "Q4 2026",
    quarter: "Q4 2026",
    status: "in-progress",
    product: "PrideTrade",
    title: "PrideTrade Waitlist and Platform Preview",
    body: "Early access to the digital asset platform for users already holding funds on PulsePay, ahead of the public launch.",
    tags: ["Digital Assets", "Custody"],
  },
  {
    when: "Q2 2026",
    quarter: "Q2 2026",
    status: "in-progress",
    product: "PulsePay",
    title: "Developer API Public Beta",
    body: "The ENICE Core API opens to verified integration partners, with wallet issuance, ledger and KYC endpoints available in a sandbox.",
    tags: ["API", "Developer", "Fintech"],
  },
  {
    when: "H1 2027",
    quarter: "H1 2027",
    status: "planned",
    product: "PulsePay",
    title: "PulsePay General Availability",
    body: "Expanded access to PulsePay's digital payments, money transfers, virtual cards, bill payments and money management services.",
    tags: ["Fintech", "Multi-Currency", "Treasury"],
  },
  {
    when: "2027",
    quarter: "2027",
    status: "planned",
    product: "PrideTrade",
    title: "PrideTrade Public Launch",
    body: "Trading, custody and transfers open to early-access accounts.",
    tags: ["Digital Assets", "Trading"],
  },
  {
    when: "2027",
    quarter: "2027",
    status: "planned",
    product: "ENICE Core",
    title: "Universal Financial Hub",
    body: "A global virtual-dollar and asset infrastructure layer connecting institutional liquidity across markets through a single API.",
    tags: ["Infrastructure", "Global", "Liquidity"],
  },
];

const STATUS_CONFIG: Record<
  Status,
  {
    label: string;
    icon: ElementType;
    tone: "neutral" | "accent" | "positive";
    pillClassName?: string;
    dot: string;
  }
> = {
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    tone: "positive",
    dot: "bg-positive",
  },
  "in-progress": {
    label: "In Progress",
    icon: Zap,
    tone: "accent",
    dot: "bg-electric",
  },
  planned: {
    label: "Planned",
    icon: Clock,
    tone: "neutral",
    pillClassName: "text-bone-faint",
    dot: "bg-bone-faint",
  },
};

const META_KEYS = ["when", "status", "product", "tags"] as const;

function toStatus(value: string): Status {
  return value === "completed" || value === "in-progress" ? value : "planned";
}

function parseMilestone(title: string, description: string): Milestone {
  const meta = new Map<string, string>();
  const lines = description.split("\n");

  let cursor = 0;
  for (; cursor < lines.length; cursor++) {
    const line = lines[cursor].trim();
    if (!line) continue;
    const match = /^([a-z]+)\s*:\s*(.*)$/i.exec(line);
    const key = match?.[1].toLowerCase();
    if (!key || !(META_KEYS as readonly string[]).includes(key)) break;
    meta.set(key, (match?.[2] ?? "").trim());
  }

  const when = meta.get("when") ?? "";
  return {
    when,
    quarter: when,
    status: toStatus(meta.get("status") ?? ""),
    product: meta.get("product") ?? "",
    title,
    body: lines.slice(cursor).join("\n").trim(),
    tags: (meta.get("tags") ?? "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  };
}

const TABS: { key: "all" | Status; label: string }[] = [
  { key: "all", label: "All" },
  { key: "completed", label: "Completed" },
  { key: "in-progress", label: "In Progress" },
  { key: "planned", label: "Planned" },
];

function MilestoneCard({ m }: { m: Milestone }) {
  const cfg = STATUS_CONFIG[m.status];
  const Icon = cfg.icon;

  return (
    <Panel as="article" interactive className="flex h-full flex-col p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Tag tone={cfg.tone} className={cfg.pillClassName}>
            <Icon aria-hidden className="h-3 w-3 shrink-0" strokeWidth={2.5} />
            {cfg.label}
          </Tag>
          {m.when && (
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-bone-faint">
              {m.when}
            </span>
          )}
        </div>
        {m.product && (
          <span className="shrink-0 rounded-md border border-border bg-surface-1 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-bone-faint">
            {m.product}
          </span>
        )}
      </div>

      <h3 className="type-h3 mt-5 text-foreground">{m.title}</h3>

      <p className="type-body mt-3">{m.body}</p>

      {m.tags.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {m.tags.map((t) => (
            <span
              key={t}
              className="rounded-md border border-border bg-surface-1 px-2 py-0.5 text-[11px] font-medium text-bone-soft"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </Panel>
  );
}

export function Roadmap() {
  const [tab, setTab] = useState<"all" | Status>("all");
  const section = useSectionFields("home.roadmap");

  const milestones = fieldItems(section, "items", MILESTONES, (row) => {
    const title = typeof row.title === "string" ? row.title.trim() : "";
    if (!title) return null;
    const milestone = parseMilestone(
      title,
      typeof row.description === "string" ? row.description : "",
    );
    const retired = /\b(pulseassist|faga|devapay|epulse|pulsex)\b/i;
    return retired.test(milestone.title) || retired.test(milestone.product ?? "")
      ? null
      : milestone;
  });

  const filtered = tab === "all" ? milestones : milestones.filter((m) => m.status === tab);

  const counts = {
    all: milestones.length,
    completed: milestones.filter((m) => m.status === "completed").length,
    "in-progress": milestones.filter((m) => m.status === "in-progress").length,
    planned: milestones.filter((m) => m.status === "planned").length,
  };

  return (
    <Section id="roadmap" divider aria-labelledby="roadmap-strategic-heading">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <SectionIntro
          id="roadmap-strategic-heading"
          eyebrow="Strategic Roadmap"
          heading={fieldText(section, "heading", "Built step by step, for the long run.")}
          lead={fieldText(
            section,
            "subheading",
            "Our roadmap follows the maturity of the platforms we operate, sequenced so each step builds on the last.",
          )}
          className="max-w-4xl"
          leadClassName="max-w-4xl"
        />
        <TextLink to="/contact" className="shrink-0 pb-2">
          Partner with us
        </TextLink>
      </div>

      <HairlineGrid columns={4} className="mt-10">
        {(["completed", "in-progress", "planned"] as const).map((s) => {
          const cfg = STATUS_CONFIG[s];
          return (
            <div key={s} className="px-5 py-4">
              <div className="flex items-center gap-2">
                <span aria-hidden className={`h-2 w-2 rounded-full ${cfg.dot}`} />
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bone-faint">
                  {cfg.label}
                </span>
              </div>
              <div className="tnum mt-2 text-2xl font-semibold tracking-tight text-foreground">
                {counts[s]}
              </div>
            </div>
          );
        })}
        <div className="px-5 py-4">
          <div className="flex items-center gap-2">
            <span aria-hidden className="h-2 w-2 rounded-full bg-bone-strong" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bone-faint">
              Total
            </span>
          </div>
          <div className="tnum mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {counts.all}
          </div>
        </div>
      </HairlineGrid>

      <div
        role="group"
        aria-label="Filter milestones by status"
        className="mt-10 flex items-center gap-1 rounded-lg border border-border bg-surface-1 p-1 sm:w-fit"
      >
        {TABS.map((t) => {
          const selected = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={selected}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 rounded-md px-4 py-2 text-[12px] font-semibold transition-colors ${
                selected
                  ? "bg-surface-3 text-foreground"
                  : "text-bone-soft hover:bg-surface-2 hover:text-foreground"
              }`}
            >
              {t.label}
              <span
                className={`tnum rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  selected ? "bg-electric/[0.12] text-electric" : "bg-transparent text-bone-faint"
                }`}
              >
                {counts[t.key]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {filtered.map((m) => (
          <MilestoneCard key={`${m.when}-${m.title}`} m={m} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="panel-quiet mt-8 flex flex-col items-center justify-center py-16 text-center">
          <Circle aria-hidden className="h-8 w-8 text-bone-faint" />
          <p className="mt-4 text-[14px] text-bone-soft">No milestones in this category yet.</p>
        </div>
      )}
    </Section>
  );
}
