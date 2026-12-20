# Doc 5 — Pre-Commit Hooks, CI/CD & AI Authoring Skills

**Status:** Phase 1 MVP (Authoritative Implementation Brief — Master Spec V2)  
**Depends On:** `AGENTS.md`, `docs/impl/00-foundations-contracts.md` through `docs/impl/04-identity-stats-search-edge-ci.md`  
**Non-Negotiables:** Total CI runtime `< 30s` (excluding external platform queues), zero leaked secrets or gated PDFs in public Git, zero `draft` leaks into production output, deterministic schema/cross-link enforcement, and human-in-the-loop review for AI-assisted authoring.

---

## 1. Scope & Non-Goals

### In Scope
- Local Git pre-commit hook wiring (`lefthook` or lightweight shell hook) with conditional PDF and Mermaid SVG caching.
- `scripts/build-pdfs.ts`: regenerates public resume PDF and free handbook PDFs **only** when their source YAML/Markdown files are staged.
- Mermaid SVG cache/pre-render check so headless Chromium does not push CI over `< 30s`.
- Cross-collection, YAML, and `draft`-leak validation audit.
- Pull request / push CI workflow for Astro builds, link hygiene, and secret/artifact guardrails.
- Local AI agent skills / prompt templates for authoring (always human-reviewed).

### Explicit Non-Goals
- Full end-to-end Playwright browser suites inside blocking pre-commit hooks.
- Automated AI commits or silent frontmatter rewrites without human review.

---

## 2. Pre-Commit Hook Contract (`< 15s` Target)
1. **Secret & Gated-Artifact Guard:** Reject commits staging `.env*` (except `.env.example`), private keys, signing secrets, or files under private/restricted handbook directories.
2. **Conditional PDF Build (`scripts/build-pdfs.ts`):**
   - Inspect `git diff --cached --name-only`.
   - Regenerate and re-stage `public/downloads/resume.pdf` only if `src/data/resume.yaml` is staged.
   - Regenerate affected free handbook PDFs only if `access: "free"` handbook sources are staged.
3. **Mermaid SVG Cache Guard:** If a staged `.md`/`.mdx` file contains ` ```mermaid `, pre-render/update its cached SVG so CI avoids cold Chromium overhead.
4. **Staged Content & Config Audit:** Validate staged `src/data/*.yaml` against Zod, enforce `cover` -> non-empty `coverAlt`, valid `kind`/`category` pairing, and existing slugs for `related`, `posts`, `relatedPosts`, and `relatedGuides`.

---

## 3. CI/CD Pipeline (GitHub Actions + Cloudflare Pages)
- **Triggers:** Pull requests and pushes to `main` (plus optional scheduled workflow for build-cached GitHub project star/fork snapshots).
- **Caching:** Cache package manager store, Astro build cache, and rendered Mermaid SVGs.
- **Pipeline Steps:**
  1. `pnpm install --frozen-lockfile`
  2. `pnpm astro check`
  3. `pnpm run audit:links-and-refs` (fails on broken internal slugs; non-blocking report on external URLs)
  4. `pnpm run build`
  5. `pnpm run audit:dist` (verifies zero `draft: true` slugs exist in `dist/`, `rss.xml`, `sitemap-index.xml`, or `search-index.json`)
- **Deployment:** Cloudflare Pages builds/deploys static output, `public/_redirects`, and `functions/` Workers; keep `UMAMI_API_URL`, `UMAMI_TOKEN`, `KIT_API_KEY`, and `TURNSTILE_SECRET` strictly in platform/GitHub secrets.

---

## 4. AI Authoring Skills (Human-in-the-Loop)
Store reusable prompt/skill templates under `.github/skills/` or `docs/skills/`:
- **Metadata & Alt-Text Helper:** Drafts concise `description`, `tags`, and factual `coverAlt` from a draft post.
- **Related-Post Curation Helper:** Combines `scripts/related-posts.ts` v1 deterministic output with draft context for manual pasting.
- **Scratchpad Graduation Helper:** Evaluates whether a `scratchpad` entry is ready to graduate into `/blog/[slug]` or `/handbooks`.
- **Template Hygiene Check:** Flags hardcoded personal values, Google Fonts CDN links, raw hex codes, or Google reCAPTCHA snippets inside components.

---

## 5. Verification Gate
1. Staging a non-PDF file skips `scripts/build-pdfs.ts`; staging `src/data/resume.yaml` updates and re-stages `public/downloads/resume.pdf`.
2. Staging a `.env` file or gated handbook artifact is blocked by the pre-commit guard.
3. CI completes core checks, `audit:dist` (zero `draft` leaks), and build in `< 30s` (excluding external platform queues).