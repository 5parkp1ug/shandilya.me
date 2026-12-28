import assert from 'node:assert/strict';
import test from 'node:test';
import { onRequestPost } from '../functions/api/contact';

test('protected contact endpoint reports unavailable delivery instead of success', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ success: true }));
  const form = new FormData();
  form.set('cf-turnstile-response', 'test-token');
  form.set('website', '');
  const request = new Request('https://example.test/api/contact', {
    method: 'POST',
    headers: { 'CF-Connecting-IP': 'contact-delivery-test' },
    body: form,
  });
  const context = { request, env: { TURNSTILE_SECRET: 'test-secret' } } as Parameters<typeof onRequestPost>[0];
  const response = await onRequestPost(context);
  assert.ok(response instanceof Response);
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: 'Contact delivery is not configured.' });
});
