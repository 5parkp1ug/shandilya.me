# Doc 4 — Identity, Public Stats, Fuzzy Search, OG Images, Edge & Tooling

**Status:** Phase 1 MVP (Authoritative Implementation Brief — Master Spec V2)  
**Depends On:** `AGENTS.md`, `docs/impl/00-foundations-contracts.md` through `docs/impl/03-guides-handbooks-projects-scratchpad.md`  
**Non-Negotiables:** Mobile-first (`360px+`, zero horizontal overflow), `CLS = 0.00`, zero-FOUC theme sync, `prefers-reduced-motion` compliance, **Cloudflare Turnstile** on forms (no Google reCAPTCHA), and **no secrets or gated PDFs in public Git**.

---

## 1. Scope & Non-Goals

### In Scope
- **Consolidated About Hub (`/about`):** Top Resume PDF CTA, playful/animated company marks (reduced-motion pause), quirky dossier (likes/dislikes, commit confessional), Experience Timeline (`experience.yaml`), `#hire-me` section, links to `/uses` and `/contact`.
- **Uses (`/uses`) & Contact (`/contact`):** Static inventory from `uses.yaml`; Turnstile-protected contact form + social grid from `socials-support.yaml`.
- **Public Stats (`/stats`):** Methodology note, 4 KPI cells, Server Island (`server:defer`) top posts/guides, globe + accessible/reduced-motion table fallback, referrers, trend bars, 3-tier CDN snapshot fallback.
- **Cmd/Ctrl+K Fuzzy Search Modal:** Build-time `public/search-index.json` (excluding `draft`/`unlisted`) with on-demand client-side fuzzy matcher hydration.
- **Dynamic Build-Time OG Images & Redirects:** `/og/[...slug].png` (`satori` + `@resvg/resvg-js`) and `public/_redirects`.
- **System & Syndication Endpoints:** `/404`, `/rss.xml`, `/sitemap-index.xml`, `/ai.txt` (excluding `draft`/`unlisted`).
- **Edge Endpoints & Scripts:** Cloudflare Functions/Workers (`POST /api/contact`, `POST /api/newsletter`, `POST /api/handbooks/request`, `GET /api/stats`); `scripts/related-posts.ts` and `scripts/build-pdfs.ts`.

### Explicit Non-Goals
- Standalone `/experience`, `/resume`, `/hire-me`, `/my-journey`, or `/support` routes in Phase 1.
- Custom SSR view-counter databases, Google reCAPTCHA, or Phase 2 private R2 signed-URL signing.

---

## 2. Consolidated About (`/about`), Uses (`/uses`) & Contact (`/contact`)
- **`/about`:** `ABOUT.` heading, primary `DOWNLOAD RESUME (PDF)` CTA (`profile.resumePdf`), anchor links (`#experience`, `#hire-me`), Likes/Dislikes dossier, Experience Timeline (`YYYY-MM`, animated company mark pausing under reduced motion, stack chips, impact bullets), and `#hire-me` CTA.
- **`/uses`:** Grouped `Hardware`, `Software`, `Homelab/Desk` sections from `src/data/uses.yaml` (zero client JS).
- **`/contact`:** `0px`-radius form with **Cloudflare Turnstile** + honeypot + `aria-live="polite"` submission status, plus social grid.

---

## 3. Dynamic OG Images (`/og/[...slug].png`) & `public/_redirects`
- Generate 1200×630 1-bit Neo-Brutalist PNGs at build time for published posts and guides using `satori` + `@resvg/resvg-js` (display title, category, build-time `minutesRead`, accent period).
- Fall back to `public/images/og/default.png` for utility pages.
- Add `public/_redirects` for Cloudflare Pages so slug changes and future Phase 2 route promotions preserve SEO equity.

---

## 4. Public Stats (`/stats`), Fuzzy Search & Giscus Sync
- **`/stats`:** `STATS.` + methodology note (Umami page opens only) + fixed-width `LIVE`/`CACHED` badge, 4 KPI cells, `server:defer` top posts/guides with fixed-height `slot="fallback"` skeletons (resiliency: skeleton -> cached live Umami with timeout -> CDN JSON snapshot), globe + accessible table fallback.
- **Search (`Cmd/Ctrl+K`):** Fetch `public/search-index.json` and hydrate fuzzy matcher only on modal open; announce result count via `aria-live="polite"`.
- **Giscus Theme Sync:** No reCAPTCHA (GitHub auth handles spam). Post `setConfig` theme updates to the Giscus `<iframe>` when `data-theme` changes or on `astro:page-load`.

---

## 5. System Routes, Edge Functions & CLI Scripts
- **System Routes:** `/404`, `/rss.xml`, `/sitemap-index.xml`, `/ai.txt` (all exclude `draft` and `unlisted`).
- **Cloudflare Workers (`functions/api/`):** Verify Turnstile token + honeypot + rate limits on `contact`, `newsletter`, and `handbooks/request`; serve cached Umami proxy on `stats`.
- **Scripts:** `scripts/related-posts.ts` (deterministic v1 scorer) and `scripts/build-pdfs.ts` (conditional pre-commit Resume & Handbook PDF builder).

---

## 6. Verification Gate (Before Moving to Doc 5)
1. `npx astro check` and `npm run build` pass with 0 errors.
2. `public/search-index.json`, `/og/[...slug].png`, `/rss.xml`, `/sitemap-index.xml`, `/ai.txt`, and `public/_redirects` are emitted and exclude `draft`/`unlisted` items.
3. Contact/Newsletter/Handbook forms validate Turnstile tokens on the Worker side.