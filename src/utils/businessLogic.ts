export type EngagementModel = 'fixed-scope' | 'custom-system' | 'app-build';

export interface GstLineItem {
  id: string;
  sku: string;
  name: string;
  unitPriceInr: number;
  qty: number;
  gstRatePercent: number;
}

export interface GstInvoiceSummary {
  subtotalInr: number;
  cgstInr: number;
  sgstInr: number;
  totalGstInr: number;
  grandTotalInr: number;
  totalUnits: number;
}

export interface InquiryFormInput {
  name: string;
  contact: string;
  company: string;
  engagementModel: EngagementModel;
  brief: string;
}

export interface InquiryValidationErrors {
  name?: string;
  contact?: string;
  brief?: string;
}

export function calculateGstInvoice(items: GstLineItem[]): GstInvoiceSummary {
  let subtotalInr = 0;
  let totalGstInr = 0;
  let totalUnits = 0;

  for (const item of items) {
    const safeQty = Math.max(0, Math.floor(item.qty));
    const lineBase = item.unitPriceInr * safeQty;
    const lineGst = Math.round((lineBase * item.gstRatePercent) / 100);
    subtotalInr += lineBase;
    totalGstInr += lineGst;
    totalUnits += safeQty;
  }

  const cgstInr = Math.floor(totalGstInr / 2);
  const sgstInr = totalGstInr - cgstInr;
  const grandTotalInr = subtotalInr + totalGstInr;

  return {
    subtotalInr,
    cgstInr,
    sgstInr,
    totalGstInr,
    grandTotalInr,
    totalUnits,
  };
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function isValidEmailOrPhone(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (emailRegex.test(trimmed)) return true;

  const digitsOnly = trimmed.replace(/[\s\-()+]/g, '');
  return /^\d{10,15}$/.test(digitsOnly);
}

export function validateInquiryForm(input: InquiryFormInput): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};

  if (input.name.trim().length < 2) {
    errors.name = 'Enter your name with at least 2 characters.';
  }

  if (!isValidEmailOrPhone(input.contact)) {
    errors.contact = 'Enter a valid email address or a 10-digit phone number.';
  }

  if (input.brief.trim().length < 12) {
    errors.brief = 'Write a short project note with at least 12 characters.';
  }

  return errors;
}

export function getEngagementLabel(model: EngagementModel): string {
  switch (model) {
    case 'fixed-scope':
      return 'Focused Website or MVP Track';
    case 'custom-system':
      return 'Custom System and App Track';
    case 'app-build':
      return 'Web or Android Application';
  }
}

export function buildWhatsAppInquiryUrl(
  input: Partial<InquiryFormInput>,
  whatsappNumber?: string
): string {
  const modelLabel = input.engagementModel
    ? getEngagementLabel(input.engagementModel)
    : 'Custom Website or System';
  const lines = [
    'Hello Virek Studio team. I want to start a project from virek.in.',
    `Track: ${modelLabel}`,
  ];
  if (input.name?.trim()) lines.push(`Name: ${input.name.trim()}`);
  if (input.company?.trim()) lines.push(`Company: ${input.company.trim()}`);
  if (input.contact?.trim()) lines.push(`Contact: ${input.contact.trim()}`);
  if (input.brief?.trim()) lines.push(`Scope: ${input.brief.trim()}`);

  const cleanDigits = (whatsappNumber ?? '').replace(/[\s\-()+]/g, '');
  const base = /^\d{10,15}$/.test(cleanDigits)
    ? `https://wa.me/${cleanDigits}`
    : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildMailtoInquiryUrl(
  input: InquiryFormInput,
  emailTo = 'hello@virek.in'
): string {
  const modelLabel = getEngagementLabel(input.engagementModel);
  const subject = `Project Request (${modelLabel}) - ${input.name.trim()}`;
  const body = [
    `Name: ${input.name.trim()}`,
    `Company: ${input.company.trim() || 'Not specified'}`,
    `Contact: ${input.contact.trim()}`,
    `Track: ${modelLabel}`,
    '',
    'Project Note:',
    input.brief.trim(),
  ].join('\n');

  const safeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailTo.trim())
    ? emailTo.trim()
    : 'hello@virek.in';
  return `mailto:${safeEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
