import { spendingLabels } from "@/lib/contractSpending";
import { stageLabels, typeLabels } from "@/lib/contractProcess";
import { isFilter } from "@/lib/contractJourney";
import { useSearch } from "wouter";
import { isRoute } from "@/lib/contractRoute";
import { isSignalFilter } from "./signalGuide";

// Keep a single list entry in browser history. The six main filters follow
// the public WebMCP links, the others refine the same view in the browser.
const defaults = {
  q: "",
  segnale: "all",
  modalita: "all",
  fase: "all",
  categoria: "all",
  stato: "all",
  tipo: "all",
  anno: "all",
  pagina: "1",
  ordine: "recenti",
  procedureType: "all",
  minAmount: "",
  maxAmount: "",
  from: "",
  to: "",
  themeId: "all",
  quartiere: "all",
  acquisitionTool: "all",
  lifecycleFilter: "all",
  identifierFilter: "all",
};
type Filter = keyof typeof defaults;

function valueOf(params: URLSearchParams, name: Filter) {
  const value = params.get(name);
  // I collegamenti già condivisi con vista=segnali aprono l'elenco dei contratti segnalati.
  if (name === "segnale" && !value && params.get("vista") === "segnali")
    return "tutti";
  if (!value) return defaults[name];
  switch (name) {
    case "segnale":
      return isSignalFilter(value) ? value : "all";
    case "modalita":
      return isRoute(value) ? value : "all";
    case "categoria":
      return Object.hasOwn(spendingLabels, value) ? value : "all";
    case "stato":
      return Object.hasOwn(stageLabels, value) ? value : "all";
    case "tipo":
      return Object.hasOwn(typeLabels, value) ? value : "all";
    case "fase":
      return isFilter(value) ? value : "all";
    case "anno":
      return /^(?:20\d\d|senza-data)$/.test(value) ? value : "all";
    case "pagina":
      return /^[1-9]\d{0,5}$/.test(value) ? value : "1";
    case "ordine":
      return value === "importo" ||
        value === "lotto" ||
        value === "segnali" ||
        value === "meno-recenti"
        ? value
        : "recenti";
    case "from":
    case "to": {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
      const date = new Date(value);
      return Number.isFinite(date.getTime()) &&
        date.toISOString().startsWith(value)
        ? value
        : "";
    }
    case "minAmount":
    case "maxAmount":
      return /^\d+(\.\d+)?$/.test(value) && Number.isFinite(Number(value))
        ? value
        : "";
    case "themeId":
      return /^\d{1,10}$/.test(value) ? value : "all";
    case "quartiere":
      return ["nicastro", "sambiase", "santeufemia"].includes(value)
        ? value
        : "all";
    case "lifecycleFilter":
      return [
        "complete",
        "needs-review",
        "missing-execution",
        "missing-evaluation",
      ].includes(value)
        ? value
        : "all";
    case "identifierFilter":
      return ["with-cig", "without-cig", "with-cup", "without-cup"].includes(
        value,
      )
        ? value
        : "all";
    default:
      return value.slice(0, 250);
  }
}

export function useContractFilters() {
  const params = new URLSearchParams(useSearch());
  const read = (name: Filter) => valueOf(params, name);
  function update(name?: Filter, value?: string) {
    const url = new URL(window.location.href);
    // Retire the old source selection but retain all other shareable filters.
    url.searchParams.delete("fonte");
    if (name !== "pagina") url.searchParams.delete("pagina");
    if (url.searchParams.get("vista") === "segnali") {
      url.searchParams.delete("vista");
      if (!url.searchParams.has("segnale"))
        url.searchParams.set("segnale", "tutti");
    }
    if (!name) {
      for (const key of Object.keys(defaults)) url.searchParams.delete(key);
    } else if (!value || value === defaults[name]) {
      url.searchParams.delete(name);
    } else {
      url.searchParams.set(name, value);
    }
    window.history.replaceState(window.history.state, "", url);
  }
  return { read, update };
}
