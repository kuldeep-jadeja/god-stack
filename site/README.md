# God Stack website

One page in the Aegean design: a marble column under a cobalt sky that comes apart as you scroll through the five phases, with Review as the gilded drum. It lives apart from the plugin and adds nothing to it at run time.

Astro builds it to plain HTML. What ships is that HTML with its styles inline, a small script for the copy buttons, and three.js, which loads once the page is idle.

```bash
cd site
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
```

- **The page** is `src/pages/index.astro`.
- **Words** are in `src/content.ts`. They repeat the README and docs, so change those first.
- **Colours, type and spacing** are in `src/tokens.css`. The page is light only.
- **The column** is `src/scene.ts`, drawn with three.js. It loads after the words and runs in a worker, so it never blocks scrolling; `src/stage.ts` passes it the scroll position, size and pointer. Each element with `data-pose` names a pose from that file, and scrolling eases from one to the next.
- **Without WebGL or JavaScript** the page keeps its sky and every word. With reduced motion set, the column follows the scroll without easing or spin.

## Publish on Cloudflare

In Cloudflare, create a Worker from this GitHub repository with these build settings:

| Setting | Value |
| :-- | :-- |
| Name | `god-stack` (must match `wrangler.jsonc`) |
| Root directory | `site` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Each push to `main` then deploys. The site's address is in `astro.config.mjs` and fills in the canonical link, the sitemap and the link preview image. Change it there when the site gets its own domain.

From your own machine: `npm run build && npx wrangler deploy`.
