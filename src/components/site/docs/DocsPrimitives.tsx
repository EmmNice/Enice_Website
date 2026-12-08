// Reusable documentation navigation, code and reference primitives.

import { useState } from "react";
import type { ReactNode } from "react";
import { Copy, Check } from "lucide-react";
import { Section } from "@/components/site/primitives";

/**
 * The published API base.
 *
 * It was written out by hand in three places, the header chip and two examples, which is how a
 * reference ends up documenting a host it no longer answers on. One constant, interpolated
 * everywhere, so the prose and the examples cannot disagree.
 *
 * The previous value, `api.enice.group`, was a domain that was never registered: it did not
 * resolve, so every example on this page pointed at nothing. The base now sits under the domain
 * the site actually runs on, and access is issued per account rather than assumed public.
 */
export const API_BASE_URL = "https://api.enicehq.com/v1";

// ─── Sidebar nav ──────────────────────────────────────────────────────────────

export const NAV = [
  { id: "introduction", label: "Introduction" },
  { id: "authentication", label: "Authentication" },
  { id: "errors", label: "Errors & Rate Limits" },
  { id: "wallets", label: "Wallets" },
  { id: "ledger", label: "Ledger" },
  { id: "kyc", label: "KYC & Identity" },
  { id: "webhooks", label: "Webhooks" },
];

// ─── Method badge ─────────────────────────────────────────────────────────────

/**
 * HTTP verbs are the one place on the site where distinct hues carry meaning rather than
 * decoration: a developer scanning a reference reads the colour before the word. The set is still
 * drawn from the system's three accents, positive for a safe read, the brand accent for a write, destructive
 * for a delete, at pill scale, so the page never accumulates a field of colour.
 */
const METHOD_COLORS: Record<string, string> = {
  GET: "border-positive/25 bg-positive/[0.08] text-positive",
  POST: "border-electric/25 bg-electric/[0.08] text-electric",
  PUT: "border-electric/25 bg-electric/[0.08] text-electric",
  PATCH: "border-electric/25 bg-electric/[0.08] text-electric",
  DELETE: "border-destructive/25 bg-destructive/[0.08] text-destructive",
};

export function MethodBadge({ method }: { method: string }) {
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-widest ${METHOD_COLORS[method] ?? "border-border bg-surface-1 text-bone-strong"}`}
    >
      {method}
    </span>
  );
}

// ─── Code block ───────────────────────────────────────────────────────────────

/**
 * A highlighted example.
 *
 * The examples used to carry their own theme, a `#0d1117` GitHub-dark panel with sky, amber and
 * violet tokens, which was the brightest thing on any page and belonged to no palette the site
 * uses. The highlighting now runs on five roles only, all from the system:
 *
 * - `text-bone-faint`  comments
 * - `text-electric`        object keys, and a pending state
 * - `text-bone-strong` string literals
 * - `text-bone-soft`   numbers, booleans, null, and the block's base text
 * - `text-positive`    a verb or value that reports success
 *
 * Five roles is the ceiling on purpose. A reference is read, not admired, and a token per data
 * type turns a code sample into a legend the reader has to learn first.
 */
export function CodeBlock({ title, code }: { title?: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      data-allow-select
      className="overflow-hidden rounded-lg border border-border bg-surface-1 text-[12.5px]"
    >
      {title && (
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <span className="font-mono text-[10px] tracking-[0.18em] text-bone-faint">{title}</span>
          <button
            type="button"
            onClick={copy}
            className="flex items-center gap-1.5 rounded px-2 py-1 text-[10px] font-semibold text-bone-soft transition-colors hover:bg-surface-3 hover:text-foreground"
          >
            {copied ? (
              <>
                <Check aria-hidden className="h-3 w-3" />
                Copied
              </>
            ) : (
              <>
                <Copy aria-hidden className="h-3 w-3" />
                Copy
              </>
            )}
          </button>
        </div>
      )}
      <pre className="overflow-x-auto p-5 font-mono leading-[1.75] text-bone-soft whitespace-pre">
        <code dangerouslySetInnerHTML={{ __html: code }} />
      </pre>
    </div>
  );
}

// ─── Section wrapper ─────────────────────────────────────────────────────────

/**
 * One block of the reference.
 *
 * Renders its own heading so the band and the `aria-labelledby` that names it cannot come apart,
 * and takes its rhythm from the system's `tight` spacing rather than a hand-picked `py-16`. The
 * heading sits at the `h3` type role while remaining an `h2` in the outline: it is a subsection of
 * the page's one `h1`, and at display scale eight of them in a column would read as eight pages.
 */
export function DocSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Section
      id={id}
      spacing="tight"
      container={null}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-24 border-t border-border first:border-t-0 first:pt-0"
    >
      <h2 id={`${id}-heading`} className="type-h3 text-foreground">
        {title}
      </h2>
      {children}
    </Section>
  );
}

// ─── Split row ────────────────────────────────────────────────────────────────

export function SplitRow({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="min-w-0">{left}</div>
      <div className="min-w-0 space-y-4">{right}</div>
    </div>
  );
}

// ─── Param table ──────────────────────────────────────────────────────────────

/**
 * A parameter row.
 *
 * Name and description are a `dt`/`dd` pair inside the enclosing `dl`. They were two anonymous
 * `div`s, so a screen reader read a reference of forty parameters as a flat run of text with
 * nothing tying a name to what it does.
 */
export function ParamRow({
  name,
  type,
  required,
  desc,
}: {
  name: string;
  type: string;
  required?: boolean;
  desc: string;
}) {
  return (
    <div className="flex flex-col gap-1 border-t border-border py-4 first:border-t-0 sm:flex-row sm:gap-6">
      <dt className="flex shrink-0 items-baseline gap-2 sm:w-48">
        <span className="font-mono text-[13px] font-semibold text-foreground">{name}</span>
        {required && (
          <span className="text-[10px] font-semibold uppercase tracking-widest text-destructive">
            required
          </span>
        )}
      </dt>
      <dd className="min-w-0">
        <span className="font-mono text-[11px] text-bone-faint">{type}</span>
        <p className="mt-0.5 text-[13.5px] leading-relaxed text-bone-soft">{desc}</p>
      </dd>
    </div>
  );
}

/** The inline `<code>` treatment used inside reference prose. */
export const INLINE_CODE =
  "rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[12px] text-bone-strong";
