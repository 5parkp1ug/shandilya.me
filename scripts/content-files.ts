import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { getContentId } from '../src/lib/content-id';

export function collectMarkdownFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) return collectMarkdownFiles(file);
    return entry.isFile() && /\.(md|mdx)$/.test(entry.name) ? [file] : [];
  });
}

export function getFileContentId(root: string, file: string, frontmatterSlug?: unknown): string {
  return getContentId(relative(root, file), frontmatterSlug);
}
