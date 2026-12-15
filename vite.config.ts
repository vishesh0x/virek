import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { cloudflare } from '@cloudflare/vite-plugin';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import { ROUTE_META } from './src/data/routeMeta';

const SITE_URL = 'https://virek.in';
const HOME_HERO_SOURCE = '/images/work/wanderhost-home.webp';
const HOME_HERO_WIDTHS = [480, 720, 960, 1280];
const HOME_HERO_SIZES = '(max-width: 767px) calc(100vw - 2.5rem), (max-width: 1280px) calc(100vw - 36rem), 680px';

function homeHeroImageUrl(width: number) {
  return `/cdn-cgi/image/format=auto,fit=cover,width=${width},quality=80${HOME_HERO_SOURCE}`;
}

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Writes one HTML file for each page (for example about.html and work/voffice.html)
 * with that page's title, description, canonical link and link-preview tags.
 * Cloudflare serves /about from about.html, so crawlers and link previews get the
 * right text without running scripts. The app still renders in the browser as before.
 */
function routeMetaHtml(): Plugin {
  return {
    name: 'virek-route-meta-html',
    enforce: 'post',
    apply: 'build',
    generateBundle(_options, bundle) {
      const index = bundle['index.html'];
      if (!index || index.type !== 'asset') return;
      const template = String(index.source);

      const render = (route: string) => {
        const meta = ROUTE_META[route];
        const url = `${SITE_URL}${route === '/' ? '/' : route}`;
        const title = escapeAttr(meta.title);
        const description = escapeAttr(meta.description);
        let html = template
          .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
          .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${description}$2`)
          .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${title}$2`)
          .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${description}$2`)
          .replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/, `$1${url}$2`)
          .replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${url}$2`);
        if (meta.noindex) {
          html = html.replace(/(<meta\s+name="robots"\s+content=")[^"]*(")/, '$1noindex, nofollow$2');
        }
        if (route === '/') {
          const srcSet = HOME_HERO_WIDTHS.map((width) => `${homeHeroImageUrl(width)} ${width}w`).join(', ');
          const preload = `    <link rel="preload" as="image" href="${homeHeroImageUrl(960)}" imagesrcset="${srcSet}" imagesizes="${HOME_HERO_SIZES}" fetchpriority="high" />`;
          html = html.replace('</head>', `${preload}\n  </head>`);
        }
        return html;
      };

      index.source = render('/');
      for (const route of Object.keys(ROUTE_META)) {
        if (route === '/') continue;
        this.emitFile({ type: 'asset', fileName: `${route.slice(1)}.html`, source: render(route) });
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      cloudflare({ viteEnvironment: { name: 'worker' } }),
      routeMetaHtml(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
