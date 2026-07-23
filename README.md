# simplyze.io

A public, interactive product demo for `simplyze.io`.

The dashboard uses a small deterministic business model that runs entirely in
the browser. It has no application login, database, external analytics API, or
customer data. Filters recalculate the metrics and insight language, while the
Scenario Lab models the effect of budget, checkout, and retention changes.

## Local development

```bash
pnpm install
pnpm run dev
```

## Validation

```bash
pnpm run build
pnpm run cf-typegen
pnpm exec tsc --noEmit
node --test tests/rendered-html.test.mjs
```

## GitHub to Cloudflare

The project is configured for Cloudflare Workers with the official Vite plugin.
The build generates a Worker and its static assets under `dist/`.

Recommended Cloudflare Workers Builds settings:

- Production branch: `main`
- Build command: `pnpm run build`
- Deploy command: `pnpm exec wrangler deploy`
- Preview deploy command: `pnpm exec wrangler versions upload`
- Root directory: `/` when this project owns the repository, or
  `/simplyze-io` when it is kept as a folder in a larger repository

The Cloudflare Worker is named `simplyze-io`, matching `wrangler.jsonc`.
After the first deployment, attach `simplyze.io` as its custom domain.

No runtime secrets or environment variables are required for this demo.
