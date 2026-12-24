import assert from 'node:assert/strict';
import test from 'node:test';
import { fallbackContributions, getContributions } from '../src/lib/github-contributions';

const now = new Date('2026-03-04T12:00:00Z');
const day = 86_400_000;

test('fallback is deterministic, varied and exactly 52 by 7', () => {
  const matrix = fallbackContributions('example', now);
  assert.deepEqual(matrix, fallbackContributions('example', now));
  assert.equal(matrix.length, 52);
  assert.ok(matrix.every((week) => week.length === 7 && week.every((level) => Number.isInteger(level) && level >= 0 && level <= 4)));
  assert.deepEqual(new Set(matrix.flat()), new Set([0, 1, 2, 3, 4]));
  assert.deepEqual(matrix[51].slice(4), [0, 0, 0]);
});

test('public GitHub calendar maps dates into weeks and leaves future days empty', async (t) => {
  const start = Date.UTC(2025, 2, 9);
  const cells = Array.from({ length: 367 }, (_, index) =>
    `<td data-date="${new Date(start + index * day).toISOString().slice(0, 10)}" data-level="${index % 5}"></td>`,
  ).join('');
  t.mock.method(globalThis, 'fetch', async () => new Response(cells));
  const { matrix, source } = await getContributions('example', undefined, now);
  assert.equal(source, 'github');
  assert.equal(matrix[0][0], 0);
  assert.equal(matrix[51][3], 0);
  assert.deepEqual(matrix[51].slice(4), [0, 0, 0]);
});

test('incomplete calendars fall back rather than presenting fabricated data as GitHub data', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('<td data-date="2026-03-04" data-level="4"></td>'));
  const { matrix, source } = await getContributions('example', undefined, now);
  assert.equal(source, 'sample');
  assert.deepEqual(matrix, fallbackContributions('example', now));
});

test('authenticated calendar maps GitHub levels without exposing the token', async (t) => {
  const names = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
  const days = Array.from({ length: 361 }, (_, index) => ({
    date: new Date(Date.UTC(2025, 2, 9) + index * day).toISOString().slice(0, 10),
    contributionLevel: names[index % names.length],
  }));
  t.mock.method(globalThis, 'fetch', async (_url: Parameters<typeof fetch>[0], options?: Parameters<typeof fetch>[1]) => {
    assert.equal(new Headers(options?.headers).get('Authorization'), 'Bearer test-token');
    return Response.json({ data: { user: { contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays: days }] } } } } });
  });
  const { matrix, source } = await getContributions('example', 'test-token', now);
  assert.equal(source, 'github');
  assert.equal(matrix[0][1], 1);
  assert.deepEqual(matrix[51].slice(4), [0, 0, 0]);
  assert.equal(JSON.stringify(matrix).includes('test-token'), false);
});
