import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import cloudflare from '@astrojs/cloudflare';
import mdx from '@astrojs/mdx';
import icon from 'astro-icon';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import { load } from 'js-yaml';
import rehypeMermaid from 'rehype-mermaid';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeExternalLinks from 'rehype-external-links';
import rehypeSlug from 'rehype-slug';
import rehypeMermaidShiki from './src/lib/rehype-mermaid-shiki.mjs';
import remarkReadingTime from './src/lib/remark-reading-time.mjs';
import { siteConfig } from './src/lib/site-config.ts';
import { getContentId } from './src/lib/content-id.ts';

function findExcludedBlogPaths() {
  const blogRoot = resolve(process.cwd(), 'src/content/blog');
  const unlistedPaths = new Set();

  function collectMarkdown(directory) {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory()
        ? collectMarkdown(path)
        : /\.(md|mdx)$/.test(entry.name)
          ? [path]
          : [];
    });
  }

  for (const filePath of collectMarkdown(blogRoot)) {
    const contents = readFileSync(filePath, 'utf8');
    const frontmatter = contents.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!frontmatter) {
      throw new Error(`Missing frontmatter in blog entry: ${filePath}`);
    }

    const data = load(frontmatter[1]);
    if (
      typeof data !== 'object' ||
      data === null ||
      (data.unlisted !== true && data.draft !== true)
    ) continue;

    const id = getContentId(relative(blogRoot, filePath), data.slug);
    unlistedPaths.add(
      `/blog/${id}`
        .split('/')
        .map((part) => encodeURIComponent(part))
        .join('/'),
    );
  }

  return unlistedPaths;
}

const excludedBlogPaths = findExcludedBlogPaths();
const systemChromiumPaths =
  process.platform === 'darwin'
    ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    : process.platform === 'win32'
      ? []
      : ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'];
const configuredChromiumPath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
if (configuredChromiumPath && !existsSync(configuredChromiumPath)) {
  throw new Error(`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH does not exist: ${configuredChromiumPath}`);
}
const chromiumPath =
  configuredChromiumPath ?? systemChromiumPaths.find((path) => existsSync(path));

export default defineConfig({
  site: siteConfig.siteUrl,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  adapter: cloudflare({ imageService: 'compile', prerenderEnvironment: 'node' }),
  vite: {
    optimizeDeps: { exclude: ['@resvg/resvg-js'] },
  },
  session: false,
  integrations: [
    icon({ iconDir: 'src/icons' }),
    mdx(),
    sitemap({
      filter: (page) => !excludedBlogPaths.has(new URL(page).pathname.replace(/\/+$/, '') || '/'),
    }),
  ],
  markdown: {
    syntaxHighlight: 'shiki',
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      defaultColor: false,
    },
    processor: unified({
      remarkPlugins: [remarkReadingTime],
      rehypePlugins: [
        rehypeSlug,
        rehypeAutolinkHeadings,
        rehypeMermaidShiki,
        [
          rehypeMermaid,
          {
            strategy: 'inline-svg',
            ...(chromiumPath ? { launchOptions: { executablePath: chromiumPath } } : {}),
          },
        ],
        [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
      ],
    }),
  },
});
