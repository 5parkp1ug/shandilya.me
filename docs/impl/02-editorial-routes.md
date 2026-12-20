# Doc 2 — Core Editorial Loop, Pagination, MDX & Homepage Routes

**Status:** Phase 1 MVP (Authoritative Implementation Brief — Master Spec V2)  
**Depends On:** `AGENTS.md`, `docs/impl/00-foundations-contracts.md`, `docs/impl/01-design-system-shell.md`  
**Non-Negotiables:** Mobile-first (`360px+`, zero horizontal overflow), `CLS = 0.00`, `astro:assets` `<Image/>`, row-first default listings, click-to-play Space Shooter (zero game JS before click), and `prefers-reduced-motion` compliance.

---

## 1. Scope & Non-Goals

### In Scope
- Homepage (`/`): split hero, 4-card bento grid (including click-to-play Space Shooter), social cell grid, row-first recent published posts + Scratchpad outline, tag sidebar, footer + newsletter form hook.
- Paginated Blog Index (`/blog/[...page]`, plus mode-aware `/blog/tech/[...page]` & `/blog/life/[...page]` if needed) and Paginated Tag Index (`/tags/[tag]/[...page]`).
- Post Detail (`/blog/[slug]`): reading progress bar, auto-generated `headings` scroll-spy TOC, build-time `minutesRead`, `server:defer` view count, TL;DR callout, guide series rail, Shiki code blocks, build-time Mermaid + `<dialog>` diagram lightbox, zero-import MDX components (`<Callout>`, `<CodeTabs>`), **Suggest an Edit on GitHub PR** footer bar, Giscus comments hook, Prev/Next nav, and `<BackToTop/>`.
- `src/lib/read-state.ts` (`shandilya_read_state_v1`) re-bound on `astro:page-load`.

### Explicit Non-Goals
- Full `/guides`, `/handbooks`, `/projects`, `/scratchpad`, `/about`, `/uses`, and `/stats` implementations (Docs 3 & 4).

---

## 2. Draft & Unlisted Filtering Rules
- **Production builds:** Exclude `draft === true` from all routes, listings, tag pages, and Prev/Next links.
- **Unlisted posts (`unlisted === true`):** Still generate `/blog/[slug]` for direct-link sharing, but exclude from `/`, `/blog/[...page]`, `/tags/[tag]/[...page]`, Prev/Next, RSS, sitemap, and search index.

---

## 3. Pagination & Blog/Tag Routes
- Use Astro's `paginate()` with `pageSize` read from `src/data/site.yaml` (e.g., `15–20`).
- Render a sharp `0px`-radius `<Pagination/>` bar (`PREV`, `tabular-nums` page numbers, `NEXT`, `>= 44px` tap targets).
- **Mode Switcher (`ALL | TECH | LIFE`):** Sets `data-mode="life"` on wrapper when viewing Life posts; links to mode-paginated routes so pagination and mode filtering never conflict.
- **Read-State Filter (`ALL | READ | UNREAD`):** Client-side filter over current page items; defaults cleanly to `ALL` on SSR.
- **Row-First Card Anatomy:** Optional `cover` via `astro:assets` `<Image/>` with `coverAlt` (no empty boxes when omitted), `Space Grotesk` title, `kind`/`category`, `tabular-nums` date & build-time `minutesRead`, fixed-width `READ`/`UPDATED` badge slot.

---

## 4. Zero-Import MDX Components (`src/components/mdx/`)
Pass a shared `mdxComponents` object into `<Content components={mdxComponents} />` on `/blog/[slug]`:
- **`<Callout icon="..." variant="info|tip|warn|danger|note" title="...">`:** Uses semantic CSS token variables (never arbitrary hex codes) and central icon registry keys.
- **`<CodeTabs>`:** Sharp `0px`-bordered tab switcher for multi-language/multi-tool snippets with keyboard arrow support.
- **Diagram Lightbox (`<dialog>`):** Wraps rendered Mermaid SVGs and wide architecture figures so mobile `360px` readers can tap to zoom without horizontal page overflow.

---

## 5. Post Detail (`/blog/[slug]`) Chrome
- **Top Reading Progress Bar:** `2px` `--accent` bar using `transform: scaleX(...)`.
- **Auto-Generated TOC:** Built from Astro `render(entry).headings` (`h2`/`h3`). Sticky scroll-spy sidebar on desktop (`md+`); collapsible `<details>` block on mobile.
- **Suggest an Edit on GitHub PR Bar:** When `entry.data.editable !== false`, render a crisp bordered footer bar:
  - Copy: `Found a typo or issue? Suggest an edit on GitHub →`
  - URL: `${site.repoEditBaseUrl}blog/${entry.id}` (opens in new tab with `rel="noopener noreferrer"`).
- **Related Posts:** Render frontmatter `related` slugs first; fall back to deterministic tag/category match if empty.
- **Back-to-Top:** Rendered via `BaseLayout` / post template.

---

## 6. Homepage (`/`) & Space Shooter
- Split hero (LCP-safe, no `data-reveal`), 4-card bento (GitHub snapshot, current focus, image frame, **Click-to-Play Space Shooter** showing static poster/GIF until click; `prefers-reduced-motion` forces static poster), social cell grid, row-first recent posts + Scratchpad outline, tag sidebar, footer + newsletter form.

---

## 7. Verification Gate (Before Moving to Doc 3)
1. `npx astro check` and `npm run build` pass with 0 errors.
2. On `/`, zero Space Shooter game JS loads prior to clicking `PLAY`.
3. `/blog/[slug]` renders Shiki code blocks, build-time Mermaid SVG, `<Callout>`/`<CodeTabs>` without imports, build-time `minutesRead`, auto-generated TOC, GitHub PR edit link, and `<BackToTop/>`.
4. `360px` viewport has zero horizontal overflow; tapping a Mermaid diagram opens the `<dialog>` lightbox.