// Minimal zustand-like store without external deps
import { useSyncExternalStore } from 'react';

type Listener = () => void;
type Updater<T> = (s: T) => Partial<T>;

export function create<T extends object>(init: (set: (patch: Partial<T> | Updater<T>) => void, get: () => T) => T) {
  let state: T;
  const listeners = new Set<Listener>();
  const set = (patch: Partial<T> | Updater<T>) => {
    const p = typeof patch === 'function' ? (patch as Updater<T>)(state) : patch;
    state = { ...state, ...p };
    listeners.forEach(l => l());
  };
  const get = () => state;
  state = init(set, get);
  const subscribe = (l: Listener) => { listeners.add(l); return () => listeners.delete(l); };
  const getSnapshot = () => state;

  function useStore(): T;
  function useStore<S>(selector: (s: T) => S): S;
  function useStore<S>(selector?: (s: T) => S): any {
    return useSyncExternalStore(subscribe, () => selector ? selector(state) : state, () => selector ? selector(state) : state);
  }
  (useStore as any).getState = get;
  (useStore as any).setState = set;
  return useStore;
}
