import assert from 'node:assert/strict';
import test from 'node:test';
import { isPrimaryNavActive } from '../src/lib/navigation';

test('Blog navigation remains active on blog sections and posts only', () => {
  for (const path of ['/blog', '/blog/', '/blog/tech', '/blog/life', '/blog/a-post']) {
    assert.equal(isPrimaryNavActive(path, '/blog'), true, path);
  }
  for (const path of ['/', '/blogging', '/tags/tech', '/projects']) {
    assert.equal(isPrimaryNavActive(path, '/blog'), false, path);
  }
  assert.equal(isPrimaryNavActive('/projects/', '/projects'), true);
  assert.equal(isPrimaryNavActive('/projects/example', '/projects'), false);
});
