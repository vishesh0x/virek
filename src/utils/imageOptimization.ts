import { toSafeDisplayImageUrl } from './securityValidation.ts';

export type CloudflareImageFit = 'scale-down' | 'contain' | 'cover' | 'crop' | 'pad';
export type CloudflareImageFormat = 'auto' | 'avif' | 'webp' | 'jpeg' | 'png';

export interface CloudflareImageOptions {
  width?: number;
  height?: number;
  quality?: number;
  fit?: CloudflareImageFit;
  format?: CloudflareImageFormat;
  dpr?: number;
}

export interface CloudflareImageRuntimeConfig {
  enabled?: boolean;
  envMode?: string;
  hostname?: string;
  imageOrigin?: string;
}

const VALID_FITS = new Set<CloudflareImageFit>([
  'scale-down',
  'contain',
  'cover',
  'crop',
  'pad',
]);

const VALID_FORMATS = new Set<CloudflareImageFormat>([
  'auto',
  'avif',
  'webp',
  'jpeg',
  'png',
]);

function readEnvValue(key: 'VITE_CLOUDFLARE_IMAGE_OPTIMIZATION' | 'VITE_CLOUDFLARE_IMAGE_ORIGIN'): string {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, unknown> })?.env;
    const raw = metaEnv?.[key];
    return typeof raw === 'string' ? raw.trim() : '';
  } catch {
    return '';
  }
}

export function normalizeCloudflareImageOrigin(rawOrigin?: string): string {
  const candidate = (rawOrigin ?? readEnvValue('VITE_CLOUDFLARE_IMAGE_ORIGIN')).trim();
  if (!candidate) return '';
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      return '';
    }
    return parsed.origin;
  } catch {
    return '';
  }
}

export function isLocalOrNonCloudflareHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return true;
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '[::1]' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.run.app')
  ) {
    return true;
  }
  return false;
}

export function isCloudflareImageOptimizationActive(
  config?: CloudflareImageRuntimeConfig
): boolean {
  if (typeof config?.enabled === 'boolean') {
    return config.enabled;
  }

  const mode = (config?.envMode ?? readEnvValue('VITE_CLOUDFLARE_IMAGE_OPTIMIZATION') ?? 'auto')
    .trim()
    .toLowerCase();

  if (mode === 'false' || mode === 'disabled' || mode === 'off' || mode === '0') {
    return false;
  }

  if (mode === 'true' || mode === 'enabled' || mode === 'on' || mode === '1') {
    return true;
  }

  // Auto mode: activate automatically on Cloudflare custom domains (and when an explicit
  // HTTPS Cloudflare image zone origin is configured), while skipping localhost / Cloud Run preview.
  if (normalizeCloudflareImageOrigin(config?.imageOrigin)) {
    return true;
  }

  const hostname =
    config?.hostname ??
    (typeof window !== 'undefined' && window.location ? window.location.hostname : '');

  return !isLocalOrNonCloudflareHost(hostname);
}

function clampInt(value: number | undefined, min: number, max: number): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function serializeCloudflareImageParams(options: CloudflareImageOptions = {}): string {
  const parts: string[] = [];

  const format = options.format && VALID_FORMATS.has(options.format) ? options.format : 'auto';
  parts.push(`format=${format}`);

  const fit = options.fit && VALID_FITS.has(options.fit) ? options.fit : 'scale-down';
  parts.push(`fit=${fit}`);

  const width = clampInt(options.width, 32, 3840);
  if (width !== undefined) {
    parts.push(`width=${width}`);
  }

  const height = clampInt(options.height, 32, 3840);
  if (height !== undefined) {
    parts.push(`height=${height}`);
  }

  const quality = clampInt(options.quality ?? 82, 1, 100);
  if (quality !== undefined) {
    parts.push(`quality=${quality}`);
  }

  const dpr = clampInt(options.dpr, 1, 3);
  if (dpr !== undefined) {
    parts.push(`dpr=${dpr}`);
  }

  return parts.join(',');
}

export function buildCloudflareImageUrl(
  rawSrc: unknown,
  options: CloudflareImageOptions = {},
  runtimeConfig?: CloudflareImageRuntimeConfig
): string {
  const safeSrc = toSafeDisplayImageUrl(rawSrc);
  if (!safeSrc) return '';

  if (safeSrc.includes('/cdn-cgi/image/')) {
    return safeSrc;
  }

  if (!isCloudflareImageOptimizationActive(runtimeConfig)) {
    return safeSrc;
  }

  const origin = normalizeCloudflareImageOrigin(runtimeConfig?.imageOrigin);
  const params = serializeCloudflareImageParams(options);
  const normalizedSource = safeSrc.startsWith('/') ? safeSrc.slice(1) : safeSrc;

  return `${origin}/cdn-cgi/image/${params}/${normalizedSource}`;
}

export function buildCloudflareSrcSet(
  rawSrc: unknown,
  widths: number[],
  options: Omit<CloudflareImageOptions, 'width'> = {},
  runtimeConfig?: CloudflareImageRuntimeConfig
): string | undefined {
  if (!isCloudflareImageOptimizationActive(runtimeConfig)) {
    return undefined;
  }

  const safeSrc = toSafeDisplayImageUrl(rawSrc);
  if (!safeSrc || safeSrc.includes('/cdn-cgi/image/')) {
    return undefined;
  }

  const cleanWidths = Array.from(
    new Set(
      widths
        .map((w) => clampInt(w, 32, 3840))
        .filter((w): w is number => typeof w === 'number')
    )
  ).sort((a, b) => a - b);

  if (cleanWidths.length === 0) return undefined;

  return cleanWidths
    .map(
      (width) =>
        `${buildCloudflareImageUrl(safeSrc, { ...options, width }, runtimeConfig)} ${width}w`
    )
    .join(', ');
}
