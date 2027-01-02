import type { Feed } from "./model";

const sourceName: Readonly<Record<string, string>> = {
  FCI: "Meteosat-12",
  N: "Suomi NPP",
  N20: "NOAA-20",
  N21: "NOAA-21",
  LICA: "vento",
  NO2: "NO₂",
  CO: "CO",
  O3: "O₃",
  PM10: "PM₁₀",
  "PM2.5": "PM₂,₅",
};

/** The problem list reports checks, while missing counts report Meteosat scans. */
export function partialAcquisitionMessage(problems: readonly string[], missing: number) {
  const sources = [...new Set(problems.map(code => Object.hasOwn(sourceName, code)
    ? sourceName[code] : "fonte non identificata"))];
  if (!sources.length && !missing) return null;
  const detail = [
    sources.length ? "Verifica non riuscita: " + sources.join(", ") + "." : "",
    missing > 0 ? (missing === 1 ? "1 ciclo Meteosat da recuperare." : `${missing} cicli Meteosat da recuperare.`) : "",
  ].filter(Boolean);
  return ["Acquisizione parziale.", ...detail, "I dati già acquisiti restano visibili."].join(" ");
}

// A check timestamp is not a measurement timestamp. For an hourly value t
// denotes the start; for a daily value we conservatively use the end of the
// stated UTC date (not a fabricated measurement hour). This may undercount
// older daily values by the local offset, but cannot flag a still-recent day.
const HOUR = 60 * 60 * 1000;
export function airObservationAgeCount(feed: Pick<Feed, "air" | "airChecked">): number | null {
  const checked = feed.airChecked ? Date.parse(feed.airChecked) : NaN;
  if (!Number.isFinite(checked) || !feed.air.length) return null;
  let earlier = 0;
  for (const { t, name } of feed.air) {
    const daily = name === "PM10" || name === "PM2.5";
    if (daily !== /^\d{4}-\d{2}-\d{2}$/.test(t)) return null;
    const start = Date.parse(t);
    if (!Number.isFinite(start) || start > checked) return null;
    const end = start + (daily ? 24 : 1) * HOUR;
    if (checked - end > 24 * HOUR) earlier++;
  }
  return earlier;
}
