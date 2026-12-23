import { jsonError, type EdgeEnvironment } from '../_lib/security';

const cache = (caches as unknown as { default: Cache }).default;

export const onRequestGet: PagesFunction<EdgeEnvironment> = async (context) => {
  const cacheKey = new Request(new URL(context.request.url).origin + '/api/stats');
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const apiUrl = context.env.UMAMI_API_URL;
  const websiteId = context.env.UMAMI_WEBSITE_ID;
  const apiKey = context.env.UMAMI_API_KEY ?? context.env.UMAMI_TOKEN;
  if (!apiUrl || !websiteId || !apiKey) {
    return jsonError('Umami is not configured.', 503);
  }
  const endpoint = new URL(`/api/websites/${encodeURIComponent(websiteId)}/stats`, apiUrl);
  endpoint.searchParams.set('startAt', '0');
  endpoint.searchParams.set('endAt', String(Date.now()));
  endpoint.searchParams.set('unit', 'day');
  const response = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!response.ok) return jsonError('Umami request failed.', 502);
  const payload = await response.json();
  const result = new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
  context.waitUntil(cache.put(cacheKey, result.clone()));
  return result;
};
