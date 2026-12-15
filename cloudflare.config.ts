import { bindings, defineConfig } from 'cf/config';

// The production D1 database. Its id is not a secret. Binding by id makes
// the deploy match the binding that the Worker already has.
const databaseId =
  process.env.CLOUDFLARE_D1_DATABASE_ID?.trim() || 'a0fa64b5-c15c-46c5-a013-11bdb61ba11e';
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
      runWorkerFirst: ['/api/*', '/uploads/*', '/.well-known/ai-catalog.json'],
    },
    env: {
      DB: bindings.d1({ id: databaseId, name: 'virek-db' }),
      MEDIA: bindings.r2({ name: mediaBucketName }),
      CLOUDFLARE_R2_PUBLIC_URL: bindings.text(mediaPublicUrl),
      NODE_ENV: bindings.text('production'),
    },
  },
});
