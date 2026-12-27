import { useSyncExternalStore } from "react";

/**
 * I preferiti restano nel browser di chi legge: solo codici, mai i testi, che
 * arrivano ogni volta dalle raccolte corrette. `v.` parola, `t.` testo o detto,
 * `p.` poesia, `l.` leggenda.
 */
export type FavoriteKey = `${"v" | "t" | "p" | "l"}.${string}`;

export const FAVORITES_KEY = "lt-preferiti-v1";
const LIMIT = 500;
const listeners = new Set<() => void>();
const none: readonly FavoriteKey[] = [];
let list: readonly FavoriteKey[] | undefined;

const isKey = (value: unknown): value is FavoriteKey =>
  typeof value === "string" && /^[vtpl]\.[a-z0-9-]{1,80}$/.test(value);

function read(): readonly FavoriteKey[] {
  try {
    const stored: unknown = JSON.parse(
      window.localStorage.getItem(FAVORITES_KEY) ?? "[]",
    );
    if (!Array.isArray(stored)) return none;
    return [...new Set(stored.filter(isKey))].slice(0, LIMIT);
  } catch {
    return none;
  }
}

const current = () => (list ??= read());

function reload(event: StorageEvent) {
  if (event.key !== null && event.key !== FAVORITES_KEY) return;
  list = undefined;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  if (!listeners.size) {
    // Another tab may have changed the list while nobody was listening.
    list = undefined;
    window.addEventListener("storage", reload);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", reload);
  };
}

/** False when the browser refuses to keep the list after this visit. */
function write(next: readonly FavoriteKey[]) {
  list = next;
  let kept = true;
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  } catch {
    kept = false;
  }
  for (const listener of listeners) listener();
  return kept;
}

/** Newest first. */
export const useFavorites = () =>
  useSyncExternalStore(subscribe, current, () => none);

export function addFavorites(keys: readonly FavoriteKey[]) {
  const before = read();
  return write([...new Set([...keys, ...before])].slice(0, LIMIT));
}

export function removeFavorite(key: FavoriteKey) {
  return write(read().filter((item) => item !== key));
}

/** A list as an address: `/preferiti?elenco=v.cantu_t.trottole`. */
export const sharedPath = (keys: readonly FavoriteKey[]) =>
  "/preferiti?elenco=" + keys.join("_");

export const readShared = (search: string) =>
  (new URLSearchParams(search).get("elenco") ?? "").split("_").filter(isKey);
