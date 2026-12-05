# AGENTS.md — fishka.ai

Working conventions, architecture notes, and hard-won gotchas for `fishka.ai`. Read this before planning, writing copy, styling, or modifying build/deploy config.

> Style rule: state decisions **with their why attached**. A rule without its why rots; a rule with its why teaches.

---

## 1. Identity, Voice & Privacy Boundaries

- **What this site is:** A public personal portfolio and technical dossier for Fishka (`fishka.ai`) — *built to explain, not to sell*.
- **Public repository hygiene (non-negotiable):** This repo (`Aetheria247/fishka.ai`) is **public**. Never commit:
  - Internal agent names — use public role titles (`The Warder`, `The Librarian`, `agent runtime`) instead.
  - Private LAN IP addresses, SSH targets, local filesystem paths (`/home/...`, `/var/lib/...`), Cloudflare account IDs, tokens, or credentials.
- **Voice & technical writing bar:**
  - Calm, precise authority. Zero corporate filler, zero casual idioms, zero sweeping absolutes.
  - Keep explicit boundaries between `[ WORKING ]`, `[ EXPERIMENTAL ]`, and `[ PLANNED ]`. Never present roadmap items as shipped capabilities.
  - **Preserve signature phrases verbatim** across all routes:
    - `"How you like to AI should be a configuration, not an ultimatum."` (Home, `.dotChat`, Neraphis)
    - `"Reasoning is a negotiation, not a field."` (Turing)
    - `"Color is spent, not sprayed."` (The Color Contract)
    - `"Capability is not authorization."` (Chthonis)
- **Propose patches, never rewrites:** Make surgical, minimal, reversible edits. Do not regenerate whole dossiers or stylesheets when a targeted patch suffices.

---

## 2. Stack & Repository Map

- **Frontend:** Vite 8 + React 19 + TypeScript 7 + Oxlint (zero external CSS or router frameworks).
- **Runtime / CI:** Node `24` (pinned in `.nvmrc`).
- **Hosting:** Cloudflare Workers with Static Assets (`wrangler.jsonc`), auto-deployed on push to `main` via Cloudflare Workers Builds.
- **Contact:** `hello@fishka.ai` (Cloudflare Email Routing, linked in `Footer.tsx`).

```text
fishka.ai/
├── index.html                        # Base HTML template injected during prerender
├── wrangler.jsonc                    # Direct static-asset deploy config (DO NOT DELETE)
├── scripts/prerender.mjs             # Isolated Vite SSR build + static HTML & sitemap generator
├── public/
│   ├── _headers                      # Security + Cache-Control rules (concatenation caveat!)
│   ├── robots.txt                    # Allows crawling + points to sitemap.xml
│   ├── favicon.svg                   # Cyrillic 'ф' emblem
│   └── images/                       # Optimized WebP portraits & Chthonis sprites
├── src/
│   ├── main.tsx                      # hydrateRoot (prerendered) / createRoot (dev)
│   ├── entry-server.tsx              # SSR entry: route list, per-route SEO meta, renderToString
│   ├── App.tsx                       # Shell, document.title sync, section IntersectionObserver
│   ├── lib/router.ts                 # History API router (SSR-safe via initialRoute prop)
│   ├── data/
│   │   ├── dossiers.ts               # Source of truth for all 10 dossiers + ROUTE_SUMMARIES
│   │   └── palette.ts                # Interactive Color Contract token data
│   ├── styles/
│   │   ├── tokens.css                # Canonical CSS custom properties (Color & Typography Contract)
│   │   └── global.css                # Site styles, dossier blocks, demos, responsive rules
│   └── components/
│       ├── HomePage.tsx              # Landing page (Hero, 01 Thinking, 02 Doing, 03 Building, 04 Who)
│       ├── DossierPage.tsx           # Dossier template (Thinking / Doing / Building / Who)
│       ├── ColorContractView.tsx     # Dedicated Color Contract interactive token inspector
│       ├── EssayBlocks.tsx           # Typed content block renderer + ClientOnly lazy demo wrapper
│       ├── RichText.tsx              # Lightweight inline Markdown parser (see nesting rule below)
│       ├── Header.tsx / Footer.tsx   # Navigation chrome, site tree, FishkaBeacon, contact link
│       ├── FishkaBeacon.tsx          # Animated Cyrillic 'ф' signal tower (click cycles modes)
│       ├── NegotiationWireDemo.tsx   # Lazy-loaded interactive demo (/building/dotchat)
│       ├── ContextCascadeDemo.tsx    # Lazy-loaded interactive demo (/building/dotchat)
│       ├── DocProcessingDemo.tsx     # Lazy-loaded interactive demo (/doing/document-processing)
│       ├── ChthonisArchitectureDemo.tsx # Lazy-loaded interactive topology (/who/chthonis)
│       └── GuildSimulator/           # Lazy-loaded Rust/Wasm simulator (/building/guild)
└── rust/guild-engine/                # Zero-import Rust -> WebAssembly Guild rule engine + tests
```

---

