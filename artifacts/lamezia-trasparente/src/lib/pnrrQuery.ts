import { useSearchParams } from "wouter";
import { topics } from "./pnrrTopics";

type Options = { missions: string[]; statuses: string[]; years: string[] };
type Field =
  | "q"
  | "tema"
  | "anno"
  | "vista"
  | "spesa"
  | "ordine"
  | "importo"
  | "mission"
  | "status"
  | "cup"
  | "atti"
  | "verifica";
const fields: Field[] = [
  "q",
  "tema",
  "anno",
  "vista",
  "spesa",
  "ordine",
  "importo",
  "mission",
  "status",
  "cup",
  "atti",
  "verifica",
];
const yesNo = ["yes", "no"] as const;

export function usePnrrQuery(options: Options) {
  const [params, setParams] = useSearchParams();
  function pick<T extends string>(
    key: Field,
    allowed: readonly T[],
  ): T | "all" {
    const value = params.get(key);
    return allowed.find((v) => v === value) ?? "all";
  }
  function change(patch: Partial<Record<Field, string>>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (
        !value ||
        (key !== "q" && value === "all") ||
        (key === "vista" && value === "progetti") ||
        (key === "ordine" && value === "original")
      )
        next.delete(key);
      else next.set(key, value);
    }
    setParams(next, { replace: true });
  }
  function reset() {
    const next = new URLSearchParams(params);
    for (const key of fields) if (key !== "vista") next.delete(key);
    setParams(next, { replace: true });
  }
  const mission = params.get("mission");
  const order = pick("ordine", [
    "amount",
    "awards",
    "contracts",
    "paid",
  ] as const);
  const section = pick("vista", ["liquidazioni", "pagamenti"] as const);
  return {
    year: section === "liquidazioni" ? pick("anno", options.years) : "all",
    search: params.get("q")?.slice(0, 200) ?? "",
    amountFilter: pick("importo", [
      "under-100k",
      "100k-500k",
      "500k-1m",
      "over-1m",
    ] as const),
    missionFilter:
      options.missions.find(
        (m) =>
          m === mission ||
          (/^M\d+$/.test(mission ?? "") && m.startsWith(mission + " - ")),
      ) ?? "all",
    statusFilter: pick("status", options.statuses),
    actsFilter: pick("atti", yesNo),
    cupFilter: pick("cup", yesNo),
    staleFilter: pick("verifica", yesNo),
    topic: pick("tema", Object.keys(topics)),
    financeFilter:
      section === "liquidazioni"
        ? "all"
        : pick("spesa", [
            "contracts",
            "liquidation",
            "comune",
            "regione",
            "missing",
          ]),
    view: section === "all" ? "progetti" : section,
    order: order === "all" || section === "liquidazioni" ? "original" : order,
    change,
    reset,
  };
}
