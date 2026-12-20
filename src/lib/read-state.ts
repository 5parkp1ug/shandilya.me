import { readStateSchema, type ReadState } from './schemas';

export const READ_STATE_KEY = 'shandilya_read_state_v1';
export const READ_EVENT = 'READ';
export const UPDATED_EVENT = 'UPDATED';

export type ReadFilter = 'All' | 'Read' | 'Unread';

function browserStorage(): Storage | undefined {
  return typeof window === 'undefined' ? undefined : window.localStorage;
}

export function getReadState(storage = browserStorage()): ReadState {
  if (!storage) return {};
  const serialized = storage.getItem(READ_STATE_KEY);
  if (!serialized) return {};
  return readStateSchema.parse(JSON.parse(serialized));
}

export function isRead(slug: string, state = getReadState()): boolean {
  return Object.hasOwn(state, slug);
}

function saveReadState(state: ReadState, storage = browserStorage()): void {
  if (!storage) return;
  storage.setItem(READ_STATE_KEY, JSON.stringify(state));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(UPDATED_EVENT, { detail: state }));
  }
}

export function markAsRead(
  slug: string,
  seenRevision?: string,
  storage = browserStorage(),
): ReadState {
  if (!storage) return {};
  const state = getReadState(storage);
  state[slug] = {
    readAt: new Date().toISOString(),
    ...(seenRevision ? { seenRevision } : {}),
  };
  saveReadState(state, storage);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(READ_EVENT, { detail: { slug } }));
  }
  return state;
}

export function markAsUnread(slug: string, storage = browserStorage()): ReadState {
  const state = getReadState(storage);
  delete state[slug];
  saveReadState(state, storage);
  return state;
}

export function filterByReadState<T extends { slug: string }>(
  entries: T[],
  filter: ReadFilter,
  state = getReadState(),
): T[] {
  if (filter === 'All') return entries;
  return entries.filter((entry) => isRead(entry.slug, state) === (filter === 'Read'));
}
