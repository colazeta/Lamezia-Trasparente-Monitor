import forme from "@/data/cronacaForme.json";
import type { Luogo } from "./cronacaLuoghi";
import { apri } from "./atlante/carta";
import { LATO, NORD, OVEST, inGradi } from "./atlante/proiezione";
import { spalma, type Forma, type Griglia, type Voce } from "./atlante/spalma";

/**
 * La densità degli episodi, con lo stesso motore dell’Atlante unico: ogni
 * episodio vale uno e si divide per la superficie del suo luogo. Chi è noto
 * solo a livello comunale si divide su tutto il comune, senza una posizione.
 */
type Grezza = { m: string; g?: number[][][]; p?: number[]; l?: number[][]; r?: number };
const lette = new Map<string, Forma>();
export function forma(luogo: Luogo): Forma {
  const nota = lette.get(luogo.id);
  if (nota) return nota;
  const f = (forme as Record<string, Grezza>)[luogo.id];
  if (!f) throw new Error("Luogo senza forma: " + luogo.id);
  const letta: Forma = f.p
    ? { punti: apri(f.p), raggio: f.r }
    : f.l ? { linee: f.l.map(apri), raggio: f.r }
    : { poligoni: f.g!.map((anelli) => anelli.map(apri)) };
  lette.set(luogo.id, letta);
  return letta;
}

const passo = 25;
export const lato = LATO / passo;
const griglia: Griglia = { x: 0, y: 0, passo, colonne: lato, righe: lato };
/** Sud-ovest e nord-est dell’immagine. La proiezione è la stessa di Leaflet. */
export const limiti: [[number, number], [number, number]] = [
  [inGradi(0, LATO)[0], OVEST],
  [NORD, inGradi(LATO, 0)[1]],
];

export function calcolaDensita(items: { event_id: string; luogo: Luogo }[]) {
  const visti = new Set<string>();
  const voci: Voce[] = [];
  let soloComune = 0;
  for (const { event_id, luogo } of items) {
    if (visti.has(event_id)) continue;
    visti.add(event_id);
    if (luogo.livello === "Comune") soloComune++;
    voci.push({ forma: forma(luogo), peso: 1 });
  }
  return { valori: spalma(voci, griglia), localizzati: visti.size - soloComune, soloComune };
}

/** Episodi per km². Stesse classi con ogni filtro e a ogni ingrandimento. */
export const soglie = [0.5, 1, 2, 4, 8];
export const tinte = [
  [35, 78, 96], [45, 111, 122], [63, 148, 148], [94, 184, 172], [150, 217, 197], [222, 247, 232],
];
export function colora(valori: ArrayLike<number>, pixel: Uint8ClampedArray) {
  for (let i = 0; i < valori.length; i++) {
    const v = valori[i];
    if (!v) continue;
    const classe = soglie.findIndex((s) => v <= s);
    const [r, g, b] = tinte[classe < 0 ? soglie.length : classe];
    pixel.set([r, g, b, classe === 0 ? 120 : 225], i * 4);
  }
}
