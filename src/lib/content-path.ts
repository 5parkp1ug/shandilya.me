export type EditableContentCollection = 'blog' | 'guides';

export function getContentSourcePath(
  collection: EditableContentCollection,
  filePath: string | undefined,
): string | undefined {
  const contentRoot = 'src/content/';
  const prefix = `${contentRoot}${collection}/`;
  if (!filePath?.startsWith(prefix)) return undefined;
  const segments = filePath.slice(prefix.length).split('/');
  if (segments.some((segment) => !segment || segment === '.' || segment === '..')) return undefined;
  return filePath.slice(contentRoot.length);
}
