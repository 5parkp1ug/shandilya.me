import { searchIndexSchema, type SearchIndexEntry } from './schemas';

export type SearchableContent = {
  id: string;
  collection: SearchIndexEntry['collection'];
  data: {
    title?: string;
    name?: string;
    description?: string;
    summary?: string;
    tags?: string[];
    kind?: 'tech' | 'life';
    category?: SearchIndexEntry['category'];
    headings?: string[];
    excerpt?: string;
    posts?: string[];
    pubDate?: Date | string;
    date?: Date | string;
    draft?: boolean;
    unlisted?: boolean;
  };
};

function getUrl(id: string, collection: SearchIndexEntry['collection'], posts?: string[]): string {
  switch (collection) {
    case 'blog':
      return `/blog/${id}`;
    case 'guides':
      return posts?.[0] ? `/blog/${posts[0]}` : `/guides#${id}`;
    case 'handbooks':
      return `/handbooks#${id}`;
    case 'projects':
      return `/projects#${id}`;
    case 'scratchpad':
      return `/scratchpad#${id}`;
  }
}

export function createSearchIndex(entries: SearchableContent[]): SearchIndexEntry[] {
  const publishedEntries = entries
    .filter(({ data }) => !data.draft && !data.unlisted)
    .map(({ id, collection, data }) => ({
      id: `${collection}:${id}`,
      title: data.title ?? data.name ?? '',
      description: data.description ?? data.summary ?? '',
      url: getUrl(id, collection, data.posts),
      collection,
      tags: data.tags ?? [],
      ...(data.kind ? { kind: data.kind } : {}),
      ...(data.category ? { category: data.category } : {}),
      headings: data.headings ?? [],
      ...(data.excerpt ? { excerpt: data.excerpt } : {}),
      ...((data.pubDate ?? data.date)
        ? { date: new Date(data.pubDate ?? data.date!).toISOString() }
        : {}),
    }));

  return searchIndexSchema.parse(publishedEntries);
}

export function serializeSearchIndex(entries: SearchableContent[]): string {
  return JSON.stringify(createSearchIndex(entries));
}
