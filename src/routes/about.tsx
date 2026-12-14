import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import {
  ACRONYM,
  ACRONYM_PHRASE,
  BUILD_BOLD_CLASS,
  BUILD_COPY,
  CLOSING_ATTRIBUTION,
  CLOSING_QUOTE,
  CORPORATE_EMAIL,
  LEADERSHIP,
  LEADERSHIP_NOTE,
  PRINCIPLES,
  PRODUCT_COUNT_TOKEN,
  VERTICALS,
} from "@/components/site/about/content";
import { SiteShell } from "@/components/site/SiteShell";
import { StyledText } from "@/components/site/StyledText";
import { Reveal } from "@/components/site/Reveal";
import { PRODUCTS } from "@/components/site/navigation";
import {
  CardIndex,
  Eyebrow,
  HairlineGrid,
  Panel,
  Section,
  SectionIntro,
} from "@/components/site/primitives";
import { useSectionFields, fieldText, fieldItems, fieldParagraphs } from "@/lib/cms/use-section";
import { breadcrumbJsonLd, ORGANIZATION_REF, pageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead("/about", [
      breadcrumbJsonLd([{ name: "About", path: "/about" }]),
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "About ENICE Group",
        description:
          "ENICE Group builds and operates software platforms for financial services, enterprise AI, and digital commerce.",
        url: `${SITE_URL}/about`,
        publisher: ORGANIZATION_REF,
      },
    ]),
  component: AboutPage,
});

const APPROVED_ABOUT_HEADING = "We build technology products. Then we operate them.";

const DUPLICATED_ABOUT_HEADING =
  "We build technology products. Then we operate them. Then we operate them.";

function normalizeAboutHeroHeading(heading: string): string {
  const plainHeading = heading.replace(/\[\[|\]\]/g, "").replace(/\s+/g, " ").trim();
  const duplicateSuffix = " Then we operate them.";

  // CMS content can retain an older duplicated ending, sometimes with emphasis markers.
  if (plainHeading.startsWith(APPROVED_ABOUT_HEADING)) {
    const remainder = plainHeading.slice(APPROVED_ABOUT_HEADING.length);
    if (!remainder || /^([.!?]\s*)*$/.test(remainder)) {
      return heading.includes("[[Then we operate them.]]")
        ? "We build technology products. [[Then we operate them.]]"
        : APPROVED_ABOUT_HEADING;
    }
  }

<<<<<<< HEAD
  if (plainHeading === DUPLICATED_ABOUT_HEADING || plainHeading.endsWith(duplicateSuffix)) {
    return heading.includes("[[Then we operate them.]]")
      ? "We build technology products. [[Then we operate them.]]"
      : APPROVED_ABOUT_HEADING;
=======
  if (heading.includes("[[Then we operate them.]]")) {
    return "We build technology products. [[Then we operate them.]]";
>>>>>>> d559ca20ca3ad47bf0a4bae2abcc2d26ff4f1a14
  }

  return heading;
}

function BandNumber({ children }: { children: string }) {
  return (
    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-bone-faint">
      {children}
    </span>
  );
}

function ProseBand({
  number,
  sectionKey,
  heading,
  headingId,
  paragraphs,
}: {
  number: string;
  sectionKey: string;
  heading: string;
  headingId: string;
  paragraphs: string[];
}) {
  const fields = useSectionFields(sectionKey);
  const body = fieldText(fields, "body", paragraphs.join("\n\n"));
  const rendered = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
      <div>
        <BandNumber>{number}</BandNumber>
        <h2 id={headingId} className="type-h2 mt-4 text-foreground">
          <StyledText
            text={fieldText(fields, "heading", heading)}
            accentClassName="text-electric"
          />
        </h2>
      </div>
      <div data-allow-select className="space-y-6">
        {rendered.map((paragraph, i) => (
          <p key={i} className="type-body">
            <StyledText text={paragraph} accentClassName="text-electric" />
          </p>
        ))}
      </div>
    </div>
  );
}

