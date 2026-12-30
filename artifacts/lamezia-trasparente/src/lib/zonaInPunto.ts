import forme from "../data/zone-forme.json";
import { inGradi, inMetri } from "./atlante/proiezione";
import { zoneCitta, type ZonaCitta } from "./zoneCitta";

/** I contorni sono scritti a scarti: ogni coppia si somma alla precedente. */
const contorni = forme.map((poligoni) => poligoni.map((anelli) => anelli.map((scarti) => {
  let x = 0, y = 0;
  return scarti.map((n, i) => (i % 2 ? (y += n) : (x += n)));
})));
const dentro = (anelli: number[][], x: number, y: number) => {
  let si = false;
  for (const a of anelli)
    for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2)
      if (a[i + 1] > y !== a[j + 1] > y && x < ((a[j] - a[i]) * (y - a[i + 1])) / (a[j + 1] - a[i + 1]) + a[i]) si = !si;
  return si;
};
/** Il contorno di una zona in coordinate, per le mappe Leaflet: poligoni, anelli, [lat, lon]. */
export const contornoZona = (id: string): [number, number][][][] =>
  (contorni[zoneCitta.findIndex((z) => z.id === id)] ?? []).map((anelli) => anelli.map((a) =>
    a.flatMap((_, i) => (i % 2 ? [] : [inGradi(a[i], a[i + 1])]))));
/** In quale zona cade un punto. Fuori dal comune, nessuna. */
export function zonaInPunto(punto: readonly number[] | null | undefined): ZonaCitta | undefined {
  if (!punto) return undefined;
  const [x, y] = inMetri(punto[0], punto[1]);
  const i = contorni.findIndex((poligoni) => poligoni.some((anelli) => dentro(anelli, x, y)));
  return zoneCitta[i];
}
/** Le zone lungo una o più linee [lat, lon]: almeno un quarto della lunghezza, dalla prima. */
export function zoneLungo(linee: readonly (readonly (readonly number[])[])[]): ZonaCitta[] {
  const metri = new Map<ZonaCitta, number>();
  let tutti = 0;
  for (const linea of linee)
    for (let i = 1; i < linea.length; i++) {
      const [ax, ay] = inMetri(linea[i - 1][0], linea[i - 1][1]), [bx, by] = inMetri(linea[i][0], linea[i][1]);
      const lungo = Math.hypot(bx - ax, by - ay), passi = Math.max(1, Math.round(lungo / 50));
      tutti += lungo;
      for (let k = 0; k < passi; k++) {
        const t = (k + 0.5) / passi, z = zonaInPunto(inGradi(ax + (bx - ax) * t, ay + (by - ay) * t));
        if (z) metri.set(z, (metri.get(z) ?? 0) + lungo / passi);
      }
    }
  return [...metri].filter(([, m]) => m >= tutti / 4).sort((a, b) => b[1] - a[1]).map(([z]) => z);
}
