export type DetectedRasterMime = 'image/png' | 'image/jpeg' | 'image/webp';

const SAFE_LOCAL_IMAGE_PREFIXES = ['/assets/', '/images/', '/src/assets/', '/uploads/'];

export function sanitizePlainText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isValidSlugId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length >= 2 &&
    value.length <= 64 &&
    /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(value)
  );
}

/**
 * Allows only safe relative asset paths (/src/assets/*, /uploads/*)
 * or explicit HTTPS URLs without embedded credentials, control chars,
 * or script schemes (javascript:, data:, vbscript:, file:).
 */
export function isSafeDisplayImageUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 600) return false;
  if (/[\u0000-\u001F\u007F<>"'`\\]/.test(trimmed)) return false;

  if (SAFE_LOCAL_IMAGE_PREFIXES.some((prefix) => trimmed.startsWith(prefix))) {
    if (trimmed.includes('..')) return false;
    return /^\/[a-zA-Z0-9/_.-]+$/.test(trimmed);
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    return true;
  } catch {
    return false;
  }
}

export function toSafeDisplayImageUrl(value: unknown, fallback = ''): string {
  return isSafeDisplayImageUrl(value) ? value.trim() : fallback;
}

/**
 * Validates outbound external links such as product URLs or portfolio links.
 * Explicitly blocks javascript:, data:, vbscript:, file:, and credentialed URLs.
 */
export function isSafeExternalHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (/[\u0000-\u001F\u007F<>"'`]/.test(trimmed)) return false;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    if (parsed.username || parsed.password) return false;
    return true;
  } catch {
    return false;
  }
}

export function toSafeExternalHttpUrl(value: unknown, fallback = 'https://virek.in'): string {
  return isSafeExternalHttpUrl(value) ? value.trim() : fallback;
}

/** Instagram user names: 1 to 30 letters, digits, dots or underscores. Empty is allowed. */
export function normalizeInstagramHandle(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim().replace(/^@/, '');
  if (cleaned === '') return '';
  return /^[A-Za-z0-9._]{1,30}$/.test(cleaned) ? cleaned : null;
}

export function instagramProfileUrl(handle: string): string {
  return `https://www.instagram.com/${encodeURIComponent(handle)}/`;
}

export function isValidWhatsAppDigits(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const cleaned = value.replace(/[\s\-()+]/g, '');
  return cleaned === '' || /^\d{10,15}$/.test(cleaned);
}

/**
 * Verifies raw binary magic bytes so uploaded files cannot smuggle HTML, SVG+JS,
 * or executable scripts under an image MIME type.
 */
export function detectRasterImageMime(buffer: Uint8Array): DetectedRasterMime | null {
  if (buffer.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

export function mimeToExtension(mime: DetectedRasterMime): 'png' | 'jpg' | 'webp' {
  switch (mime) {
    case 'image/png':
      return 'png';
    case 'image/jpeg':
      return 'jpg';
    case 'image/webp':
      return 'webp';
  }
}

/**
 * Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR) during CSV export.
 */
export function escapeCsvCell(value: unknown): string {
  const str = typeof value === 'string' ? value : String(value ?? '');
  const sanitized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${sanitized.replace(/"/g, '""')}"`;
}
