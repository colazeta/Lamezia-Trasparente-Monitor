import { CIVIC_PUBLIC_SNAPSHOT_API } from "@workspace/publication-standardisation/canonical-public";

export const searchStates = [
  "results",
  "empty_collection",
  "no_matches",
  "page_out_of_range",
] as const;

const collections = {
  documents: {
    reference: CIVIC_PUBLIC_SNAPSHOT_API,
    scope:
      "La ricerca riguarda gli atti consultabili in questo indice. L’edizione dell’Albo e delle delibere è consultabile separatamente.",
  },
  contracts: {
    reference: "https://lamezia-trasparente.pages.dev/contratti",
    scope:
      "La ricerca riguarda i contratti consultabili in questo indice. Le schede ricavate dagli atti nel portale hanno una copertura distinta.",
  },
} as const;

const guidance = {
  results: "Il totale riguarda solo questa ricerca.",
  empty_collection:
    "L’indice non restituisce record pubblici. Per verificare le attività del Comune consultare anche la raccolta indicata.",
  no_matches:
    "Nessun risultato per questi filtri. Ripetere la ricerca senza filtri per verificare la copertura dell’indice.",
  page_out_of_range:
    "Pagina fuori intervallo. Ripartire dalla prima pagina con gli stessi filtri.",
} as const;

// Work from the public result only. Never count records withheld by a projection.
export function publicSearchCoverage(
  collection: keyof typeof collections,
  filtered: boolean,
  {
    page,
    total,
    totalPages,
  }: { page: number; total: number; totalPages: number },
) {
  const state =
    total === 0
      ? filtered
        ? "no_matches"
        : "empty_collection"
      : page > totalPages
        ? "page_out_of_range"
        : "results";
  return {
    collection,
    state,
    filtered,
    ...collections[collection],
    guidance: guidance[state],
  } as const;
}
