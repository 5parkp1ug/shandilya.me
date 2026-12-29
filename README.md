# In Progress

MDX posts can use `<CodeTabs filename="src/lib/config.ts">` around fenced code examples. The filename is optional; the tabs and copy button operate on the selected example.

Blog posts use `category: tech` or `category: life`; use tags for more specific topics.
Tags use lowercase slugs such as `programming` or one level of nesting such as `programming/typescript`. Root tag pages include their subtags; unknown roots use a neutral fallback icon. MDX can use `<InlineIcon name="lucide:code-2" />` without an import.

Blog frontmatter may include a `tldr` summary. It appears only when it differs from the post description.

Scratchpad entries can use `til`, `snippet`, `link`, `thought`, or `tool`; existing `script`, `code`, `note`, `idea`, and `decision` entries remain supported.

Projects require at least one of `demoUrl`, `repoUrl`, or `docsUrl`. Optional `flagship`, `license`, and `year` fields control the spec-sheet flag and footer stamp; absent metadata is not inferred.

The About and Uses photo carousels show labeled placeholders until photos are supplied. Add imported Astro image assets and descriptive `alt` text to their slide arrays in `src/pages/about/index.astro` and `src/pages/uses/index.astro`. Skills, setup items, and homelab inventory live in `src/data/profile-pages.ts`.

The homepage Space Shooter loads the GitHub contribution calendar for the profile handle at build time. Set `GITHUB_TOKEN` for GitHub's authenticated GraphQL calendar; without it the public calendar is used. If GitHub is unavailable, the build uses a clearly labeled deterministic sample. The game loads only after PLAY; automatic play pauses off-screen.

The stats globe loads on entering the viewport and marks approximate country centers from the cached snapshot. It pauses off-screen and respects reduced-motion preferences; drag or use the arrow keys to rotate it.

BrutePress surfaces use `data-bp-palette`, `data-bp-strength`, and `data-bp-radius` on the root. Strength scales borders and hard shadows; radius variants apply to decorative chips while structural controls remain square. The footer contact form uses the same protected endpoint as `/contact` and remains disabled until configured.

The homepage's NOW card is configured by `nowFocus` in `src/data/site.yaml`. Social profile URLs are configured in `src/data/socials-support.yaml`.

