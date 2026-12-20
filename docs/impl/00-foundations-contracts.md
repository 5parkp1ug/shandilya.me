# Doc 0 — Foundations, Data Contracts & Agent Guardrails

**Status:** Phase 1 MVP (Authoritative Implementation Brief — Master Spec V2)  
**Target Stack:** Astro (Static-First + Selective Islands + Server Islands + View Transitions), TypeScript, Zod, YAML/JSON configs, Cloudflare Pages/Workers  
**Non-Negotiables:** Mobile-first (`360px+`, zero horizontal page overflow), A+ Lighthouse / PageSpeed (`CLS = 0.00`), zero-FOUC theme switching, self-hosted fonts, `prefers-reduced-motion` compliance, and **no gated PDFs or secrets in public Git**.

---

## 1. Scope & Non-Goals (Prevent Agent Drift)

### In Scope (Phase 1)
- Project initialization, TypeScript strictness, Astro content collections, and Zod validation.
- Centralized YAML/JSON data configs in `src/data/*.yaml` with sample starter records.
- Astro Markdown/MDX pipeline registration (Shiki dual-theme, build-time Mermaid, `remark-reading-time`, `rehype-slug`, `rehype-autolink-headings`, `rehype-external-links`).
- Client-side `localStorage` read-state contract (`READ` / `UPDATED` / `All | Read | Unread`).
- Build-time search index schema for on-demand client-side fuzzy matching (`Cmd/Ctrl+K`).
- Swappable adapter interfaces for Umami views, Kit/email handbook requests, and cross-link validation.

### Explicit Non-Goals (Phase 2 — Do NOT Build Yet)
- Standalone `/experience`, `/resume`, `/hire-me`, `/my-journey`, or `/support` routes (keep `/about` consolidated with anchor links).
- Private R2 buckets, HMAC-signed download URLs, or subscriber paywall enforcement.
- Self-hosted all-in-one replacement app or vector/semantic search embeddings.
- Scroll/completion analytics or custom SSR view-counter databases.

---

## 2. Project Bootstrap & Dependencies

Create an Astro project configured for static generation with Server Islands (`server:defer`), View Transitions (`<ClientRouter/>`), and Cloudflare Pages adapter when edge endpoints are wired. Set `site` in `astro.config.mjs` so canonical/OG URLs are always absolute.

### Required Packages
- **Core:** `astro`, `@astrojs/mdx`, `@astrojs/sitemap`, `zod`, `js-yaml` (or `yaml`).
- **Fonts (Self-Hosted):** `@fontsource/space-grotesk`, `@fontsource/ibm-plex-mono` (or subsetted `woff2` in `public/fonts/`).
- **Markdown/MDX Pipeline:** `reading-time`, `mdast-util-to-string`, `rehype-slug`, `rehype-autolink-headings`, `rehype-external-links`, `rehype-mermaid` (or cached pre-commit SVG renderer).
- **Search & OG:** Lightweight fuzzy matcher (`fuse.js` or `minisearch`, loaded on-demand inside modal), `satori`, `@resvg/resvg-js`.
- **Dev/Build:** `typescript`, `@astrojs/check`, `@types/js-yaml`.

---

## 3. Centralized Data Config Contracts (`src/data/*.yaml`)

All YAML configs must be loaded through a typed helper (`src/lib/site-config.ts` / `src/lib/config.ts`) and validated with Zod at build time.

| File | Purpose | Required Top-Level Keys |
| :--- | :--- | :--- |
| `src/data/site.yaml` | Site identity, nav, footer, category taxonomy, pagination, GitHub PR edit base URL, form endpoints, Turnstile site key, SEO defaults, feature flags | `title`, `tagline`, `siteUrl`, `repoEditBaseUrl`, `pagination` (`pageSize`), `categories` (`tech[]`, `life[]`), `nav`, `footer`, `forms`, `turnstileSiteKey`, `seo`, `features` |
| `src/data/profile.yaml` | Identity, bio, current role, quirks, resume PDF path | `name`, `handle`, `role`, `location`, `likes`, `dislikes`, `resumePdf` |
| `src/data/experience.yaml` | Timeline entries for `/about#experience` | `items[]` (`company`, `logoKey`, `title`, `start`, `end`, `stack`, `bullets`) |
| `src/data/uses.yaml` | Hardware, software, homelab/desk items for `/uses` | `groups[]` (`id`, `label`, `items[]`) |
| `src/data/socials-support.yaml` | Social links + optional future sponsor/tip links | `socials[]`, `support[]` |
| `src/data/resume.yaml` | Source data for pre-commit PDF generation | `basics`, `experience`, `education`, `skills` |
| `src/data/tag-art.yaml` | Tag slug -> 1-bit pixel art key | `tags{}`, `domains{}`, `fallback` |
| `src/data/tech-logos.yaml` | Stack/domain key -> monochrome/pixel logo key | `logos{}` |

