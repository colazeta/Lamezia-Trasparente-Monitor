import articles from "./reports.json";
import segments from "./segments.json";
import streets from "./streets.json";
import hours from "./hours.json";
import municipality from "./municipality.json";
import coverage from "./coverage.json";
import { zonaInPunto, zoneLungo } from "../../../lib/zonaInPunto";
import { nomiZone, zoneCitta, type ZonaCitta } from "../../../lib/zoneCitta";

export { hours, municipality, coverage };
export const outcomes: Record<string, string> = {
  M: "Mortale",
  F: "Con feriti",
  D: "Senza feriti",
  U: "Esito incerto",
};
export const outlets: Record<string, string> = {
  "www.lametino.it": "Il Lametino",
  "www.lameziaterme.it": "LameziaTerme.it",
  "cityonelamezia.it": "City One",
};
export const reports = articles
  .slice()
  .sort(
    (a, b) =>
      b.month.localeCompare(a.month) || a.place.localeCompare(b.place, "it"),
  );
export const locations = new Map(streets.map((entry) => [entry.place, entry]));
const known = new Map<string, ZonaCitta[]>();
/** Le zone del catalogo in cui cade una via, un incrocio o un chilometro. */
export function zonesOf(place: string): ZonaCitta[] {
  const saved = known.get(place);
  if (saved) return saved;
  const geo = locations.get(place);
  const point = geo?.point.length ? zonaInPunto(geo.point) : undefined;
  const zones = point
    ? [point]
    : geo
      ? zoneLungo(geo.lines)
      : zoneCitta.filter((z) => z.nome === place);
  known.set(place, zones);
  return zones;
}
export const inZone = (place: string, zone: string) =>
  !zone || zonesOf(place).some((z) => z.id === zone);
export const asOf = "18 dicembre 2026";

export type Source = {
  name: string;
  url: string;
  scope: string;
  reason: string;
  reuse: string;
  status:
    | "mappable"
    | "aggregate-only"
    | "metadata-only"
    | "not-reusable"
    | "not-found"
    | "needs-review";
};
export const states: Record<Source["status"], string> = {
  mappable: "In mappa",
  "aggregate-only": "Solo aggregati",
  "metadata-only": "Solo metadati",
  "not-reusable": "Non riutilizzabile",
  "not-found": "Archivio non trovato",
  "needs-review": "Da verificare",
};
export const sources = {
  news: {
    name: "Cronaca locale",
    url: "https://www.lametino.it/sitemap.xml",
    scope:
      "Il Lametino, LameziaTerme.it e City One · HTML, 2023–2026 · mese, strada o incrocio",
    reuse:
      "Testi e foto riservati alle testate. Solo fatti sintetici e collegamenti.",
    reason:
      "Spoglio parziale. Le notizie privilegiano gli episodi gravi. Più articoli sullo stesso evento valgono un caso.",
    status: "mappable",
  },
  aci: {
    name: "ACI · Localizzazione degli incidenti",
    url: "https://aci.gov.it/attivita-e-progetti/studi-e-ricerche/open-data/",
    scope:
      "Statistiche ACI–ISTAT · ODS e servizio LIS, 2023–2025 · anno e chilometro, A2, SS 18 e SS 280",
    reuse: "Statistiche ACI, CC BY 4.0. Elaborazioni di Lumera.",
    reason:
      "Solo incidenti verbalizzati con lesioni. Esclusi cinque tratti a cavallo del confine e le tratte senza geometria verificabile.",
    status: "mappable",
  },
  time: {
    name: "ACI · Fasce orarie",
    url: "https://www.aci.it/mobilita/incidenti-stradali/",
    scope: "LIS · JSON, 2024–2025 · strada, anno e fascia oraria",
    reuse: "Statistiche ACI, CC BY 4.0. Solo conteggi derivati.",
    reason:
      "Copertura incompleta. Le coordinate dei singoli eventi e i dati identificativi non sono pubblicati.",
    status: "aggregate-only",
  },
  istat: {
    name: "ISTAT · Calabria",
    url: "https://www.istat.it/comunicato-territoriale/incidenti-stradali-a-livello-regionale-anno-2025/",
    scope:
      "Tavole 17 e 18 · XLSX, 2023–2025 · comune e ambito stradale, annuale",
    reuse: "ISTAT, CC BY 4.0. Elaborazione comunale.",
    reason:
      "Nessun dettaglio per via. Il totale urbano non si può ripartire fra le strade in base alle notizie.",
    status: "aggregate-only",
  },
  municipality: {
    name: "Comune · Portale open data",
    url: "https://opendata.comune.lamezia-terme.cz.it/",
    scope: "Catalogo comunale · periodo e formato dei sinistri non disponibili",
    reuse: "Nessun estratto riutilizzato.",
    reason:
      "Non individuato un registro aperto con strada ed esito, inclusi i soli danni materiali.",
    status: "not-found",
  },
  police: {
    name: "Polizia locale",
    url: "https://comune.lamezia-terme.cz.it/it/unita_organizzative/settore-vigilanza-e-sicurezza-urbana",
    scope:
      "Scheda del settore · copertura, formato e periodicità dei verbali non disponibili",
    reuse: "Disponibilità di dati anonimi e licenza da verificare.",
    reason:
      "Il riferimento all’ufficio non permette di localizzare i sinistri.",
    status: "metadata-only",
  },
  osm: {
    name: "© contributori OpenStreetMap",
    url: "https://www.openstreetmap.org/copyright",
    scope: "Estratto comunale OSM · PBF, 17 dicembre 2026 · strade e incroci",
    reuse: "ODbL 1.0, tracciati semplificati da Lumera.",
    reason:
      "Riferimento cartografico. Le linee e i nodi non sono posizioni di impatto.",
    status: "mappable",
  },
  borders: {
    name: "ISTAT tramite Openpolis",
    url: "https://github.com/openpolis/geojson-italy",
    scope: "Confine comunale 079160 · GeoJSON, 1° gennaio 2026",
    reuse: "CC BY 4.0.",
    reason:
      "Usato per delimitare l’area di studio, senza ricostruire confini storici.",
    status: "metadata-only",
  },
} satisfies Record<string, Source>;

