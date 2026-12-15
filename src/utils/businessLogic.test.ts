import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateGstInvoice,
  validateInquiryForm,
  isValidEmailOrPhone,
  buildWhatsAppInquiryUrl,
  buildMailtoInquiryUrl,
  type GstLineItem,
} from './businessLogic.ts';
import {
  buildInvoicePayPath,
  formatCurrencyAmount,
  generateInvoiceCode,
  isValidInvoiceCode,
  toMinorUnits,
  toPublicInvoiceSummary,
  validateInvoiceAmount,
  validatePaymentOrderRequest,
  verifyInvoiceOrderBinding,
} from './paymentUtils.ts';
import {
  computeRazorpaySignature,
  verifyRazorpaySignature,
} from './razorpaySignature.ts';
import {
  detectRasterImageMime,
  instagramProfileUrl,
  normalizeInstagramHandle,
  escapeCsvCell,
  isSafeDisplayImageUrl,
  isSafeExternalHttpUrl,
} from './securityValidation.ts';
import {
  buildCloudflareImageUrl,
  buildCloudflareSrcSet,
  isCloudflareImageOptimizationActive,
} from './imageOptimization.ts';
import {
  hashPasswordScrypt,
  issueAdminToken,
  verifyAdminToken,
  verifyPasswordScrypt,
} from '../../server/adminAuth.ts';

test('calculateGstInvoice computes accurate subtotal, CGST/SGST split, and grand total', () => {
  const items: GstLineItem[] = [
    { id: '1', sku: 'SKU-101', name: 'Valves Pack', unitPriceInr: 1000, qty: 2, gstRatePercent: 18 },
    { id: '2', sku: 'SKU-102', name: 'Sensor Kit', unitPriceInr: 500, qty: 1, gstRatePercent: 12 },
  ];

  const summary = calculateGstInvoice(items);
  assert.equal(summary.subtotalInr, 2500);
  assert.equal(summary.totalGstInr, 420);
  assert.equal(summary.cgstInr, 210);
  assert.equal(summary.sgstInr, 210);
  assert.equal(summary.grandTotalInr, 2920);
  assert.equal(summary.totalUnits, 3);
});

test('calculateGstInvoice clamps negative quantities safely to zero', () => {
  const items: GstLineItem[] = [
    { id: '1', sku: 'SKU-101', name: 'Sample', unitPriceInr: 1200, qty: -3, gstRatePercent: 18 },
  ];
  const summary = calculateGstInvoice(items);
  assert.equal(summary.subtotalInr, 0);
  assert.equal(summary.grandTotalInr, 0);
  assert.equal(summary.totalUnits, 0);
});

test('isValidEmailOrPhone accepts valid email and phone numbers', () => {
  assert.equal(isValidEmailOrPhone('founder@company.in'), true);
  assert.equal(isValidEmailOrPhone('+91 98765 43210'), true);
  assert.equal(isValidEmailOrPhone('9876543210'), true);
  assert.equal(isValidEmailOrPhone('bad-input'), false);
  assert.equal(isValidEmailOrPhone('12345'), false);
});

test('validateInquiryForm returns clear errors for missing or bad inputs', () => {
  const errors = validateInquiryForm({
    name: 'A',
    contact: 'invalid',
    company: '',
    engagementModel: 'fixed-scope',
    brief: 'too short',
  });
  assert.ok(errors.name);
  assert.ok(errors.contact);
  assert.ok(errors.brief);

  const valid = validateInquiryForm({
    name: 'Aarav Mehta',
    contact: 'aarav@mehtalogistics.in',
    company: 'Mehta Logistics',
    engagementModel: 'custom-system',
    brief: 'Build a GST billing and stock dashboard for four hubs.',
  });
  assert.deepEqual(valid, {});
});

test('buildWhatsAppInquiryUrl and buildMailtoInquiryUrl format details cleanly', () => {
  const waUrl = buildWhatsAppInquiryUrl({
    name: 'Riya',
    engagementModel: 'app-build',
    brief: 'Android loyalty app',
  });
  assert.match(waUrl, /^https:\/\/wa\.me\/\?text=/);
  assert.match(decodeURIComponent(waUrl), /Web or Android Application/);
  assert.match(decodeURIComponent(waUrl), /Riya/);

  const mailUrl = buildMailtoInquiryUrl({
    name: 'Riya',
    contact: 'riya@brand.in',
    company: 'Brand Co',
    engagementModel: 'fixed-scope',
    brief: 'Build a fast storefront on Cloudflare.',
  });
  assert.match(mailUrl, /^mailto:hello@virek\.in\?subject=/);
  assert.match(decodeURIComponent(mailUrl), /Brand Co/);
});

