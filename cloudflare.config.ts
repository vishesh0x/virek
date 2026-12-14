import { bindings, defineConfig } from 'cf/config';

const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID?.trim();
const mediaBucketName = process.env.CLOUDFLARE_R2_BUCKET?.trim() || 'virek-media';
const mediaPublicUrl = process.env.CLOUDFLARE_R2_PUBLIC_URL?.trim() || '';

export default defineConfig({
  worker: {
    name: 'virek',
    entrypoint: './worker/index.ts',
    compatibilityDate: '2026-12-14',
    compatibilityFlags: ['nodejs_compat', 'nodejs_compat_populate_process_env'],
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*', '/uploads/*', '/.well-known/ard.json'],
    },
    env: {
      DB: bindings.d1(databaseId ? { id: databaseId } : { name: 'virek-db' }),
      MEDIA: bindings.r2({ name: mediaBucketName }),
      CLOUDFLARE_R2_PUBLIC_URL: bindings.text(mediaPublicUrl),
      NODE_ENV: bindings.text('production'),
    },
  },
});
