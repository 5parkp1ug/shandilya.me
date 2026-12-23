import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'js-yaml';
import { collectMarkdownFiles, getFileContentId } from './content-files';

const args = process.argv.slice(2);
const slug = args[0];
const limitIndex = args.indexOf('--limit');
const limit = limitIndex >= 0 ? Number(args[limitIndex + 1] ?? 4) : 4;
if (!slug) {
  console.error('Usage: pnpm related <slug> --limit 4');
  process.exit(1);
}

type Post = {
  id: string;
  title: string;
  kind?: string;
  category?: string;
  tags: string[];
  draft?: boolean;
  unlisted?: boolean;
};

const root = join(process.cwd(), 'src/content/blog');
const posts: Post[] = collectMarkdownFiles(root).flatMap((file) => {
  const text = readFileSync(file, 'utf8');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return [];
  const data = load(match[1]) as Record<string, unknown>;
  if (data.draft === true || data.unlisted === true) return [];
  const id = getFileContentId(root, file, data.slug);
  return [{
    id,
    title: typeof data.title === 'string' ? data.title : id,
    kind: typeof data.kind === 'string' ? data.kind : undefined,
    category: typeof data.category === 'string' ? data.category : undefined,
    tags: Array.isArray(data.tags) ? data.tags.filter((tag): tag is string => typeof tag === 'string') : [],
  }];
});
const target = posts.find((post) => post.id === slug);
if (!target) {
  console.error(`Blog post not found: ${slug}`);
  process.exit(1);
}
const ranked = posts
  .filter((post) => post.id !== slug)
  .map((post) => {
    let score = post.kind === target.kind ? 2 : 0;
    score += post.category === target.category ? 3 : 0;
    score += post.tags.filter((tag) => target.tags.includes(tag)).length * 2;
    return { post, score };
  })
  .sort((left, right) => right.score - left.score || left.post.title.localeCompare(right.post.title));
console.log(`Related to "${target.title}"`);
ranked.slice(0, Math.max(1, limit)).forEach(({ post, score }, index) => {
  console.log(`${index + 1}. ${post.title} (${post.id}) [score ${score}]`);
});
