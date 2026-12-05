# fishka.ai

Personal portfolio and project notes, built with Vite, React, and TypeScript.

## Stack

- **Build:** Vite 8 + build-time static pre-rendering (`scripts/prerender.mjs`)
- **UI:** React 19 + TypeScript 7
- **Interactive Engine:** Rust → WebAssembly (`rust/guild-engine/`)
- **Lint:** Oxlint
- **Hosting:** Cloudflare Workers with Static Assets (`wrangler.jsonc`, deployed from `dist/`)

## Local Development

```bash
npm ci
npm run dev
```

## Verification & Build

```bash
npm run check   # typecheck + lint
npm run build   # client bundle + SSR prerender of all routes + sitemap.xml -> dist/
npm run preview # preview production bundle locally
```

## Deployment Settings (Cloudflare Workers Builds)

- **Build command:** `npm run build`
- **Deploy config:** `wrangler.jsonc` (`assets.directory = "./dist"`)
- **Node version:** `24` (pinned in `.nvmrc`)

See [`AGENTS.md`](./AGENTS.md) for architecture notes, Color Contract rules, SSG/caching nuances, and verification gates.