test('validatePaymentOrderRequest enforces INR and USD rules and invoice formatting', () => {
  const invalid = validatePaymentOrderRequest({
    invoiceId: 'x',
    amount: 10,
    currency: 'INR',
    clientName: 'A',
    clientContact: 'nope',
    note: '',
  });
  assert.ok(invalid.invoiceId);
  assert.ok(invalid.amount);
  assert.ok(invalid.clientName);
  assert.ok(invalid.clientContact);

  const validUsd = validatePaymentOrderRequest({
    invoiceId: 'VRK-2026-041',
    amount: 450,
    currency: 'USD',
    clientName: 'Northstar Ops',
    clientContact: 'billing@northstar.example',
    note: 'Milestone 1',
  });
  assert.deepEqual(validUsd, {});
  assert.equal(toMinorUnits(450), 45000);
  assert.equal(formatCurrencyAmount(25000, 'INR'), '₹25,000');
  assert.equal(formatCurrencyAmount(450, 'USD'), '$450');

  assert.equal(isValidInvoiceCode('vrk-2026-041'), true);
  assert.equal(isValidInvoiceCode('ab'), false);
  assert.equal(buildInvoicePayPath(' vrk-2026-041 '), '/pay?invoice=VRK-2026-041');

  const summary = toPublicInvoiceSummary({
    invoiceCode: 'VRK-2026-041',
    clientName: 'Northstar Ops',
    amount: 450,
    currency: 'USD',
    milestoneNote: 'Milestone 1',
    status: 'pending',
    updatedAt: '2026-12-14T00:00:00Z',
    clientContact: 'private@northstar.example',
    orderId: 'order_secret',
  } as Parameters<typeof toPublicInvoiceSummary>[0]);
  assert.equal('clientContact' in summary, false);
  assert.equal('orderId' in summary, false);
  assert.equal(summary.invoiceCode, 'VRK-2026-041');
  assert.equal(summary.amount, 450);
});

test('verifyRazorpaySignature validates genuine HMAC SHA-256 signatures and rejects tampering', () => {
  const secret = 'test_secret_12345';
  const orderId = 'order_Q1234567890';
  const paymentId = 'pay_R9876543210';
  const validSig = computeRazorpaySignature(orderId, paymentId, secret);

  assert.equal(
    verifyRazorpaySignature({ orderId, paymentId, signature: validSig, secret }),
    true
  );
  assert.equal(
    verifyRazorpaySignature({
      orderId,
      paymentId,
      signature: validSig.slice(0, -1) + (validSig.endsWith('a') ? 'b' : 'a'),
      secret,
    }),
    false
  );
  assert.equal(
    verifyRazorpaySignature({ orderId, paymentId, signature: 'short', secret }),
    false
  );
});

test('securityValidation blocks unsafe image/external schemes and escapes CSV formulas', () => {
  assert.equal(isSafeDisplayImageUrl('/uploads/virek-123.webp'), true);
  assert.equal(isSafeDisplayImageUrl('/assets/aistudio/image_d7da953b.png'), true);
  assert.equal(isSafeDisplayImageUrl('/src/assets/images/demo.jpg'), true);
  assert.equal(isSafeDisplayImageUrl('https://cdn.virek.in/photo.png'), true);
  assert.equal(isSafeDisplayImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeDisplayImageUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeDisplayImageUrl('/uploads/../secret.txt'), false);

  assert.equal(isSafeExternalHttpUrl('https://voffice.virek.in'), true);
  assert.equal(isSafeExternalHttpUrl('javascript:alert(1)'), false);

  assert.equal(escapeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
  assert.equal(escapeCsvCell('+1-800'), '"\'+1-800"');
  assert.equal(escapeCsvCell('Normal Name'), '"Normal Name"');

  const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 1]);
  const svgBytes = new TextEncoder().encode('<svg onload=alert(1)></svg>');
  assert.equal(detectRasterImageMime(pngHeader), 'image/png');
  assert.equal(detectRasterImageMime(svgBytes), null);
});

test('imageOptimization builds /cdn-cgi/image/ URLs on Cloudflare domains and bypasses localhost/unsafe schemes', () => {
  assert.equal(
    isCloudflareImageOptimizationActive({ envMode: 'auto', hostname: 'localhost' }),
    false
  );
  assert.equal(
    isCloudflareImageOptimizationActive({ envMode: 'auto', hostname: 'preview.run.app' }),
    false
  );
  assert.equal(
    isCloudflareImageOptimizationActive({ envMode: 'auto', hostname: 'virek.in' }),
    true
  );
  assert.equal(
    isCloudflareImageOptimizationActive({ envMode: 'disabled', hostname: 'virek.in' }),
    false
  );

  assert.equal(
    buildCloudflareImageUrl(
      '/assets/aistudio/image_6e7ffd9f.png',
      { width: 800, quality: 82, fit: 'scale-down' },
      { enabled: true }
    ),
    '/cdn-cgi/image/format=auto,fit=scale-down,width=800,quality=82/assets/aistudio/image_6e7ffd9f.png'
  );

  assert.equal(
    buildCloudflareImageUrl(
      'https://media.virek.in/studio/demo.webp',
      { width: 640, quality: 80, fit: 'cover' },
      { enabled: true, imageOrigin: 'https://virek.in' }
    ),
    'https://virek.in/cdn-cgi/image/format=auto,fit=cover,width=640,quality=80/https://media.virek.in/studio/demo.webp'
  );

  assert.equal(
    buildCloudflareImageUrl('/assets/aistudio/image_6e7ffd9f.png', { width: 800 }, { enabled: false }),
    '/assets/aistudio/image_6e7ffd9f.png'
  );
  assert.equal(buildCloudflareImageUrl('javascript:alert(1)', { width: 800 }, { enabled: true }), '');

  const srcSet = buildCloudflareSrcSet(
    '/assets/aistudio/image_6e7ffd9f.png',
    [800, 400],
    { fit: 'scale-down', quality: 82 },
    { enabled: true }
  );
  assert.equal(
    srcSet,
    '/cdn-cgi/image/format=auto,fit=scale-down,width=400,quality=82/assets/aistudio/image_6e7ffd9f.png 400w, /cdn-cgi/image/format=auto,fit=scale-down,width=800,quality=82/assets/aistudio/image_6e7ffd9f.png 800w'
  );
});

