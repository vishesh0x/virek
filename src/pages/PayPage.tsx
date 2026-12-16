import { useCallback, useEffect, useState, type FormEvent } from 'react';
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
          data.message || `No invoice found with code ${normalized}. Check your link or email hello@virek.in.`
        );
        return;
      }

      setInvoice(data.invoice);
    } catch {
      setInvoice(null);
      setLookupError('Could not load invoice details. Please try again in a moment.');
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
        'Online payment is not open yet. Write to hello@virek.in for direct payment details.'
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
          orderData.message || 'Could not start online checkout. Contact hello@virek.in for help.'
        );
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        setStatus('failed');
        setGatewayError('Could not load the payment window. Check your connection and try again.');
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
                setGatewayError('Payment window closed before completion. You can try again below.');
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
                  'Server signature check failed. Contact hello@virek.in with your order ID.'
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
              'Could not verify payment with server. Contact hello@virek.in with your invoice code.'
            );
          }
        },
      });

      rzp.on('payment.failed', (failure: RazorpayFailureEvent) => {
        setStatus('failed');
        setGatewayError(
          failure.error?.description ||
            'Payment did not complete. Check your card or UPI limit and try again.'
        );
      });

      rzp.open();
    } catch {
      setStatus('failed');
      setGatewayError('Network error while contacting payment server. Try again in a moment.');
    }
  };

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

      <section className="py-14 sm:py-20">
        <div className="shell space-y-10">
          <div className="mx-auto max-w-xl text-center space-y-4">
            <p className="text-[0.8125rem] text-ink-3">
              Client billing
            </p>
            <h1 className="display-lg text-ink balance-text">
              Pay an invoice
            </h1>
            <p className="text-base leading-[1.6] text-ink-2">
              Open the invoice link we sent you, or type your invoice code below.
            </p>
          </div>

          <div data-print-receipt={status === 'verified' && receipt ? '' : undefined} className="mx-auto max-w-xl border border-line bg-raised rounded-2xl p-6 sm:p-8 space-y-6">
            {status === 'verified' && receipt ? (
              <div className="space-y-6">
                <div className="print-only border-b border-line-strong pb-5">
                  <VirekLogo height={30} />
                  <h2 className="mt-2 text-lg font-medium">Payment receipt</h2>
                  <p className="mt-1 text-xs text-ink-3">Verified {new Date(receipt.verifiedAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2.5 text-sm font-medium text-ok">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Payment confirmed</span>
                </div>

                <dl className="divide-y divide-line border-y border-line text-sm">
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-ink-3">Invoice code</dt>
                    <dd className="font-mono font-medium text-ink">
                      {receipt.invoiceId}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-ink-3">Amount paid</dt>
                    <dd className="font-mono font-medium text-ink tabular-nums">
                      {formatCurrencyAmount(receipt.amount, receipt.currency)} ({receipt.currency})
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-ink-3">Client name</dt>
                    <dd className="text-ink">{receipt.clientName}</dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-ink-3">Payment reference</dt>
                    <dd className="font-mono text-xs text-ink">
                      {receipt.paymentId}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-ink-3">Order reference</dt>
                    <dd className="font-mono text-xs text-ink">
                      {receipt.orderId}
                    </dd>
                  </div>
                </dl>

                <div className="print-hidden flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={printVerifiedReceipt}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-paper bg-ink hover:bg-accent hover:text-on-accent rounded-2xl cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Print / Save as PDF
                  </button>
                  <button
                    type="button"
                    onClick={resetLookup}
                    className="px-4 py-2.5 text-xs font-medium rounded-2xl border border-line-strong text-ink cursor-pointer"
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
                      className="h-12 min-w-0 flex-1 px-4 text-base font-mono uppercase rounded-2xl border border-line-strong bg-paper text-ink placeholder:font-sans placeholder:normal-case placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-ink aria-[invalid=true]:border-danger"
                    />
                    <button
                      type="submit"
                      disabled={lookupLoading}
                      className="inline-flex h-12 items-center justify-center gap-1.5 px-5 text-sm font-medium rounded-2xl border border-ink bg-paper text-ink hover:bg-ink hover:text-paper transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      {lookupLoading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          Checking...
                        </>
                      ) : (
                        <>
                          <Search className="w-3.5 h-3.5" />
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
                    className="p-4 rounded-2xl border border-danger/40 bg-danger/5 flex items-start gap-3 text-xs text-danger"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="space-y-1.5">
                      <p id="pay-invoice-error" className="font-medium">{lookupError}</p>
                      <p>
                        If you have not received an invoice code yet, request a scope review at{' '}
                        <Link to="/contact" className="underline underline-offset-4">
                          contact Virek Studio
                        </Link>
                        .
                      </p>
                    </div>
                  </div>
                )}

                {invoice && (
                  <div className="pt-4 border-t border-line space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[0.8125rem] text-ink-3">
                          Invoice
                        </p>
                        <p className="font-mono text-base font-medium text-ink">
                          {invoice.invoiceCode}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-medium capitalize ${
                          invoice.status === 'paid'
                            ? 'text-ok'
                            : invoice.status === 'cancelled'
                            ? 'text-danger'
                            : 'text-ink-2'
                        }`}
                      >
                        {invoice.status}
                      </span>
                    </div>

                    <dl className="divide-y divide-line border-y border-line text-sm">
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="text-ink-3">Client</dt>
                        <dd className="text-ink font-medium text-right">
                          {invoice.clientName}
                        </dd>
                      </div>
                      {invoice.milestoneNote && (
                        <div className="py-3 flex justify-between gap-4">
                          <dt className="text-ink-3">Milestone</dt>
                          <dd className="text-ink-2 text-right">
                            {invoice.milestoneNote}
                          </dd>
                        </div>
                      )}
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="text-ink-3">Amount due</dt>
                        <dd className="font-mono text-base font-medium text-ink tabular-nums">
                          {formatCurrencyAmount(invoice.amount, invoice.currency)} ({invoice.currency})
                        </dd>
                      </div>
                    </dl>

                    {gatewayError && (
                      <div
                        role="alert"
                        className="p-4 rounded-2xl border border-danger/40 bg-danger/5 flex items-start gap-3 text-xs text-danger"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div className="space-y-2">
                          <p className="font-medium">{gatewayError}</p>
                          <a
                            href="mailto:hello@virek.in"
                            className="inline-flex items-center gap-1 underline underline-offset-4"
                          >
                            <Mail className="w-3.5 h-3.5" />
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
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-paper bg-ink hover:bg-accent hover:text-on-accent disabled:opacity-60 rounded-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {status === 'creating-order' ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Opening checkout…
                          </>
                        ) : status === 'verifying' ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Confirming payment…
                          </>
                        ) : (
                          <>
                            <CreditCard className="w-4 h-4" />
                            Pay {formatCurrencyAmount(invoice.amount, invoice.currency)}
                          </>
                        )}
                      </button>
                    )}

                    {invoice.status === 'paid' && (
                      <div className="p-4 rounded-2xl border border-ok/40 bg-ok/5 flex items-center gap-2.5 text-xs font-medium text-ok">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>This invoice is already marked as paid in full.</span>
                      </div>
                    )}

                    {invoice.status === 'cancelled' && (
                      <div className="p-4 rounded-2xl border border-line bg-paper text-xs text-ink-2">
                        This invoice has been cancelled. Contact hello@virek.in if you need a revised bill.
                      </div>
                    )}
                  </div>
                )}

                {!invoice && !lookupError && !lookupLoading && (
                  <p className="text-xs leading-relaxed text-ink-3">
                    Each invoice has a fixed amount and currency for one milestone. Want to start a new project?{' '}
                    <Link
                      to="/contact"
                      className="font-medium text-ink underline underline-offset-4"
                    >
                      Send a project brief
                    </Link>
                    .
                  </p>
                )}
              </>
            )}
          </div>

          <div className="mx-auto max-w-xl text-center space-y-3 text-xs text-ink-3">
            <p className="inline-flex items-center gap-1.5 justify-center">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>
                Need help with an invoice? Email{' '}
                <a
                  href="mailto:hello@virek.in"
                  className="text-ink underline underline-offset-4"
                >
                  hello@virek.in
                </a>
                .
              </span>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-5">
              <Link to="/privacy" className="hover:text-ink underline underline-offset-4">
                Privacy
              </Link>
              <Link to="/terms" className="hover:text-ink underline underline-offset-4">
                Terms
              </Link>
              <Link to="/refund-policy" className="hover:text-ink underline underline-offset-4">
                Refund policy
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
