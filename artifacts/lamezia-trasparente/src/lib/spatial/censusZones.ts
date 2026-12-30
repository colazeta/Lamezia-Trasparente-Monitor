import type {
  AtlanteFeature,
  AtlantePosition,
} from "@/data/atlanteTerritoriale";
import { contornoZona } from "@/lib/zonaInPunto";
import { zonaDiSezione, zoneCitta, type ZonaCitta } from "@/lib/zoneCitta";

/** L’unità della mappa censuaria: le zone del catalogo o le sezioni ISTAT. */
export type CensusUnit = "zone" | "sezioni";
export const zonePrefix = "zona:";

const idOf = (f: AtlanteFeature) =>
  String(f.properties?.sezione_censimento_id ?? "");
/** La zona di una sezione o di un’area già sommata. */
export function zoneOfFeature(f: AtlanteFeature): ZonaCitta | undefined {
  const id = idOf(f);
  return id.startsWith(zonePrefix)
    ? zoneCitta.find((z) => zonePrefix + z.id === id)
    : /^079160\d{7}$/.test(id)
      ? zonaDiSezione(id)
      : undefined;
}

// I rapporti non si sommano: si rifanno sulle somme, come nelle sezioni.
const ratios: Record<string, [string, string, number]> = {
  residenti_per_kmq: ["p1", "superficie_kmq", 1],
  quota_0_14: ["popolazione_0_14", "p1", 100],
  quota_65_piu: ["popolazione_65_piu", "p1", 100],
  quota_stranieri: ["stranieri_totale", "p1", 100],
  quota_titoli_terziari: ["titoli_terziari", "popolazione_9_piu", 100],
  occupati_15_64_per_100_residenti: ["occupati_15_64", "p1", 100],
  residenti_per_famiglia: ["p1", "famiglie_totale", 1],
  famiglie_per_100_residenti: ["famiglie_totale", "p1", 100],
  abitazioni_per_100_famiglie: ["abitazioni_totali", "famiglie_totale", 100],
  auto_per_100_residenti: ["automobili_totale", "p1", 100],
};

type Counts = Record<string, number>;
function sum(rows: Array<Record<string, unknown> | undefined>): Counts {
  const total: Counts = {};
  for (const row of rows)
    for (const [key, value] of Object.entries(row ?? {}))
      if (typeof value === "number" && !Object.hasOwn(ratios, key))
        total[key] = (total[key] ?? 0) + value;
  return total;
}

/** Le zone come aree della mappa: conteggi sommati, rapporti ricalcolati. */
export function censusZones(sections: AtlanteFeature[]): AtlanteFeature[] {
  return zoneCitta.flatMap((zone) => {
    const members = sections.filter((f) => zoneOfFeature(f) === zone);
    if (!members.length) return [];
    const matched = members.filter(
      (f) => f.properties?.matched_istat_2023_variables === true,
    );
    const now = sum(matched.map((f) => f.properties?.indicators_istat_2023));
    const indicators: Record<string, number | null> = { ...now };
    // La superficie è quella della zona intera, anche dove il dato manca.
    now.superficie_kmq = zone.km2;
    for (const [key, [top, bottom, scale]] of Object.entries(ratios))
      indicators[key] =
        now[top] !== undefined && now[bottom] > 0
          ? Math.round((1e4 * scale * now[top]) / now[bottom]) / 1e4
          : null;
    const before = members.filter(
      (f) => f.properties?.matched_istat_2021_variables === true,
    );
    return [
      {
        type: "Feature" as const,
        properties: {
          sezione_censimento_id: zonePrefix + zone.id,
          nome_area: zone.nome,
          sezioni: members.length,
          matched_istat_2023_variables: matched.length > 0,
          indicators_istat_2023: indicators,
          matched_istat_2021_variables: before.length > 0,
          indicators_istat_2021: sum(
            before.map((f) => f.properties?.indicators_istat_2021),
          ),
        },
        geometry: {
          type: "MultiPolygon" as const,
          coordinates: contornoZona(zone.id).map((rings) =>
            rings.map((ring) => {
              const line = ring.map(([lat, lon]): AtlantePosition => [lon, lat]);
              return [...line, line[0]];
            }),
          ),
        },
      },
    ];
  });
}
