# AGENTS.md

Read `docs/impl/00-foundations-contracts.md` first, then follow the active feature-slice spec in `docs/impl/` for the task at hand.

## Non-Negotiables

- **Decoupled skin:** Keep Paper/Terminal tokens, micro-grid patterns, `data-reveal` rules, and print styles in `src/styles/*.css` using semantic `--*` custom properties. Never hardcode hex values inside components.
- **Neo-Brutalist + 1-bit rules:** `0px` border radius on structural containers/buttons/inputs, `1px–2px` borders, no `shadow-lg`/`shadow-xl`, `tabular-nums` on counts/dates/metrics.
- **A+ Lighthouse & mobile-first:** `360px` baseline with zero horizontal page overflow, `CLS = 0.00`, `astro:assets` (`<Image/>`/`<Picture/>`), self-hosted fonts only (**no Google Fonts CDN**), click-to-play Space Shooter (static poster/GIF until click), and `prefers-reduced-motion` compliance.
- **View Transitions & Zero-FOUC:** Keep the synchronous `<head>` theme script, persist `data-theme` on `astro:before-swap`, and re-initialize scroll reveals, TOC scroll-spy, and `localStorage` read-state hooks on `astro:page-load`.
- **Authoring pipeline:** Use **Shiki** (not Prism) for build-time syntax highlighting, **build-time Mermaid SVGs** (never client-side `mermaid.js`), build-time `minutesRead` (never manual frontmatter), and zero-import MDX components (`<Callout>`, `<CodeTabs>`).
- **Security & repo hygiene:** Use **Cloudflare Turnstile** + honeypot + Worker rate limits on forms (**no Google reCAPTCHA**; Giscus uses GitHub auth). Never commit gated PDFs, API keys, or signing secrets to a public GitHub repo.
- **Phase discipline:** Do not invent Phase 2 routes (`/experience`, `/resume`, `/hire-me`, `/my-journey`, `/support`) or paywall backends unless explicitly requested.