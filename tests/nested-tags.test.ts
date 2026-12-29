import assert from 'node:assert/strict';
import test from 'node:test';
import { countPostTags, getTag, matchesTag, sharedTagRootCount, tagHref } from '../src/data/tags';
import { blogSchema, scratchpadSchema } from '../src/lib/schemas';

test('nested tags inherit root appearance and link to distinct paths', () => {
  assert.deepEqual(getTag('programming/typescript'), {
    root: 'programming', subtag: 'typescript', label: 'typescript', accent: 'green', icon: 'lucide:code-2',
  });
  assert.equal(tagHref('programming/typescript'), '/tags/programming/typescript');
  assert.deepEqual(getTag('unmapped').icon, 'lucide:tag');
  assert.equal(matchesTag(['programming/typescript'], 'programming'), true);
  assert.equal(matchesTag(['programming/typescript'], 'programming/rust'), false);
  assert.equal(matchesTag(['programming'], 'programming/typescript'), false);
  assert.equal(sharedTagRootCount(['programming', 'programming/rust'], ['programming/typescript']), 1);
  assert.equal(sharedTagRootCount(['web'], ['programming/typescript']), 0);
});

test('tag counts roll up children without counting one post twice', () => {
  assert.deepEqual(countPostTags([
    { tags: ['programming', 'programming/typescript', 'programming/rust'] },
    { tags: ['programming/typescript'] },
  ]), [['programming', 2], ['programming/typescript', 2], ['programming/rust', 1]]);
});

test('blog and scratchpad reject invalid or multi-level tag slugs', () => {
  const blog = { title: 'Post', description: 'Description', pubDate: '2026-01-01', category: 'tech' };
  const note = { title: 'Note', type: 'note', date: '2026-01-01', summary: 'Summary' };
  for (const tag of ['programming/typescript', 'habits']) {
    assert.equal(blogSchema.safeParse({ ...blog, tags: [tag] }).success, true);
    assert.equal(scratchpadSchema.safeParse({ ...note, tags: [tag] }).success, true);
  }
  for (const tag of ['programming/typescript/react', 'programming/2', '/programming', 'Bad Tag']) {
    assert.equal(blogSchema.safeParse({ ...blog, tags: [tag] }).success, false);
    assert.equal(scratchpadSchema.safeParse({ ...note, tags: [tag] }).success, false);
  }
});
