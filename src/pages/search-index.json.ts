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
    ...blog.map(({ id, data }) => ({ id, collection: 'blog' as const, data })),
    ...guides.map(({ id, data }) => ({ id, collection: 'guides' as const, data })),
    ...handbooks.map(({ id, data }) => ({ id, collection: 'handbooks' as const, data })),
    ...projects.map(({ id, data }) => ({ id, collection: 'projects' as const, data })),
    ...scratchpad.map(({ id, data }) => ({ id, collection: 'scratchpad' as const, data })),
  ]);

  return new Response(JSON.stringify(index), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
