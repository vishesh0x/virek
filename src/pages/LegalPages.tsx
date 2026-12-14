import { Link } from 'react-router-dom';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';

interface LegalSection {
  heading: string;
  body: string[];
}

function LegalDocument({
  title,
  seoTitle,
  seoDescription,
  canonicalPath,
  breadcrumbLabel,
  updatedDate,
  sections,
}: {
  title: string;
  seoTitle: string;
  seoDescription: string;
  canonicalPath: string;
  breadcrumbLabel: string;
  updatedDate: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        canonicalPath={canonicalPath}
        schema={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: breadcrumbLabel, path: canonicalPath },
        ])}
      />

      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-[780px] px-5 sm:px-8 space-y-10">
          <div className="text-center space-y-3 border-b border-[#E2E2DC] dark:border-[#232327] pb-8">
            <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
              Legal Document · Effective {updatedDate}
            </p>
            <h1 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#111111] dark:text-[#F5F5F2]">
              {title}
            </h1>
          </div>

          <div className="space-y-8">
            {sections.map((sec) => (
              <div key={sec.heading} className="space-y-2.5">
                <h2 className="font-display text-lg font-medium text-[#111111] dark:text-[#F5F5F2]">
                  {sec.heading}
                </h2>
                {sec.body.map((p) => (
                  <p key={p} className="text-sm leading-[1.7] text-[#555550] dark:text-[#A0A09A]">
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </div>

          <div className="pt-8 border-t border-[#E2E2DC] dark:border-[#232327] flex flex-wrap items-center justify-center gap-5 text-xs text-[#555550] dark:text-[#A0A09A]">
            <Link to="/privacy" className="hover:text-[#111111] dark:hover:text-white underline underline-offset-4">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#111111] dark:hover:text-white underline underline-offset-4">
              Terms of Service
            </Link>
            <Link to="/refund-policy" className="hover:text-[#111111] dark:hover:text-white underline underline-offset-4">
              Refund Policy
            </Link>
            <Link to="/pay" className="hover:text-[#111111] dark:hover:text-white underline underline-offset-4">
              Client Billing
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      seoTitle="Privacy Policy | Virek (virek.in)"
      seoDescription="How Virek handles project inquiry inputs, browser preferences, and online invoice payments."
      canonicalPath="/privacy"
      breadcrumbLabel="Privacy Policy"
      updatedDate="December 14, 2026"
      sections={[
        {
          heading: '1. Data We Collect',
          body: [
            'When you submit a project inquiry or pay an invoice, we collect your name, email address or phone number, company name, and milestone reference.',
            'We store your light or dark theme choice only in your browser localStorage.',
          ],
        },
        {
          heading: '2. Payment Processing',
          body: [
            'Online milestone payments are processed through our external payment gateway partner. We do not store card numbers, CVV codes, or bank passwords on our servers.',
            'We retain only the invoice code, payment reference ID, and confirmation status for billing records.',
          ],
        },
        {
          heading: '3. Offline Android Apps',
          body: [
            'Voffice and GitaVerse operate locally on your Android device without internet permission, do not show ads, and do not transmit documents, reading notes, or personal data to external servers.',
          ],
        },
        {
          heading: '4. Privacy Requests',
          body: [
            'To update or remove inquiry or billing details, send a message to hello@virek.in.',
          ],
        },
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <LegalDocument
      title="Terms of Service"
      seoTitle="Terms of Service | Virek (virek.in)"
      seoDescription="Project scope, custom milestone quotes, code ownership, and billing terms for Virek software engineering services."
      canonicalPath="/terms"
      breadcrumbLabel="Terms of Service"
      updatedDate="December 14, 2026"
      sections={[
        {
          heading: '1. Project Scope and Milestones',
          body: [
            'Each engagement follows a written technical scope document and milestone schedule agreed by both parties before development begins.',
          ],
        },
        {
          heading: '2. Code Ownership and Handover',
          body: [
            'After full payment of agreed milestones, the client receives full ownership of the custom source code, repository, and deployment setup created for their project.',
            'Third-party open-source packages remain under their original software licenses.',
          ],
        },
        {
          heading: '3. Invoice Payments',
          body: [
            'Virek issues milestone invoices with locked amounts via direct payment links at virek.in/pay, or clients may settle via approved direct bank transfer.',
          ],
        },
        {
          heading: '4. Governing Law',
          body: [
            'These terms follow applicable laws in India. Send any legal questions to hello@virek.in.',
          ],
        },
      ]}
    />
  );
}

export function RefundPolicyPage() {
  return (
    <LegalDocument
      title="Cancellation and Refund Policy"
      seoTitle="Cancellation and Refund Policy | Virek (virek.in)"
      seoDescription="Cancellation, milestone dispute resolution, and duplicate payment refund rules for Virek."
      canonicalPath="/refund-policy"
      breadcrumbLabel="Refund Policy"
      updatedDate="December 14, 2026"
      sections={[
        {
          heading: '1. Milestone Cancellation Before Work Starts',
          body: [
            'If a client cancels a scheduled milestone before engineering begins on that milestone, Virek refunds the unused advance amount within 5 to 7 business days.',
          ],
        },
        {
          heading: '2. Completed Milestones',
          body: [
            'Payments for approved and delivered milestones are non-refundable once code or test links for that milestone are delivered.',
          ],
        },
        {
          heading: '3. Duplicate or Failed Online Charges',
          body: [
            'If a technical error causes a duplicate charge or a debited amount without order confirmation, email hello@virek.in with your invoice code and payment reference ID.',
            'Verified duplicate payments are refunded to the original payment method within 5 to 7 business days.',
          ],
        },
      ]}
    />
  );
}
