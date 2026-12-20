# Doc 3 — Guides, Handbooks, Projects & Scratchpad

**Status:** Phase 1 MVP (Authoritative Implementation Brief — Master Spec V2)  
**Depends On:** `AGENTS.md`, `docs/impl/00-foundations-contracts.md`, `docs/impl/01-design-system-shell.md`, `docs/impl/02-editorial-routes.md`  
**Non-Negotiables:** Mobile-first (`360px+`, zero horizontal overflow), `CLS = 0.00`, `0px` structural borders, `tabular-nums` metadata, `prefers-reduced-motion` compliance, and **zero gated PDFs or secrets in public Git**.

---

## 1. Scope & Non-Goals

### In Scope
- **Guides (`/guides` & `/guides/[guide]`):** Course-like syllabus envelopes around ordered `/blog/[slug]` posts, excluding `draft` guides, with `<BackToTop/>` and optional GitHub PR edit link.
- **Handbooks (`/handbooks`):** Downloadable field manuals / cheat sheets with free direct download or Kit/email-delivery adapter protected by **Cloudflare Turnstile** + honeypot (never Google reCAPTCHA).
- **Open-Source Projects (`/projects`):** Row/card directory with `UNDER DEV` / `ACTIVE` / `ARCHIVED` badges, build-cached GitHub star/fork metric cells, subdomain/custom demo URLs (e.g., `plack.shandilya.me`), multiple `relatedPosts`, and optional `relatedGuides`.
- **Scratchpad (`/scratchpad`):** Type filters (`SCRIPT`, `CODE`, `NOTE`, `IDEA`, `DECISION`), copy buttons with `aria-live="polite"` feedback, graduation links, two-column desktop split (list left, sticky body right, URL hash sync), and mobile expandable/sheet flow.

### Explicit Non-Goals
- `/projects/[slug]` detail pages or status-filter tabs on `/projects`.
- Separate `/scratchpad/[slug]` detail pages (graduate large notes into `/blog/[slug]` or `/handbooks`).
- Client-side paywall gates or private R2 signed-URL signing (Phase 2).

---

## 2. Guides (`/guides` & `/guides/[guide]`)
- **Index (`/guides`):** Shared `SectionHeader` (`GUIDES.`), domain/stack filter chips (`resolveTechLogo()`), envelope cards with `title`, `summary`, `level`, `durationLabel`, `stackLogos`, `posts.length`, and expandable sequenced post outline linking to `/blog/[slug]`.
- **Syllabus Detail (`/guides/[guide]`):** Excludes `draft: true` guides. Renders syllabus block (`summary`, `audience`, `level`, `durationLabel`, `learningOutcomes`, `skillsGained`, `toolsRequired`, `stackLogos`), sequenced module list with client-side `localStorage` `READ`/`UPDATED` state, **"Continue where you left off"** CTA, optional **Suggest an Edit on GitHub PR** link when `editable !== false`, and `<BackToTop/>`.

---

## 3. Handbooks (`/handbooks`)
- Shared `SectionHeader` (`HANDBOOKS.`), filterable by stack/domain logo and `access` (`free` | `email`).
- `access === "free"`: direct download link to `pdfPath` (and optional `mdPath`).
- `access === "email"`: `0px`-bordered email request form with **Cloudflare Turnstile** widget + honeypot field wired to `requestHandbook()` in `src/lib/adapters/handbook-delivery.ts` (never exposes gated PDF URLs in client bundles).

---

## 4. Open-Source Projects (`/projects`)
- Shared `SectionHeader` (`PROJECTS.`) with GitHub profile link and `tabular-nums` count.
- Optional search/stack filter chips (**no** status-filter tabs).
- Large editorial cards (`1px–2px` borders, `0px` radius): optional `cover` via `<Image/>` + `coverAlt`, `Space Grotesk` title + status pill (`UNDER DEV`, `ACTIVE`, `ARCHIVED`), `outcomeSummary`, `description`, `stackLogos`, build-cached GitHub metric cells (`stars`, `forks`, `snapshotDate` in `tabular-nums`), `REPO ->`, optional `DEMO ->` (`demoUrl`), multiple `relatedPosts`, and `relatedGuides`.

---

## 5. Scratchpad (`/scratchpad`)
- Shared `SectionHeader` (`SCRATCHPAD.`), type filter bar (`ALL`, `SCRIPT`, `CODE`, `NOTE`, `IDEA`, `DECISION`) with central icons + optional search.
- **Desktop (`md+`):** Two-column note split (scrollable ~340px left rail, sticky right pane with pre-highlighted Shiki snippet, one-click Copy button, tags, and `graduatedTo` link; synced to `#<slug>` URL hash).
- **Mobile (`< 768px`):** Single-column expandable / full-width sheet with `<- BACK TO LIST` bar.
- Pre-render all entry bodies in static HTML/template data for instant switching with zero network waterfalls.

---

## 6. Verification Gate (Before Moving to Doc 4)
1. `npx astro check` and `npm run build` pass with 0 errors.
2. `/projects` has no `/projects/[slug]` routes and no status-filter tabs.
3. `/scratchpad` two-column split works on desktop, hash deep-linking works, and `360px` mobile has zero horizontal overflow.
4. `/handbooks` uses Turnstile (no reCAPTCHA) and leaks zero gated PDF URLs.