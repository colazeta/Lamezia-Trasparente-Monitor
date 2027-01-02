import { readFileSync } from "node:fs";
import path from "node:path";
import { LAMEZIA_AIR_TRAFFIC_DATA } from "./src/data/lameziaAirTraffic";
import type { DatasetPreview } from "./src/components/opendata/DatasetVisual";

// Only the short series reach the catalogue. The full datasets stay in lazy
// detail views and in the files used for downloads.
function buildPreviews(): Record<string, DatasetPreview> {
  const read = (file: string) =>
    JSON.parse(readFileSync(path.resolve(import.meta.dirname, file), "utf8"));
  const generated = (file: string) => read(`src/data/generated/${file}.json`);
  const count = (value: number | null) =>
    value == null ? "n.d." : value.toLocaleString("it-IT", { useGrouping: "always" });
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
  const monthLabel = (month: string) =>
    new Date(month + "-01T00:00:00Z").toLocaleDateString("it-IT", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });

  const climate = generated("lameziaClimateDaily");
  const days: { date: string; anomalyTMean: number | null }[] =
    climate.daily.slice(-30);
  const anomaly = days.at(-1)?.anomalyTMean;
  const traffic = LAMEZIA_AIR_TRAFFIC_DATA.monthly.slice(-12);
  const donor = read("src/data/donazioneMidollo2025.json");
  const calabria = donor.regions.find((row: { name: string }) => row.name === "Calabria");
  const tourism = read("src/data/lameziaTouristStays2025.json");
  const residents: {
    year: number;
    residents: number;
    observationStatus: string;
  }[] = generated("lameziaIstatResidentsReference").observations;
  const households = read(
    "../api-server/src/data/lameziaHouseholdComposition2023.json",
  );
  const families: string[] = generated("lameziaFamiliesChildren")
    .family_children_rows.trim()
    .split("\n");
  const childrenCounts = families.map((row) => Number(row.split("|")[2]));
  const foreign = generated("lameziaForeignResidentsAgeSex");
  const ageRows: string[][] = foreign.age_rows
    .trim()
    .split("\n")
    .map((row: string) => row.split("|"))
    .filter(
      ([year]: string[]) =>
        Number(year) === Number(foreign.metadata.latest_year),
    );
  const ages = ageRows.map((row) => Number(row[4]));
  const sections: { properties: { matched_istat_2023_variables?: boolean } }[] =
    read(
      "../../data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
    ).features;
  const matched = sections.filter(
    (row) => row.properties.matched_istat_2023_variables === true,
  ).length;
  const projects: { mission: string }[] = read(
    "../../data/public/canonical/civic-snapshot.json",
  ).pnrr.projects;
  const missions = [...new Set(projects.map((row) => row.mission))].sort();
  const assets: { status: string }[] = read(
    "../../data/curated/territorio/beni_confiscati_lamezia_pilot.json",
  ).records;
  const reused = assets.filter((row) => row.status === "riutilizzato").length;
  return {
    "ibmdr-donazione-midollo-2025": {
      value: count(calabria.recruitment_index),
      unit: "nuovi iscritti per 10.000 giovani · Calabria",
      axis: "Calabria / Italia (2025)",
      points: [["Calabria", calabria.recruitment_index], ["Italia", donor.national.recruitment_index]],
    },
    "lamezia-climate-daily": {
      value:
        anomaly == null
          ? "n.d."
          : anomaly.toLocaleString("it-IT", {
              signDisplay: "exceptZero",
              minimumFractionDigits: 1,
            }) + " °C",
      unit: `scarto dell’ultimo giorno dalla media ${climate.metadata.baseline_period}`,
      axis: `Grafico: ultimi ${days.length} giorni`,
      points: days.map((day) => [day.date, day.anomalyTMean]),
    },
    "lamezia-air-traffic-monthly": {
      value: count(traffic.at(-1)?.passengers.total ?? null),
      unit: "passeggeri nell’ultimo mese",
      axis: `Ultimi ${traffic.length} mesi`,
      points: traffic.map((row) => [
        monthLabel(row.month),
        row.passengers.total,
      ]),
    },
    "lamezia-tourist-stays-2025": {
      value: count(tourism.totals.nights),
      unit: "pernottamenti",
      axis: "Gennaio – dicembre",
      points: tourism.months.map((row: { period: string; nights: number }) => [
        monthLabel(row.period),
        row.nights,
      ]),
    },
    "lamezia-demographic-trend": {
      kind: "line",
      value: count(residents.at(-1)?.residents ?? null),
      unit: `residenti${residents.at(-1)?.observationStatus === "e" ? " stimati" : ""} al 1° gennaio ${residents.at(-1)?.year}`,
      axis: `${residents[0].year} – ${residents.at(-1)?.year}`,
      points: residents.map((row) => [String(row.year), row.residents]),
    },
    "lamezia-household-composition-2023": {
      value: count(households.totalHouseholds),
      unit: "famiglie",
      axis: "Da 1 a 6+ persone",
      points: households.byComponents.map(
        (row: { key: string; households: number }) => [row.key, row.households],
      ),
    },
    "lamezia-families-children": {
      value: count(sum(childrenCounts)),
      unit: "famiglie con figli",
      axis: "Da 1 a 6+ figli",
      points: families.map((row, i) => [row.split("|")[0], childrenCounts[i]]),
    },
    "lamezia-foreign-residents-age-sex": {
      value: count(sum(ages)),
      unit: `residenti stranieri · Comune ${foreign.metadata.latest_year}`,
      axis: "Da 0 a 90+ anni",
      points: ageRows.map((row, i) => [row[1], ages[i]]),
    },
    "istat-census-sections-lamezia-2023": {
      kind: "ratio",
      value: `${matched} / ${sections.length}`,
      unit: "sezioni con indicatori",
      axis: "Copertura ISTAT",
      points: [
        ["Con indicatori", matched],
        ["Totale", sections.length],
      ],
    },
    "lamezia-pnrr-projects": {
      value: count(projects.length),
      unit: "progetti",
      axis: missions.map((m) => m.split(" - ")[0]).join(" · "),
      points: missions.map((m) => [
        m.split(" - ")[0],
        projects.filter((row) => row.mission === m).length,
      ]),
    },
    "beni-confiscati-lamezia-documentati": {
      kind: "ratio",
      value: `${reused} / ${assets.length}`,
      unit: "siti in riuso",
      axis: "Solo il campione",
      points: [
        ["In riuso", reused],
        ["Campione", assets.length],
      ],
    },
  };
}

// Only the four aggregate fields enter the public source register bundle.
export function buildFuelDailyEvidence() {
  const snapshot = JSON.parse(readFileSync(path.resolve(import.meta.dirname,"src/data/carburanti/oggi.json"),"utf8")) as {
    date: string; stations: number; groups: Record<string,{rows:{id:string}[]}>;
  };
  const rows = Object.values(snapshot.groups).flatMap(group=>group.rows);
  return {date:snapshot.date,stations:snapshot.stations,observations:rows.length,observedStations:new Set(rows.map(row=>row.id)).size};
}

export function openDataPreviews() {
  return {
    name: "open-data-previews",
    config() {
      return {
        define: { __OPEN_DATA_PREVIEWS__: JSON.stringify(buildPreviews()), __MIMIT_DAILY_EVIDENCE__: JSON.stringify(buildFuelDailyEvidence()) },
      };
    },
  };
}
