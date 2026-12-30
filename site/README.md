# God Stack website

One page, built from the same drawing, colours and typeface as the README banner. It lives apart from the plugin and adds nothing to it at run time.

```bash
cd site
npm install
npm run dev      # http://localhost:5173/god-stack/
npm run build    # writes dist/
```

- **Words** are in `src/content.ts`. They repeat the README and docs, so change those first.
- **Colours, type and spacing** are in `src/tokens.css`, for light and dark.
- **The column** is `src/Column.tsx`. Its flutes are real angles on a cylinder, which is why the drums can turn.

## Publish

`.github/workflows/site.yml` builds the site and deploys it to GitHub Pages when `site/` changes on `main`. Turn it on once: Settings, Pages, Source, **GitHub Actions**. The address is `https://kuldeep-jadeja.github.io/god-stack/`.

For a custom domain, build with `SITE_BASE=/` and change the addresses in `index.html`.
