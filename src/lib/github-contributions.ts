export type ContributionLevel = 0 | 1 | 2 | 3 | 4;
export type ContributionMatrix = ContributionLevel[][];

const DAY = 86_400_000;
const levels: Record<string, ContributionLevel> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

function firstDay(now: Date): Date {
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  return new Date(day.getTime() - (day.getUTCDay() + 51 * 7) * DAY);
}

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function fallbackContributions(username: string, now = new Date()): ContributionMatrix {
  let seed = 2166136261;
  for (const char of username.toLowerCase()) {
    seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
  }
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  return Array.from({ length: 52 }, (_, week) => {
    const quiet = week % 17 === 0 || week % 17 === 1;
    return Array.from({ length: 7 }, (_, day): ContributionLevel => {
      const value = random() + (day === 0 || day === 6 ? -0.18 : 0) + (quiet ? -0.25 : 0);
      if (week === 51 && day > now.getUTCDay()) return 0;
      return value < 0.42 ? 0 : value < 0.68 ? 1 : value < 0.84 ? 2 : value < 0.95 ? 3 : 4;
    });
  });
}

function matrixFromDays(days: Map<string, ContributionLevel>, now: Date): ContributionMatrix {
  const start = firstDay(now).getTime();
  const today = dateKey(now);
  return Array.from({ length: 52 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const date = dateKey(new Date(start + (week * 7 + day) * DAY));
      if (date > today) return 0;
      const level = days.get(date);
      if (level === undefined) throw new Error('Incomplete contribution calendar.');
      return level;
    }),
  );
}

async function fetchCalendar(username: string, token: string | undefined, now: Date): Promise<ContributionMatrix> {
  const signal = AbortSignal.timeout(6000);
  const days = new Map<string, ContributionLevel>();
  if (token) {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{weeks{contributionDays{date contributionLevel}}}}}}',
        variables: { login: username, from: firstDay(now).toISOString(), to: now.toISOString() },
      }),
      signal,
    });
    if (!response.ok) throw new Error('GitHub calendar request failed.');
    const result: unknown = await response.json();
    const data = result as { data?: { user?: { contributionsCollection?: { contributionCalendar?: { weeks?: Array<{ contributionDays?: Array<{ date?: string; contributionLevel?: string }> }> } } } } };
    const weeks = data.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
    if (!Array.isArray(weeks)) throw new Error('Invalid GitHub calendar response.');
    for (const week of weeks) {
      for (const day of week.contributionDays ?? []) {
        if (typeof day.date === 'string' && day.contributionLevel && levels[day.contributionLevel] !== undefined) {
          days.set(day.date, levels[day.contributionLevel]);
        }
      }
    }
  } else {
    const response = await fetch(`https://github.com/users/${encodeURIComponent(username)}/contributions`, { signal });
    if (!response.ok) throw new Error('GitHub calendar request failed.');
    const html = await response.text();
    for (const cell of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
      const date = cell[0].match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
      const level = cell[0].match(/\bdata-level="([0-4])"/)?.[1];
      if (date && level !== undefined) days.set(date, Number(level) as ContributionLevel);
    }
  }
  return matrixFromDays(days, now);
}

export async function getContributions(username: string, token?: string, now = new Date()): Promise<{ matrix: ContributionMatrix; source: 'github' | 'sample' }> {
  try {
    return { matrix: await fetchCalendar(username, token, now), source: 'github' };
  } catch {
    console.warn('GitHub contributions unavailable; using a deterministic sample calendar.');
    return { matrix: fallbackContributions(username, now), source: 'sample' };
  }
}
