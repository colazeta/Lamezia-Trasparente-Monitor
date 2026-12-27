import type { NewsItem } from "@/data/novita";

/** Un tratto colorato del grafo, da una riga all’altra. */
export interface Lane {
  branch: string;
  /** Prima riga del tratto, contando dall’alto. */
  top: number;
  /** Ultima riga. Sotto, il tratto si unisce al tronco. */
  bottom: number;
  /** Posto da sinistra: 1 è il più vicino al tronco. */
  column: number;
  upcoming: boolean;
}

/** Due novità dello stesso ramo stanno su una linea se le separano pochi giorni. */
const SAME_LINE_DAYS = 2;

const dayNumber = (on: string) => Date.parse(on + "T00:00:00Z") / 864e5;

/**
 * Dispone i rami senza sovrapposizioni. Le righe si contano così: prima quelle
 * in arrivo, poi la riga «Online», poi quelle già uscite.
 *
 * Una proposta parte dal giorno in cui è stata aperta: più la linea è lunga,
 * più aspetta. Ciò che riguarda tutto il sito, una volta uscito, sta sul tronco.
 */
export function newsLanes(
  upcoming: readonly Pick<NewsItem, "on" | "branch">[],
  released: readonly Pick<NewsItem, "on" | "branch">[],
): Lane[] {
  const now = upcoming.length;
  const taken: [top: number, bottom: number][][] = [];
  const place = (top: number, bottom: number, from = 1) => {
    let column = from;
    while (taken[column]?.some(([a, b]) => top <= b && bottom >= a)) column++;
    (taken[column] ??= []).push([top, bottom]);
    return column;
  };

  let previous = 0;
  const waiting = upcoming.map(({ on, branch }, top): Lane => {
    const newer = released.filter((item) => item.on >= on).length;
    previous = place(top, now + newer, previous + 1);
    return {
      branch,
      top,
      bottom: now + newer,
      column: previous,
      upcoming: true,
    };
  });

  const runs: Omit<Lane, "column">[] = [];
  const latest = new Map<string, Omit<Lane, "column">>();
  released.forEach(({ on, branch }, index) => {
    if (branch === "sito") return;
    const row = now + 1 + index;
    const run = latest.get(branch);
    const above = run && released[run.bottom - now - 1];
    if (run && above && dayNumber(above.on) - dayNumber(on) <= SAME_LINE_DAYS) {
      run.bottom = row;
      return;
    }
    const next = { branch, top: row, bottom: row, upcoming: false };
    latest.set(branch, next);
    runs.push(next);
  });

  // I tratti brevi stanno accanto al tronco, così quelli lunghi li aggirano.
  const lines = runs
    .sort((a, b) => a.bottom - a.top - (b.bottom - b.top) || a.top - b.top)
    .map((run): Lane => ({ ...run, column: place(run.top, run.bottom) }));
  return [...waiting, ...lines];
}
