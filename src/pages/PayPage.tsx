import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Lock,
  Mail,
  Printer,
  RefreshCw,
  Search,
} from 'lucide-react';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { ROUTE_META } from '../data/routeMeta';
import { VirekLogo } from '../components/VirekLogo';
import type { PublicInvoiceSummary } from '../types/studio';
import {
  formatCurrencyAmount,
  isValidInvoiceCode,
  normalizeInvoiceId,
  type PaymentCurrency,
} from '../utils/paymentUtils';

interface RazorpaySuccessPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureEvent {
  error?: {
    description?: string;
    reason?: string;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (response: RazorpayFailureEvent) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const INVALID_CODE_MESSAGE =
  'Check the invoice code. It starts with VRK-, then the year, then 8 letters and numbers.';

interface PaymentConfig {
  configured: boolean;
  keyId: string | null;
  supportedCurrencies: PaymentCurrency[];
}

interface VerifiedReceipt {
  invoiceId: string;
  orderId: string;
  paymentId: string;
  amount: number;
  currency: PaymentCurrency;
  clientName: string;
  verifiedAt: string;
}

type PaymentStatus =
  | 'idle'
  | 'creating-order'
  | 'checkout-open'
  | 'verifying'
  | 'verified'
  | 'failed';

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const STATUS_LABELS: Record<PublicInvoiceSummary['status'], string> = {
  pending: 'Awaiting payment',
  paid: 'Paid',
  cancelled: 'Cancelled',
};

function ReceiptRow({
  label,
  mono = false,
  small = false,
  children,
}: {
  label: string;
  mono?: boolean;
  small?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="shrink-0 text-ink-3">{label}</dt>
      <dd
        className={`min-w-0 break-words text-right text-ink ${mono ? 'font-mono font-medium' : ''} ${
          small ? 'break-all text-xs' : ''
        }`}
      >
        {children}
      </dd>
    </div>
  );
}

function printVerifiedReceipt() {
  const clearPrintMode = () => document.body.classList.remove('print-receipt-mode');
  document.body.classList.add('print-receipt-mode');
  window.addEventListener('afterprint', clearPrintMode, { once: true });
  window.print();
}

export function PayPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQueryCode = normalizeInvoiceId(searchParams.get('invoice') ?? '');

  const [config, setConfig] = useState<PaymentConfig | null>(null);
  const [configLoading, setConfigLoading] = useState(true);

  const [lookupInput, setLookupInput] = useState(initialQueryCode);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [invoice, setInvoice] = useState<PublicInvoiceSummary | null>(null);

  const [status, setStatus] = useState<PaymentStatus>('idle');
  const [gatewayError, setGatewayError] = useState('');
  const [receipt, setReceipt] = useState<VerifiedReceipt | null>(null);
  const receiptHeadingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/payments/config')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Config check failed'))))
      .then((data: PaymentConfig) => {
        if (active) {
          setConfig(data);
          setConfigLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setConfig({ configured: false, keyId: null, supportedCurrencies: ['INR', 'USD'] });
          setConfigLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const fetchInvoiceByCode = useCallback(async (rawCode: string) => {
    const normalized = normalizeInvoiceId(rawCode);
    setLookupError('');
    setGatewayError('');
    setReceipt(null);
    setStatus('idle');

    if (!isValidInvoiceCode(normalized)) {
      setInvoice(null);
      setLookupError(INVALID_CODE_MESSAGE);
      return;
    }

    setLookupLoading(true);
    try {
      const res = await fetch(`/api/payments/invoice/${encodeURIComponent(normalized)}`, {
        cache: 'no-store',
      });
      const data = (await res.json()) as {
        success?: boolean;
        found?: boolean;
        invoice?: PublicInvoiceSummary;
        message?: string;
      };

      if (!res.ok || !data.success || data.found === false || !data.invoice) {
        setInvoice(null);
        setLookupError(
          data.message || `We could not find invoice ${normalized}. Check the code on your invoice.`
        );
        return;
      }

      setInvoice(data.invoice);
    } catch {
      setInvoice(null);
      setLookupError('We could not load this invoice. Check your connection and try again.');
    } finally {
      setLookupLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQueryCode) {
      setLookupInput(initialQueryCode);
      void fetchInvoiceByCode(initialQueryCode);
    }
  }, [initialQueryCode, fetchInvoiceByCode]);

  const handleLookupSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeInvoiceId(lookupInput);
    if (!isValidInvoiceCode(normalized)) {
      setInvoice(null);
      setLookupError(INVALID_CODE_MESSAGE);
      return;
    }
    setSearchParams({ invoice: normalized });
    if (normalized === initialQueryCode) {
      void fetchInvoiceByCode(normalized);
    }
  };

  const handlePayInvoice = async () => {
    if (!invoice || invoice.status !== 'pending') return;
    setGatewayError('');

    if (!configLoading && config && !config.configured) {
      setStatus('failed');
      setGatewayError(
        'Online payment is not available right now. Write to us for bank transfer details.'
      );
      return;
    }

    setStatus('creating-order');

    try {
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId: invoice.invoiceCode }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success || !orderData.order) {
        setStatus('failed');
        setGatewayError(
          orderData.message || 'We could not start the payment. Try again, or write to us for help.'
        );
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        setStatus('failed');
        setGatewayError('The payment window did not load. Check your connection and try again.');
        return;
      }

      setStatus('checkout-open');

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Virek Studio',
        description: `Invoice ${invoice.invoiceCode}${
          invoice.milestoneNote ? `, ${invoice.milestoneNote}` : ''
        }`,
        order_id: orderData.order.id,
        prefill: {
          name: invoice.clientName,
        },
        notes: {
          invoiceId: invoice.invoiceCode,
        },
        theme: {
          color: '#111111',
        },
        modal: {
          ondismiss: () => {
            setStatus((current) => {
              if (current === 'checkout-open') {
                setGatewayError('You closed the payment window before the payment finished. You can try again.');
                return 'failed';
              }
              return current;
            });
          },
        },
        handler: async (paymentResponse: RazorpaySuccessPayload) => {
          setStatus('verifying');
          try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...paymentResponse,
                invoiceId: invoice.invoiceCode,
              }),
            });
            const verifyData = await verifyRes.json();

            if (!verifyRes.ok || !verifyData.verified) {
              setStatus('failed');
              setGatewayError(
                verifyData.message ||
                  'We could not confirm this payment. Before you try again, write to us with your invoice code.'
              );
              return;
            }

            setInvoice((prev) => (prev ? { ...prev, status: 'paid' } : prev));
            setReceipt({
              invoiceId: invoice.invoiceCode,
              orderId: verifyData.orderId,
              paymentId: verifyData.paymentId,
              amount: invoice.amount,
              currency: invoice.currency,
              clientName: invoice.clientName,
              verifiedAt: verifyData.verifiedAt,
            });
            setStatus('verified');
          } catch {
            setStatus('failed');
            setGatewayError(
              'We could not confirm this payment. Before you try again, write to us with your invoice code.'
            );
          }
        },
      });

      rzp.on('payment.failed', (failure: RazorpayFailureEvent) => {
        setStatus('failed');
        setGatewayError(
          failure.error?.description ||
            'The payment did not go through. You can try again or choose another payment method.'
        );
      });

      rzp.open();
    } catch {
      setStatus('failed');
      setGatewayError('We could not reach the payment server. Check your connection and try again.');
    }
  };

  useEffect(() => {
    if (status === 'verified') receiptHeadingRef.current?.focus();
  }, [status]);

  const resetLookup = () => {
    setReceipt(null);
    setInvoice(null);
    setLookupInput('');
    setLookupError('');
    setGatewayError('');
    setStatus('idle');
    setSearchParams({});
  };

  return (
    <>
      <SeoHead
        title={ROUTE_META['/pay'].title}
        description={ROUTE_META['/pay'].description}
        canonicalPath="/pay"
        noindex
        schema={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Pay an invoice', path: '/pay' },
        ])}
      />

      <section className="section-pb pt-10 sm:pt-16">
        <div className="shell space-y-10">
          <div className="mx-auto max-w-xl text-center space-y-4">
            <p className="meta-label">Client billing</p>
            <h1 className="display-lg text-ink balance-text">Pay an invoice</h1>
            <p className="text-base leading-[1.6] text-ink-2">
              Open the invoice link we sent you, or type your invoice code below.
            </p>
          </div>

          <p className="sr-only" aria-live="polite">
            {lookupLoading
              ? 'Loading invoice.'
              : status === 'creating-order'
              ? 'Opening the payment window.'
              : status === 'verifying'
              ? 'Confirming your payment.'
              : ''}
          </p>

          <div
            data-print-receipt={status === 'verified' && receipt ? '' : undefined}
            aria-busy={lookupLoading || status === 'creating-order' || status === 'verifying'}
            className="mx-auto max-w-xl border border-line bg-raised rounded-2xl p-5 sm:p-8 space-y-6"
          >
            {status === 'verified' && receipt ? (
              <div className="space-y-6">
                <div className="print-only border-b border-line-strong pb-5">
                  <VirekLogo height={30} />
                  <p className="mt-2 text-lg font-medium">Payment receipt</p>
                  <p className="mt-1 text-xs text-ink-3">Verified {new Date(receipt.verifiedAt).toLocaleString()}</p>
                </div>
                <div className="print-hidden flex items-center gap-2.5 text-ok">
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <h2 ref={receiptHeadingRef} tabIndex={-1} className="text-base font-medium focus:outline-none">
                    Payment confirmed
                  </h2>
                </div>
                <p className="print-hidden text-sm leading-relaxed text-ink-2">
                  Thank you. Keep this receipt for your records. You can print it or save it as a PDF.
                </p>

                <dl className="divide-y divide-line border-y border-line text-sm">
                  <ReceiptRow label="Invoice code" mono>
                    {receipt.invoiceId}
                  </ReceiptRow>
                  <ReceiptRow label="Amount paid" mono>
                    <span className="tabular-nums">
                      {formatCurrencyAmount(receipt.amount, receipt.currency)} ({receipt.currency})
                    </span>
                  </ReceiptRow>
                  <ReceiptRow label="Client">{receipt.clientName}</ReceiptRow>
                  <ReceiptRow label="Payment reference" mono small>
                    {receipt.paymentId}
                  </ReceiptRow>
                  <ReceiptRow label="Order reference" mono small>
                    {receipt.orderId}
                  </ReceiptRow>
                </dl>

                <div className="print-hidden flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={printVerifiedReceipt}
                    className="inline-flex h-12 items-center sm:flex-1 justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-paper transition-colors hover:bg-accent hover:text-on-accent"
                  >
                    <Printer className="w-4 h-4" aria-hidden="true" />
                    Print or save as PDF
                  </button>
                  <button
                    type="button"
                    onClick={resetLookup}
                    className="inline-flex h-12 items-center sm:flex-1 justify-center rounded-full border border-line-strong px-5 text-sm font-medium text-ink transition-colors hover:border-ink"
                  >
                    Look up another invoice
                  </button>
                </div>
              </div>
            ) : (
              <>
                <form onSubmit={handleLookupSubmit} noValidate className="space-y-2">
                  <label
                    htmlFor="pay-invoice-lookup"
                    className="block text-xs font-medium text-ink-2"
                  >
                    Invoice code
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      id="pay-invoice-lookup"
                      name="invoice"
                      type="text"
                      value={lookupInput}
                      onChange={(e) => {
                        setLookupInput(e.target.value);
                        if (lookupError) setLookupError('');
                      }}
                      placeholder="VRK-YYYY-XXXXXXXX"
                      autoComplete="off"
                      autoCapitalize="characters"
                      autoCorrect="off"
                      spellCheck={false}
                      aria-invalid={Boolean(lookupError)}
                      aria-describedby={`pay-invoice-hint${lookupError ? ' pay-invoice-error' : ''}`}
                      className="h-12 w-full min-w-0 px-4 sm:flex-1 text-base font-mono uppercase rounded-2xl border border-line-strong bg-paper text-ink placeholder:font-sans placeholder:normal-case placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-ink aria-[invalid=true]:border-danger"
                    />
                    <button
                      type="submit"
                      disabled={lookupLoading}
                      className="inline-flex h-12 items-center justify-center gap-1.5 px-5 text-sm font-medium rounded-2xl border border-ink bg-paper text-ink hover:bg-ink hover:text-paper transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      {lookupLoading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          Loading
                        </>
                      ) : (
                        <>
                          <Search className="w-3.5 h-3.5" aria-hidden="true" />
                          Load invoice
                        </>
                      )}
                    </button>
                  </div>
                  <p id="pay-invoice-hint" className="text-[0.8125rem] leading-relaxed text-ink-3">
                    The code is on the invoice we sent you. It looks like VRK-YYYY-XXXXXXXX.
                  </p>
                </form>

                {lookupError && (
                  <div
                    role="alert"
                    className="p-4 rounded-2xl border border-danger/40 bg-danger/5 flex items-start gap-3 text-sm text-danger"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <p id="pay-invoice-error" className="font-medium">
                      {lookupError}
                    </p>
                  </div>
                )}

                {lookupLoading && !invoice && (
                  <div className="flex items-center gap-2.5 border-t border-line pt-5 text-sm text-ink-2">
                    <RefreshCw className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
                    <span>Loading the invoice</span>
                  </div>
                )}

                {invoice && (
                  <div className="pt-5 border-t border-line space-y-5">
                    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                      <div className="min-w-0">
                        <h2 className="meta-label">Invoice</h2>
                        <p className="break-all font-mono text-base font-medium text-ink">{invoice.invoiceCode}</p>
                      </div>
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-1 text-[0.8125rem] font-medium ${
                          invoice.status === 'paid'
                            ? 'border-ok/40 text-ok'
                            : invoice.status === 'cancelled'
                            ? 'border-danger/40 text-danger'
                            : 'border-line-strong text-ink-2'
                        }`}
                      >
                        {STATUS_LABELS[invoice.status]}
                      </span>
                    </div>

                    <dl className="divide-y divide-line border-y border-line text-sm">
                      <ReceiptRow label="Client">
                        <span className="font-medium">{invoice.clientName}</span>
                      </ReceiptRow>
                      {invoice.milestoneNote && (
                        <ReceiptRow label="Milestone">
                          <span className="text-ink-2">{invoice.milestoneNote}</span>
                        </ReceiptRow>
                      )}
                      <ReceiptRow label={invoice.status === 'pending' ? 'Amount due' : 'Amount'} mono>
                        <span className="text-base tabular-nums">
                          {formatCurrencyAmount(invoice.amount, invoice.currency)} ({invoice.currency})
                        </span>
                      </ReceiptRow>
                    </dl>

                    {gatewayError && (
                      <div
                        role="alert"
                        className="p-4 rounded-2xl border border-danger/40 bg-danger/5 flex items-start gap-3 text-sm text-danger"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="space-y-1">
                          <p className="font-medium">{gatewayError}</p>
                          <a
                            href={`mailto:hello@virek.in?subject=${encodeURIComponent(`Invoice ${invoice.invoiceCode}`)}`}
                            className="inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4"
                          >
                            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                            hello@virek.in
                          </a>
                        </div>
                      </div>
                    )}

                    {invoice.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => void handlePayInvoice()}
                        disabled={status === 'creating-order' || status === 'verifying'}
                        className="w-full inline-flex h-13 items-center justify-center gap-2 px-6 text-base font-medium text-paper bg-ink hover:bg-accent hover:text-on-accent disabled:cursor-not-allowed disabled:opacity-60 rounded-full transition-colors"
                      >
                        {status === 'creating-order' ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                            Opening the payment window
                          </>
                        ) : status === 'verifying' ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                            Confirming your payment
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-4 h-4" aria-hidden="true" />
                            Pay {formatCurrencyAmount(invoice.amount, invoice.currency)}
                          </>
                        )}
                      </button>
                    )}

                    {invoice.status === 'paid' && (
                      <div className="p-4 rounded-2xl border border-ok/40 bg-ok/5 flex items-start gap-2.5 text-sm font-medium text-ok">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>This invoice is paid in full. Nothing is due.</span>
                      </div>
                    )}

                    {invoice.status === 'cancelled' && (
                      <div className="p-4 rounded-2xl border border-line bg-paper text-sm leading-relaxed text-ink-2">
                        This invoice is cancelled. If you need a new invoice, write to{' '}
                        <a href="mailto:hello@virek.in" className="text-ink underline underline-offset-4">
                          hello@virek.in
                        </a>
                        .
                      </div>
                    )}
                  </div>
                )}

                {!invoice && !lookupError && !lookupLoading && (
                  <p className="text-sm leading-relaxed text-ink-3">
                    Each invoice is for one milestone, with a fixed amount and currency. Starting a new project?{' '}
                    <Link to="/contact" className="font-medium text-ink underline underline-offset-4">
                      Send a project brief
                    </Link>
                    .
                  </p>
                )}
              </>
            )}
          </div>

          <div className="mx-auto max-w-xl space-y-4 text-center text-sm text-ink-3">
            <p className="inline-flex items-start justify-center gap-1.5">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Payments open in the Razorpay checkout window.</span>
            </p>
            <p className="flex flex-wrap items-center justify-center gap-x-1">
              <span>Need help with an invoice?</span>
              <a
                href="mailto:hello@virek.in"
                className="inline-flex min-h-11 items-center px-1 text-ink underline underline-offset-4"
              >
                hello@virek.in
              </a>
            </p>
            <nav aria-label="Policies" className="flex flex-wrap items-center justify-center gap-x-2">
              {[
                { to: '/privacy', label: 'Privacy' },
                { to: '/terms', label: 'Terms' },
                { to: '/refund-policy', label: 'Refund policy' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 underline underline-offset-4 transition-colors hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </section>
    </>
  );
}
