import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Search engines and link previews need the site's full address, which only the host knows.
// Set SITE_URL to it when building. Without it the page works, but carries no canonical link or
// preview image.
function siteAddress(value) {
  if (!value) return null;
  const url = new URL(value);
  if (url.protocol !== 'https:') throw new Error(`SITE_URL must start with https://, got ${value}`);
  const root = url.href.replace(/\/*$/, '/');
  return {
    name: 'site-address',
    transformIndexHtml: () => [
      { tag: 'link', attrs: { rel: 'canonical', href: root } },
      { tag: 'meta', attrs: { property: 'og:url', content: root } },
      { tag: 'meta', attrs: { property: 'og:image', content: `${root}social-preview.png` } },
    ],
  };
}

export default defineConfig({
  base: process.env.SITE_BASE ?? '/',
  plugins: [react(), siteAddress(process.env.SITE_URL)],
  ssr: { noExternal: true },
});
