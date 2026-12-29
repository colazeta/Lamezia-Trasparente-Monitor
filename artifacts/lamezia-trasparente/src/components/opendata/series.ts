import residents from "@/data/generated/lameziaIstatResidentsReference.json";
import structure from "@/data/generated/lameziaIstatPopulationStructureReference.json";
import tourism from "@/data/lameziaTouristStays2025.json";
import donors from "@/data/donazioneMidollo2025.json";
import { LAMEZIA_AIR_TRAFFIC_DATA as traffic } from "@/data/lameziaAirTraffic";
import {
  LAMEZIA_FOREIGN_RESIDENTS_LATEST_RECORDS as foreigners,
  LAMEZIA_FOREIGN_RESIDENTS_LATEST_YEAR as foreignYear,
} from "@/data/lameziaForeignResidents";
import type { DatasetPreview } from "./DatasetVisual";

declare const __OPEN_DATA_PREVIEWS__: Record<string, DatasetPreview>;
export const pop = "lamezia-demographic-trend",
  air = "lamezia-air-traffic-monthly",
  weather = "lamezia-climate-daily",
  fuel = "carburanti",
  census = "istat-census-sections-lamezia-2023",
  marrow = "ibmdr-donazione-midollo-2025";
export const topics = [
  pop,
  air,
  weather,
  "lamezia-tourist-stays-2025",
  fuel,
  "lamezia-household-composition-2023",
  "lamezia-families-children",
  "lamezia-foreign-residents-age-sex",
  census,
  marrow,
  "lamezia-pnrr-projects",
  "beni-confiscati-lamezia-documentati",
];
export type Value = number | null | undefined;
export type Point = { label: string; values: Value[]; previous?: Value[] };
export type Series = {
  source: string;
  fields: string[];
  rows: Point[];
  note: string;
  category?: boolean;
  projects?: Map<string, { title: string; cup: string | null; amount: Value; paid: Value; funded: Value }[]>;
};
export const ages = structure;
export const fmt = (n: Value) =>
  n == null
    ? "n.d."
    : n.toLocaleString("it-IT", { maximumFractionDigits: 4, useGrouping: "always" });
export const sign = (n: number) => (n > 0 ? "+" : "") + fmt(+n.toFixed(2));
export const rate = (v: Value, b: Value) =>
  v == null || !b ? "n.d." : sign(+((v / b - 1) * 100).toFixed(1)) + "%";
export const share = (v: Value, b: Value) =>
  v == null || !b ? "n.d." : fmt(+((100 * v) / b).toFixed(1)) + "%";
export const dateLabel = (s: string) =>
  /^\d{4}-\d\d(-\d\d)?$/.test(s)
    ? new Date(
        s.slice(0, 10) + (s.length === 7 ? "-01" : "") + "T12:00Z",
      ).toLocaleDateString("it-IT", {
        month: "short",
        year: "numeric",
        day: s.length === 10 ? "numeric" : undefined,
        timeZone: "UTC",
      })
    : s;