export function canMap(source: Source, base: Source = sources.osm) {
  return [source, base].every(
    (s) =>
      s.status === "mappable" &&
      s.scope.trim() &&
      s.reuse.trim() &&
      s.reason.trim() &&
      s.url.startsWith("https://"),
  );
}

export const caution =
  "I conteggi indicano frequenze osservate. Senza volumi di traffico e copertura uniforme non misurano il rischio di percorrere una strada.";
export function outcome(code: string) {
  return outcomes[code] ?? outcomes.U;
}
export function locate(place: string) {
  const geo = locations.get(place);
  if (!geo) return "Solo elenco";
  if (geo.point.length) return "Incrocio";
  return place.includes(" · km ") ? "Tratto" : "Strada";
}

type Totals = { count: number; fatal: number; deaths: number; injured: number };
export function sum(rows: Totals[]): Totals {
  const result = { count: 0, fatal: 0, deaths: 0, injured: 0 };
  for (const row of rows) {
    result.count += row.count;
    result.fatal += row.fatal;
    result.deaths += row.deaths;
    result.injured += row.injured;
  }
  return result;
}
export type Area = { place: string; count: number; fatal: number };
export function order<T extends Area>(items: T[]) {
  return items.sort(
    (a, b) =>
      b.count - a.count ||
      b.fatal - a.fatal ||
      a.place.localeCompare(b.place, "it", { numeric: true }),
  );
}

export function areas(rows: typeof reports) {
  const groups = new Map<string, Area>();
  for (const { place, outcome } of rows) {
    const row = groups.get(place) ?? { place, count: 0, fatal: 0 };
    row.count++;
    row.fatal += Number(outcome === "M");
    groups.set(place, row);
  }
  return order([...groups.values()]);
}

export function matches(text: string, term: string) {
  const clean = (s: string) =>
    s
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const words = clean(text);
  return clean(term)
    .split(" ")
    .every((part) => words.includes(part));
}

export function selectReports(year: string, result: string, query: string) {
  return reports.filter(
    (r) =>
      (!year || r.month.startsWith(year)) &&
      (!result || r.outcome === result) &&
      (r.id === query || matches(r.place + " " + r.kind + " " + nomiZone(zonesOf(r.place)), query)),
  );
}

export function selectSegments(year: string, result: string, query: string) {
  return order(
    segments
      .map((row) => {
        const totals = sum(
          row.series.filter((item) => !year || item.year === Number(year)),
        );
        const place = row.road + " · km " + row.km + "–" + (row.km + 1);
        // A fatal crash may have survivors with injuries. Only event counts
        // are separable by severity at this granularity.
        const count =
          result === "M"
            ? totals.fatal
            : result === "F"
              ? totals.count - totals.fatal
              : totals.count;
        return {
          place,
          count,
          code: row.code,
          deaths: result === "F" ? 0 : totals.deaths,
          injured: totals.injured,
          fatal: result === "F" ? 0 : totals.fatal,
        };
      })
      .filter(
        (item) =>
          (!result || item.count > 0) &&
          matches(
            item.place.split("–")[0],
            query.replace(/(\d)\s*[–-]\s*\d+$/, "$1"),
          ),
      ),
  );
}

export function csv(rows: Array<(string | number)[]>) {
  return (
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map(
            (cell) =>
              '"' +
              String(cell)
                .replace(/^[\s]*[=+\-@]/, (v) => "'" + v)
                .replaceAll('"', '""') +
              '"',
          )
          .join(";"),
      )
      .join("\r\n")
  );
}
