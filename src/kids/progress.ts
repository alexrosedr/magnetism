import { useSyncExternalStore } from 'react'

/**
 * Tracks which "Try it!" tasks a child has really done. Levels call `emit(level, key)` when the user
 * does something; each task is complete once its condition on the collected keys is met.
 */
const KEY = 'magnetism.progress.v1'
const done = new Map<string, Set<string>>()
const listeners = new Set<() => void>()
let version = 0

try {
  const raw = localStorage.getItem(KEY)
  if (raw) for (const [lvl, keys] of Object.entries(JSON.parse(raw) as Record<string, string[]>)) done.set(lvl, new Set(keys))
} catch {
  /* storage unavailable */
}

function persist() {
  try {
    const o: Record<string, string[]> = {}
    done.forEach((v, k) => (o[k] = [...v]))
    localStorage.setItem(KEY, JSON.stringify(o))
  } catch {
    /* ignore */
  }
}

export function emit(level: string, key: string) {
  let set = done.get(level)
  if (!set) done.set(level, (set = new Set()))
  if (set.has(key)) return
  set.add(key)
  version++
  persist()
  listeners.forEach((l) => l())
}

const has = (s: Set<string>, ...keys: string[]) => keys.every((k) => s.has(k))

/** One condition per "Try it!" item, in the same order as the texts in content.ts. */
const TASKS: Record<string, ((s: Set<string>) => boolean)[]> = {
  magnet: [(s) => has(s, 'rotate'), (s) => has(s, 'filings'), (s) => has(s, 'xray'), (s) => has(s, 'horseshoe')],
  domains: [(s) => has(s, 'cool'), (s) => has(s, 'hot'), (s) => has(s, 'hyst')],
  wall: [(s) => has(s, 'field'), (s) => has(s, 'pinned'), (s) => has(s, 'kbig', 'abig')],
  lattice: [(s) => has(s, 'hot'), (s) => has(s, 'antiferro'), (s) => has(s, 'paraField')],
  atom: [(s) => [...s].filter((k) => k.startsWith('el:')).length >= 3, (s) => has(s, 'replay'), (s) => has(s, 'molecule')],
  spin: [(s) => has(s, 'B'), (s) => has(s, 'classical'), (s) => has(s, 'restart')],
}

export function useTaskStatus(level: string): boolean[] {
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    () => version,
    () => 0,
  )
  const set = done.get(level) ?? new Set<string>()
  return (TASKS[level] ?? []).map((f) => f(set))
}
