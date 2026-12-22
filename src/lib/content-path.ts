import { existsSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';

export type EditableContentCollection = 'blog' | 'guides';

export function getContentSourcePath(
  collection: EditableContentCollection,
  id: string,
): string | undefined {
  const contentRoot = resolve(process.cwd(), 'src/content');
  const collectionRoot = resolve(contentRoot, collection);
  for (const extension of ['.md', '.mdx']) {
    const sourcePath = resolve(collectionRoot, `${id}${extension}`);
    const relativeToCollection = relative(collectionRoot, sourcePath);
    if (relativeToCollection.startsWith(`..${sep}`) || relativeToCollection === '..') {
      throw new Error(`Content entry "${collection}/${id}" resolves outside its collection.`);
    }
    if (!existsSync(sourcePath)) continue;

    return relative(contentRoot, sourcePath).split(sep).join('/');
  }
  return undefined;
}
