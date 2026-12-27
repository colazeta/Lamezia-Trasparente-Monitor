import type { Luogo } from "./cronacaLuoghi";

type Posizione = [number, number];
type Tratto = Posizione[];
type Voce = { event_id: string; luogo: Luogo };

// Mercatore come Leaflet, con fattore di scala locale a 38,93° N.
// Griglia di 50 m, oltre 2 km di margine attorno al comune.
const rad = Math.PI / 180;
const k = 6378137 * Math.cos(38.93 * rad) / 50;
const mercatore = (lat: number) => Math.asinh(Math.tan(lat * rad));
const ovest = 16.14;
const nord = mercatore(39.05);
export const lato = 520;
export const limiti: [Posizione, Posizione] = [
  [Math.atan(Math.sinh(nord - lato / k)) / rad, ovest],
  [39.05, ovest + lato / k / rad],
];
function proietta([lat, lon]: Posizione): Posizione {
  return [(lon - ovest) * rad * k, (nord - mercatore(lat)) * k];
}

// Ellisse di incertezza: i bounds sono finestre indicative, non confini.
function area(griglia: Float64Array, luogo: Luogo, peso: number) {
  const [x0, y1] = proietta(luogo.bounds[0]);
  const [x1, y0] = proietta(luogo.bounds[1]);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const rx = Math.max(1, (x1 - x0) / 2), ry = Math.max(1, (y1 - y0) / 2);
  const celle: [number, number][] = [];
  let totale = 0;
  for (let y = Math.max(0, Math.floor(cy - ry)); y < Math.min(lato, cy + ry); y++) {
    for (let x = Math.max(0, Math.floor(cx - rx)); x < Math.min(lato, cx + rx); x++) {
      const w = 1 - ((x + .5 - cx) / rx) ** 2 - ((y + .5 - cy) / ry) ** 2;
      if (w > 0) { celle.push([y * lato + x, w]); totale += w; }
    }
  }
  for (const [i, w] of celle) griglia[i] += peso * w / totale;
}

function strada(griglia: Float64Array, linee: Tratto[], peso: number) {
  const segmenti = linee.flatMap(linea => {
    const punti = linea.map(proietta);
    return punti.slice(1).map(([x, y], i) => {
      const [x0, y0] = punti[i];
      const dx = x - x0, dy = y - y0;
      return { x0, y0, dx, dy, lunghezza: Math.hypot(dx, dy) };
    });
  });
  const totale = segmenti.reduce((n, s) => n + s.lunghezza, 0);
  if (!totale) return false;
  for (const s of segmenti) {
    // Campionamento ogni 25 m al massimo. Nessun peso extra per i vertici.
    const passi = Math.ceil(s.lunghezza * 2);
    for (let i = 0; i < passi; i++) {
      const t = (i + 0.5) / passi;
      const x = Math.floor(s.x0 + t * s.dx), y = Math.floor(s.y0 + t * s.dy);
      griglia[y * lato + x] += peso * s.lunghezza / (passi * totale);
    }
  }
  return true;
}

// Gaussiana separabile normalizzata anche ai margini.
function sfuma(input: Float64Array, sigma: number) {
  const raggio = 3 * sigma;
  const pesi = Array.from({ length: raggio * 2 + 1 }, (_, i) => Math.exp(-.5 * ((i - raggio) / sigma) ** 2));
  const norme = Array.from({ length: lato }, (_, x) =>
    pesi.slice(Math.max(0, raggio - x), raggio + lato - x).reduce((a,b) => a+b, 0));
  const out = new Float64Array(input.length);
  for (let i = 0; i < input.length; i++) {
    if (!input[i]) continue;
    const x = i % lato, y = Math.floor(i / lato);
    for (let j = Math.max(0, x - raggio); j <= Math.min(lato - 1, x + raggio); j++) {
      out[j * lato + y] += input[i] * pesi[j - x + raggio] / norme[x];
    }
  }
  return out;
}

export function calcolaCalore(items: Voce[], tracciati: Map<string, Tratto[]>) {
  const gruppi = new Map<number, Float64Array>();
  const perLuogo = new Map<string, { luogo: Luogo; n: number }>();
  const visti = new Set<string>();
  let soloComune = 0;
  for (const { event_id, luogo } of items) {
    if (visti.has(event_id)) continue;
    visti.add(event_id);
    if (luogo.livello === "Comune") {
      soloComune++;
      continue;
    }
    const voce = perLuogo.get(luogo.id) ?? { luogo, n: 0 };
    voce.n++;
    perLuogo.set(luogo.id, voce);
  }
  for (const { luogo, n } of perLuogo.values()) {
    const linee = tracciati.get(luogo.nome);
    const [x0, y1] = proietta(luogo.bounds[0]);
    const [x1, y0] = proietta(luogo.bounds[1]);
    const sigma = Math.round(Math.max(13, Math.min(28, Math.max(x1-x0,y1-y0)/5)));
    const griglia = (s: number) => {
      if (!gruppi.has(s)) gruppi.set(s, new Float64Array(lato*lato));
      return gruppi.get(s)!;
    };
    if (!linee || !strada(griglia(8), linee, n)) area(griglia(sigma), luogo, n);
  }
  const valori = new Float64Array(lato*lato);
  for (const [sigma, celle] of gruppi) {
    const densita = sfuma(sfuma(celle, sigma), sigma);
    for (let i=0; i<valori.length; i++) valori[i] += densita[i] * 400;
  }
  return { valori, localizzati: visti.size - soloComune, soloComune };
}

// Stessa scala cromatica con tutti i filtri e a ogni livello di zoom.
const scala = [
  [0, 60, 82, 246, 0],
  [0.035, 45, 70, 159, 74],
  [0.12, 64, 80, 177, 154],
  [0.35, 144, 72, 171, 183],
  [0.7, 215, 72, 112, 204],
  [1.2, 255, 104, 57, 235],
  [2, 255, 181, 41, 242],
  [4, 255, 245, 148, 248],
];

export function colora(valori: Float64Array, pixel: Uint8ClampedArray) {
  for (let i = 0; i < valori.length; i++) {
    const v = valori[i];
    let j = 1;
    while (j < scala.length - 1 && v > scala[j][0]) j++;
    const a = scala[j - 1], b = scala[j];
    const t = Math.min(1, (v - a[0]) / (b[0] - a[0]));
    for (let c = 1; c <= 4; c++) pixel[i * 4 + c - 1] = a[c] + t * (b[c] - a[c]);
  }
}
