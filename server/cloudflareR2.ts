import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  detectRasterImageMime,
  mimeToExtension,
} from '../src/utils/securityValidation.ts';

export interface CloudflareR2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  publicUrl: string;
  binding?: CloudflareR2Binding;
}

export interface CloudflareR2Binding {
  put(
    key: string,
    value: Uint8Array,
    options: { httpMetadata: { contentType: string } }
  ): Promise<unknown>;
  get(key: string): Promise<{
    arrayBuffer(): Promise<ArrayBuffer>;
    httpMetadata?: { contentType?: string };
  } | null>;
}

let workerR2Binding: CloudflareR2Binding | null = null;
let workerR2PublicUrl = '';

export function setCloudflareR2Binding(binding: CloudflareR2Binding, publicUrl: string): void {
  workerR2Binding = binding;
  workerR2PublicUrl = publicUrl.trim().replace(/\/+$/, '');
}

const VALID_ACCOUNT_ID = /^[a-fA-F0-9]{16,64}$/;
const VALID_BUCKET_NAME = /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/;
const SAFE_UPLOAD_FILENAME = /^[a-zA-Z0-9][a-zA-Z0-9._-]{4,80}\.(png|jpg|webp)$/;
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export function getCloudflareR2Config(): CloudflareR2Config | null {
  if (workerR2Binding) {
    return {
      accountId: '',
      accessKeyId: '',
      secretAccessKey: '',
      bucket: '',
      publicUrl: workerR2PublicUrl,
      binding: workerR2Binding,
    };
  }
  const accountId =
    (process.env.CLOUDFLARE_R2_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID?.trim() ?? '';
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY?.trim() ?? '';
  const bucket = process.env.CLOUDFLARE_R2_BUCKET?.trim() ?? '';
  const publicUrl = process.env.CLOUDFLARE_R2_PUBLIC_URL?.trim() ?? '';

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) {
    return null;
  }

  if (!VALID_ACCOUNT_ID.test(accountId) || !VALID_BUCKET_NAME.test(bucket)) {
    return null;
  }

  try {
    const parsed = new URL(publicUrl);
    if (parsed.protocol !== 'https:') return null;
  } catch {
    return null;
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucket,
    publicUrl: publicUrl.replace(/\/+$/, ''),
  };
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

async function putObjectToR2(
  cfg: CloudflareR2Config,
  objectKey: string,
  contentType: string,
  body: Buffer
): Promise<string> {
  const host = `${cfg.accountId}.r2.cloudflarestorage.com`;
  const endpoint = `https://${host}/${cfg.bucket}/${objectKey}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const region = 'auto';
  const service = 's3';
  const payloadHash = sha256Hex(body);

  const canonicalUri = `/${cfg.bucket}/${objectKey}`;
  const canonicalHeaders =
    `content-type:${contentType}\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date';

  const canonicalRequest = [
    'PUT',
    canonicalUri,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${cfg.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = hmacSha256(kSigning, stringToSign).toString('hex');

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${cfg.accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(endpoint, {
    method: 'PUT',
    headers: {
      'Content-Type': contentType,
      'x-amz-date': amzDate,
      'x-amz-content-sha256': payloadHash,
      Authorization: authorization,
    },
    body: new Uint8Array(body),
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    throw new Error(`Cloudflare R2 upload failed with HTTP ${res.status}`);
  }

  return `${cfg.publicUrl}/${objectKey}`;
}

export async function saveStudioImageUpload(
  uploadsDir: string,
  base64Input: string
): Promise<{ url: string; storage: 'cloudflare-r2' | 'local-uploads'; mimeType: string }> {
  const cleanedBase64 = base64Input.replace(/^data:image\/[a-z0-9+.-]+;base64,/i, '').trim();
  if (!cleanedBase64 || cleanedBase64.length > 3_000_000) {
    throw new Error('Image payload must be non-empty and under 2 MB.');
  }

  const buffer = Buffer.from(cleanedBase64, 'base64');
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('Image file must be under 2 MB.');
  }

  const detectedMime = detectRasterImageMime(buffer);
  if (!detectedMime) {
    throw new Error('Only PNG, JPEG, or WebP images are allowed.');
  }

  const ext = mimeToExtension(detectedMime);
  const generatedName = `virek-${crypto.randomUUID()}.${ext}`;

  const r2Config = getCloudflareR2Config();
  if (r2Config) {
    if (r2Config.binding) {
      const objectKey = `studio/${generatedName}`;
      await r2Config.binding.put(objectKey, buffer, { httpMetadata: { contentType: detectedMime } });
      const url = r2Config.publicUrl
        ? `${r2Config.publicUrl}/${objectKey}`
        : `/uploads/${objectKey}`;
      return { url, storage: 'cloudflare-r2', mimeType: detectedMime };
    }
    const url = await putObjectToR2(r2Config, `studio/${generatedName}`, detectedMime, buffer);
    return { url, storage: 'cloudflare-r2', mimeType: detectedMime };
  }

  const resolvedBase = path.resolve(uploadsDir);
  fs.mkdirSync(resolvedBase, { recursive: true });
  const targetPath = path.resolve(resolvedBase, generatedName);
  if (!targetPath.startsWith(resolvedBase + path.sep)) {
    throw new Error('Invalid upload target path.');
  }

  fs.writeFileSync(targetPath, buffer, { mode: 0o644 });
  return {
    url: `/uploads/${generatedName}`,
    storage: 'local-uploads',
    mimeType: detectedMime,
  };
}

export async function readStudioImageFromWorkerR2(
  filename: string
): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  if (!workerR2Binding || !SAFE_UPLOAD_FILENAME.test(filename)) return null;
  const object = await workerR2Binding.get(`studio/${filename}`);
  if (!object) return null;
  const ext = path.extname(filename).toLowerCase();
  const fallbackType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  return {
    bytes: new Uint8Array(await object.arrayBuffer()),
    contentType: object.httpMetadata?.contentType || fallbackType,
  };
}

export function resolveSafeLocalUpload(
  uploadsDir: string,
  requestedFilename: string
): { filePath: string; contentType: string } | null {
  if (!SAFE_UPLOAD_FILENAME.test(requestedFilename)) {
    return null;
  }

  const resolvedBase = path.resolve(uploadsDir);
  const resolvedTarget = path.resolve(resolvedBase, requestedFilename);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    return null;
  }

  if (!fs.existsSync(resolvedTarget) || !fs.statSync(resolvedTarget).isFile()) {
    return null;
  }

  const ext = path.extname(requestedFilename).toLowerCase();
  const contentType =
    ext === '.png'
      ? 'image/png'
      : ext === '.webp'
      ? 'image/webp'
      : 'image/jpeg';

  return { filePath: resolvedTarget, contentType };
}
