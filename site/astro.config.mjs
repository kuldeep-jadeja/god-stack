import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Only the host knows the site's full address. Set SITE_URL to it when building. Without it the page
// works, but carries no canonical link, sitemap or preview image.
const site = process.env.SITE_URL || undefined;
if (site && !site.startsWith('https://')) throw new Error(`SITE_URL must start with https://, got ${site}`);

export default defineConfig({
  site,
  base: process.env.SITE_BASE ?? '/',
  integrations: site ? [sitemap()] : [],
  // One request brings the first screen. public/_headers caches everything under /assets.
  build: { inlineStylesheets: 'always', assets: 'assets' },
  // three.js is one lazy file of about 550 kB, 140 kB compressed.
  vite: { build: { chunkSizeWarningLimit: 600 } },
});
