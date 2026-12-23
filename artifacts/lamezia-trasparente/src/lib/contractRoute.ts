import type { ContractReference, ContractReferences } from "./contractIndex";
import {
  getJourney,
  isCancelled,
  type Journey,
  type Journeys,
} from "./contractJourney";

// Dal confronto più ristretto al più aperto. L'ordine è anche quello della barra.
export const routes = {
  diretto: {
    label: "Affidamento diretto",
    text: "Il Comune sceglie l’impresa, senza gara.",
  },
  accordo: {
    label: "Accordo già aggiudicato",
    text: "Il Comune ordina da un accordo quadro o da una convenzione, come Consip.",
  },
  inviti: {
    label: "Gara a inviti",
    text: "Partecipano le imprese invitate.",
  },
  gara: {
    label: "Gara con bando",
    text: "Può farsi avanti ogni impresa con i requisiti.",
  },
  altro: {
    label: "Altre modalità",
    text: "Società in house, partenariati e procedure che ANAC non precisa.",
  },
} as const;
export type Route = keyof typeof routes;
export const routeKeys = Object.keys(routes) as Route[];
export const isRoute = (value: string): value is Route =>
  Object.hasOwn(routes, value);

export function contractRoute(
  journey?: Pick<Journey, "method" | "localMethod"> | null,
  ref?: Pick<ContractReference, "procedure" | "frameworkCig"> | null,
): Route | undefined {
  const method = journey?.localMethod ?? journey?.method ?? ref?.procedure;
  if (ref?.frameworkCig || /\badesione\b/i.test(method ?? "")) return "accordo";
  if (!method) return;
  if (/in house/i.test(method)) return "altro";
  if (/^affidamento diretto/i.test(method)) return "diretto";
  if (/negoziata (?:senza|per affidamenti sotto)/i.test(method)) return "inviti";
  if (/aperta|ristretta|previa pubblicazione|competitiva|dialogo/i.test(method))
    return "gara";
  return "altro";
}

// La stessa regola per le quote e per il filtro dell'elenco: i contratti annullati non hanno modalità.
export function routeOf(
  contract: { id: number; cig?: string | null },
  refs?: ContractReferences,
  journeys?: Journeys,
) {
  const journey = getJourney(contract, journeys);
  const ref = contract.cig ? refs?.[contract.cig] : undefined;
  if (!journey || !ref || ref.cancelled || isCancelled(journey)) return;
  return contractRoute(journey, ref);
}

// Il valore è quello del lotto a base di gara: è noto quasi per tutti i contratti,
// l'importo aggiudicato no.
export function routeShares(
  contracts: { id: number; cig?: string | null }[],
  refs: ContractReferences,
  journeys: Journeys,
) {
  const groups = Object.fromEntries(
    routeKeys.map((key) => [key, { count: 0, cents: 0 }]),
  ) as Record<Route, { count: number; cents: number }>;
  const seen = new Set<string>();
  let missing = 0;
  for (const contract of contracts) {
    const route = routeOf(contract, refs, journeys);
    if (!route || seen.has(contract.cig!)) continue;
    seen.add(contract.cig!);
    groups[route].count++;
    const { tender } = refs[contract.cig!];
    if (tender && tender > 0) groups[route].cents += Math.round(tender * 100);
    else missing++;
  }
  const cents = routeKeys.reduce((sum, key) => sum + groups[key].cents, 0);
  return {
    count: seen.size,
    value: cents / 100,
    missing,
    groups: routeKeys
      .map((key) => ({
        key,
        count: groups[key].count,
        value: groups[key].cents / 100,
        countShare: seen.size ? groups[key].count / seen.size : 0,
        valueShare: cents ? groups[key].cents / cents : 0,
      }))
      .filter(({ count }) => count > 0),
  };
}
