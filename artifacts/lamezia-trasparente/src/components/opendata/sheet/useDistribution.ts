import { useEffect, useState } from "react";
import { OPEN_DATA_DATASET_REGISTRY } from "@/data/openDataDatasetRegistry";
import { resolveOpenDataDistributionUrl } from "@/data/openDataPrimaryDownload";

export type Loaded<T> = { state: "loading" } | { state: "error" } | { state: "ready"; data: T };

/** Il grafico nasce dallo stesso file che si scarica. */
export function useDistribution<T>(id: string, read: (payload: unknown) => T | null): Loaded<T> {
  const [result, setResult] = useState<Loaded<T>>({ state: "loading" });
  useEffect(() => {
    const url = OPEN_DATA_DATASET_REGISTRY.find((entry) => entry.id === id)?.distributions?.[0]?.url;
    const request = new AbortController();
    const settle = (next: Loaded<T>) => { if (!request.signal.aborted) setResult(next); };
    if (!url) settle({ state: "error" });
    else {
      void fetch(resolveOpenDataDistributionUrl(url), { signal: request.signal })
        .then((response) => {
          if (!response.ok) throw new Error("distribution unavailable");
          return response.json() as Promise<unknown>;
        })
        .then((payload) => {
          const data = read(payload);
          settle(data === null ? { state: "error" } : { state: "ready", data });
        })
        .catch(() => settle({ state: "error" }));
    }
    return () => request.abort();
  }, [id, read]);
  return result;
}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
export const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);
export const number = (value: unknown) =>
  (typeof value === "number" && Number.isFinite(value) ? value : null);