---

## 4. Content Collection Schemas (`src/content.config.ts`)

### 4.1 `blog`
- `title`: `string`
- `description`: `string`
- `pubDate`: `coerce.date()`
- `updatedDate`: `coerce.date().optional()`
- `kind`: `z.enum(["tech", "life"])`
- `category`: a non-empty slug validated dynamically against `src/data/site.yaml` (`categories.tech` for `kind: "tech"` and `categories.life` for `kind: "life"`). `src/lib/schemas.ts` must not hardcode the category slugs; Zod `.superRefine()` rejects unknown categories and categories assigned to the wrong kind.
- `tags`: `z.array(z.string()).default([])`
- `cover`: `z.string().optional()`
- `coverAlt`: `z.string().optional()` (refine: required non-empty when `cover` is set)
- `related`: `z.array(z.string()).default([])`
- `guideSlug`: `z.string().optional()`
- `part`: `z.number().int().positive().optional()`
- `draft`: `z.boolean().default(false)` (excluded from production builds, RSS, sitemap, and search index)
- `unlisted`: `z.boolean().default(false)` (direct-linkable, excluded from listings, RSS, sitemap, and search index)
- `editable`: `z.boolean().default(true)` (controls the "Suggest an edit on GitHub" PR link)
- **Note:** `minutesRead` is injected at build time via `remark-reading-time` into `remarkPluginFrontmatter`—never stored manually in frontmatter.

### 4.2 `guides` (Course-Like Envelope Around `/blog/[slug]`)
- `title`, `summary`, `audience`, `level` (`beginner | intermediate | advanced`), `durationLabel`
- `learningOutcomes`: `z.array(z.string()).min(1)`
- `skillsGained`: `z.array(z.string()).min(1)`
- `toolsRequired`: `z.array(z.string()).default([])`
- `domains`: `z.array(z.enum(["tech", "life"])).min(1)`
- `stackLogos`: `z.array(z.string()).default([])`
- `access`: `z.enum(["free", "gated"]).default("free")`
- `posts`: `z.array(z.string()).min(1)`
- `draft`: `z.boolean().default(false)`
- `editable`: `z.boolean().default(true)`

### 4.3 `handbooks`
- `title`, `summary`, `version`, `updatedDate`, `stackLogos`, `access` (`free | email`), `pdfPath` (public path only when `free`), `mdPath?`, `kitFormId?`.

### 4.4 `projects` (No Detail Pages, No Status Filter Tabs)
- `name`, `outcomeSummary`, `description`, `repoUrl`, `demoUrl?` (e.g., `https://plack.shandilya.me`), `domainStage?` (`subdomain | custom`), `status` (`UNDER DEV | ACTIVE | ARCHIVED`), `stackLogos`, `cover?`, `coverAlt?`, `metrics?` (`stars`, `forks`, `snapshotDate`), `relatedPosts[]`, `relatedGuides[]`.

### 4.5 `scratchpad`
- `title`, `type` (`script | code | note | idea | decision`), `date`, `language?`, `summary`, `tags[]`, `graduatedTo?` (`{ kind: "blog" | "handbook", slug: string }`).

---

## 5. Astro Markdown/MDX Pipeline (`astro.config.mjs`)
- **Syntax Highlighting:** Astro built-in **Shiki** (or `astro-expressive-code`) configured for dual Paper/Terminal CSS variables (zero client JS).
- **Mermaid:** Build-time SVG rendering (`rehype-mermaid` with cached/pre-commit SVG strategy so CI stays `< 30s`; never load client-side `mermaid.js`).
- **Remark/Rehype:** `remark-reading-time`, `rehype-slug`, `rehype-autolink-headings`, `rehype-external-links` (`target="_blank" rel="noopener noreferrer"`).

---

## 6. Client & Edge Contracts
- **Read State (`localStorage` key `shandilya_read_state_v1`):** `Record<string, { readAt: string; seenRevision?: string }>`.
- **Search Index (`public/search-index.json`):** Generated at build time over published entries (excluding `draft` and `unlisted`), hydrated only when `Cmd/Ctrl+K` opens.
- **Swappable Adapters (`src/lib/adapters/`):** `views.ts` (Umami page opens only) and `handbook-delivery.ts` (Kit/edge adapter with Turnstile token).

---

## 7. Verification Gate (Before Moving to Doc 1)
1. `npx astro check` and `npm run build` pass with 0 errors.
2. Cross-link check confirms `guides.posts`, `projects.relatedPosts`, `projects.relatedGuides`, and `blog.related` reference valid slugs.
3. `draft: true` entries are excluded from build output and feeds.