function AboutPage() {
  const hero = useSectionFields("about.hero");
  const acronym = useSectionFields("about.acronym");
  const values = useSectionFields("about.values");
  const build = useSectionFields("about.build");
  const verticalsSection = useSectionFields("about.verticals");
  const leadership = useSectionFields("about.leadership");
  const closing = useSectionFields("about.closing");

  const acronymEntries = fieldItems(acronym, "items", ACRONYM, (row) => {
    const word = typeof row.title === "string" ? row.title.trim() : "";
    if (!word) return null;
    return {
      word,
      description: typeof row.description === "string" ? row.description.trim() : "",
    };
  });

  const principles = fieldItems(values, "items", PRINCIPLES, (row) => {
    const title = typeof row.title === "string" ? row.title.trim() : "";
    if (!title) return null;
    return {
      title,
      body: typeof row.description === "string" ? row.description.trim() : "",
    };
  });

  const liveProducts = PRODUCTS.filter((p) => p.stage === "available").length;

  const buildParagraphs = fieldParagraphs(build, "body", BUILD_COPY).map((paragraph) =>
    paragraph.split(PRODUCT_COUNT_TOKEN).join(String(liveProducts)),
  );

  const verticals = fieldItems(verticalsSection, "items", VERTICALS, (row) => {
    const label = typeof row.title === "string" ? row.title.trim() : "";
    if (!label) return null;
    return {
      label,
      description: typeof row.description === "string" ? row.description.trim() : "",
    };
  });

  const team = fieldItems(leadership, "items", LEADERSHIP, (row) => {
    const role = typeof row.title === "string" ? row.title.trim() : "";
    if (!role) return null;
    return {
      role,
      scope: typeof row.description === "string" ? row.description.trim() : "",
      initial: typeof row.kicker === "string" ? row.kicker.trim() : "",
    };
  });

  const note = fieldText(leadership, "subheading", LEADERSHIP_NOTE);
  const noteEmailAt = note.indexOf(CORPORATE_EMAIL);

  return (
    <SiteShell>
      <Section
        spacing="loose"
        container="narrow"
        grid
        glow="spread"
        aria-labelledby="about-heading"
      >
        <SectionIntro
          level={1}
          id="about-heading"
          eyebrow={fieldText(hero, "eyebrow", "About ENICE Group")}
          heading={normalizeAboutHeroHeading(
            fieldText(hero, "heading", "We build technology products. Then we operate them."),
          )}
          className="max-w-5xl"
          leadClassName="max-w-4xl"
          lead={fieldText(
            hero,
            "subheading",
            "ENICE Group is the parent company behind a growing set of software products. We find real problems in financial services, commerce, and business communication, then build and run the platforms that solve them.",
          )}
        />
      </Section>

      <Section container="narrow" divider aria-labelledby="about-acronym-heading">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <div>
              <BandNumber>/01</BandNumber>
              <h2 id="about-acronym-heading" className="type-h2 mt-4 text-foreground">
                <StyledText
                  text={fieldText(acronym, "heading", "What the name stands for")}
                  accentClassName="text-electric"
                />
              </h2>
              <p className="type-lead mt-5">
                <StyledText
                  text={fieldText(acronym, "subheading", ACRONYM_PHRASE)}
                  accentClassName="text-electric"
                />
              </p>
            </div>

            <ol className="-mt-1">
              {acronymEntries.map(({ word, description }) => (
                <li
                  key={word}
                  className="flex items-baseline gap-6 border-t border-border py-5 first:border-t-0 first:pt-0 sm:gap-8"
                >
                  <span
                    aria-hidden
                    className="w-7 shrink-0 text-center font-mono text-2xl font-semibold leading-none text-electric sm:w-8 sm:text-[1.75rem]"
                  >
                    {word.charAt(0).toUpperCase()}
                  </span>
                  <span>
                    <span className="type-h3 block text-foreground">{word}</span>
                    {description && <span className="type-body mt-2 block">{description}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </Section>

      <Section container="narrow" divider aria-labelledby="about-story-heading">
        <Reveal>
          <ProseBand
            number="/02"
            sectionKey="about.story"
            heading="Our Story"
            headingId="about-story-heading"
            paragraphs={[
              "ENICE Group started from one observation: the biggest problems facing African businesses aren't problems of ambition, they're problems of infrastructure. The software systems and financial rails that large organisations rely on elsewhere have historically been too expensive, too inaccessible, or simply missing for businesses in emerging markets.",
              "We're building more than one product on the same foundation. The same engineering standards and shared infrastructure can support multiple purpose-built platforms, each serving a distinct need and strengthening the system around it.",
              "This isn't a collection of separate experiments. It's a deliberate approach: shared infrastructure compounds in value, and the quality of one product raises the bar for whatever we build next.",
            ]}
          />
        </Reveal>
      </Section>

      <Section container="narrow" divider aria-labelledby="about-mission-heading">
        <Reveal>
          <ProseBand
            number="/03"
            sectionKey="about.mission"
            heading="Our Mission"
            headingId="about-mission-heading"
            paragraphs={[
              "We want to build the technology layer that lets businesses, institutions, and developers across Africa, and eventually beyond, operate at real scale. Not software that works well enough, but software built with the reliability, security, and performance that institutional operations require.",
              "Our customers aren't test users. They're financial service providers, enterprise operations teams, and technology builders who need infrastructure they can stake their business on. We serve them with platforms that are secure by design and built to hold up under real commercial volume.",
              "We're aiming for structural impact, not just features. When payment infrastructure is reliable, commerce expands. When enterprise AI is trustworthy, teams get more done. When developer tools are solid, the next generation of companies gets built faster. That's the impact we're here for.",
            ]}
          />
        </Reveal>
      </Section>

      <Section
        container="narrow"
        tone="recessed"
        divider
        aria-labelledby="about-what-we-build-heading"
      >
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <div>
              <BandNumber>/04</BandNumber>
              <h2 id="about-what-we-build-heading" className="type-h2 mt-4 text-foreground">
                <StyledText
                  text={fieldText(build, "heading", "What We Build")}
                  accentClassName="text-electric"
                />
              </h2>
            </div>
            <div data-allow-select className="space-y-6">
              {buildParagraphs.map((paragraph, i) => (
                <p key={i} className="type-body">
                  <StyledText
                    text={paragraph}
                    accentClassName="text-electric"
                    boldClassName={BUILD_BOLD_CLASS}
                  />
                </p>
              ))}
            </div>
          </div>
        </Reveal>

        <HairlineGrid columns={3} className="mt-14">
          {verticals.map((v, i) => (
            <Reveal key={v.label} delay={i * 50} className="flex">
              <div className="flex h-full flex-col p-8">
                <Eyebrow className="text-[10px] tracking-[0.2em]">{v.label}</Eyebrow>
                <p className="type-body mt-3">{v.description}</p>
              </div>
            </Reveal>
          ))}
        </HairlineGrid>
      </Section>

      <Section
        id="leadership"
        className="scroll-mt-24"
        container="narrow"
        divider
        aria-labelledby="about-team-heading"
      >
        <Reveal>
          <div className="max-w-4xl">
            <BandNumber>/05</BandNumber>
            <h2 id="about-team-heading" className="type-h2 mt-4 text-foreground">
              <StyledText
                text={fieldText(leadership, "heading", "The Founding Team")}
                accentClassName="text-electric"
              />
            </h2>
            <p className="type-lead mt-5">
              ENICE Group was founded by operators and engineers who spent years inside the problems
              they now build solutions for.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((m, i) => (
            <Reveal key={m.role} delay={i * 60} className="flex">
              <Panel className="flex h-full flex-col gap-5 p-7">
                <span
                  aria-hidden
                  className="grid h-14 w-14 place-items-center rounded-xl border border-electric/20 bg-electric/[0.07]"
                >
                  <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-electric">
                    {m.initial}
                  </span>
                </span>
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-bone-strong">
                    {m.role}
                  </h3>
                  <p className="type-body mt-2">{m.scope}</p>
                </div>
              </Panel>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <Panel tone="quiet" className="mt-8 px-6 py-5">
            <p className="type-body">
              {noteEmailAt === -1 ? (
                note
              ) : (
                <>
                  {note.slice(0, noteEmailAt)}
                  <a
                    href={`mailto:${CORPORATE_EMAIL}`}
                    className="tap font-medium text-foreground underline-offset-2 transition-colors hover:text-electric hover:underline"
                  >
                    {CORPORATE_EMAIL}
                  </a>
                  {note.slice(noteEmailAt + CORPORATE_EMAIL.length)}
                </>
              )}
            </p>
          </Panel>
        </Reveal>
      </Section>

      <Section container="narrow" divider aria-labelledby="about-principles-heading">
        <Reveal>
          <div className="max-w-4xl">
            <BandNumber>/06</BandNumber>
            <h2 id="about-principles-heading" className="type-h2 mt-4 text-foreground">
              <StyledText
                text={fieldText(values, "heading", "Our Principles")}
                accentClassName="text-electric"
              />
            </h2>
            <p className="type-lead mt-5">
              <StyledText
                text={fieldText(
                  values,
                  "subheading",
                  "These aren't aspirational values written for a careers page. They're the standards we hold every decision, every system, and every person on the team to.",
                )}
                accentClassName="text-electric"
              />
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {principles.map((p, i) => (
            <Reveal key={p.title} delay={i * 50} className="flex">
              <Panel as="article" className="h-full p-8">
                <div className="flex items-start gap-4">
                  <span className="mt-1 shrink-0">
                    <CardIndex value={i + 1} />
                  </span>
                  <div>
                    <h3 className="type-h3 text-foreground">{p.title}</h3>
                    <p className="type-body mt-3">{p.body}</p>
                  </div>
                </div>
              </Panel>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section container="narrow" divider glow="center" aria-labelledby="about-outlook-heading">
        <Reveal>
          <ProseBand
            number="/07"
            sectionKey="about.outlook"
            heading="Looking Ahead"
            headingId="about-outlook-heading"
            paragraphs={[
              "The infrastructure African businesses depend on is still largely being built, and that gap is what we're focused on — over a ten-to-twenty-year horizon most organisations aren't structured to sustain. We're building a home-grown technology group that competes globally, not one that follows trends.",
              "This isn't charity. Demand for institutional-quality infrastructure is large, growing, and underserved, and we intend to supply it — with systems businesses on this continent can run on for the next generation.",
              "What we build is made for a global market: it scales across regions, meets international compliance standards, and is built to compete with any equivalent platform anywhere. To the businesses and builders who rely on us — we're committed to technology that matters, to a standard that matters, and to taking the time to do it properly.",
            ]}
          />
        </Reveal>

        <Reveal>
          <blockquote
            data-allow-select
            className="mt-14 text-center sm:mt-20"
            aria-label="Closing statement from the founders"
          >
            {fieldParagraphs(closing, "body", [CLOSING_QUOTE]).map((paragraph, i) => (
              <p key={i} className="type-h3 mx-auto max-w-3xl text-foreground">
                <StyledText text={paragraph} accentClassName="text-electric" />
              </p>
            ))}
            <div className="mt-8 flex items-center gap-5">
              <span aria-hidden className="rule-fade h-px flex-1" />
              <footer className="font-mono text-[12px] tracking-[0.14em] text-bone-faint">
                {fieldText(closing, "heading", CLOSING_ATTRIBUTION)}
              </footer>
              <span aria-hidden className="rule-fade h-px flex-1" />
            </div>
          </blockquote>
        </Reveal>
      </Section>
    </SiteShell>
  );
}
