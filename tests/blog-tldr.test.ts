import assert from 'node:assert/strict';
import test from 'node:test';
import { blogSchema } from '../src/lib/schemas';

const post = {
  title: 'Post',
  description: 'Description',
  pubDate: '2026-01-01',
  category: 'tech',
};

test('blog TL;DR is optional, trimmed and non-empty', () => {
  assert.equal(blogSchema.parse(post).tldr, undefined);
  assert.equal(blogSchema.parse({ ...post, tldr: '  A short summary.  ' }).tldr, 'A short summary.');
  assert.equal(blogSchema.safeParse({ ...post, tldr: '  ' }).success, false);
});
