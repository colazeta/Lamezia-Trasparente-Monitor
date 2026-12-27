// Medie e valori annuali di 52 settimane fisse, dalla serie climatica del sito.
// Uso: node scripts/build-lamezia-stagioni.mjs [--check]
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const generated = "../artifacts/lamezia-trasparente/src/data/generated/";
const file = (name) => fileURLToPath(new URL(generated + name, import.meta.url));

export const FROM = 1996;
export const TO = 2025;
const round = (n) => Math.round(n * 10) / 10;
const mean = (list) => list.reduce((sum, n) => sum + n, 0) / list.length;

/**
 * Le settimane partono dal 5 gennaio e finiscono il 3 gennaio seguente. Così
 * coprono sempre le stesse date e si possono confrontare fra anni diversi.
 * Restano fuori il 4 gennaio e il 29 febbraio.
 */
export function buildSeasons(daily) {
  const byDate = new Map(daily.map((day) => [day.date, day]));
  const weeks = Array.from({ length: 52 }, (_, week) => {
    const dates = Array.from({ length: 7 }, (_, day) => {
      const date = new Date(Date.UTC(2025, 0, 5 + week * 7 + day));
      return {
        shift: date.getUTCFullYear() - 2025,
        day: date.toISOString().slice(5, 10),
      };
    });
    const years = [];
    for (let year = FROM; year <= TO; year++) {
      const days = dates.map(({ shift, day }) => byDate.get(`${year + shift}-${day}`));
      if (days.some((d) => d?.tMax == null || d.tMin == null || d.precipitation == null))
        throw new Error(`Serie incompleta: ${year}, settimana dal ${dates[0].day}`);
      years.push({
        max: mean(days.map((d) => d.tMax)),
        min: mean(days.map((d) => d.tMin)),
        rain: days.reduce((sum, d) => sum + d.precipitation, 0),
        rainyDays: days.filter((d) => d.precipitation >= 1).length,
      });
    }
    const average = (key) => round(mean(years.map((y) => y[key])));
    return {
      from: dates[0].day,
      to: dates[6].day,
      max: average("max"),
      min: average("min"),
      rain: average("rain"),
      rainyDays: average("rainyDays"),
      years: years.map((y) => [round(y.min), round(y.max), round(y.rain)]),
    };
  });
  return { dataset: "lamezia-climate-daily", from: FROM, to: TO, weeks };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { daily } = JSON.parse(readFileSync(file("lameziaClimateDaily.json"), "utf8"));
  const output = JSON.stringify(buildSeasons(daily)) + "\n";
  const target = file("lameziaStagioni.json");
  if (!process.argv.includes("--check")) writeFileSync(target, output);
  else if (readFileSync(target, "utf8") !== output) {
    console.error("lameziaStagioni.json non corrisponde alla serie climatica.");
    process.exit(1);
  }
}
