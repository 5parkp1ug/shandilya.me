import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'js-yaml';
import { collectMarkdownFiles, getFileContentId } from './content-files';
import { blogSchema } from '../src/lib/schemas';

function frontmatter(file: string): Record<string, unknown> | undefined {
  const match = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? load(match[1]) as Record<string, unknown> : undefined;
}

const errors: string[] = [];
const collections: Record<string, Set<string>> = {
  blog: new Set(),
  guides: new Set(),
  handbooks: new Set(),
  projects: new Set(),
  scratchpad: new Set(),
};
for (const collection of Object.keys(collections)) {
  const root = join(process.cwd(), 'src/content', collection);
  if (!existsSync(root)) continue;
  for (const file of collectMarkdownFiles(root)) {
    const data = frontmatter(file);
    if (!data) {
      errors.push(`Missing frontmatter: ${file}`);
      continue;
    }
    collections[collection].add(getFileContentId(root, file, data.slug));
    if (data.draft === true && data.unlisted !== true) continue;
  }
}
for (const file of collectMarkdownFiles(join(process.cwd(), 'src/content/blog'))) {
  const data = frontmatter(file);
  if (!data) continue;
  const parsed = blogSchema.safeParse(data);
  if (!parsed.success) {
    errors.push(`Invalid blog frontmatter in ${file}: ${parsed.error.message}`);
  }
  if ('kind' in data) {
    errors.push(`Remove obsolete blog kind field in ${file}; use category instead`);
  }
  for (const field of ['related']) {
    const values = data[field];
    if (Array.isArray(values)) {
      values.forEach((value) => {
        if (typeof value === 'string' && !collections.blog.has(value)) {
          errors.push(`Broken blog.${field} reference "${value}" in ${file}`);
        }
      });
    }
  }
  if (data.guideSlug && typeof data.guideSlug === 'string' && !collections.guides.has(data.guideSlug)) {
    errors.push(`Broken guideSlug "${data.guideSlug}" in ${file}`);
  }
}
for (const collection of ['guides', 'projects']) {
  for (const file of collectMarkdownFiles(join(process.cwd(), 'src/content', collection))) {
    const data = frontmatter(file);
    if (!data) continue;
    if (collection === 'guides' && Array.isArray(data.posts)) {
      data.posts.forEach((value) => {
        if (typeof value === 'string' && !collections.blog.has(value)) {
          errors.push(`Broken guides.posts reference "${value}" in ${file}`);
        }
      });
    }
    if (collection === 'projects') {
      for (const field of ['relatedPosts', 'relatedGuides']) {
        const values = data[field];
        if (!Array.isArray(values)) continue;
        const target = field === 'relatedPosts' ? 'blog' : 'guides';
        values.forEach((value) => {
          if (typeof value === 'string' && !collections[target].has(value)) {
            errors.push(`Broken ${field} reference "${value}" in ${file}`);
          }
        });
      }
    }
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('Schema, YAML, and cross-link audit passed.');
