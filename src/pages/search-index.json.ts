import { getCollection } from 'astro:content';
import { createSearchIndex } from '../lib/search-index';

export const prerender = true;

export async function GET() {
  const [blog, guides, handbooks, projects, scratchpad] = await Promise.all([
    getCollection('blog'),
    getCollection('guides'),
    getCollection('handbooks'),
    getCollection('projects'),
    getCollection('scratchpad'),
  ]);
  const index = createSearchIndex([
    ...blog.map(({ id, data, body }) => ({
      id,
      collection: 'blog' as const,
      data: {
        ...data,
        headings: extractHeadings(body),
        excerpt: extractExcerpt(body),
      },
    })),
    ...guides.map(({ id, data, body }) => ({
      id,
      collection: 'guides' as const,
      data: {
        ...data,
        headings: extractHeadings(body),
        excerpt: extractExcerpt(body),
      },
    })),
    ...handbooks.map(({ id, data }) => ({ id, collection: 'handbooks' as const, data })),
    ...projects.map(({ id, data }) => ({ id, collection: 'projects' as const, data })),
    ...scratchpad.map(({ id, data }) => ({ id, collection: 'scratchpad' as const, data })),
    ...[
      { id: 'uses', title: 'Uses', description: 'Hardware and software setup.' },
      { id: 'stats', title: 'Stats', description: 'Public site statistics.' },
      { id: 'homelab', title: 'Homelab', description: 'Homelab infrastructure and services.' },
      { id: 'tags', title: 'Tags', description: 'Browse posts by tag.' },
    ].map(({ id, title, description }) => ({ id, collection: 'pages' as const, data: { title, description } })),
  ]);

  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

function extractHeadings(body?: string): string[] {
  if (!body) return [];
  return Array.from(body.matchAll(/^#{1,6}\s+(.+)$/gm), (match) => match[1].trim()).slice(0, 20);
}

function extractExcerpt(body?: string): string | undefined {
  if (!body) return undefined;
  const text = body
    .replace(/^---[\s\S]*?---/m, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[`*_>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text ? text.slice(0, 280) : undefined;
}
