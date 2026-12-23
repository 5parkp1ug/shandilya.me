import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(process.cwd(), 'dist');
const errors: string[] = [];
function collect(directory: string): string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? collect(join(directory, entry.name)) : [join(directory, entry.name)],
  );
}
for (const file of collect(root)) {
  const relative = file.slice(root.length + 1);
  if (/draft|unlisted/i.test(relative)) errors.push(`Potential draft/unlisted artifact: ${relative}`);
}
for (const file of ['rss.xml', 'search-index.json', 'sitemap-index.xml']) {
  const candidates = collect(root).filter((candidate) => candidate.endsWith(file));
  for (const candidate of candidates) {
    const text = readFileSync(candidate, 'utf8');
    if (/draft: true|unlisted: true/.test(text)) errors.push(`Draft marker leaked in ${candidate}`);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('Distribution audit passed.');
