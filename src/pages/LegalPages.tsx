import { NavLink } from 'react-router-dom';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { ROUTE_META } from '../data/routeMeta';

const LEGAL_LINKS = [
  { to: '/privacy', label: 'Privacy policy' },
  { to: '/terms', label: 'Terms of service' },
  { to: '/refund-policy', label: 'Refund policy' },
  { to: '/pay', label: 'Client billing' },
];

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
          <div className="text-center space-y-3 border-b border-line pb-8">
            <p className="text-[0.8125rem] text-ink-3">
              Effective {updatedDate}
            </p>
            <h1 className="display-lg text-ink">
              {title}
            </h1>
          </div>

          <div className="space-y-8">
            {sections.map((sec) => (
              <div key={sec.heading} className="space-y-2.5">
                <h2 className="font-display text-lg font-medium text-ink">
                  {sec.heading}
                </h2>
                {sec.body.map((p) => (
                  <p key={p} className="text-sm leading-[1.7] text-ink-2">
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </div>

          <nav aria-label="Legal pages" className="pt-8 border-t border-line">
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-sm text-ink-2">
              {LEGAL_LINKS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink ${
                        isActive ? 'font-medium text-ink decoration-2' : ''
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
    </>
  );
}

export function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy policy"
      seoTitle={ROUTE_META['/privacy'].title}
      seoDescription={ROUTE_META['/privacy'].description}
      canonicalPath="/privacy"
      breadcrumbLabel="Privacy policy"
      updatedDate="December 14, 2026"
      sections={[
        {
          heading: '1. Data we collect',
          body: [
            'When you submit a project inquiry or pay an invoice, we collect your name, email address or phone number, company name, and milestone reference.',
            'We store your light or dark theme choice only in your browser localStorage.',
          ],
        },
        {
          heading: '2. Payment processing',
          body: [
            'Online milestone payments are processed through our external payment gateway partner. We do not store card numbers, CVV codes, or bank passwords on our servers.',
            'We retain only the invoice code, payment reference ID, and confirmation status for billing records.',
          ],
        },
        {
          heading: '3. Offline Android apps',
          body: [
            'Voffice and GitaVerse operate locally on your Android device without internet permission, do not show ads, and do not transmit documents, reading notes, or personal data to external servers.',
          ],
        },
        {
          heading: '4. Privacy requests',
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
      title="Terms of service"
      seoTitle={ROUTE_META['/terms'].title}
      seoDescription={ROUTE_META['/terms'].description}
      canonicalPath="/terms"
      breadcrumbLabel="Terms of service"
      updatedDate="December 14, 2026"
      sections={[
        {
          heading: '1. Project scope and milestones',
          body: [
            'Each engagement follows a written technical scope document and milestone schedule agreed by both parties before development begins.',
          ],
        },
        {
          heading: '2. Code ownership and handover',
          body: [
            'After full payment of agreed milestones, the client receives full ownership of the custom source code, repository, and deployment setup created for their project.',
            'Third-party open-source packages remain under their original software licenses.',
          ],
        },
        {
          heading: '3. Invoice payments',
          body: [
            'Virek Studio issues milestone invoices with locked amounts via direct payment links at the Virek Studio payment page, or clients may settle via approved direct bank transfer.',
          ],
        },
        {
          heading: '4. Governing law',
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
      title="Cancellation and refund policy"
      seoTitle={ROUTE_META['/refund-policy'].title}
      seoDescription={ROUTE_META['/refund-policy'].description}
      canonicalPath="/refund-policy"
      breadcrumbLabel="Refund policy"
      updatedDate="December 14, 2026"
      sections={[
        {
          heading: '1. Milestone cancellation before work starts',
          body: [
            'If a client cancels a scheduled milestone before engineering begins on that milestone, Virek Studio refunds the unused advance amount within 5 to 7 business days.',
          ],
        },
        {
          heading: '2. Completed milestones',
          body: [
            'Payments for approved and delivered milestones are non-refundable once code or test links for that milestone are delivered.',
          ],
        },
        {
          heading: '3. Duplicate or failed online charges',
          body: [
            'If a technical error causes a duplicate charge or a debited amount without order confirmation, email hello@virek.in with your invoice code and payment reference ID.',
            'Verified duplicate payments are refunded to the original payment method within 5 to 7 business days.',
          ],
        },
      ]}
    />
  );
}
