export type PaymentCurrency = 'INR' | 'USD';

export interface PaymentOrderRequest {
  invoiceId: string;
  amount: number;
  currency: PaymentCurrency;
  clientName: string;
  clientContact: string;
  note: string;
}

export interface PaymentValidationErrors {
  invoiceId?: string;
  amount?: string;
  currency?: string;
  clientName?: string;
  clientContact?: string;
}

export function normalizeInvoiceId(value: string): string {
  return value.trim().toUpperCase();
}

export function isSupportedCurrency(value: string): value is PaymentCurrency {
  return value === 'INR' || value === 'USD';
}

export function isValidInvoiceCode(value: string): boolean {
  const cleanInvoice = normalizeInvoiceId(value);
  return /^[A-Z0-9][A-Z0-9\-_]{2,31}$/.test(cleanInvoice);
}

export function buildInvoicePayPath(invoiceCode: string): string {
  const clean = normalizeInvoiceId(invoiceCode);
  return `/pay?invoice=${encodeURIComponent(clean)}`;
}

export function toPublicInvoiceSummary(invoice: {
  invoiceCode: string;
  clientName: string;
  amount: number;
  currency: PaymentCurrency;
  milestoneNote: string;
  status: 'pending' | 'paid' | 'cancelled';
  updatedAt: string;
}) {
  return {
    invoiceCode: invoice.invoiceCode,
    clientName: invoice.clientName,
    amount: invoice.amount,
    currency: invoice.currency,
    milestoneNote: invoice.milestoneNote,
    status: invoice.status,
    updatedAt: invoice.updatedAt,
  };
}

export function validateInvoiceAmount(
  amount: number,
  currency: PaymentCurrency
): string | null {
  const minAmount = currency === 'USD' ? 5 : 100;
  const maxAmount = currency === 'USD' ? 250000 : 10000000;

  if (!Number.isFinite(amount) || amount < minAmount || amount > maxAmount) {
    return currency === 'USD'
      ? 'Enter an amount between $5 and $250,000.'
      : 'Enter an amount between ₹100 and ₹1,00,00,000.';
  }

  return null;
}

export function validatePaymentOrderRequest(
  input: PaymentOrderRequest
): PaymentValidationErrors {
  const errors: PaymentValidationErrors = {};

  if (!isValidInvoiceCode(input.invoiceId)) {
    errors.invoiceId = 'Enter a valid invoice code (for example, VRK-2026-7KQ4MX9T).';
  }

  if (!isSupportedCurrency(input.currency)) {
    errors.currency = 'Select INR or USD currency.';
  }

  const amountError = validateInvoiceAmount(input.amount, input.currency);
  if (amountError) {
    errors.amount = amountError;
  }

  if (input.clientName.trim().length < 2) {
    errors.clientName = 'Enter the client or company name.';
  }

  const trimmedContact = input.clientContact.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneDigits = trimmedContact.replace(/[\s\-()+]/g, '');
  if (!emailRegex.test(trimmedContact) && !/^\d{10,15}$/.test(phoneDigits)) {
    errors.clientContact = 'Enter a valid billing email or 10-digit phone number.';
  }

  return errors;
}

export type InvoiceOrderCheckOutcome =
  | { ok: true; idempotent: false }
  | { ok: true; idempotent: true }
  | { ok: false; code: 'INVOICE_NOT_FOUND' | 'INVOICE_ALREADY_PAID' | 'INVOICE_CANCELLED' | 'ORDER_MISMATCH'; status: 404 | 409; message: string };

export function verifyInvoiceOrderBinding(params: {
  invoice: {
    invoiceCode: string;
    status: 'pending' | 'paid' | 'cancelled';
    orderId: string;
    paymentId: string;
  } | null;
  orderId: string;
  paymentId: string;
}): InvoiceOrderCheckOutcome {
  const { invoice, orderId, paymentId } = params;
  if (!invoice) {
    return {
      ok: false,
      code: 'INVOICE_NOT_FOUND',
      status: 404,
      message: 'Invoice record not found.',
    };
  }

  if (invoice.status === 'paid') {
    if (invoice.orderId && invoice.orderId === orderId && invoice.paymentId === paymentId) {
      return { ok: true, idempotent: true };
    }
    return {
      ok: false,
      code: 'INVOICE_ALREADY_PAID',
      status: 409,
      message: `Invoice ${invoice.invoiceCode} is already paid under a different payment reference.`,
    };
  }

  if (invoice.status === 'cancelled') {
    return {
      ok: false,
      code: 'INVOICE_CANCELLED',
      status: 409,
      message: `Invoice ${invoice.invoiceCode} has been cancelled.`,
    };
  }

  if (!invoice.orderId || invoice.orderId !== orderId) {
    return {
      ok: false,
      code: 'ORDER_MISMATCH',
      status: 409,
      message: `Payment order does not match invoice ${invoice.invoiceCode}.`,
    };
  }

  return { ok: true, idempotent: false };
}

export function toMinorUnits(amount: number): number {
  return Math.round(amount * 100);
}

export function formatCurrencyAmount(amount: number, currency: PaymentCurrency): string {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

const INVOICE_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';

/**
 * Makes an invoice code that cannot be guessed, such as VRK-2026-7KQ4MX9T.
 * The public pay page shows the client name and amount for a code,
 * so a code in a simple sequence would let anyone read other invoices.
 */
export function generateInvoiceCode(now: Date = new Date()): string {
  const bytes = new Uint8Array(8);
  globalThis.crypto.getRandomValues(bytes);
  let suffix = '';
  for (const byte of bytes) {
    suffix += INVOICE_CODE_ALPHABET[byte % INVOICE_CODE_ALPHABET.length];
  }
  return `VRK-${now.getFullYear()}-${suffix}`;
}
