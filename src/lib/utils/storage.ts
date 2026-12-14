import { storeConfig } from '@/config/store';

/** Namespaced storage key, e.g. storageKey('branch') -> "sf.branch". */
export function storageKey(name: string): string {
  return `${storeConfig.storagePrefix}.${name}`;
}

/** sessionStorage JSON helpers that never throw (storage may be blocked). */
export const sessionJson = {
  get<T>(key: string): T | null {
    try {
      const raw = sessionStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  set(key: string, value: unknown) {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  },
};
