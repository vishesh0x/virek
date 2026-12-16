import { httpServerHandler } from 'cloudflare:node';
import { env as cloudflareEnv } from 'cloudflare:workers';
import { createExpressApp } from '../server.ts';
import { setCloudflareD1Binding, type CloudflareD1Binding } from '../server/cloudflareD1.ts';
import { setCloudflareR2Binding, type CloudflareR2Binding } from '../server/cloudflareR2.ts';

interface VirekWorkerEnv {
  DB?: CloudflareD1Binding;
  MEDIA?: CloudflareR2Binding;
  CLOUDFLARE_R2_PUBLIC_URL?: string;
}

const bindings = cloudflareEnv as unknown as VirekWorkerEnv;

// The server reads its settings from process.env. Copy every text variable and
// secret of the Worker into process.env, so the server sees them even when the
// runtime does not fill process.env by itself. A name that differs only in
// case, spaces or hyphens (for example "razorpay_key_id ") is accepted too.
// Values are never logged.
function normalizeName(name: string): string {
  return name.trim().toUpperCase().replace(/[\s-]+/g, '_');
}

for (const [name, value] of Object.entries(cloudflareEnv as Record<string, unknown>)) {
  if (typeof value !== 'string' || !value.trim()) continue;
  const normalized = normalizeName(name);
  if (!normalized) continue;
  if (!process.env[name]?.trim()) process.env[name] = value;
  if (normalized !== name && !process.env[normalized]?.trim()) {
    process.env[normalized] = value;
  }
}

if (bindings.DB) setCloudflareD1Binding(bindings.DB);
if (bindings.MEDIA) {
  setCloudflareR2Binding(bindings.MEDIA, bindings.CLOUDFLARE_R2_PUBLIC_URL ?? '');
}

const app = await createExpressApp({ serveAssets: false, useLocalStorage: false });
app.listen(3000);

export default httpServerHandler({ port: 3000 });
