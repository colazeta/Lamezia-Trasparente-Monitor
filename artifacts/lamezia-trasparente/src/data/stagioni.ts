import dataset from "./generated/lameziaStagioni.json";

export type Mode = "neve" | "freddo" | "pioggia" | "caldo";

/** Minima media, massima media e millimetri di pioggia di una settimana. */
export type YearValues = readonly [min: number, max: number, rain: number];

export interface Week {
  /** Mese e giorno, per esempio "12-21". */
  from: string;
  to: string;
  max: number;
  min: number;
  rain: number;
  rainyDays: number;
  years: readonly YearValues[];
}

export const FIRST_YEAR = dataset.from;
export const LAST_YEAR = dataset.to;
export const weeks = dataset.weeks as unknown as readonly Week[];

/** Stazione dell’aeroporto, WMO 16362. Il 2000 e il 2005 non hanno dati. */
export const snow = {
  observedYears: 26,
  daysInAllMonths: 23,
  /** Tutti i giorni di neve di dicembre. Degli altri mesi si conosce solo il totale. */
  december: ["2010-12-15", "2010-12-17", "2012-12-05"],
} as const;

/** D’inverno la neve, poi ciò che in quella settimana si sente di più. */
export function modeOf(week: Week): Mode {
  const month = week.to.slice(0, 2);
  if (month === "12" || month === "01" || month === "02") return "neve";
  if (week.min < 9) return "freddo";
  return week.max >= 22 ? "caldo" : "pioggia";
}

/** `null` quando per quelle date non si conoscono i singoli giorni. */
export function snowDaysIn(week: Week): number | null {
  if (!week.from.startsWith("12") || !week.to.startsWith("12")) return null;
  return snow.december.filter((date) => {
    const day = date.slice(5);
    return day >= week.from && day <= week.to;
  }).length;
}

const civilDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Rome",
  month: "2-digit",
  day: "2-digit",
});

/** La settimana che contiene oggi, con il calendario italiano. */
export function weekIndexAt(now: Date) {
  const day = civilDay.format(now);
  const last = weeks.length - 1;
  if (day >= weeks[last].from || day <= weeks[last].to) return last;
  return Math.max(0, weeks.findLastIndex((week) => week.from <= day));
}

const MONTHS =
  "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split(
    " ",
  );
export function weekLabel({ from, to }: Week) {
  const [month, day] = from.split("-").map(Number);
  const [lastMonth, lastDay] = to.split("-").map(Number);
  return month === lastMonth
    ? `${day}–${lastDay} ${MONTHS[month - 1]}`
    : `${day} ${MONTHS[month - 1]} – ${lastDay} ${MONTHS[lastMonth - 1]}`;
}

/** Vero dal tramonto all’alba di Lamezia (38,96° N, 16,31° E), nel giorno indicato. */
export function isDark(week: Week, now: Date) {
  const [month, day] = week.from.split("-").map(Number);
  const dayOfYear =
    (Date.UTC(2025, month - 1, day + 3) - Date.UTC(2025, 0, 0)) / 864e5;
  const turn = (2 * Math.PI * (dayOfYear - 81)) / 364;
  const equation =
    (9.87 * Math.sin(2 * turn) - 7.53 * Math.cos(turn) - 1.5 * Math.sin(turn)) / 60;
  const tilt = -0.4091 * Math.cos((2 * Math.PI * (dayOfYear + 10)) / 365);
  const latitude = 0.68;
  const half =
    (Math.acos(
      (-0.01454 - Math.sin(latitude) * Math.sin(tilt)) /
        (Math.cos(latitude) * Math.cos(tilt)),
    ) *
      12) /
    Math.PI;
  const noon = 12 - 16.31 / 15 - equation;
  const hour = now.getUTCHours() + now.getUTCMinutes() / 60;
  return hour < noon - half || hour > noon + half;
}

export const memories = [
  {
    date: "2010-12-17",
    text: "Città bianca al risveglio, altri fiocchi in mattinata.",
    url: "https://www.lametino.it/ultimora/lamezia-la-citta-si-risveglia-con-la-neve-temperature-ancora-rigide.html",
  },
  {
    date: "2019-02-23",
    text: "Una spolverata rapida, mentre in Sila la neve cade abbondante.",
    url: "https://www.lametino.it/Ultimora/torna-la-neve-in-calabria-ancora-freddo-e-venti-forti.html",
  },
  {
    date: "2024-12-23",
    text: "Reventino appena imbiancato, pioggia in città.",
    url: "https://www.lametino.it/ultimora/natale-sotto-la-neve-in-calabria-primi-fiocchi-anche-sul-reventino.html",
  },
] as const;

export const SNOW_SOURCE_URL = "https://en.tutiempo.net/climate/ws-163620.html";
export const CHECKED = "2026-12-24";
