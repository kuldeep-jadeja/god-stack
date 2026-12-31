import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The site's full address, for the canonical link, sitemap and preview image. When it moves to another
// domain, change it here or set SITE_URL when building.
const site = process.env.SITE_URL || 'https://god-stack.kuldeepjadeja7414.workers.dev';
if (!site.startsWith('https://')) throw new Error(`SITE_URL must start with https://, got ${site}`);

export default defineConfig({
  site,
  base: process.env.SITE_BASE ?? '/',
  integrations: [sitemap()],
  // One request brings the first screen. public/_headers caches everything under /assets.
  build: { inlineStylesheets: 'always', assets: 'assets' },
  // three.js is one lazy file of about 550 kB, 140 kB compressed.
  vite: { build: { chunkSizeWarningLimit: 600 } },
});
