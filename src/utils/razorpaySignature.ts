import crypto from 'node:crypto';

export interface RazorpaySignatureInput {
  orderId: string;
  paymentId: string;
  signature: string;
  secret: string;
}

export function computeRazorpaySignature(
  orderId: string,
  paymentId: string,
  secret: string
): string {
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
}

export function verifyRazorpaySignature({
  orderId,
  paymentId,
  signature,
  secret,
}: RazorpaySignatureInput): boolean {
  if (!orderId.trim() || !paymentId.trim() || !signature.trim() || !secret.trim()) {
    return false;
  }

  const expected = computeRazorpaySignature(orderId.trim(), paymentId.trim(), secret);
  const expectedBuffer = Buffer.from(expected, 'utf8');
  const providedBuffer = Buffer.from(signature.trim(), 'utf8');

  if (expectedBuffer.length !== providedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, providedBuffer);
}