test('validateInvoiceAmount and verifyInvoiceOrderBinding enforce currency bounds and prevent order swapping', () => {
  assert.ok(validateInvoiceAmount(99, 'INR'));
  assert.equal(validateInvoiceAmount(100, 'INR'), null);
  assert.equal(validateInvoiceAmount(5, 'USD'), null);
  assert.ok(validateInvoiceAmount(250001, 'USD'));

  assert.equal(
    verifyInvoiceOrderBinding({ invoice: null, orderId: 'order_1', paymentId: 'pay_1' }).ok,
    false
  );

  const boundPending = verifyInvoiceOrderBinding({
    invoice: {
      invoiceCode: 'VRK-2026-041',
      status: 'pending',
      orderId: 'order_bound_1',
      paymentId: '',
    },
    orderId: 'order_bound_1',
    paymentId: 'pay_new',
  });
  assert.deepEqual(boundPending, { ok: true, idempotent: false });

  const swappedOrder = verifyInvoiceOrderBinding({
    invoice: {
      invoiceCode: 'VRK-2026-041',
      status: 'pending',
      orderId: 'order_bound_1',
      paymentId: '',
    },
    orderId: 'order_other_invoice',
    paymentId: 'pay_new',
  });
  assert.equal(swappedOrder.ok, false);
  if (!swappedOrder.ok) {
    assert.equal(swappedOrder.code, 'ORDER_MISMATCH');
  }

  const paidDifferent = verifyInvoiceOrderBinding({
    invoice: {
      invoiceCode: 'VRK-2026-041',
      status: 'paid',
      orderId: 'order_bound_1',
      paymentId: 'pay_original',
    },
    orderId: 'order_other',
    paymentId: 'pay_other',
  });
  assert.equal(paidDifferent.ok, false);

  const paidIdempotent = verifyInvoiceOrderBinding({
    invoice: {
      invoiceCode: 'VRK-2026-041',
      status: 'paid',
      orderId: 'order_bound_1',
      paymentId: 'pay_original',
    },
    orderId: 'order_bound_1',
    paymentId: 'pay_original',
  });
  assert.deepEqual(paidIdempotent, { ok: true, idempotent: true });
});

test('adminAuth scrypt password hashing and signed bearer tokens reject tampering', () => {
  const hash = hashPasswordScrypt('StudioPass2026!');
  assert.equal(verifyPasswordScrypt('StudioPass2026!', hash), true);
  assert.equal(verifyPasswordScrypt('WrongPass!', hash), false);

  const issued = issueAdminToken('hello@virek.in');
  const verified = verifyAdminToken(issued.token);
  assert.equal(verified?.role, 'admin');
  assert.equal(verified?.sub, 'hello@virek.in');

  const tampered = issued.token.slice(0, -1) + (issued.token.endsWith('A') ? 'B' : 'A');
  assert.equal(verifyAdminToken(tampered), null);
});

test('generateInvoiceCode makes valid codes that do not repeat', () => {
  const codes = new Set<string>();
  for (let i = 0; i < 200; i += 1) {
    const code = generateInvoiceCode(new Date('2026-12-15T00:00:00Z'));
    assert.match(code, /^VRK-2026-[A-Z2-9]{8}$/);
    assert.equal(isValidInvoiceCode(code), true);
    codes.add(code);
  }
  assert.equal(codes.size, 200);
});

test('normalizeInstagramHandle accepts real handles and rejects anything else', () => {
  assert.equal(normalizeInstagramHandle('virekstudio'), 'virekstudio');
  assert.equal(normalizeInstagramHandle(' @virekstudio '), 'virekstudio');
  assert.equal(normalizeInstagramHandle(''), '');
  assert.equal(normalizeInstagramHandle('virek studio'), null);
  assert.equal(normalizeInstagramHandle('https://evil.example/x'), null);
  assert.equal(normalizeInstagramHandle('a'.repeat(31)), null);
  assert.equal(instagramProfileUrl('virekstudio'), 'https://www.instagram.com/virekstudio/');
});
