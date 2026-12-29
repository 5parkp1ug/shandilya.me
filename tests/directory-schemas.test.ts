import assert from 'node:assert/strict';
import test from 'node:test';
import { projectSchema, scratchpadSchema } from '../src/lib/schemas';

test('projects require an actionable link and support demo, repository, or documentation alone', () => {
  const project = { name: 'Project', outcomeSummary: 'Outcome', description: 'Description', status: 'ACTIVE' };
  assert.equal(projectSchema.safeParse(project).success, false);
  for (const key of ['repoUrl', 'demoUrl', 'docsUrl']) {
    assert.equal(projectSchema.safeParse({ ...project, [key]: 'https://example.com' }).success, true);
  }
  assert.equal(projectSchema.safeParse({ ...project, docsUrl: 'not a URL' }).success, false);
});

test('scratchpad accepts new entry types without breaking existing notes', () => {
  const note = { title: 'Note', date: '2026-01-01', summary: 'Summary' };
  for (const type of ['script', 'code', 'note', 'idea', 'decision', 'til', 'snippet', 'link', 'thought', 'tool']) {
    assert.equal(scratchpadSchema.safeParse({ ...note, type }).success, true);
  }
  assert.equal(scratchpadSchema.safeParse({ ...note, type: 'unknown' }).success, false);
});
