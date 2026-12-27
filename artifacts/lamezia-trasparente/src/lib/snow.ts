import { useSyncExternalStore } from "react";
import { findPlace, normalizePath } from "@/components/layout/navState";
import { isChristmasSeason } from "./christmasSeason";

/**
 * Pagine senza neve: sulle mappe un fiocco sembrerebbe un dato, in «Che tempo
 * fa di solito» un’informazione, accanto alla cronaca una festa fuori posto.
 */
const quietBranches = new Set(["mappe", "legalita"]);

/** Nevica dall’Immacolata all’Epifania compresa, poi smette da sola. */
export function snowsOn(path: string, now = new Date()) {
  if (!isChristmasSeason(now)) return false;
  if (normalizePath(path) === "/stagioni") return false;
  return !quietBranches.has(findPlace(path)?.branch.slug ?? "");
}

const KEY = "lt-neve";
const listeners = new Set<() => void>();

function initial() {
  if (typeof window === "undefined" || !("IntersectionObserver" in window))
    return false;
  try {
    const choice = window.localStorage.getItem(KEY);
    if (choice) return choice === "1";
  } catch {
    // Without storage the choice holds for this visit.
  }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
let falling: boolean | undefined;
const isFalling = () => (falling ??= initial());

export function setSnow(value: boolean) {
  falling = value;
  try {
    window.localStorage.setItem(KEY, value ? "1" : "0");
  } catch {
    // See above.
  }
  for (const listener of listeners) listener();
}

/** Whether the visitor lets it snow. Off by default with reduced motion. */
export function useSnow() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    isFalling,
    () => false,
  );
}
