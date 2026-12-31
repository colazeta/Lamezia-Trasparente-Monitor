import { useEffect, useState } from "react";
import type { CivicSearchResult } from "@/lib/civicSearchIndex";

export const MIN_CIVIC_QUERY_LENGTH = 2;

export const CIVIC_RESULT_KIND_LABELS = {
  zona: "Zona",
  memoria: "Memoria lametina",
  poesia: "Poesia dialettale",
  seduta: "Seduta",
  proposta: "Proposta civica",
  dataset: "Dataset",
  organo: "Organo istituzionale",
  persona: "Profilo pubblico",
} satisfies Record<CivicSearchResult["kind"], string>;

type SearchState =
  | { status: "idle" }
  | { status: "loading" | "error"; query: string }
  | { status: "ready"; query: string; results: CivicSearchResult[] };

/** Home and full search share ranking, cancellation and the deferred local index. */
export function useCivicMatches(input: string, limit: number): SearchState {
  const query = input.trim();
  const [state, setState] = useState<SearchState>({ status: "idle" });
  useEffect(() => {
    if (query.length < MIN_CIVIC_QUERY_LENGTH) {
      setState({ status: "idle" });
      return;
    }
    let active = true;
    const timeout = window.setTimeout(() => {
      import("@/lib/civicSearchIndex")
        .then(({ searchCivicIndex }) => {
          if (active)
            setState({
              status: "ready",
              query,
              results: searchCivicIndex(query, limit),
            });
        })
        .catch(() => {
          if (active) setState({ status: "error", query });
        });
    }, 120);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [query, limit]);

  if (query.length < MIN_CIVIC_QUERY_LENGTH) return { status: "idle" };
  if (state.status === "idle" || state.query !== query)
    return { status: "loading", query };
  return state;
}
