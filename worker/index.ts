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

if (bindings.DB) setCloudflareD1Binding(bindings.DB);
if (bindings.MEDIA) {
  setCloudflareR2Binding(bindings.MEDIA, bindings.CLOUDFLARE_R2_PUBLIC_URL ?? '');
}

const app = await createExpressApp({ serveAssets: false, useLocalStorage: false });
app.listen(3000);

export default httpServerHandler({ port: 3000 });
