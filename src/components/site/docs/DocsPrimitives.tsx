import { useState } from "react";
import type { ReactNode } from "react";
import { Copy, Check } from "lucide-react";
import { Section } from "@/components/site/primitives";

export const API_BASE_URL = "https://api.enicehq.com/v1";

export const NAV = [
  { id: "introduction", label: "Introduction" },
  { id: "authentication", label: "Authentication" },
  { id: "errors", label: "Errors & Rate Limits" },
  { id: "wallets", label: "Wallets" },
  { id: "ledger", label: "Ledger" },
  { id: "kyc", label: "KYC & Identity" },
  { id: "webhooks", label: "Webhooks" },
];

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

export function SplitRow({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="min-w-0">{left}</div>
      <div className="min-w-0 space-y-4">{right}</div>
    </div>
  );
}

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

export const INLINE_CODE =
  "rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[12px] text-bone-strong";
