import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { siteConfig } from '../lib/site-config';

export const prerender = true;

export const GET: APIRoute = async () => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft && !data.unlisted))
    .sort((left, right) => right.data.pubDate.getTime() - left.data.pubDate.getTime());
  const items = posts.map((post) => {
    const url = new URL(`/blog/${post.id.split('/').map(encodeURIComponent).join('/')}`, siteConfig.siteUrl).toString();
    return `<item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${post.data.pubDate.toUTCString()}</pubDate>
      <description>${escapeXml(post.data.description)}</description>
      ${[...new Set([post.data.category, ...post.data.tags])].map((category) => `<category>${escapeXml(category)}</category>`).join('\n      ')}
    </item>`;
  }).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(siteConfig.title)}</title>
    <link>${escapeXml(new URL('/', siteConfig.siteUrl).toString())}</link>
    <description>${escapeXml(siteConfig.tagline)}</description>
    ${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}
