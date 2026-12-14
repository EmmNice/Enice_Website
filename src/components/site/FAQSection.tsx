import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Reveal } from "./Reveal";
import { StyledText } from "./StyledText";
import { Section, SectionIntro } from "./primitives";
import { FAQS } from "@/lib/faqs";
import { faqJsonLd } from "@/lib/seo";
import { useSectionFields, fieldText, fieldItems } from "@/lib/cms/use-section";

export function FAQSection() {
  const faq = useSectionFields("home.faq");

  const entries = fieldItems(faq, "items", FAQS as { q: string; a: string }[], (row) => {
    const q = typeof row.question === "string" ? row.question.trim() : "";
    const a = typeof row.answer === "string" ? row.answer.trim() : "";
    return q && a ? { q, a } : null;
  });

  return (
    <Section id="faq" divider container="narrow" aria-labelledby="faq-heading">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd(entries)).replace(/</g, "\\u003c"),
        }}
      />

      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <div className="lg:sticky lg:top-28">
            <SectionIntro
              id="faq-heading"
              eyebrow={fieldText(faq, "eyebrow", "Frequently asked")}
              heading={fieldText(faq, "heading", "Questions, answered.")}
              lead={fieldText(
                faq,
                "subheading",
                "A plain look at the company, the products, and the technology behind them.",
              )}
            />
          </div>
        </Reveal>

        <Reveal delay={60}>
          <Accordion type="single" collapsible className="w-full border-t border-border">
            {entries.map((f, i) => (
              <AccordionItem key={f.q} value={`item-${i}`} className="border-border">
                <AccordionTrigger className="gap-6 py-5 text-left text-[15px] font-medium tracking-tight text-foreground hover:text-electric hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent
                  data-allow-select
                  className="pb-6 pr-8 text-[14px] leading-relaxed text-bone-soft"
                >
                  <StyledText text={f.a} accentClassName="text-electric" />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </Section>
  );
}
