import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { collectMarkdownFiles, getFileContentId } from '../scripts/content-files';
import { getContentId } from '../src/lib/content-id';
import { getContentSourcePath } from '../src/lib/content-path';

test('content IDs match Astro for flat, index, nested and explicit slugs', () => {
  assert.equal(getContentId('Notes on Small Habits.md'), 'notes-on-small-habits');
  assert.equal(getContentId('My Post/index.mdx'), 'my-post');
  assert.equal(getContentId('Series\\My Post\\index.md'), 'series/my-post');
  assert.equal(getContentId('index.md'), 'index');
  assert.equal(getContentId('folder/index.md', 'custom-slug'), 'custom-slug');
});

test('source paths use the exact collection file path', () => {
  assert.equal(getContentSourcePath('blog', 'src/content/blog/post/index.mdx'), 'blog/post/index.mdx');
  assert.equal(getContentSourcePath('guides', 'src/content/guides/guide.md'), 'guides/guide.md');
  assert.equal(getContentSourcePath('blog', 'src/content/guides/guide.md'), undefined);
  assert.equal(getContentSourcePath('blog', 'src/content/blog/../guide.md'), undefined);
  assert.equal(getContentSourcePath('blog', undefined), undefined);
});

test('discovery includes nested Markdown and ignores co-located assets', () => {
  const root = mkdtempSync(join(tmpdir(), 'site-content-test-'));
  const folder = join(root, 'folder');
  mkdirSync(folder);
  const files = [
    join(root, 'flat.md'),
    join(folder, 'index.mdx'),
    join(folder, 'Local.astro'),
    join(folder, 'helper.ts'),
    join(folder, 'image.png'),
  ];
  try {
    files.forEach((file) => writeFileSync(file, ''));
    const markdown = collectMarkdownFiles(root).sort();
    assert.deepEqual(markdown, [files[0], files[1]].sort());
    assert.equal(getFileContentId(root, files[1]), 'folder');
  } finally {
    files.forEach((file) => unlinkSync(file));
    rmdirSync(folder);
    rmdirSync(root);
  }
});
