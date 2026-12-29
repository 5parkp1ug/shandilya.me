import assert from 'node:assert/strict';
import test from 'node:test';
import { blogSchema, siteConfigSchema } from '../src/lib/schemas';
import { createSearchIndex } from '../src/lib/search-index';

test('blog categories are limited to tech and life', () => {
  const post = { title: 'Post', description: 'Description', pubDate: '2026-01-01' };
  assert.equal(blogSchema.safeParse({ ...post, category: 'tech' }).success, true);
  assert.equal(blogSchema.safeParse({ ...post, category: 'life' }).success, true);
  assert.equal(blogSchema.safeParse({ ...post, category: 'programming' }).success, false);
  assert.equal(siteConfigSchema.shape.categories.safeParse(['tech', 'tech']).success, false);
});

test('search indexes category and topic tags only for published posts', () => {
  const data = {
    title: 'Post',
    description: 'Description',
    category: 'tech' as const,
    tags: ['programming'],
  };
  const index = createSearchIndex([
    { id: 'public', collection: 'blog', data },
    { id: 'draft', collection: 'blog', data: { ...data, draft: true } },
    { id: 'unlisted', collection: 'blog', data: { ...data, unlisted: true } },
  ]);
  assert.equal(index.length, 1);
  assert.equal(index[0].category, 'tech');
  assert.deepEqual(index[0].tags, ['programming']);
  assert.equal('kind' in index[0], false);
});

test('search indexes secondary pages by their route', () => {
  const index = createSearchIndex([
    { id: 'homelab', collection: 'pages', data: { title: 'Homelab', description: 'Infrastructure and services.' } },
  ]);
  assert.equal(index[0].url, '/homelab');
  assert.equal(index[0].collection, 'pages');
});
