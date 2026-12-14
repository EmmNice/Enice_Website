import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => pageHead("/privacy"),
  component: () => (
    <LegalPage
      lastUpdated="8 December, 2026"
      kicker="Legal · Data Protection"
      title="Privacy Policy"
      intro="Operated by ENICE Technology Limited"
      sections={[
        {
          heading: "Introduction",
          body: (
            <div className="space-y-4">
              <p>
                <strong>ENICE Technology Limited,</strong> operating under the ENICE Group brand, is
                committed to respecting and protecting the privacy of individuals who interact with
                our corporate website.
              </p>
              <p>
                This Privacy Policy explains how we collect, use, process, store and protect
                personal information when you visit{" "}
                <a href="https://enicehq.com">https://enicehq.com</a>, contact us, submit an enquiry
                or otherwise interact with our website.
              </p>
              <p>
                <strong>ENICE Technology Limited</strong> is registered with the Nigeria Data
                Protection Commission (NDPC) as a Data Controller and Processor of Major Importance
                under the Nigeria Data Protection Act, 2023.
              </p>
            </div>
          ),
        },
        {
          heading: "Information We Collect",
          body: (
            <div className="space-y-4">
              <p>
                Depending on how you interact with our website, we may collect the following
                categories of information:
              </p>
              <strong>Personal Information</strong>
              <ul className="list-disc space-y-2 pl-5">
                <li>Full name.</li>
                <li>Email address.</li>
                <li>Telephone number, where provided.</li>
                <li>Company or organisation name.</li>
                <li>Information submitted through contact forms and business enquiries.</li>
              </ul>
            </div>
          ),
        },
        {
          heading: "Technical Information",
          body: (
            <div className="space-y-4">
              <p>
                When you visit our website, certain technical information may be collected,
                depending on our website configuration. This may include:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>IP address.</li>
                <li>Browser type and version.</li>
                <li>Device information.</li>
                <li>Operating system.</li>
                <li>Pages visited and interaction data.</li>
                <li>Date and time of website access.</li>
              </ul>
              <p>
                We only collect information that is reasonably necessary for the purposes described
                in this Policy.
              </p>
            </div>
          ),
        },
        {
          heading: "How We Use Your Information",
          body: (
            <div className="space-y-4">
              <p>
                ENICE Technology Limited may use collected personal information for the following
                purposes:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>Responding to enquries and communications.</li>
                <li>Managing corporate and business relationships.</li>
                <li>Providing requested information about our company and products.</li>
                <li>Improving website functionality and user experience.</li>
                <li>Maintaining website security and preventing misuse.</li>
                <li>Meeting applicable legal and regulatory obligations.</li>
                <li>Communicating important corporate announcements where appropriate.</li>
              </ul>
              <p>
                We do not use personal information for purposes unrelated to the reason it was
                collected without an appropriate legal basis.
              </p>
            </div>
          ),
        },
        {
          heading: "Legal Basis for Processing",
          body: (
            <div className="space-y-4">
              <p>
                We process personal information in accordance with applicable data protection laws,
                including the Nigeria Data Protection Act, 2023.
              </p>
              <p>Depending on the circumstances, our legal basis for processing may include:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Consent:</strong> Where you voluntarily agree to a specific processing
                  activity.
                </li>
                <li>
                  <strong>Legitimate Interest:</strong> Where processing is necessary for legitimate
                  business purposes and does not override your fundamental rights and freedoms.
                </li>
                <li>
                  <strong>Contractual Necessity:</strong> Where processing is necessary to respond
                  to a request or fulfil an agreement.
                </li>
                <li>
                  <strong>Legal Obligations:</strong> Where processing is required to comply with
                  applicable laws or regulatory requirements.
                </li>
              </ul>
              <p>
                Where processing relies on consent, you may withdraw that consent, subject to
                applicable legal requirements.
              </p>
            </div>
          ),
        },
        {
          heading: "Cookies and Website Technologies",
          body: (
            <div className="space-y-4">
              <p>
                Our website may use cookies or similar technologies to support essential website
                functionality, security and user experience.
              </p>
              <p>
                Where applicable, these technologies may help us understand how visitors interact
                with our website and maintain certain website preferences.
              </p>
              <p>
                You may manage or disable cookies through your browser settings. However, disabling
                certain cookies may affect website functionality.
              </p>
              <p>
                Where consent is legally required for non-essential cookies or tracking
                technologies, we will seek appropriate consent.
              </p>
            </div>
          ),
        },
        {
          heading: "Sharing and Disclosure of Information",
          body: (
            <div className="space-y-4">
              <p>ENICE Technology Limited does not sell personal information to third parties.</p>
              <p>
                We may share personal information with trusted service providers where reasonably
                necessary to support our website operations and business activities.
              </p>
              <p>These may include:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>Website hosting and infrastructure providers.</li>
                <li>Email and communication service providers.</li>
                <li>Technical maintenance and security providers.</li>
                <li>Professional advisers and legal representatives.</li>
                <li>Government authorities and regulatory bodies where legally required.</li>
              </ul>
              <p>
                Where third parties process personal information on our behalf, we take appropriate
                steps to ensure that suitable data protection obligations and safeguards apply.
              </p>
              <p>
                We may also disclose information where necessary to protect our legal rights,
                investigate suspected unlawful activities or comply with applicable legal
                obligations.
              </p>
            </div>
          ),
        },
        {
          heading: "Data Storage, Security and Retention",
          body: (
            <div className="space-y-4">
              <p>
                We implement appropriate technical and organisational security measures designed to
                protect personal information against unauthorised access, accidental loss,
                alteration, misuse or disclosure.
              </p>
              <p>
                These measures may include access restrictions, authentication controls, secure
                infrastructure and other appropriate safeguards.
              </p>
              <p>
                Personal information is retained only for as long as reasonably necessary to fulfil
                the purposes for which it was collected, meet applicable legal obligations, resolve
                disputes or protect legitimate business interests.
              </p>
              <p>
                When information is no longer required, we take appropriate steps to securely
                delete, anonymise or otherwise dispose of it.
              </p>
              <p>
                Although we take reasonable precautions, no internet transmission or electronic
                storage system can be guaranteed to be completely secure.
              </p>
            </div>
          ),
        },
        {
          heading: "International Data Transfers",
          body: (
            <div className="space-y-4">
              <p>
                Where personal information is transferred or accessed outside Nigeria through our
                service providers or infrastructure arrangements, ENICE Technology Limited will take
                appropriate steps to ensure that such transfers comply with applicable Nigerian data
                protection requirements.
              </p>
              <p>
                These safeguards may include appropriate contractual protections, recognised
                transfer mechanisms and other measures required by applicable law.
              </p>
            </div>
          ),
        },
        {
          heading: "Your Privacy Rights",
          body: (
            <div className="space-y-4">
              <p>
                Subject to applicable law, individuals whose personal information we process may
                have the right to:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>Request access to their personal information.</li>
                <li>Request correction of inaccurate or incomplete information.</li>
                <li>Request deletion of personal information where legally applicable.</li>
                <li>Withdraw consent where processing is based on consent.</li>
                <li>Object to certain processing activities.</li>
                <li>Request restriction of processing in applicable circumstances.</li>
                <li>
                  Request a copy of their personal information in a portable format where
                  applicable.
                </li>
                <li>Lodge a complaint with the NDPC.</li>
              </ul>
              <p>
                To exercise these rights, you may contact our compliance team using the contact
                details provided below.
              </p>
              <p>
                We may request reasonable information to verify your identity before responding to a
                privacy request.
              </p>
            </div>
          ),
        },
        {
          heading: "Third-Party Websites",
          body: (
            <div className="space-y-4">
              <p>
                Our website may contain links to external websites, applications or services
                operated by third parties.
              </p>
              <p>
                This Privacy Policy does not govern the privacy practices of those external
                platforms.
              </p>
              <p>
                We encourage visitors to review the relevant privacy policies before submitting
                personal information to third-party websites.
              </p>
              <p>
                ENICE Technology Limited is not responsible for the privacy practices or security
                arrangements of websites that we do not operate or control.
              </p>
            </div>
          ),
        },
        {
          heading: "Children's Privacy",
          body: (
            <div className="space-y-4">
              <p>
                Our corporate website is not specifically directed at children, and we do not
                knowingly seek to collect personal information from children without an appropriate
                legal basis and required authorisation.
              </p>
              <p>
                If we become aware that personal information has been collected inappropriately from
                a child, we will take reasonable steps to address the situation in accordance with
                applicable law.
              </p>
            </div>
          ),
        },
        {
          heading: "Changes to This Privacy Policy",
          body: (
            <div className="space-y-4">
              <p>
                ENICE Technology Limited may update this Privacy Policy from time to time to reflect
                changes in our business operations, website functionality, technology, legal
                obligations or regulatory requirements.
              </p>
              <p>
                Any revised version will be published on this page with an updated revision date.
              </p>
              <p>We encourage visitors to review this Policy periodically.</p>
            </div>
          ),
        },
        {
          heading: "Contact and Privacy Enquiries",
          body: (
            <div className="space-y-4">
              <p>
                For questions, privacy requests, complaints or enquiries concerning this Privacy
                Policy or the processing of personal information, please contact:
              </p>
              <p>
                ENICE Technology Limited
                <br />
                Public Brand: ENICE Group
                <br />
                Registration Number: RC 9753253
                <br />
                Website: <a href="https://enicehq.com">www.enicehq.com</a>
              </p>
              <p>
                Privacy and Compliance Enquiries:{" "}
                <a href="mailto:compliance@enicehq.com">compliance@enicehq.com</a>.
              </p>
              <p>
                General Enquiries: <a href="mailto:corporate@enicehq.com">corporate@enicehq.com</a>.
              </p>
              <p>
                Regulatory Authority:
                <br />
                Nigeria Data Protection Commission (NDPC)
              </p>
            </div>
          ),
        },
      ]}
    />
  ),
});