const flights = traffic.monthly.map((r) => ({
  label: r.month,
  values: [
    r.passengers.total,
    r.passengers.national,
    r.passengers.international,
    r.passengers.direct_transits,
    r.movements.total,
    r.cargo_tons.total,
  ],
}));
const past = new Map(flights.map((r) => [r.label, r.values]));
export const residentsSeries: Series = {
  source: "ISTAT",
  note: "Residenti al 1° gennaio. Le disaggregazioni hanno date di riferimento proprie.",
  fields: ["Residenti"],
  rows: residents.observations.map((r) => ({
    label: String(r.year),
    values: [r.residents],
  })),
};
export async function getSeries(id: string): Promise<Series> {
  if (id === pop) return residentsSeries;
  if (id === air)
    return {
      source: traffic.metadata.source,
      fields: [
        "Passeggeri",
        "Nazionali",
        "Internazionali",
        "Transiti diretti",
        "Movimenti",
        "Merci (t)",
      ],
      note: "Arrivi e partenze. Confronto con lo stesso mese dell’anno precedente. Le barre distinguono nazionali e internazionali.",
      rows: flights.map((r) => ({
        ...r,
        previous: past.get(Number(r.label.slice(0, 4)) - 1 + r.label.slice(4)),
      })),
    };
  if (id === weather) {
    const { LAMEZIA_CLIMATE_DATA } = await import("@/data/lameziaClimate");
    return {
      source: "Open-Meteo",
      fields: [
        "Media °C",
        "Minima °C",
        "Massima °C",
        "Normale °C",
        "Anomalia °C",
        "Pioggia mm",
      ],
      note: "Dati su griglia. Normale 1991–2020. I valori recenti possono provenire da Forecast.",
      rows: LAMEZIA_CLIMATE_DATA.daily.map((d) => ({
        label: d.date,
        values: [
          d.tMean,
          d.tMin,
          d.tMax,
          d.normalTMean,
          d.anomalyTMean,
          d.precipitation,
        ],
      })),
    };
  }
  if (id === fuel) {
    const { read, median } = await import("@/pages/Fuel");
    const response = await fetch("/fuel/index.json", { cache: "no-cache" });
    if (!response.ok) throw Error("fuel");
    const files: string[] = await response.json();
    const year = files.at(-1)!.slice(0, 4);
    const parts = await Promise.all(
      files.filter((f) => f.startsWith(year) && !f.endsWith("api")).map(read),
    );
    const days = new Map(parts.flatMap((p) => Object.entries(p)));
    return {
      source: "MIMIT",
      fields: [
        "Mediana €/l",
        "Minimo €/l",
        "Massimo €/l",
        "Impianti",
        "Mediana CZ €/l",
        "Mediana Calabria €/l",
      ],
      note: "Benzina self alle 8. Altri prodotti, mappa e serie per impianto nella scheda.",
      rows: [...days.keys()].sort().map((label) => {
        const g = days.get(label)?.["Benzina self"],
          r = g?.[2];
        return {
          label,
          values: r?.length
            ? [median(r), r[0]![5], r.at(-1)![5], r.length, g?.[0], g?.[1]]
            : [],
        };
      }),
    };
  }
  if (id === "lamezia-tourist-stays-2025")
    return {
      source: "ISTAT",
      fields: ["Pernottamenti", "Arrivi", "Permanenza media (notti)", "Quota pernottamenti annui (%)"],
      note: "Gli arrivi contano registrazioni anche ripetute. Le presenze corrispondono alle notti.",
      rows: tourism.months.map((r) => ({
        label: r.period,
        values: [r.nights, r.arrivals, r.arrivals ? r.nights / r.arrivals : null, tourism.totals.nights ? 100 * r.nights / tourism.totals.nights : null],
      })),
    };
  if (id === "lamezia-foreign-residents-age-sex")
    return {
      category: true,
      source: "Comune · " + foreignYear,
      fields: ["Residenti stranieri", "Maschi", "Femmine"],
      note: "Classi di età dei residenti stranieri. La cittadinanza è distinta dal luogo di nascita.",
      rows: foreigners.map((r) => ({
        label: r.age_class,
        values: [r.total, r.male, r.female],
      })),
    };
  if (id === marrow)
    return {
      category: true,
      source: "IBMDR · " + donors.year,
      fields: ["Reclutamento", "Donazione"],
      note: "Indicatori regionali e nazionali. Nessuna stima comunale.",
      rows: [...donors.regions, { ...donors.national, name: "Italia" }].map(
        (r) => ({
          label: r.name,
          values: [r.recruitment_index, r.donation_index],
        }),
      ),
    };
  if (id === census) {
    const { withPublicBasePath } = await import("@/lib/publicBasePath");
    const response = await fetch(
      withPublicBasePath(`/ricerca/${id}/data.json`),
    );
    if (!response.ok) throw Error("sections");
    const sections: Record<string, number | string | null>[] =
      await response.json();
    return {
      source: "ISTAT · confini 2021",
      fields: ["Residenti", "Famiglie", "Abitazioni"],
      note: "Sezioni di censimento, non quartieri. Confronto 2023 e 2021 solo per le sezioni con valori in entrambi gli anni.",
      category: true,
      rows: sections.map((row) => {
        const values = (year: string) =>
          ["residenti", "famiglie", "abitazioni"].map((k) => {
            const n = row[k + "_" + year];
            return typeof n === "number" ? n : null;
          });
        return {
          label: String(row.sezione_censimento_id),
          values: values("2023"),
          previous: values("2021"),
        };
      }),
    };
  }
  if (id === "lamezia-pnrr-projects") {
    const [{ LAMEZIA_PNRR_STATIC_DATA }, { matchPayments, paymentData }] = await Promise.all([
      import("@/data/lameziaPnrr"), import("@/lib/pnrrPayments"),
    ]);
    const all = LAMEZIA_PNRR_STATIC_DATA.projects.map((p, i) => ({ ...p, key: p.source_id + ":" + i }));
    const payments = matchPayments(all);
    const projects: NonNullable<Series["projects"]> = new Map();
    for (const p of all) {
      const label = p.mission?.trim() || "Missione non indicata";
      const group = projects.get(label) ?? [];
      const record = payments.get(p.key);
      group.push({ title: p.title, cup: p.cup, amount: p.amount_eur,
        paid: record?.paidPnrr, funded: record?.fundedPnrr });
      projects.set(label, group);
    }
    const total = (ns: Value[]) => ns.some(n => n != null)
      ? ns.reduce<number>((s,n) => s + Math.round((n ?? 0) * 100), 0) / 100 : null;
    return {
      category: true, projects,
      source: "Comune · Italia Domani " + paymentData.referenceDate,
      fields: ["Progetti", "Importi comunali noti (€)", "Pagamenti confrontabili (€)", "Finanziamenti confrontabili (€)", "Avanzamento (%)", "CUP confrontabili"],
      note: "Avanzamento sui soli CUP univoci con pagamenti e finanziamento PNRR positivo. Importi comunali separati.",
      rows: [...projects].map(([label, group]) => {
        const pairs = group.filter(p => p.paid != null && (p.funded ?? 0) > 0);
        const paid = total(pairs.map(p => p.paid)), funded = total(pairs.map(p => p.funded));
        return { label, values: [group.length, total(group.map(p => p.amount)), paid, funded,
          funded && paid != null ? 100 * paid / funded : null, pairs.length] };
      }),
    };
  }
  const p = __OPEN_DATA_PREVIEWS__[id];
  if (!p) throw Error(id);
  const [source, unit, note] = (
    {
      "lamezia-household-composition-2023": [
        "ISTAT · 2023",
        "Famiglie",
        "Numero di componenti. 6+ comprende le famiglie di sei o più persone.",
      ],
      "lamezia-families-children": [
        "Comune",
        "Famiglie",
        "Numero di figli. Anno non dichiarato. Escluse le famiglie senza figli.",
      ],
      "beni-confiscati-lamezia-documentati": [
        "ANBSC · Comune",
        "Siti",
        "Solo siti documentati nel campione pilota. Il totale comunale può essere diverso.",
      ],
    } as Record<string, [string, string, string]>
  )[id]!;
  return {
    category: true,
    fields: [unit],
    source,
    note,
    rows: p.points.map(([label, n]) => ({ label, values: [n] })),
  };
}
