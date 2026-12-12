import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => pageHead("/terms"),
  component: () => (
    <div className="terms-kicker">
        <LegalPage
      lastUpdated="December 8, 2026"
      effectiveDate="December 8, 2026"
      kicker="Legal · Service Agreement"
      title="Terms of Service"
      intro="Operated by ENICE Technology Limited."
      sections={[
        {
          heading: "Introduction and Acceptance",
          body: (
            <div className="space-y-4">
              <p>
                ENICE Group is the corporate and public-facing brand of ENICE
                Technology Limited, a company incorporated under the laws of
                the Federal Republic of Nigeria.
              </p>
              <p>
                These Terms of Service govern access to and use of the
                official ENICE Group website,{" "}
                <a
                  href="https://www.enicehq.com"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-primary hover:underline"
                >
                  www.enicehq.com
                </a>
                , including its corporate information, publications,
                announcements and other website content.
              </p>
              <p>
                By accessing or using this website, you acknowledge that you
                have read and agreed to these Terms. If you do not agree, you
                should discontinue using the website.
              </p>
            </div>
          ),
        },
        {
          heading: "Scope of Services",
          body: (
            <div className="space-y-4">
              <p>
                ENICE Technology Limited develops and manages technology
                products, digital platforms and business initiatives under
                the ENICE Group brand.
              </p>
              <p>
                These Terms apply specifically to the ENICE Group corporate
                website and do not automatically govern individual products
                or services.
              </p>
              <p>
                Products such as PulsePay, Pulse Assist, PRIDE and other
                current or future ventures may have separate Terms of
                Service, Privacy Policies and applicable agreements.
              </p>
              <p>
                Where separate product-specific terms exist, those terms
                govern the use of the relevant product or service.
              </p>
            </div>
          ),
        },
        {
          heading: "Website Access and Acceptable Use",
          body: (
            <div className="space-y-4">
              <p>
                Users may access this website for lawful purposes, including
                obtaining corporate information, exploring our products and
                services, reviewing announcements and making legitimate
                business enquiries.
              </p>
              <p>You agree not to:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  Use the website for fraudulent, unlawful or misleading
                  activities.
                </li>
                <li>
                  Attempt unauthorised access to our systems, servers or
                  administrative environments.
                </li>
                <li>
                  Interfere with the security, availability or functionality
                  of the website.
                </li>
                <li>Introduce malicious software or harmful code.</li>
                <li>
                  Copy, scrape or extract website content without appropriate
                  authorisation.
                </li>
                <li>
                  Misrepresent your identity or affiliation with ENICE
                  Technology Limited.
                </li>
              </ul>
              <p>
                We reserve the right to restrict or suspend access where
                necessary to protect our website, systems and legitimate
                business interests.
              </p>
            </div>
          ),
        },
        {
          heading: "Intellectual Property Rights",
          body: (
            <div className="space-y-4">
              <p>
                Unless otherwise stated, the intellectual property displayed
                on this website belongs to ENICE Technology Limited or is
                used under appropriate authorisation.
              </p>
              <p>
                This includes our corporate identity, logos, trademarks,
                website designs, written materials, graphics, publications
                and other proprietary content.
              </p>
              <p>
                You may access and view publicly available content for
                personal and legitimate informational purposes. However,
                you may not reproduce, distribute, modify or commercially
                exploit our proprietary materials without prior written
                permission, except where permitted by applicable law.
              </p>
              <p>
                Nothing in these Terms grants you ownership or unrestricted
                rights to ENICE intellectual property.
              </p>
            </div>
          ),
        },
        {
          heading: "Privacy and Data Protection",
          body: (
            <div className="space-y-4">
              <p>
                ENICE Technology Limited recognises the importance of
                personal data protection and privacy.
              </p>
              <p>
                Personal information collected through this website will be
                handled in accordance with applicable data protection laws,
                including the Nigeria Data Protection Act, 2023.
              </p>
              <p>
                We implement appropriate organisational and technical
                measures designed to protect personal information against
                unauthorised access, loss, misuse or disclosure.
              </p>
              <p>
                For further information concerning the collection,
                processing, storage and protection of personal information,
                please refer to our{" "}
                <a
                  href="/privacy"
                  className="font-medium text-primary hover:underline"
                >
                  Privacy Policy
                </a>
                .
              </p>
            </div>
          ),
        },
        {
          heading: "Third-Party Websites and Services",
          body: (
            <div className="space-y-4">
              <p>
                Our website may contain links to external websites,
                platforms or services operated by third parties.
              </p>
              <p>
                Such links are provided for informational and convenience
                purposes. ENICE Technology Limited does not control or
                assume responsibility for the content, security,
                availability or privacy practices of external websites.
              </p>
              <p>
                Access to third-party websites is subject to their
                respective terms and policies.
              </p>
              <p>
                The presence of an external link does not automatically
                constitute an endorsement, partnership or formal
                affiliation.
              </p>
            </div>
          ),
        },
        {
          heading: "Website Availability and Disclaimer",
          body: (
            <div className="space-y-4">
              <p>
                We make reasonable efforts to maintain the availability,
                accuracy and reliability of our corporate website.
              </p>
              <p>
                However, we do not guarantee uninterrupted access or that
                all website content will always be complete, current or
                error-free.
              </p>
              <p>
                The website may occasionally be unavailable due to
                maintenance, technical issues, infrastructure interruptions,
                security incidents or circumstances beyond our reasonable
                control.
              </p>
              <p>
                Information published on this website is provided for
                general corporate and informational purposes. References
                to products, services, partnerships or business initiatives
                do not necessarily constitute an offer, guarantee of
                availability or promise of future performance.
              </p>
            </div>
          ),
        },
        {
          heading: "Limitation of Liability",
          body: (
            <div className="space-y-4">
              <p>
                To the extent permitted by applicable law, ENICE Technology
                Limited shall not be liable for indirect, incidental,
                special or consequential losses arising from the use of,
                or inability to access, the ENICE Group corporate website.
              </p>
              <p>
                Nothing in these Terms excludes liability for fraud,
                wilful misconduct or any liability that cannot lawfully
                be excluded under applicable Nigerian law.
              </p>
              <p>
                These limitations apply to the corporate website only and
                do not replace the liability provisions contained in
                separate product agreements or service-specific contracts.
              </p>
            </div>
          ),
        },
        {
          heading: "Changes to These Terms",
          body: (
            <div className="space-y-4">
              <p>
                ENICE Technology Limited reserves the right to update or
                revise these Terms to reflect changes in our business
                operations, website functionality, legal obligations or
                applicable regulatory requirements.
              </p>
              <p>
                Any revised Terms will be published on this page with an
                updated revision date.
              </p>
              <p>
                Users are encouraged to review this page periodically to
                remain informed of applicable changes.
              </p>
            </div>
          ),
        },
        {
          heading: "Governing Law and Contact Information",
          body: (
            <div className="space-y-4">
              <p>
                These Terms shall be governed by and interpreted in
                accordance with the laws of the Federal Republic of Nigeria.
              </p>
              <p>
                Any disputes arising from the use of this website or the
                interpretation of these Terms shall be subject to the
                jurisdiction of the competent courts of Nigeria.
              </p>
              <p>
                For legal, corporate or general enquiries, please contact:
              </p>
              <div className="space-y-2">
                <p className="font-medium text-foreground">
                  ENICE Technology Limited
                </p>
                <p>Public Brand: ENICE Group</p>
                <p>Registration Number: RC 9753253</p>
                <p>
                  Website:{" "}
                  <a
                    href="https://www.enicehq.com"
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-primary hover:underline"
                  >
                    www.enicehq.com
                  </a>
                </p>
                <p>
                  General Enquiries:{" "}
                  <a
                    href="mailto:corporate@enicehq.com"
                    className="font-medium text-primary hover:underline"
                  >
                    corporate@enicehq.com
                  </a>
                </p>
              </div>
            </div>
          ),
        },
      ]}
      />
    </div>
  ),
});