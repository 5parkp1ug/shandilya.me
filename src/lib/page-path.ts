export function normalizePagePath(pathname: string): string {
  const path = pathname.replace(/\/+$/, '') || '/';
  return path === '/index.html' ? '/' : path.replace(/\.html$/, '') || '/';
}
