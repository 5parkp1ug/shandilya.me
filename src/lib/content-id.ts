import { slug } from 'github-slugger';

export function getContentId(relativePath: string, frontmatterSlug?: unknown): string {
  if (frontmatterSlug) return String(frontmatterSlug);

  return relativePath
    .replaceAll('\\', '/')
    .replace(/\.(md|mdx)$/, '')
    .split('/')
    .map((segment) => slug(segment))
    .join('/')
    .replace(/\/index$/, '');
}
