import { periods, traceHref, type Sight } from "@/data/tracce";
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

const fold = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/['’]/g, " ");

export function selectHistory(
  phase: string,
  settlements: boolean,
  query: string,
) {
  const words = fold(query.trim()).split(/\s+/).filter(Boolean);
  return historyRows.filter(({ period, sight, place }) => {
    if (phase && phase !== period.id) return false;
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
      ].join(" "),
    );
    return words.every((w) => haystack.includes(w));
  });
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
        !place
          ? "senza punto"
          : place.approximate
            ? "zona indicativa"
            : "riferimento moderno",
        s.site?.kind ?? "",
        s.site?.confidence ?? "",
        !s.site ? "" : s.site.settlement ? "sì" : "no",
        s.title,
        s.text,
        href,
        s.sources.map((x) => x.label).join(" | "),
        s.sources.map((x) => x.url).join(" | "),
      ]),
    ]
      .map((row) => row.map(field).join(";"))
      .join("\r\n") +
    "\r\n"
  );
}
