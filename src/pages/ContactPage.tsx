import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, ArrowUpRight, Check, CheckCircle2, Copy, RefreshCw } from 'lucide-react';
import { PageIntro } from '../components/ui/PageIntro';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { ROUTE_META } from '../data/routeMeta';
import { useStudioData } from '../context/StudioDataContext';
import {
  buildMailtoInquiryUrl,
  buildWhatsAppInquiryUrl,
  validateInquiryForm,
  type EngagementModel,
  type InquiryFormInput,
  type InquiryValidationErrors,
} from '../utils/businessLogic';
import { instagramProfileUrl } from '../utils/securityValidation';

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const { content } = useStudioData();
  const { siteSettings } = content;

  const initialTrackParam = searchParams.get('track');
  const initialSimilar = searchParams.get('similar');

  const resolvedInitialTrack: EngagementModel =
    initialTrackParam === 'custom-system' || initialTrackParam === 'app-build'
      ? initialTrackParam
      : 'fixed-scope';

  const [selectedModel, setSelectedModel] = useState<EngagementModel>(resolvedInitialTrack);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [company, setCompany] = useState('');
  const [brief, setBrief] = useState(() =>
    initialSimilar ? `Build a system similar to: ${initialSimilar}.` : ''
  );
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<{
    input: InquiryFormInput;
    submissionId: string;
  } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const contactInputRef = useRef<HTMLInputElement | null>(null);
  const briefInputRef = useRef<HTMLTextAreaElement | null>(null);
  const successHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const contactEmail = siteSettings.contactEmail || 'hello@virek.in';

  useEffect(() => {
    if (initialTrackParam === 'custom-system' || initialTrackParam === 'app-build' || initialTrackParam === 'fixed-scope') {
      setSelectedModel(initialTrackParam);
    }
    if (initialSimilar) {
      setBrief(`Build a system similar to: ${initialSimilar}.`);
      setSubmittedRecord(null);
    }
  }, [initialTrackParam, initialSimilar]);

  useEffect(() => {
    if (submittedRecord) successHeadingRef.current?.focus();
  }, [submittedRecord]);

  const focusFirstError = (found: InquiryValidationErrors) => {
    if (found.name) nameInputRef.current?.focus();
    else if (found.contact) contactInputRef.current?.focus();
    else if (found.brief) briefInputRef.current?.focus();
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const payload: InquiryFormInput = {
      name,
      contact,
      company,
      engagementModel: selectedModel,
      brief,
    };

    const validation = validateInquiryForm(payload);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      focusFirstError(validation);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        success?: boolean;
        submissionId?: string;
        errors?: InquiryValidationErrors;
        message?: string;
      };

      if (!response.ok || !result.success) {
        if (result.errors) {
          setErrors(result.errors);
          focusFirstError(result.errors);
        }
        setSubmitError(result.message || 'We could not save your brief. Try again, or send it by email.');
        return;
      }

      setSubmittedRecord({
        input: payload,
        submissionId: result.submissionId || 'saved',
      });
    } catch {
      setSubmitError(
        'We could not reach our server. Check your connection and try again, or send your brief by email.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const quickWhatsAppUrl = buildWhatsAppInquiryUrl(
    {
      name,
      company,
      contact,
      engagementModel: selectedModel,
      brief,
    },
    siteSettings.whatsappNumber
  );

  return (
    <>
      <SeoHead
        title={ROUTE_META['/contact'].title}
        description={ROUTE_META['/contact'].description}
        canonicalPath="/contact"
        schema={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Start a project', path: '/contact' },
          ]),
          {
            '@type': 'ContactPage',
            name: 'Contact Virek Studio',
            url: 'https://virek.in/contact',
          },
        ]}
      />

      <PageIntro
        label="Start a project"
        title="Tell us what you want to build."
        intro={`A few lines are enough. ${siteSettings.responseSla}`}
      />

      <section id="inquiry" className="section-pb pt-10 sm:pt-14">
        <div className="shell grid grid-cols-12 gap-x-6 gap-y-14">
          <div className="col-span-12 lg:col-span-7">
            {submittedRecord ? (
              <div className="flex h-full flex-col justify-between gap-10 rounded-[1.25rem] border border-line bg-raised p-6 sm:p-10">
                <div className="space-y-6">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-accent text-on-accent">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h2 ref={successHeadingRef} tabIndex={-1} className="display-md text-ink focus:outline-none">
                    Thank you, {submittedRecord.input.name.trim()}. We have your brief.
                  </h2>
                  <p className="text-base leading-relaxed text-ink-2">{siteSettings.responseSla}</p>
                  <dl className="space-y-3 rounded-[1.25rem] bg-sunken p-5 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-3">Reference</dt>
                      <dd className="min-w-0 break-all text-right font-mono text-ink">{submittedRecord.submissionId}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-3">We reply to</dt>
                      <dd className="min-w-0 break-words text-right text-ink">{submittedRecord.input.contact}</dd>
                    </div>
                    {submittedRecord.input.company && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-ink-3">Company</dt>
                        <dd className="min-w-0 break-words text-right text-ink">{submittedRecord.input.company}</dd>
                      </div>
                    )}
                  </dl>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={buildMailtoInquiryUrl(submittedRecord.input, contactEmail)}
                    className="inline-flex h-11 items-center rounded-full border border-line-strong px-5 text-[0.9375rem] font-medium text-ink transition-colors hover:border-ink"
                  >
                    Also send by email
                  </a>
                  {siteSettings.whatsappNumber && (
                    <a
                      href={buildWhatsAppInquiryUrl(submittedRecord.input, siteSettings.whatsappNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center rounded-full border border-line-strong px-5 text-[0.9375rem] font-medium text-ink transition-colors hover:border-ink"
                    >
                      Also send on WhatsApp
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRecord(null);
                      setName('');
                      setContact('');
                      setCompany('');
                      setBrief('');
                      setTimeout(() => nameInputRef.current?.focus(), 0);
                    }}
                    className="h-11 px-3 text-sm text-ink-2 hover:text-ink"
                  >
                    Send another brief
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                aria-busy={submitting}
                className="space-y-8 rounded-[1.25rem] border border-line bg-raised p-6 sm:p-10"
                aria-label="Project brief"
              >
                <p className="sr-only" aria-live="polite">
                  {submitting ? 'Sending your brief.' : ''}
                </p>
                {submitError && (
                  <div role="alert" className="flex items-start gap-3 rounded-[1rem] border border-danger/40 bg-danger/5 p-4 text-sm text-danger">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <div className="space-y-1">
                      <p>{submitError}</p>
                      <a
                        href={buildMailtoInquiryUrl(
                          { name, contact, company, engagementModel: selectedModel, brief },
                          contactEmail
                        )}
                        className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
                      >
                        Send it by email
                      </a>
                    </div>
                  </div>
                )}

                <fieldset className="space-y-3">
                  <legend className="meta-label mb-3 text-ink">What do you need?</legend>
                  <div className="flex flex-wrap gap-2">
                    {TRACK_OPTIONS.map((option) => (
                      <label
                        key={option.value}
                        className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
                          selectedModel === option.value
                            ? 'border-ink bg-ink text-paper'
                            : 'border-line text-ink hover:border-line-strong'
                        }`}
                      >
                        <input
                          type="radio"
                          name="engagement-model"
                          value={option.value}
                          checked={selectedModel === option.value}
                          onChange={() => setSelectedModel(option.value)}
                          className="sr-only"
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
                  <Field id="inquiry-name" label="Your name" error={errors.name}>
                    <input
                      ref={nameInputRef}
                      id="inquiry-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      value={name}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'inquiry-name-error' : undefined}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      className={INPUT}
                    />
                  </Field>
                  <Field
                    id="inquiry-contact"
                    label="Email or phone"
                    help="An email address, or a phone number with 10 to 15 digits."
                    error={errors.contact}
                  >
                    <input
                      ref={contactInputRef}
                      id="inquiry-contact"
                      name="contact"
                      type="text"
                      autoComplete="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      required
                      value={contact}
                      aria-invalid={Boolean(errors.contact)}
                      aria-describedby={`inquiry-contact-help${errors.contact ? ' inquiry-contact-error' : ''}`}
                      onChange={(e) => {
                        setContact(e.target.value);
                        if (errors.contact) setErrors((prev) => ({ ...prev, contact: undefined }));
                      }}
                      className={INPUT}
                    />
                  </Field>
                  <Field id="inquiry-company" label="Company" hint="Optional" className="sm:col-span-2">
                    <input
                      id="inquiry-company"
                      name="organization"
                      type="text"
                      autoComplete="organization"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className={INPUT}
                    />
                  </Field>
                  <Field id="inquiry-brief" label="What do you want to build?" error={errors.brief} className="sm:col-span-2">
                    <textarea
                      ref={briefInputRef}
                      id="inquiry-brief"
                      name="brief"
                      rows={5}
                      required
                      value={brief}
                      aria-invalid={Boolean(errors.brief)}
                      aria-describedby={errors.brief ? 'inquiry-brief-error' : undefined}
                      onChange={(e) => {
                        setBrief(e.target.value);
                        if (errors.brief) setErrors((prev) => ({ ...prev, brief: undefined }));
                      }}
                      placeholder="For example: a booking site for our two clinics, with WhatsApp reminders."
                      className={`${INPUT} resize-y`}
                    />
                  </Field>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                  <p className="max-w-[30ch] text-sm text-ink-3">We use your details only to reply to this brief.</p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="group/btn inline-flex h-13 items-center justify-center gap-2 rounded-full bg-accent pl-6 pr-5 text-base font-medium text-on-accent transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Sending
                      </>
                    ) : (
                      <>
                        Send brief
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          <aside aria-label="What happens next and other ways to reach us" className="col-span-12 space-y-12 lg:col-span-4 lg:col-start-9">
            <div>
              <h2 id="next-steps-title" className="meta-label text-ink">
                What happens next
              </h2>
              <ol aria-labelledby="next-steps-title" className="mt-4 border-t border-line">
                {[siteSettings.responseSla, ...NEXT_STEPS].map((step, idx) => (
                  <li key={step} className="flex gap-4 border-b border-line py-4">
                    <span className="meta-label w-6 shrink-0 tabular-nums" aria-hidden="true">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="pretty-text text-[0.9375rem] leading-relaxed text-ink-2">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <dl className="border-t border-line">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-5">
                <dt className="meta-label">Email</dt>
                <dd className="flex items-center gap-2">
                  <a href={`mailto:${contactEmail}`} className="text-lg text-ink link-underline">
                    {contactEmail}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label={`Copy ${contactEmail}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink-2 transition-colors hover:border-ink hover:text-ink"
                  >
                    {copiedEmail ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                  <span className="sr-only" aria-live="polite">
                    {copiedEmail ? 'Email address copied' : ''}
                  </span>
                </dd>
              </div>
              {siteSettings.whatsappNumber && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-5">
                  <dt className="meta-label">WhatsApp</dt>
                  <dd>
                    <a
                      href={quickWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-lg text-ink link-underline"
                    >
                      Send a message
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              )}
              {siteSettings.instagramHandle && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-5">
                  <dt className="meta-label">Instagram</dt>
                  <dd>
                    <a
                      href={instagramProfileUrl(siteSettings.instagramHandle)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-lg text-ink link-underline"
                    >
                      @{siteSettings.instagramHandle}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-5">
                <dt className="meta-label">Location</dt>
                <dd className="text-right text-base text-ink-2">{siteSettings.locationNote}</dd>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-5">
                <dt className="meta-label">Paying an invoice?</dt>
                <dd>
                  <Link to="/pay" className="inline-flex items-center gap-1.5 text-base text-ink link-underline">
                    Go to payments
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
    </>
  );
}

const INPUT =
  'w-full border-0 border-b border-line-strong bg-transparent px-0 py-2.5 text-lg text-ink placeholder:text-ink-3 transition-colors focus:border-accent focus:outline-none focus:ring-0 aria-[invalid=true]:border-danger';

const NEXT_STEPS = [
  'We have a short scope call about your screens, data and integrations.',
  'You get a written scope and a fixed price for each milestone before work starts.',
];

const TRACK_OPTIONS: { value: EngagementModel; label: string }[] = [
  { value: 'fixed-scope', label: 'A website' },
  { value: 'app-build', label: 'A web or Android app' },
  { value: 'custom-system', label: 'A business system' },
];

function Field({
  id,
  label,
  hint,
  help,
  error,
  className = '',
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  help?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`space-y-1 ${className}`}>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-sm text-ink-2">
        <span>{label}</span>
        {hint && <span className="text-[0.8125rem] text-ink-3">{hint}</span>}
      </label>
      {children}
      {help && (
        <p id={`${id}-help`} className="pt-1 text-[0.8125rem] text-ink-3">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 pt-1 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
