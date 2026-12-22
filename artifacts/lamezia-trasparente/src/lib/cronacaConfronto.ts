import type { Episodio } from "./cronaca";

const giornoMese = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

// Below this many cards a percentage would only magnify one or two episodes.
export const minimoPercentuale = 10;

/** Cards from 1 January to the same day in the archive's latest year and in the one before. */
export function allaStessaData(items: Episodio[], fino: string) {
  const anno = Number(fino.slice(0, 4));
  const limite = fino.slice(5, 10);
  const conta = (a: number) =>
    items.filter(({ temporal: { start, end = start } }) =>
      // An interval counts once it is over, and only when it sits inside the year.
      [start, end].every((g) => g.startsWith(a + "-")) && end.slice(5) <= limite,
    ).length;
  return { anno, prima: conta(anno - 1), ora: conta(anno) };
}
export type Confronto = ReturnType<typeof allaStessaData>;

export const finoAl = (fino: string) => giornoMese.format(new Date(fino.slice(0, 10)));

const segno = (n: number) => (n > 0 ? "+" : "−") + Math.abs(n);
export function variazione({ prima, ora }: Confronto) {
  const n = ora - prima;
  return {
    differenza: n ? segno(n) : "=",
    percentuale:
      n && prima >= minimoPercentuale
        ? (n > 0 ? "+" : "−") + Math.round((100 * Math.abs(n)) / prima) + "%"
        : "",
  };
}
