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
      setLookupError('Enter a valid invoice code (for example, VRK-2026-041).');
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
      setLookupError('Enter a valid invoice code (for example, VRK-2026-041).');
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
          invoice.milestoneNote ? ` · ${invoice.milestoneNote}` : ''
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
        title="Client Billing & Invoice Lookup | Virek"
        description="Look up an agreed Virek project invoice link to review milestone details and complete payment."
        canonicalPath="/pay"
        noindex
        schema={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Client Billing', path: '/pay' },
        ])}
      />

      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-10">
          <div className="mx-auto max-w-xl text-center space-y-4">
            <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
              Client Billing
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4.4vw,3.5rem)] font-medium leading-[1.04] tracking-[-0.035em] text-[#111111] dark:text-[#F5F5F2] balance-text">
              View and Pay Your Invoice
            </h1>
            <p className="text-base leading-[1.6] text-[#555550] dark:text-[#A0A09A]">
              Open the private invoice link shared by Virek, or enter your assigned invoice code below.
            </p>
          </div>

          <div data-print-receipt={status === 'verified' && receipt ? '' : undefined} className="mx-auto max-w-xl border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] p-6 sm:p-8 space-y-6">
            {status === 'verified' && receipt ? (
              <div className="space-y-6">
                <div className="print-only border-b border-[#D4D4CE] pb-5">
                  <p className="font-display text-2xl font-semibold">Virek</p>
                  <h2 className="mt-2 text-lg font-medium">Payment receipt</h2>
                  <p className="mt-1 text-xs text-[#666660]">Verified {new Date(receipt.verifiedAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2.5 text-sm font-medium text-[#15803D] dark:text-[#4ADE80]">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Payment confirmed</span>
                </div>

                <dl className="divide-y divide-[#E2E2DC] dark:divide-[#232327] border-y border-[#E2E2DC] dark:border-[#232327] text-sm">
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-[#666660] dark:text-[#8E8E88]">Invoice Code</dt>
                    <dd className="font-mono font-medium text-[#111111] dark:text-[#F5F5F2]">
                      {receipt.invoiceId}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-[#666660] dark:text-[#8E8E88]">Amount Paid</dt>
                    <dd className="font-mono font-medium text-[#111111] dark:text-[#F5F5F2] tabular-nums">
                      {formatCurrencyAmount(receipt.amount, receipt.currency)} ({receipt.currency})
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-[#666660] dark:text-[#8E8E88]">Client Name</dt>
                    <dd className="text-[#111111] dark:text-[#F5F5F2]">{receipt.clientName}</dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-[#666660] dark:text-[#8E8E88]">Payment Reference</dt>
                    <dd className="font-mono text-xs text-[#111111] dark:text-[#F5F5F2]">
                      {receipt.paymentId}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-[#666660] dark:text-[#8E8E88]">Order Reference</dt>
                    <dd className="font-mono text-xs text-[#111111] dark:text-[#F5F5F2]">
                      {receipt.orderId}
                    </dd>
                  </div>
                </dl>

                <div className="print-hidden flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={printVerifiedReceipt}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] dark:text-[#0D0D0F] dark:bg-[#F5F5F2] rounded-[4px] cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Print / Save as PDF
                  </button>
                  <button
                    type="button"
                    onClick={resetLookup}
                    className="px-4 py-2.5 text-xs font-medium rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] text-[#111111] dark:text-[#F5F5F2] cursor-pointer"
                  >
                    Look Up Another Invoice
                  </button>
                </div>
              </div>
            ) : (
              <>
                <form onSubmit={handleLookupSubmit} noValidate className="space-y-2">
                  <label
                    htmlFor="pay-invoice-lookup"
                    className="block text-xs font-medium text-[#333330] dark:text-[#D4D4CE]"
                  >
                    Invoice Code
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      id="pay-invoice-lookup"
                      type="text"
                      value={lookupInput}
                      onChange={(e) => {
                        setLookupInput(e.target.value);
                        if (lookupError) setLookupError('');
                      }}
                      placeholder="VRK-2026-041"
                      className="flex-1 px-3.5 py-2.5 text-sm font-mono uppercase rounded-[4px] border border-[#D4D4CE] dark:border-[#2E2E33] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-[#111111] dark:text-[#F5F5F2] focus:outline-none focus:ring-2 focus:ring-[#111111] dark:focus:ring-[#F5F5F2]"
                    />
                    <button
                      type="submit"
                      disabled={lookupLoading}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-[4px] border border-[#111111] dark:border-[#F5F5F2] bg-[#F7F7F5] dark:bg-[#1C1C20] text-[#111111] dark:text-[#F5F5F2] hover:bg-[#111111] hover:text-[#F7F7F5] dark:hover:bg-[#F5F5F2] dark:hover:text-[#0D0D0F] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      {lookupLoading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          Checking...
                        </>
                      ) : (
                        <>
                          <Search className="w-3.5 h-3.5" />
                          Load Invoice
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {lookupError && (
                  <div
                    role="alert"
                    className="p-4 rounded-[4px] border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 flex items-start gap-3 text-xs text-red-700 dark:text-red-300"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="space-y-1.5">
                      <p className="font-medium">{lookupError}</p>
                      <p>
                        If you have not received an invoice code yet, request a scope review at{' '}
                        <Link to="/contact" className="underline underline-offset-4">
                          contact Virek
                        </Link>
                        .
                      </p>
                    </div>
                  </div>
                )}

                {invoice && (
                  <div className="pt-4 border-t border-[#E2E2DC] dark:border-[#232327] space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-mono text-[#666660] dark:text-[#8E8E88]">
                          Issued Studio Invoice
                        </p>
                        <p className="font-mono text-base font-medium text-[#111111] dark:text-[#F5F5F2]">
                          {invoice.invoiceCode}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-mono font-medium capitalize ${
                          invoice.status === 'paid'
                            ? 'text-[#15803D] dark:text-[#4ADE80]'
                            : invoice.status === 'cancelled'
                            ? 'text-red-700 dark:text-red-400'
                            : 'text-[#555550] dark:text-[#A0A09A]'
                        }`}
                      >
                        {invoice.status}
                      </span>
                    </div>

                    <dl className="divide-y divide-[#E2E2DC] dark:divide-[#232327] border-y border-[#E2E2DC] dark:border-[#232327] text-sm">
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="text-[#666660] dark:text-[#8E8E88]">Client</dt>
                        <dd className="text-[#111111] dark:text-[#F5F5F2] font-medium text-right">
                          {invoice.clientName}
                        </dd>
                      </div>
                      {invoice.milestoneNote && (
                        <div className="py-3 flex justify-between gap-4">
                          <dt className="text-[#666660] dark:text-[#8E8E88]">Milestone</dt>
                          <dd className="text-[#333330] dark:text-[#D4D4CE] text-right">
                            {invoice.milestoneNote}
                          </dd>
                        </div>
                      )}
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="text-[#666660] dark:text-[#8E8E88]">Locked Amount</dt>
                        <dd className="font-mono text-base font-medium text-[#111111] dark:text-[#F5F5F2] tabular-nums">
                          {formatCurrencyAmount(invoice.amount, invoice.currency)} ({invoice.currency})
                        </dd>
                      </div>
                    </dl>

                    {gatewayError && (
                      <div
                        role="alert"
                        className="p-4 rounded-[4px] border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 flex items-start gap-3 text-xs text-red-700 dark:text-red-300"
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
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-[#F7F7F5] bg-[#111111] hover:bg-[#2A2A28] disabled:opacity-60 dark:text-[#0D0D0F] dark:bg-[#F5F5F2] dark:hover:bg-[#E0E0DC] rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {status === 'creating-order' ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Preparing Checkout...
                          </>
                        ) : status === 'verifying' ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Confirming Payment...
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
                      <div className="p-4 rounded-[4px] border border-emerald-300 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 flex items-center gap-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>This invoice is already marked as paid in full.</span>
                      </div>
                    )}

                    {invoice.status === 'cancelled' && (
                      <div className="p-4 rounded-[4px] border border-[#E2E2DC] dark:border-[#232327] bg-[#F7F7F5] dark:bg-[#0D0D0F] text-xs text-[#555550] dark:text-[#A0A09A]">
                        This invoice has been cancelled. Contact hello@virek.in if you need a revised bill.
                      </div>
                    )}
                  </div>
                )}

                {!invoice && !lookupError && !lookupLoading && (
                  <p className="text-xs leading-relaxed text-[#666660] dark:text-[#8E8E88]">
                    Virek issues milestone invoices with fixed amounts and currencies before payment. Looking to start a new build?{' '}
                    <Link
                      to="/contact"
                      className="font-medium text-[#111111] dark:text-[#F5F5F2] underline underline-offset-4"
                    >
                      Send a project brief
                    </Link>
                    .
                  </p>
                )}
              </>
            )}
          </div>

          <div className="mx-auto max-w-xl text-center space-y-3 text-xs text-[#666660] dark:text-[#8E8E88]">
            <p className="inline-flex items-center gap-1.5 justify-center">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>
                Need help with an invoice? Email{' '}
                <a
                  href="mailto:hello@virek.in"
                  className="font-mono text-[#111111] dark:text-[#F5F5F2] underline underline-offset-4"
                >
                  hello@virek.in
                </a>
                .
              </span>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-5">
              <Link to="/privacy" className="hover:text-[#111111] dark:hover:text-white underline underline-offset-4">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-[#111111] dark:hover:text-white underline underline-offset-4">
                Terms of Service
              </Link>
              <Link to="/refund-policy" className="hover:text-[#111111] dark:hover:text-white underline underline-offset-4">
                Refund Policy
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
