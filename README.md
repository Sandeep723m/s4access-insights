# S4Access — public frontend source snapshot

This is the **published browser source**, not a redesigned website. It preserves the actual HTML responses, original compiled CSS/JS, original public image files, and browser font resources that were reachable in the crawl. The `capture/` files are not regenerated, rewritten or image-optimized. Their original URL, HTTP status, file size and SHA-256 digest are recorded in `capture/manifest.json`.

## Open in VS Code and run

1. Extract **all** ZIP parts (if more than one) into the same parent folder. They merge into `s4access-public-source/`.
2. Open `s4access-public-source` in VS Code. Use Node 20+.
3. In the VS Code terminal run:

   ```sh
   npm run verify
   npm run dev
   ```

   No npm install is required. Open http://localhost:4173.

4. Navigate using the original site's menus or directly open any URL in the route manifest. For the original homepage source open `capture/pages/index.html`. Service pages, case studies, blogs, careers and contact all have individual original response files. The server routes use the same paths as the live site.

## Files

- `capture/pages/[live-route]/index.html` — original HTML, including inline Next.js Flight/bootstrap payload and the original DOM/class names.
- `capture/site/_next/static/chunks/` — original stylesheets and compiled client-side JavaScript. These are the files shown in the browser Sources panel. They are minified by the original Next.js build, not rewritten as new components.
- `capture/site/_next/static/media/` and `capture/site/blogs-images/` — original served image bytes, at their original URL paths.
- `capture/external/` — captured Google Fonts stylesheet and public font files.
- `capture/manifest.json` — exact source URLs, route/asset inventory, digest, missing resources, and provenance.
- `tools/server.mjs` — small, independently written local replay server. Only GET/HEAD, loopback-only, and offline by design. It adds a noindex tag and local navigation/form guard to the HTML response at runtime, maps external captured font resources to local paths, and blocks external analytics/network interactions. Original captured files remain byte-preserved.
- `tools/verify.mjs` — recomputes and verifies the source-file hashes.
- `tools/capture.py` — reproducible public capture tool (only publicly served URL resources; uses Python 3 and curl).
- `docs/SOURCE-MAP.md` — route and code navigation guide for VS Code, source animation evidence and limitations.

## Important distinction

Inspect / View Source and the browser Sources panel reveal generated HTML/CSS/client bundles, not the uncompiled Next.js application. The original React/TypeScript components, server actions, API routes, source styles, CMS configuration, build environment and Git history require the site's authorized project repository/source files. This archive does not pretend to contain them. The live content and layout are faithfully retained from the public responses; server-dependent features and Next.js client-side routing are not replicated. Links between captured routes use ordinary full-page loads. Form submissions, analytics, and any external API requests are blocked in the local preview.

Public images, fonts, branding and compiled code remain subject to their original rights. This package is for private inspection/reference. Obtain permission before publishing or redistributing.

## Vercel preview

Run `npm run build` to regenerate the disposable `dist/` directory. The build uses the same page and asset rendering functions as the local server. Vercel serves the generated HTML with extensionless URLs using the root `vercel.json`. Use the repository root as the Vercel project root. The preview keeps the snapshot's noindex and disabled form submissions. Category navigation runs in the browser. The local www redirect does not apply to Vercel preview domains.
