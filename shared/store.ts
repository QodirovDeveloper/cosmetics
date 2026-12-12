import { useSyncExternalStore } from 'react'

/** A tiny global value that components can read with `use()` and anything can change with `set()`. */
export function createStore<T>(initial: T) {
  let value = initial
  const listeners = new Set<() => void>()
  const get = () => value
  const set = (next: T) => {
    value = next
    listeners.forEach(fn => fn())
  }
  const subscribe = (fn: () => void) => {
    listeners.add(fn)
    return () => { listeners.delete(fn) }
  }
  const use = () => useSyncExternalStore(subscribe, get)
  return { get, set, use }
}
