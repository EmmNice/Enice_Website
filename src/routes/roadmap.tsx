import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/site";
import { SiteShell } from "@/components/site/SiteShell";
import { Roadmap } from "@/components/site/Roadmap";
import { Section, SectionIntro } from "@/components/site/primitives";
import { ORGANIZATION_REF, breadcrumbJsonLd, pageHead } from "@/lib/seo";

export const Route = createFileRoute("/roadmap")({
  head: () =>
    pageHead("/roadmap", [
      breadcrumbJsonLd([{ name: "Roadmap", path: "/roadmap" }]),
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "ENICE Group Product Roadmap",
        description:
          "Public product roadmap for ENICE Group: completed milestones, active products, and what we are building next.",
        url: `${SITE_URL}/roadmap`,
        publisher: ORGANIZATION_REF,
      },
    ]),
  component: RoadmapPage,
});

function RoadmapPage() {
  return (
    <SiteShell>
      <Section spacing="tight" glow="center" aria-labelledby="roadmap-heading">
        <div className="road-map">
          <SectionIntro
            level={1}
            id="roadmap-heading"
            eyebrow="Execution · Product Timeline"
            heading="Roadmap"
            className="max-w-5xl"
            leadClassName="max-w-4xl"
            lead="Milestones completed, products in progress, and what we're building next. We publish this openly so partners can plan ahead."
          />
        </div>
      </Section>

      <Roadmap />
    </SiteShell>
  );
}
