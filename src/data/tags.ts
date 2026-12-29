export type TagAccent = 'orange' | 'yellow' | 'green' | 'purple' | 'cyan' | 'pink';

const roots: Record<string, { accent: TagAccent; icon: string }> = {
  programming: { accent: 'green', icon: 'lucide:code-2' },
  ai: { accent: 'pink', icon: 'lucide:sparkles' },
  'system-design': { accent: 'purple', icon: 'lucide:network' },
  'design-principles': { accent: 'purple', icon: 'lucide:compass' },
  database: { accent: 'cyan', icon: 'lucide:database' },
  homelab: { accent: 'orange', icon: 'lucide:server' },
  infra: { accent: 'orange', icon: 'lucide:layers' },
  devops: { accent: 'cyan', icon: 'lucide:git-branch' },
  web: { accent: 'green', icon: 'lucide:globe' },
  security: { accent: 'pink', icon: 'lucide:shield' },
  career: { accent: 'yellow', icon: 'lucide:briefcase' },
  life: { accent: 'yellow', icon: 'lucide:sun' },
  habits: { accent: 'yellow', icon: 'lucide:repeat' },
  travel: { accent: 'cyan', icon: 'lucide:map-pin' },
  food: { accent: 'orange', icon: 'lucide:utensils' },
  motorbiking: { accent: 'pink', icon: 'lucide:bike' },
  organization: { accent: 'purple', icon: 'lucide:folder-kanban' },
  books: { accent: 'green', icon: 'lucide:book-open' },
};

export const tagPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*)?$/;

export function getTag(value: string) {
  if (!tagPattern.test(value)) throw new Error(`Invalid tag "${value}": use root or root/subtag slugs.`);
  const [root, subtag] = value.split('/');
  const { accent, icon } = roots[root] ?? { accent: 'green', icon: 'lucide:tag' };
  return { root, subtag, label: (subtag ?? root).replaceAll('-', ' '), accent, icon };
}

export function tagHref(value: string): string {
  const { root, subtag } = getTag(value);
  return `/tags/${root}${subtag ? `/${subtag}` : ''}`;
}

export function matchesTag(tags: string[], selected: string): boolean {
  const { root, subtag } = getTag(selected);
  return tags.some((tag) => subtag ? tag === selected : getTag(tag).root === root);
}

export function sharedTagRootCount(left: string[], right: string[]): number {
  const rightRoots = new Set(right.map((tag) => getTag(tag).root));
  return new Set(left.map((tag) => getTag(tag).root).filter((root) => rightRoots.has(root))).size;
}

export function countPostTags(posts: Array<{ tags: string[] }>): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const { tags } of posts) {
    const expanded = new Set(tags.flatMap((tag) => {
      const { root, subtag } = getTag(tag);
      return subtag ? [root, tag] : [root];
    }));
    expanded.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1));
  }
  return [...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
}
