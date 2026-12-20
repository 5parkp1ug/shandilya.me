import { existsSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { getCollection, render, type CollectionEntry } from 'astro:content';

export type BlogEntry = CollectionEntry<'blog'>;

export interface PreparedBlogEntry {
  entry: BlogEntry;
  minutesRead: number;
}

export interface EditorialPage<T> {
  data: T[];
  currentPage: number;
  lastPage: number;
  total: number;
  url: {
    prev?: string;
    next?: string;
  };
}

const minutesReadCache = new Map<string, Promise<number>>();
const renderedBlogEntries = new Map<string, ReturnType<typeof render>>();

export function renderBlogEntry(entry: BlogEntry): ReturnType<typeof render> {
  const cached = renderedBlogEntries.get(entry.id);
  if (cached) return cached;

  const rendered = render(entry);
  renderedBlogEntries.set(entry.id, rendered);
  return rendered;
}

export function getBlogSourcePath(entry: BlogEntry): string | undefined {
  const contentRoot = resolve(process.cwd(), 'src/content');
  const blogRoot = resolve(contentRoot, 'blog');
  const sourcePath = ['.md', '.mdx']
    .map((extension) => resolve(blogRoot, `${entry.id}${extension}`))
    .find((candidate) => existsSync(candidate));
  if (!sourcePath) return undefined;

  const relativePath = relative(contentRoot, sourcePath);
  if (relativePath.startsWith(`..${sep}`) || relativePath === '..') {
    throw new Error(`Blog entry "${entry.id}" resolves outside the blog content directory.`);
  }
  return relativePath.split(sep).join('/');
}

export async function getBlogEntries(includeUnlisted = false): Promise<BlogEntry[]> {
  const entries = await getCollection(
    'blog',
    ({ data }) => !data.draft && (includeUnlisted || !data.unlisted),
  );
  return entries.sort(
    (left, right) =>
      right.data.pubDate.getTime() - left.data.pubDate.getTime() ||
      left.id.localeCompare(right.id),
  );
}

export function getMinutesRead(entry: BlogEntry): Promise<number> {
  const cached = minutesReadCache.get(entry.id);
  if (cached) return cached;

  const minutesRead = renderBlogEntry(entry).then(({ remarkPluginFrontmatter }) => {
    const minutes = remarkPluginFrontmatter.minutesRead;
    if (typeof minutes !== 'number' || !Number.isInteger(minutes) || minutes < 1) {
      throw new Error(`remark-reading-time did not provide minutesRead for ${entry.id}`);
    }
    return minutes;
  });
  minutesReadCache.set(entry.id, minutesRead);
  return minutesRead;
}

export async function prepareBlogEntries(entries: BlogEntry[]): Promise<PreparedBlogEntry[]> {
  return Promise.all(
    entries.map(async (entry) => ({
      entry,
      minutesRead: await getMinutesRead(entry),
    })),
  );
}
