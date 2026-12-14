import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { useStudioData } from '../context/StudioDataContext';
import {
  buildMailtoInquiryUrl,
  buildWhatsAppInquiryUrl,
  validateInquiryForm,
  type EngagementModel,
  type InquiryFormInput,
  type InquiryValidationErrors,
} from '../utils/businessLogic';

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
        }
        setSubmitError(
          result.message || 'Could not save your project note. You can still send via email or WhatsApp.'
        );
        return;
      }

      setSubmittedRecord({
        input: payload,
        submissionId: result.submissionId || 'saved',
      });
    } catch {
      setSubmitError('Network error while saving your note. Please try again or use email below.');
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
        title="Start a Project: Request a Scope Quote | Virek"
        description="Send a project brief to Virek for fast websites, Android apps, or custom business systems. Email hello@virek.in or connect on WhatsApp."
        canonicalPath="/contact"
        schema={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Contact', path: '/contact' },
          ]),
          {
            '@type': 'ContactPage',
            name: 'Contact Virek',
            url: 'https://virek.in/contact',
          },
        ]}
      />

      <section id="inquiry" className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-12">
          <div className="mx-auto max-w-3xl text-center space-y-4">
            <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
              Start a Project
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.035em] text-[#111111] dark:text-[#F5F5F2] balance-text">
              Tell us what your team needs
            </h1>
            <p className="mx-auto text-base sm:text-lg leading-[1.6] text-[#555550] dark:text-[#A0A09A] max-w-2xl">
              {siteSettings.responseSla}
            </p>
          </div>

          <div className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <h2 className="font-display text-xl font-medium text-[#111111] dark:text-[#F5F5F2]">
                  Direct channels
                </h2>
                <p className="text-sm leading-[1.65] text-[#555550] dark:text-[#A0A09A]">
                  Prefer email or WhatsApp? Use either option below, or submit the form to save your project brief directly to our studio queue.
                </p>

                <div className="space-y-4 pt-4 border-t border-[#E2E2DC] dark:border-[#232327]">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#666660] dark:text-[#8E8E88]">Direct Email</p>
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={`mailto:${contactEmail}`}
                        className="inline-flex items-center gap-2 font-mono text-sm font-medium text-[#111111] dark:text-[#F5F5F2] hover:underline underline-offset-4"
                      >
                        <Mail className="w-4 h-4" />
                        {contactEmail}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label={`Copy ${contactEmail} email address`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-[3px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#555550] dark:text-[#D4D4CE] hover:border-[#111111] cursor-pointer"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="w-3 h-3 text-[#15803D] dark:text-[#4ADE80]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <a
                      href={quickWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] hover:border-[#111111] dark:hover:border-[#F5F5F2] transition-colors whitespace-nowrap"
                    >
                      <MessageSquare className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
                      WhatsApp Quick-Connect
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#8E8E88]" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E2E2DC] dark:border-[#232327] text-xs text-[#666660] dark:text-[#8E8E88] space-y-1.5">
                <p>Have a milestone invoice code from Virek?</p>
                <Link
                  to="/pay"
                  className="inline-flex items-center gap-1 font-medium text-[#111111] dark:text-[#F5F5F2] underline underline-offset-4"
                >
                  Open Client Billing
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              {submittedRecord ? (
                <div className="h-full rounded-[4px] border border-[#E2E2DC] dark:border-[#232327] bg-[#F7F7F5] dark:bg-[#0D0D0F] p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 text-sm font-medium text-[#15803D] dark:text-[#4ADE80]">
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Project brief saved for {submittedRecord.input.name}</span>
                    </div>
                    <p className="text-xs font-mono text-[#666660] dark:text-[#8E8E88]">
                      Reference ID: {submittedRecord.submissionId}
                    </p>
                    <p className="text-sm text-[#555550] dark:text-[#A0A09A] leading-relaxed">
                      We received your project brief in our studio dashboard. You can also send a direct copy via email or WhatsApp:
                    </p>
                    <div className="rounded-[4px] border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] p-4 text-xs sm:text-sm space-y-1.5 text-[#333330] dark:text-[#D4D4CE]">
                      <p>
                        <strong className="text-[#111111] dark:text-[#F5F5F2]">Contact:</strong>{' '}
                        {submittedRecord.input.contact}
                      </p>
                      {submittedRecord.input.company && (
                        <p>
                          <strong className="text-[#111111] dark:text-[#F5F5F2]">Company:</strong>{' '}
                          {submittedRecord.input.company}
                        </p>
                      )}
                      <p>
                        <strong className="text-[#111111] dark:text-[#F5F5F2]">Note:</strong>{' '}
                        {submittedRecord.input.brief}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={buildMailtoInquiryUrl(submittedRecord.input, contactEmail)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] dark:text-[#0D0D0F] dark:bg-[#F5F5F2] rounded-[4px] transition-colors whitespace-nowrap"
                    >
                      <Mail className="w-4 h-4" />
                      Send Email ({contactEmail})
                    </a>

                    <a
                      href={buildWhatsAppInquiryUrl(submittedRecord.input, siteSettings.whatsappNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] border border-[#D4D4CE] dark:border-[#2E2E33] bg-white dark:bg-[#141417] hover:border-[#111111] rounded-[4px] transition-colors whitespace-nowrap"
                    >
                      <MessageSquare className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
                      Send on WhatsApp
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedRecord(null);
                        setName('');
                        setContact('');
                        setCompany('');
                        setBrief('');
                      }}
                      className="px-3 py-2 text-xs font-medium text-[#666660] dark:text-[#A0A09A] hover:text-[#111111] dark:hover:text-white cursor-pointer"
                    >
                      Submit Another Brief
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {submitError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-[4px] border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="inquiry-name"
                        className="block text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                      >
                        Your Name *
                      </label>
                      <input
                        ref={nameInputRef}
                        id="inquiry-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder="Your full name"
                        className="w-full px-3.5 py-2.5 text-sm rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                      />
                      {errors.name && (
                        <p className="text-xs text-red-600 dark:text-red-400" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="inquiry-contact"
                        className="block text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                      >
                        Work Email or WhatsApp Number *
                      </label>
                      <input
                        id="inquiry-contact"
                        type="text"
                        value={contact}
                        onChange={(e) => {
                          setContact(e.target.value);
                          if (errors.contact) setErrors((prev) => ({ ...prev, contact: undefined }));
                        }}
                        placeholder="founder@company.in or +91 98..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                      />
                      {errors.contact && (
                        <p className="text-xs text-red-600 dark:text-red-400" role="alert">
                          {errors.contact}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="inquiry-company"
                        className="block text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                      >
                        Company or Project Name
                      </label>
                      <input
                        id="inquiry-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Optional"
                        className="w-full px-3.5 py-2.5 text-sm rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="inquiry-model"
                        className="block text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                      >
                        Project Track
                      </label>
                      <select
                        id="inquiry-model"
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value as EngagementModel)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                      >
                        <option value="fixed-scope">Focused Website or MVP Track</option>
                        <option value="custom-system">Custom System and App Track</option>
                        <option value="app-build">Web or Android Application</option>
                      </select>
                      <p className="text-[11px] text-[#666660] dark:text-[#8E8E88]">
                        Matches our Services tracks; choose Web or Android Application for standalone app builds.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="inquiry-brief"
                      className="block text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                    >
                      What do you want us to build? *
                    </label>
                    <textarea
                      id="inquiry-brief"
                      rows={4}
                      value={brief}
                      onChange={(e) => {
                        setBrief(e.target.value);
                        if (errors.brief) setErrors((prev) => ({ ...prev, brief: undefined }));
                      }}
                      placeholder="Example: We need a fast website and a GST billing panel for three hubs."
                      className="w-full px-3.5 py-2.5 text-sm rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                    {errors.brief && (
                      <p className="text-xs text-red-600 dark:text-red-400" role="alert">
                        {errors.brief}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] disabled:opacity-60 dark:text-[#0D0D0F] dark:bg-[#F5F5F2] dark:hover:bg-[#E0E0DC] rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Saving Project Brief...
                      </>
                    ) : (
                      'Submit Project Brief'
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
