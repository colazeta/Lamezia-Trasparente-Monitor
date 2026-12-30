/**
 * Metri locali dell’Atlante. Mercatore con la scala calibrata a 38,93° N: nel
 * comune una distanza sbaglia meno di due metri ogni chilometro.
 * Origine a nord-ovest, x verso est, y verso sud come sullo schermo.
 */
const rad = Math.PI / 180;
const raggio = 6378137 * Math.cos(38.93 * rad);
const mercatore = (lat: number) => Math.asinh(Math.tan(lat * rad));
export const OVEST = 16.14;
export const NORD = 39.05;
const alto = mercatore(NORD);
/** Lato del quadrato che contiene il comune, in metri. */
export const LATO = 26000;

export function inMetri(lat: number, lon: number): [number, number] {
  return [(lon - OVEST) * rad * raggio, (alto - mercatore(lat)) * raggio];
}
export function inGradi(x: number, y: number): [number, number] {
  return [Math.atan(Math.sinh(alto - y / raggio)) / rad, OVEST + x / raggio / rad];
}
