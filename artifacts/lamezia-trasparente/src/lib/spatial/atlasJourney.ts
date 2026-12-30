import { readAtlasView, type AtlasCamera } from "./atlasView";

// Keep the return view in this browser history chain. Never take a redirect
// URL from an external link, or push a new entry for each map movement.
export type AtlasJourney = {
  search: string;
  panel: boolean;
  focus: AtlasCamera | null;
  carry: boolean;
};

export function readJourney(
  state: unknown = typeof history === "undefined" ? null : history.state,
): AtlasJourney | null {
  const j = (state as { ltAtlas?: AtlasJourney } | null)?.ltAtlas;
  if (
    !j ||
    typeof j.search !== "string" ||
    typeof j.panel !== "boolean" ||
    typeof j.carry !== "boolean" ||
    !j.search.startsWith("?") ||
    j.search.includes("#")
  )
    return null;
  const p = new URLSearchParams(j.search);
  if (p.get("vista") !== "1" || p.has("tema") || p.has("viewer")) return null;
  if (
    j.focus !== null &&
    (!Array.isArray(j.focus) ||
      !j.focus.every(Number.isFinite) ||
      !readAtlasView("?vistaMappa=" + j.focus.join(",")).camera)
  )
    return null;
  return j;
}

export function territoryHref(j: AtlasJourney) {
  return "/atlante-territoriale" + j.search;
}

export function journeyArea(j: AtlasJourney) {
  const params = new URLSearchParams(j.search);
  const view = readAtlasView(j.search);
  const selected = params.get("luogo");
  const section =
    !selected &&
    view.layers.includes("census-sections") &&
    view.section &&
    /^079160\d{7}$/.test(view.section)
      ? view.section
      : null;
  const place =
    selected ||
    (section
      ? "sez:" + section
      : view.section?.startsWith("zona:")
        ? view.section
        : view.place
          ? "zona:" + view.place
          : null);
  return { section, place };
}

export function journeyTarget(href: string, j: AtlasJourney | null) {
  if (!j) return { href };
  if (href === "/atlante-territoriale")
    return {
      href: territoryHref(j),
      note: "Riprendi la mappa con i tuoi livelli",
    };
  if (!j.carry) return { href };
  const { section, place } = journeyArea(j);
  const note = section
    ? "Sezione ISTAT " + Number(section.slice(6))
    : undefined;
  if (href === "/temi" && place)
    return {
      href: href + "?" + new URLSearchParams({ luogo: place }),
      note: note || "Documenti per il luogo scelto",
    };
  if (href === "/atlante-territoriale?tema=casa" && section)
    return {
      href: href + "&scala=variazioni&livello=sezioni&area=" + section,
      note: note + " · variazioni stimate",
    };
  if (href === "/lamezia-ciclabile" && place?.startsWith("zona:"))
    return {
      href: href + "?vista=accesso&zona=" + place.slice(5),
      note: "Servizi in 15 minuti dalla zona",
    };
  if (href === "/lamezia-ciclabile" && section)
    return {
      href: href + "?vista=accesso&sezione=" + section,
      note: note + " · servizi in 15 minuti",
    };
  if (
    j.focus &&
    (href === "/atlante-territoriale?tema=casa" ||
      href === "/lamezia-ciclabile" ||
      href === "/atlante-territoriale?tema=incidenti")
  )
    return {
      href,
      note: href.endsWith("incidenti")
        ? "Stessa zona · copertura parziale"
        : "Stessa zona della mappa",
    };
  return { href };
}

export function journeyCamera() {
  const j = readJourney();
  return j?.carry ? j.focus : null;
}

// Each static dataset owns one slot, independent of filters. No persisted
// response, pending promise or live API record is shared between views.
export function returnCache<T>(scope: "territory" | "journey" = "territory") {
  let slot: { value: T; expires: number } | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const clear = () => {
    clearTimeout(timer);
    slot = undefined;
  };
  return {
    clear,
    save(value: T) {
      clear();
      const ttl = 5 * 60_000;
      slot = { value, expires: Date.now() + ttl };
      timer = setTimeout(clear, ttl);
    },
    read() {
      if (!slot || Date.now() >= slot.expires || typeof window === "undefined")
        return null;
      const journey = readJourney();
      return journey &&
        (scope === "journey" || journey.search === window.location.search)
        ? slot.value
        : null;
    },
  };
}
