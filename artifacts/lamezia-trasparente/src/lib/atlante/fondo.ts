import fondo from "@/components/atlas/roads/context.json";
import { inMetri } from "./proiezione";
import type { Forma } from "./spalma";

/**
 * Il fondo della mappa: lo stesso per l’Atlante e per Tracce. Sta fuori dalla
 * pagina dell’Atlante perché Tracce lo apra senza caricare le statistiche.
 */
/** Centro in metri e metri per pixel. La stessa vista passa dall’anteprima alla pagina intera. */
export type Vista = { x: number; y: number; mpp: number };

const [[sud, ovest], [nord, est]] = fondo.bounds as [[number, number], [number, number]];
const [fx0, fy0] = inMetri(nord, ovest);
const [fx1, fy1] = inMetri(sud, est);
/** Il disegno di mare, verde, abitato e strade, e il suo riquadro in metri. */
export const FONDO = { dati: fondo, x0: fx0, y0: fy0, x1: fx1, y1: fy1 };
/** Metri per pixel, dal più vicino al più lontano. */
export const FINO = 1.2, LARGO = 110;
const NOMI: [string, number, number, number][] = [
  ["Nicastro", 38.978, 16.3194, 1], ["Sambiase", 38.969, 16.2805, 1], ["Sant’Eufemia", 38.9195, 16.254, 1],
  ["Aeroporto", 38.906, 16.243, 2], ["San Pietro Lametino", 38.87, 16.278, 2], ["Marinella", 38.927, 16.218, 2],
  ["Gabella", 38.984, 16.274, 3], ["Zangarona", 38.97, 16.348, 2], ["Fronti", 38.984, 16.349, 3],
  ["Caronte", 38.965, 16.253, 3], ["Ospedale", 38.9583, 16.3003, 3], ["Area industriale", 38.862, 16.243, 2],
];
export const nomi = NOMI.map(([nome, lat, lon, grado]) => ({ nome, grado, punto: inMetri(lat, lon) }));
const TOKEN = [
  "mare", "terra", "verde", "abitato", "acqua", "strada", "via", "confine", "fuori", "testo", "alone", "scelta", "traccia", "vuoto",
] as const;
type Colori = Record<(typeof TOKEN)[number], string> & { rampa: string[]; divergente: string[]; altra: (nome: string) => string };

export function leggiColori(el: Element): Colori {
  const css = getComputedStyle(el);
  const v = (nome: string) => css.getPropertyValue("--au-" + nome).trim() || "gray";
  return {
    ...(Object.fromEntries(TOKEN.map((t) => [t, v(t)])) as Record<(typeof TOKEN)[number], string>),
    rampa: [1, 2, 3, 4, 5, 6].map((i) => v("r" + i)),
    divergente: [1, 2, 3, 4, 5].map((i) => v("d" + i)),
    altra: v,
  };
}

export const sentiero = (forma: Forma) => {
  const p = new Path2D();
  const segui = (t: readonly number[], chiuso: boolean) => {
    for (let i = 0; i < t.length; i += 2) (i ? p.lineTo : p.moveTo).call(p, t[i], t[i + 1]);
    if (chiuso) p.closePath();
  };
  for (const anelli of forma.poligoni ?? []) for (const a of anelli) segui(a, true);
  for (const l of forma.linee ?? []) segui(l, false);
  return p;
};
const sentieri = new WeakMap<Forma, Path2D>();
export const via = (f: Forma) => {
  if (!sentieri.has(f)) sentieri.set(f, sentiero(f));
  return sentieri.get(f)!;
};

export function inquadra([x0, y0, x1, y1]: readonly number[], l: number, h: number, margine = 0.08): Vista {
  const mpp = Math.max((x1 - x0) / l, (y1 - y0) / h) * (1 + margine * 2);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, mpp: Math.min(LARGO, Math.max(FINO, mpp)) };
}
/** Da Marinella a Zangarona: qui vive quasi tutta la città. */
export const CITTA = [...inMetri(38.993, 16.222), ...inMetri(38.905, 16.348)] as const;
