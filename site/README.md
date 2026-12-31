# God Stack website

One page in the Aegean design: a marble column under a cobalt sky that comes apart as you scroll through the five phases, with Review as the gilded drum. It lives apart from the plugin and adds nothing to it at run time.

```bash
cd site
npm install
npm run dev      # http://localhost:5173
npm run build    # writes dist/
```

- **Words** are in `src/content.ts`. They repeat the README and docs, so change those first.
- **Colours, type and spacing** are in `src/tokens.css`. The page is light only.
- **The column** is `src/scene.ts`, drawn with three.js. It loads after the words. Each element with `data-pose` names a pose from that file, and scrolling eases from one to the next.
- **Without WebGL or JavaScript** the page keeps its sky and every word. With reduced motion set, the column follows the scroll without easing or spin.

## Publish on Cloudflare

In Cloudflare, create a Worker from this GitHub repository with these build settings:

| Setting | Value |
| :-- | :-- |
| Name | `god-stack` (must match `wrangler.jsonc`) |
| Root directory | `site` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Build variable | `SITE_URL`, the site's full address, such as `https://example.com` |

Each push to `main` then deploys. `SITE_URL` fills in the canonical link and the link preview image, so set it as soon as you know the address.

From your own machine: `SITE_URL=https://example.com npm run build && npx wrangler deploy`.
