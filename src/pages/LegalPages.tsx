import { NavLink } from 'react-router-dom';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { ROUTE_META } from '../data/routeMeta';
import { PageIntro } from '../components/ui/PageIntro';

const LEGAL_LINKS = [
  { to: '/privacy', label: 'Privacy policy' },
  { to: '/terms', label: 'Terms of service' },
  { to: '/refund-policy', label: 'Refund policy' },
  { to: '/pay', label: 'Client billing' },
];

interface LegalSection {
  heading: string;
  /** A string is a paragraph. An array of strings is a bullet list. */
  body: Array<string | string[]>;
}

function sectionId(heading: string) {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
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
  const showJumpLinks = sections.length > 4;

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

      <PageIntro label={breadcrumbLabel} title={title} intro={`Effective ${updatedDate}.`}>
        {showJumpLinks && (
          <nav aria-label="On this page">
            <ol className="border-b border-line">
              {sections.map((sec, idx) => (
                <li key={sec.heading}>
                  <a
                    href={`#${sectionId(sec.heading)}`}
                    className="flex items-baseline gap-3 border-t border-line py-3 text-base text-ink transition-colors hover:text-accent"
                  >
                    <span className="meta-label tabular-nums">{idx + 1}</span>
                    <span>{sec.heading}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </PageIntro>

      <div className="shell section-pb pt-10 sm:pt-14">
        <div className="max-w-[65ch] space-y-10">
          {sections.map((sec, idx) => {
            const id = sectionId(sec.heading);
            return (
              <section key={sec.heading} aria-labelledby={id} className="scroll-mt-24 space-y-3">
                <h2 id={id} className="font-display text-xl font-medium text-ink">
                  <span className="tabular-nums">{idx + 1}.</span> {sec.heading}
                </h2>
                {sec.body.map((item) =>
                  Array.isArray(item) ? (
                    <ul key={item.join('|')} className="list-disc space-y-1.5 pl-5 text-base leading-relaxed text-ink-2 marker:text-ink-3">
                      {item.map((li) => (
                        <li key={li} className="pretty-text">{li}</li>
                      ))}
                    </ul>
                  ) : (
                    <p key={item} className="pretty-text text-base leading-relaxed text-ink-2">
                      {item}
                    </p>
                  )
                )}
              </section>
            );
          })}

          <nav aria-label="Legal pages" className="border-t border-line pt-6">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-ink-2">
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
      </div>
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
          heading: 'Who we are',
          body: [
            'Virek Studio runs virek.in. This policy says what the site collects, where it goes and how to ask us about it. Write to hello@virek.in with any question.',
          ],
        },
        {
          heading: 'The contact form',
          body: [
            'When you send the contact form, we save:',
            [
              'your name',
              'your email address or phone number',
              'your company name, if you add it',
              'the kind of project you choose',
              'your project note',
            ],
            'We also save the date you sent it, and our own status and notes for the inquiry. We use this to reply to you and to plan the project.',
            'If you write to us by email or WhatsApp, or use the button that sends your note on WhatsApp, the message goes through that service and its own privacy policy applies.',
          ],
        },
        {
          heading: 'Invoices and payments',
          body: [
            'For each milestone we make an invoice with your name, your email address or phone number, the amount, the currency and a short milestone note. Each invoice has its own code.',
            'Anyone who has the invoice code can open the invoice on the payment page and see your name, the amount, the milestone note and whether it is paid. Share the code only with people who need it.',
            'Online payments go through Razorpay. The payment page loads the Razorpay checkout, and you enter your payment details there. We do not see or store your card number, card security code, UPI PIN or bank password. Razorpay\'s own privacy policy covers what you enter in its checkout.',
            'With each order we send Razorpay the invoice code, your name and the milestone note. After you pay, we keep the Razorpay order ID, the payment ID and the paid status with the invoice.',
          ],
        },
        {
          heading: 'Where the data is kept',
          body: [
            'The site runs on Cloudflare. Inquiries and invoices are kept in a Cloudflare D1 database. Cloudflare R2 holds only the images that we put on the site pages.',
            'Only Virek Studio can read inquiries and invoices, through an admin page that needs a password.',
            'To stop spam, the server counts how many forms and payment requests come from each IP address in a 10-minute window. It keeps this count in memory only, and does not save your IP address with your inquiry or invoice.',
          ],
        },
        {
          heading: 'Cookies and browser storage',
          body: [
            'The site\'s own code sets no cookies. Your browser keeps two small values for the site:',
            [
              'your light or dark theme choice, in localStorage, so the site remembers it on your next visit',
              'a time value in sessionStorage, so the page reloads only once if it fails to load after we publish a new version',
            ],
            'You can clear both in your browser settings at any time.',
          ],
        },
        {
          heading: 'No analytics or ad trackers',
          body: [
            'The site has no analytics and no ad trackers, and it loads no fonts or scripts from other services. The only outside script is the Razorpay checkout, and it loads only when you start a payment.',
          ],
        },
        {
          heading: 'Our Android apps',
          body: [
            'Voffice and GitaVerse run on your Android device. They do not ask for internet permission, show no ads and do not send your documents, notes or personal data to any server.',
          ],
        },
        {
          heading: 'Your requests',
          body: [
            'To get a copy of your inquiry or invoice details, or to ask us to change or delete them, write to hello@virek.in. Tell us the name and the email address or phone number you used, or your invoice code, so we can find your records.',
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
          heading: 'Project scope and milestones',
          body: [
            'Each engagement follows a written technical scope document and milestone schedule agreed by both parties before development begins.',
          ],
        },
        {
          heading: 'Code ownership and handover',
          body: [
            'After full payment of agreed milestones, the client receives full ownership of the custom source code, repository, and deployment setup created for their project.',
            'Third-party open-source packages remain under their original software licenses.',
          ],
        },
        {
          heading: 'Invoice payments',
          body: [
            'Virek Studio issues milestone invoices with locked amounts via direct payment links at the Virek Studio payment page, or clients may settle via approved direct bank transfer.',
          ],
        },
        {
          heading: 'Governing law',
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
          heading: 'Milestone cancellation before work starts',
          body: [
            'If a client cancels a scheduled milestone before engineering begins on that milestone, Virek Studio refunds the unused advance amount within 5 to 7 business days.',
          ],
        },
        {
          heading: 'Completed milestones',
          body: [
            'Payments for approved and delivered milestones are non-refundable once code or test links for that milestone are delivered.',
          ],
        },
        {
          heading: 'Duplicate or failed online charges',
          body: [
            'If a technical error causes a duplicate charge or a debited amount without order confirmation, email hello@virek.in with your invoice code and payment reference ID.',
            'Verified duplicate payments are refunded to the original payment method within 5 to 7 business days.',
          ],
        },
      ]}
    />
  );
}
