/** Safe wrappers: storage can throw (private mode, quota, disabled cookies). */
export function readJSON<T>(key: string, fallback: T, store: Storage | undefined = globalThis.localStorage): T {
  try {
    const raw = store?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown, store: Storage | undefined = globalThis.localStorage) {
  try {
    store?.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore — UI keeps working from memory */
  }
}
