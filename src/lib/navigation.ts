import { normalizePagePath } from './page-path';

export function isPrimaryNavActive(current: string, href: string): boolean {
  const path = normalizePagePath(href.split('#')[0]);
  const currentPath = normalizePagePath(current);
  return currentPath === path || (path === '/blog' && currentPath.startsWith('/blog/'));
}
