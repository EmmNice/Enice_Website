
import type { ReactNode } from "react";
import { SiteShell } from "./SiteShell";
import { Container, Eyebrow, Section } from "./primitives";

/**
 * The shared layout for privacy, terms and compliance pages.
 *
 * Legal copy is presented at a comfortable reading width, with responsive
 * typography and spacing across mobile, tablet and desktop devices.
 *
 * Section bodies allow text selection so visitors can copy policy content.
 */

export function LegalPage({
  kicker,
  title,
  intro,
  lastUpdated,
  effectiveDate,
  sections,
}: {
  kicker: string;
  title: string;
  intro: string;
  lastUpdated: string;
  effectiveDate?: string;
  sections: { heading: string; body: ReactNode }[];
}) {
  return (
    <SiteShell>
      <Section spacing="tight" container={null} glow="center">
        <Container width="prose">
          <Eyebrow>{kicker}</Eyebrow>

          <h1 className="type-display mt-4 text-foreground sm:mt-5">
            {title}
          </h1>

          <p className="type-lead mt-4 sm:mt-6">{intro}</p>

          <div className="mt-6 space-y-2 sm:mt-7">
            <p className="type-meta uppercase tracking-[0.14em] sm:tracking-[0.18em]">
              Last updated · {lastUpdated}
            </p>

            {effectiveDate ? (
              <p className="type-meta uppercase tracking-[0.14em] sm:tracking-[0.18em]">
                Effective · {effectiveDate}
              </p>
            ) : null}
          </div>
        </Container>
      </Section>

      <Section spacing="tight" container="prose" divider data-motion-static>
        <ol className="space-y-9 sm:space-y-12">
          {sections.map((s, i) => (
            <li
              key={s.heading}
              data-motion-reveal
              className="legal-policy-item min-w-0"
            >
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-2">
                <span
                  aria-hidden="true"
                  className="shrink-0 font-mono text-[11px] font-semibold tracking-[0.18em] text-electric"
                >
                  /{String(i + 1).padStart(2, "0")}
                </span>

                <h2 className="min-w-0 text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-xl">
                  {s.heading}
                </h2>
              </div>

              <div
                data-allow-select
                className="mt-3 min-w-0 space-y-4 break-words text-[15px] leading-[1.75] text-bone-strong sm:mt-4 sm:text-base [&_a]:break-all [&_a]:text-electric [&_a]:underline [&_a]:underline-offset-2 [&_li]:mt-1.5 [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5"
              >
                {s.body}
              </div>
            </li>
          ))}
        </ol>
      </Section>
    </SiteShell>
  );
}
