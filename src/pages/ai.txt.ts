import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { siteConfig } from '../lib/site-config';

export const prerender = true;

export const GET: APIRoute = async () => {
  const [posts, guides] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft && !data.unlisted),
    getCollection('guides', ({ data }) => !data.draft),
  ]);
  const lines = [
    `Site: ${siteConfig.title}`,
    `URL: ${siteConfig.siteUrl}`,
    'Policy: Published content may be used for indexing and summarization with attribution.',
    '',
    'Published posts:',
    ...posts.map((post) => `- ${post.data.title}: ${siteConfig.siteUrl}/blog/${encodeURIComponent(post.id)}`),
    '',
    'Published guides:',
    ...guides.map((guide) => `- ${guide.data.title}: ${siteConfig.siteUrl}/guides/${encodeURIComponent(guide.id)}`),
  ];
  return new Response(`${lines.join('\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
