export type EditableContentCollection = 'blog' | 'guides';

const contentSources = import.meta.glob('/src/content/**/*.{md,mdx}', { eager: true });

export function getContentSourcePath(
  collection: EditableContentCollection,
  id: string,
): string | undefined {
  const prefix = `/src/content/${collection}/`;
  for (const sourcePath of Object.keys(contentSources)) {
    if (!sourcePath.startsWith(prefix)) continue;
    const sourceId = sourcePath
      .slice(prefix.length)
      .replace(/\.(md|mdx)$/u, '');
    if (sourceId !== id) continue;
    return sourcePath.slice('/src/content/'.length);
  }
  return undefined;
}
