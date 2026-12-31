import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const map = site ? `\nSitemap: ${new URL(`${import.meta.env.BASE_URL.replace(/\/*$/, '/')}sitemap-index.xml`, site)}\n` : '';
  return new Response(`User-agent: *\nAllow: /\n${map}`);
};