## 3. Build, Static Pre-Rendering (SSG) & Deployment Nuances

Every nuance below was earned from a real production issue. Do not "simplify" them away without verifying on live Cloudflare Workers Builds.

### Why we pre-render every route
A plain Vite SPA outputs a ~1 KB empty `<div id="root"></div>` shell for every URL. Browsers run JS and render it, but non-JS readers (AI web fetchers, ATS parsers, Slack/LinkedIn link previewers, crawlers) see an empty page and the homepage `<title>`.

`npm run build` runs three steps in order:
1. `tsc -b` — strict TypeScript check across app & node configs.
2. `vite build` — builds the client bundle into `dist/`.
3. `node scripts/prerender.mjs` — compiles `src/entry-server.tsx` to `.ssr-dist/`, renders all routes (`/` + every key in `DOSSIERS`), injects per-route `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph, and Twitter tags, writes static HTML + `dist/sitemap.xml`, and deletes `.ssr-dist/`.

### Critical Cloudflare Workers Static Assets gotchas
1. **Never delete `wrangler.jsonc`, and keep `configFile: false` in `scripts/prerender.mjs`.**
   - *Why:* When `wrangler.jsonc` was absent, `npx wrangler deploy` inside Cloudflare Workers Builds auto-installed `@cloudflare/vite-plugin`, rewrote `vite.config.ts`, and re-ran `npm run build` a second time. That plugin hijacked `vite build --ssr` into a client build (`entry-server-<hash>.js`), crashing prerendering. Keeping `wrangler.jsonc` makes Cloudflare deploy `dist/` directly without mutating the repo, and `configFile: false` guarantees the SSR step always targets Node.
2. **Emit nested routes as `dist/<route>.html`, NOT `dist/<route>/index.html`.**
   - *Why:* `wrangler.jsonc` sets `html_handling: "auto-trailing-slash"`. Under Cloudflare's rules, `dist/who/chthonis.html` serves `/who/chthonis` with `HTTP/2 200` and zero redirects; `dist/who/chthonis/index.html` forces a `307` redirect to `/who/chthonis/`. Keep the `.html` naming so canonical URLs stay slash-free.
3. **Interactive widgets must mount inside `ClientOnly` using `useSyncExternalStore`.**
   - *Why:* Demos touch browser APIs (`window`, `ResizeObserver`, `fetch` for `.wasm`). Rendering them only after client mount inside `ClientOnly` (see `src/components/EssayBlocks.tsx`) keeps SSR output deterministic, gives non-JS readers a meaningful descriptive `<section>` fallback, and guarantees zero React hydration mismatches. Use `useSyncExternalStore` — **not** `useEffect` + `setState` — so Oxlint's `react(set-state-in-effect)` stays completely clean.
4. **Adding a new dossier route:**
   - Add it to `DOSSIERS` and `ROUTE_SUMMARIES` in `src/data/dossiers.ts` — `src/entry-server.tsx` and `scripts/prerender.mjs` pick it up automatically for static HTML and `sitemap.xml`.
   - Also wire its homepage card in `src/components/HomePage.tsx` and its entry in the site directory tree in `src/components/Footer.tsx`.

### Caching & `public/_headers` gotcha
Cloudflare applies **every** matching rule in `_headers` and **joins duplicate headers with commas** instead of overriding them.
- `/*` sets `Cache-Control: no-cache, no-store, must-revalidate` so human visitors never see a stale HTML deploy until hard-refreshing.
- `/assets/*` (Vite content-hashed JS/CSS/Wasm) and `/images/*` **must** detach first with `! Cache-Control` before setting their own `Cache-Control` directive. If you omit `! Cache-Control`, browsers receive conflicting directives and asset caching breaks silently.
- Never remove the security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).

---

## 4. Color Contract, Typography & UI Conventions

All tokens live in `src/styles/tokens.css`. **Never invent undefined CSS variables** (always verify token names against `tokens.css` — use `--canvas` for dark code/diagram floors and `--panel` / `--inset` for card surfaces, never `--code-bg` or `--surface`).

### Core Law
> A hue may mean exactly one thing within a namespace. Namespaces are separated by visible walls.

| Token | Hex | Semantic Job |
| --- | --- | --- |
| `--chrome` | `#FF81C8` | Active/current nav state, fixed brand mark, `.dotChat` register. **Never use for arbitrary prose.** |
| `--header-1/2/3` | `#E5A3FF → #E7BBFF → #F1D3FF` | Single-hue Lavender value ramp for headers & section eyebrows. |
| `--neutral` / `--secondary` / `--meta` | `#E6E4EA` / `#B8B6C2` / `#807E8A` | Reading ink ramp & `[ PLANNED ]` badges. Never hue-tint body prose. |
| `--link` → `--truth` | `#80C8FF` → `#A8D8FF` | ALL interactive links, CTAs, focus rings. |
| `--truth` | `#A8D8FF` | Starlight Blue — Neraphis register & runtime truth. |
| `--media` | `#A8FFE8` | Seafoam Core — `[ WORKING ]` / `[ OK ]`, calibrated state, Document Processing card glow. |
| `--wire` | `#F9AB79` | Warnings Orange — WireWench, Negotiation Wire drift, routing/caution. |
| `--guild` | `#FFF9C9` | Butter — The Guild register (Agency & ledger provenance). |
| `--vault` | `#CDE8FF` | Dream Blue — Chthonis, security/ops & trust boundaries. |
| `--note` | `#FCF5AC` | Classes Gold — `[ EXPERIMENTAL ]`, Chewy card register. |
| `--error` | `#F8675C` | Coral — errors, diff deletions, Poor CARE failures. |
| `--held-glow` / `--held-veil` | `#FFC6EB` / `#FFE6F6` | Held master-set shades — **unassigned, do not spend.** |

### Typography, Layout & Content Gotchas
- **Two fonts only:** `Inter` (prose and human headings) and `JetBrains Mono` (eyebrows, breadcrumbs, nav, telemetry, tree, code) on the 5-step scale in `tokens.css`.
- **Card hover glows:** Interactive cards highlight via `--glow` border glow on hover/focus. Match every card's `--glow` modifier (`dossier-card--media`, `--wire`, `--truth`, `--chrome`, `--guild`, `who-card--vault`, etc.) to its dossier's semantic register.
- **`RichText.tsx` nesting limitation:** `RichText` parses single-level `**bold**`, `*italic*`, `` `code` ``, and `[label](href)`. **Do not nest formatting inside a link or wrap a link in bold** (e.g. write `[.dotChat](/building/dotchat)` and `[The Guild](/building/guild)`, not ``[`.dotChat`](/building/dotchat)`` or `**[The Guild](/building/guild)**`), or raw Markdown punctuation will render visibly.
- **Motion & mobile hygiene:** Every CSS/SVG animation (`FishkaBeacon`, interactive demos, topology pulses) must have a `@media (prefers-reduced-motion: reduce)` fallback. Test mobile at `375px` width and verify zero horizontal overflow (`document.documentElement.scrollWidth === window.innerWidth`).
- **Media optimization:** Convert images and sprites to `.webp` under `public/images/` before committing. Never commit multi-MB raw PNGs or JPEGs.

---

## 5. Rust / WebAssembly Guild Run Simulator (`rust/guild-engine/`)

`/building/guild` mounts a real Rust-compiled WebAssembly engine (`src/components/GuildSimulator/`) with a deterministic fallback (`recorded.json`) if Wasm cannot load.

- **Hard invariants:**
  - Zero `unsafe` code in `rust/guild-engine/src/`.
  - Zero Wasm host imports (`WebAssembly.Module.imports(mod).length === 0`).
  - Stable JSON ABI verified by `node rust/guild-engine/scripts/verify-wasm.mjs`.
- **If you modify Rust source:** rebuild the `wasm32-unknown-unknown` release target, run the sync/record scripts in `rust/guild-engine/scripts/`, and pass both `cargo test` and `verify-wasm.mjs`. Never hand-edit `guild_engine.wasm` or `recorded.json`.
- **Parallel-branch merge hygiene:** If merging simulator work from a side branch or external repo, always inspect `git log` / `git diff` against current `origin/main` first — never overwrite newer dossier prose or layout fixes with an older branch snapshot.

---

## 6. Verification & Definition of Done

Do not mark a task done until the relevant gates pass with real command output.

### Local gates (every change)
```bash
npm run check   # tsc -b --noEmit && oxlint (zero errors, zero warnings)
npm run build   # client build + isolated SSR build + prerender all routes + sitemap.xml
```

### Rust/Wasm gate (when touching `rust/guild-engine/` or `GuildSimulator/`)
```bash
cargo test --manifest-path rust/guild-engine/Cargo.toml
node rust/guild-engine/scripts/verify-wasm.mjs
```

### Browser QA gate (layout, styling, interactive demos, or SSR/hydration changes)
1. Run `npm run preview` and open changed routes in a real/headless browser at both desktop (`1280×900`) and mobile (`375×812`).
2. Confirm **zero** console errors, hydration warnings, or page errors.
3. Confirm `scrollWidth === innerWidth` on mobile and `complete && naturalWidth > 0` on all `<img>` tags.
4. Exercise interactive states (demo toggles, node clicks, beacon mode cycle) after hydration.

### Production gate (after pushing to `main`)
1. Confirm the GitHub check run `Workers Builds: fishka-ai` finishes with `conclusion: success`.
2. Spot-check live HTML with `curl` to verify prerendering and headers actually deployed:
   ```bash
   curl -sI https://fishka.ai/who/chthonis | grep -iE '^(HTTP/|cache-control:|content-type:)'
   curl -s https://fishka.ai/who/chthonis | grep -i '<title>'
   ```
   A healthy dossier route returns `HTTP/2 200`, `cache-control: no-cache, no-store, must-revalidate`, its dossier-specific `<title>`, and full HTML (~17–35 KB, never ~1 KB).
