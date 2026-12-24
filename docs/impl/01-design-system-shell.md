# Doc 1 — Design System, Theme Tokens, View Transitions & Base Shell

**Status:** Phase 1 MVP (Authoritative Implementation Brief — Master Spec V2)  
**Depends On:** `AGENTS.md`, `docs/impl/00-foundations-contracts.md`  
**Non-Negotiables:** Zero-FOUC Paper/Terminal switching, self-hosted fonts (no Google Fonts CDN), `0px` structural border radius, no `shadow-lg`/`shadow-xl`, `tabular-nums` alignment, `CLS = 0.00`, mobile-first `360px+`, and `prefers-reduced-motion` compliance.

---

## 1. Scope & Non-Goals

### In Scope
- Self-hosted font loading (`@fontsource/space-grotesk` + `@fontsource/ibm-plex-mono` or `public/fonts/*.woff2`).
- 3-layer CSS architecture: `tokens.css`, `patterns.css`, `motion.css`, `prose.css`, and `print.css`.
- Synchronous inline `<head>` theme script + Astro `<ClientRouter/>` (View Transitions) lifecycle wiring.
- Accessibility primitives (`Skip to content` link, `:focus-visible` outlines, `aria-live="polite"` status region).
- Shared `<SEOHead/>` component (canonical, OG, Twitter/X, JSON-LD), `<BackToTop/>` button, `BaseLayout.astro`, nav/footer, and `tag-art.yaml` / `tech-logos.yaml` resolvers.

### Explicit Non-Goals
- Page-specific content layouts (Docs 2–4).
- Space Shooter game engine or fuzzy search modal logic (Docs 2 & 4).

---

## 2. 3-Layer CSS Architecture (`src/styles/`)

### 2.1 `tokens.css`
- Paper (`:root`) and Terminal (`[data-theme="terminal"]`) custom properties: `--bg-canvas`, `--bg-surface`, `--ink-primary`, `--ink-muted`, `--border-subtle`, `--accent`, `--radius-none: 0px`, `--font-display`, `--font-mono`.
- Semantic callout palette tokens (`--callout-info`, `--callout-tip`, `--callout-warn`, `--callout-danger`, `--callout-note`) tuned for contrast in both Paper and Terminal themes.
- Utilities: `.tabular-nums`, `.font-display`, `.accent-dot`, and crisp `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`.

### 2.2 `patterns.css`
- Repeatable CSS/SVG engineering micro-grid (`16px–24px`) on `.blueprint-canvas` with low-contrast crosshair/dot intersections and `[data-mode="life"]` shift.

### 2.3 `motion.css`
- Smooth scrolling wrapped strictly inside `@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }`.
- ZSLabs-style `[data-reveal]` / `[data-reveal="in"]` transitions (`opacity` + `transform: translateY(10px)` -> `0`) with `@media (prefers-reduced-motion: reduce)` forcing instant visibility and `transition: none`.

### 2.4 `prose.css` & `print.css`
- `prose.css`: Sharp `0px`-radius defaults, `overflow-x: auto` on `pre`/tables, Shiki dual-theme CSS variable hooks, Mermaid SVG theme variable overrides (`stroke`/`fill` synced to `--ink-primary` and `--bg-surface`), and heading anchor link styling.
- `print.css`: `@media print` strips navbars, sidebars, blueprint micro-grid ink, interactive islands, and `<BackToTop/>` for clean browser printing and PDF output.

### 2.5 Neo-Brutalist primitives
- Orange is the primary accent; yellow, green, and purple have paired `--accent-*-ink` tokens. Use `--ink-link` for text on normal surfaces instead of orange, which does not meet text contrast on Paper.
- `Card` accepts `headerAccent` and a named `header` slot; `Badge` accepts `accent`, a decorative text `icon`, and `shadow`. The legacy badge `variant` remains supported.
- Use `.bg-grid`, `.bg-dots`, `.bg-plain` (or `.bg-plain--surface`), and `.bg-band-*` for section backgrounds. Place bands outside constrained containers for full-bleed sections.
- `SectionDivider` accepts `angle` and CSS custom-property names as `from`/`to`. `PixelStar` is decorative; `.sticker`, `.sticker--right`, and `.highlight-mark` provide the remaining embellishments.
- Clickable cards opt into `.ui-card--clickable` only when their markup and keyboard behavior are interactive. Theme-aware artwork must be inline SVG to inherit the active CSS tokens.

---

## 3. Zero-FOUC Theme & View Transitions (`BaseLayout.astro`)
- Include `<ClientRouter />` from `astro:transitions`.
- Place the synchronous `<script is:inline>` before stylesheets to set `document.documentElement.dataset.theme` from `shandilya_theme_v1` (or `prefers-color-scheme`).
- Persist theme across soft navigations:
```js
document.addEventListener("astro:before-swap", (event) => {
  event.newDocument.documentElement.dataset.theme =
    document.documentElement.dataset.theme;
});
```
- Re-initialize the `IntersectionObserver` reveal system on `astro:page-load` (never attach `data-reveal` to above-the-fold LCP elements).

---

## 4. Shared Shell Components
- `src/components/ui/SEOHead.astro`: Emits absolute `<link rel="canonical">`, Open Graph (`og:title`, `og:description`, `og:image`, `og:type`, article dates), Twitter/X (`summary_large_image`), and JSON-LD (`WebSite`, `Person`, `BlogPosting`, `BreadcrumbList`).
- `src/components/ui/BackToTop.astro`: Fixed bottom-right `0px`-radius, `2px`-bordered `↑ TOP` button (`>= 44px × 44px`). Revealed only after scrolling past `~400px` via an `IntersectionObserver` sentinel; uses `behavior: 'smooth'` (or `'auto'` under reduced motion); hidden in `print.css`.
- `src/components/ui/SectionHeader.astro` & `ThemeToggle.astro`: Sharp Neo-Brutalist header and `>= 44px` theme switcher.
- `src/lib/art-resolvers.ts`: `resolveTagArt()` (3-tier fallback) and `resolveTechLogo()`.

---

## 5. Verification Gate (Before Moving to Doc 2)
1. `npx astro check` and `npm run build` pass with 0 errors.
2. Zero external Google Fonts requests appear in DevTools Network tab.
3. Paper <-> Terminal persists across hard reloads AND `<ClientRouter/>` page transitions with zero FOUC.
4. `360px` viewport has zero horizontal overflow; `prefers-reduced-motion: reduce` disables reveals and smooth scrolling.