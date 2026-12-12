import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/compliance")({
  head: () => pageHead("/compliance"),
  component: () => (
    <div className="compliance-kicker">
      <LegalPage
        lastUpdated="December 8, 2026"
        kicker="Compliance · Regulatory Posture"
        title="Regulatory Compliance"
        intro={
          "ENICE Technology Limited operates under the ENICE Group brand. We are committed to maintaining appropriate corporate, regulatory, and operational standards across our technology platforms and business activities.\n \nOur compliance framework is supported by formal corporate registration, data protection registration, and anti-money laundering registration in Nigeria, alongside international business identification."
        }

        sections={[
          {
            // Deliberately no RC number and no entity class ("Business Name", "Limited by Shares").
            // A regulator reading this page looks for exactly those, so they are worth adding, but
            // they are worth adding *correctly*, from the certificate, rather than inferred. Same
            // discipline as the Security Architecture section below, which states plainly what we do
            // not hold rather than implying it.
            heading: "Corporate Registration",
            body: (
              <>
                <p>
                  ENICE Technology Limited is duly incorporated in the federal Republic of Nigeria
                  under the Corporate Affairs Commision.
                </p>
                <ul className="m-0 list-none p-0 space-y-1">
                  <li>Legal Entity: ENICE Technology Limited</li>
                  <li>Registration Number: RC 9753253</li>
                  <li>Jurdisdiction: Federal Republic of Nigerian</li>
                  <li>Public Brand: ENICE Group</li>
                </ul>
              </>
            ),
          },
          {
            heading: "Data Protection Regulation",
            body: (
              <div className="space-y-4">
                <h2>Nigerian Data Protection Commission (NDPC)</h2>
                <p>
                  ENICE Technology Limited is registered with the Nigeria Data Protection Commission
                  as a Data Controller and Processor of Major Importance pursuant to the Nigeria
                  Data Protection Act, 2023.
                </p>

                <ul className="m-0 list-none p-0 space-y-1">
                  <li>Reistration Number: NDPC/DCP/165865</li>
                  {/* <li>Registration Date: 2 December 2026</li>
                  <li>Validity: 2 December 2026 - 2 December 2027</li> */}
                  <li>Regulatory Authority: Nigeria Data Protection Commission</li>
                </ul>
                <p>
                  We recognise our responsibilities concerning the lawful collection, processing,
                  storage and protection of personal data the privacy rights of individuals.
                </p>
              </div>
            ),
          },
          {
            heading: "Anti-Money Laundering Registration",
            body: (
              <div className="space-y-4">
                <h2>Special Control Unit Against Money Laundering (SCUML)</h2>
                <p>
                  ENICE Technology Limited has obtained SCUML registration under the anti-money
                  laundering regulatory framework administered through the Economic and Financial
                  Crimes Commision (EFCC).
                </p>
                <p>
                  Our commitment includes supporting applicable Anti-Money Laundering (AML) and
                  Counter-Financing of Terrorism (CFT) obligations, appropriate customer
                  verification processes and prevent illicit financial activities.
                </p>
              </div>
            ),
          },
          {
            heading: "International Business Identification",
            body: (
              <>
                <h2>Dun & Bradstreet (D-U-N-S)</h2>

                <p>
                  ENICE Technology Limited has been assigned a D-U-N-S Number by Dun & Bradstreet
                  following business verification,
                </p>

                <ul className="m-0 list-none p-0 space-y-1">
                  <li>D-U-N-S Number: 327083439</li>
                  <li>Organisation: ENICE Technology Limited</li>
                </ul>

                <p>
                  This identifier provides an internationally recognsed means of identifying our
                  business within global commercial and business verification systems.
                </p>
              </>
            ),
          },
          {
            heading: "Financial Infrastructure and Compliance Partnerships",
            body: (
              <>
                <p>
                  ENICE works with established third-party financial infrastructure and technology
                  providers to support its products and services.
                </p>
                <p>
                  Our financial arrangements include banking and transactional services through our
                  banking partner, alongside external identity verification and other specialised
                  technology providers.
                </p>
                <p>
                  These arrangements support our operational framework. They do not constitute
                  indepent banking or payment service licences held by ENICE Technology Limited.
                </p>
              </>
            ),
          },
          {
            heading: "Regulatory Enquiries",
            body: (
              <>
                <p>
                  For regulatory, compliance, audit and institutional enquiries, please contact our
                  compliance team.
                </p>
                <ul className="m-0 list-none p-0 space-y-1">
                  <li>
                    Email:{" "}
                    <a
                      href="mailto:compliance@enicehq.com"
                      className="font-medium text-primary hover:underline"
                    >
                      compliance@enicehq.com
                    </a>
                  </li>
                  <li>Organisation: ENICE Technology Limited</li>
                  <li>Brand: ENICE Group</li>
                </ul>
              </>
            ),
          },
        ]}
      />
    </div>
  ),
});
