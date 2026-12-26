import { periods, traceHref, type PlainTheme, type Sight } from "@/data/tracce";
import { places, type HistoricPlace } from "@/data/tracceLuoghi";

function evidence(
  period: (typeof periods)[number],
  sight: Sight,
  anchor = sight.id,
) {
  const place: HistoricPlace | undefined = sight.place
    ? places[sight.place]
    : undefined;
  return { period, sight, place, href: traceHref(anchor) };
}

// One row per testimony, including names. A word alone cannot locate a site.
export const historyRows = periods.flatMap((p) => [
  ...p.sights.map((s) => evidence(p, s)),
  ...(p.names?.items ?? []).map((n) =>
    evidence(
      p,
      {
        id: "nome-" + p.id + "-" + n.place,
        title: n.name,
        text: "Interpretazione proposta per il nome: " + n.meaning,
        place: n.place,
        sources: [p.names!.source],
      },
      p.id,
    ),
  ),
]);
export type HistoryRow = (typeof historyRows)[number];

export const medievalPeriods = ["bizantini", "normanni"];

export function comparisons(id: string) {
  const links = historyRows.find((r) => r.sight.id === id)?.sight.compare;
  return historyRows.filter(
    ({ sight }) => sight.compare?.includes(id) || links?.includes(sight.id),
  );
}

const fold = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/['’]/g, " ");

export function selectHistory(
  phase: string,
  settlements: boolean,
  query: string,
  plain?: PlainTheme | "Tutti" | "medioevo",
) {
  const words = fold(query.trim()).split(/\s+/).filter(Boolean);
  return historyRows.filter(({ period, sight, place }) => {
    if (phase && phase !== period.id) return false;
    if (plain === "medioevo") {
      if (!medievalPeriods.includes(period.id)) return false;
    } else if (
      plain &&
      (!sight.plain || (plain !== "Tutti" && sight.plain !== plain))
    )
      return false;
    if (settlements && !sight.site?.settlement) return false;
    if (!words.length) return true;
    const haystack = fold(
      [
        place?.name,
        sight.title,
        sight.site?.name,
        sight.site?.kind,
        sight.site?.dating,
        sight.site?.confidence,
        period.name,
        sight.plain,
        plain ? sight.text : "",
      ].join(" "),
    );
    return words.every((w) => haystack.includes(w));
  });
}

function precision(place?: HistoricPlace) {
  return !place
    ? "senza punto"
    : place.approximate
      ? "zona indicativa"
      : "riferimento moderno";
}

function field(value: string) {
  const safe = /^\s*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function historyCsv(rows: HistoryRow[]) {
  const header = [
    "id_testimonianza",
    "periodo",
    "datazione",
    "id_luogo",
    "luogo",
    "id_atlante",
    "localizzazione",
    "tipo",
    "interpretazione",
    "insediamento",
    "titolo",
    "testo",
    "percorso",
    "fonti",
    "url_fonti",
    "tema_piana",
    "id_confronti",
  ];
  return (
    "\uFEFF" +
    [
      header,
      ...rows.map(({ period, sight: s, place, href }) => [
        s.id,
        period.name,
        s.site?.dating ?? "",
        s.place ?? s.site?.id ?? "",
        place?.name ?? s.site?.name ?? "",
        place?.atlas ?? "",
        precision(place),
        s.site?.kind ?? "",
        s.site?.confidence ?? "",
        !s.site ? "" : s.site.settlement ? "sì" : "no",
        s.title,
        s.text,
        href,
        s.sources.map((x) => x.label).join(" | "),
        s.sources.map((x) => x.url).join(" | "),
        s.plain ?? "",
        comparisons(s.id)
          .map((r) => r.sight.id)
          .join(" | "),
      ]),
    ]
      .map((row) => row.map(field).join(";"))
      .join("\r\n") +
    "\r\n"
  );
}

// RFC 7946: one feature per testimony. Keep unlocated evidence even when
// an interpretation mentions a modern landmark with known coordinates.
export function historyGeoJson(rows: HistoryRow[]) {
  return {
    type: "FeatureCollection",
    attribution:
      "Riferimenti moderni. © OpenStreetMap contributors (ODbL 1.0, https://www.openstreetmap.org/copyright), ISTAT 2021 e Catalogo generale dei beni culturali.",
    features: rows.map(({ sight: s, place, period, href }) => ({
      type: "Feature",
      id: s.id,
      geometry: place
        ? { type: "Point", coordinates: [place.at[1], place.at[0]] }
        : null,
      properties: {
        id_testimonianza: s.id,
        titolo: s.title,
        testo: s.text,
        periodo: period.name,
        tema_piana: s.plain ?? null,
        id_confronti: comparisons(s.id)
          .map((r) => r.sight.id)
          .join(" | "),
        datazione: s.site?.dating ?? null,
        tipo: s.site?.kind ?? null,
        interpretazione: s.site?.confidence ?? null,
        insediamento: s.site?.settlement ?? null,
        id_luogo: s.place ?? s.site?.id ?? null,
        luogo: place?.name ?? s.site?.name ?? null,
        id_atlante: place?.atlas ?? null,
        localizzazione: precision(place),
        osm: place?.osm ? "https://www.openstreetmap.org/" + place.osm : null,
        percorso: href,
        fonti: s.sources.map((x) => x.label).join(" | "),
        url_fonti: s.sources.map((x) => x.url).join(" | "),
      },
    })),
  };
}
