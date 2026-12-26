import type { Luogo } from "./cronacaLuoghi";

type Posizione = [number, number];
type Tratto = Posizione[];
type Voce = { event_id: string; luogo: Luogo };

// Mercatore come Leaflet, con fattore di scala locale a 38,93° N.
// Griglia di 100 m, oltre 2 km di margine attorno al comune.
const rad = Math.PI / 180;
const k = 6378137 * Math.cos(38.93 * rad) / 100;
const mercatore = (lat: number) => Math.asinh(Math.tan(lat * rad));
const ovest = 16.14;
const nord = mercatore(39.05);
export const lato = 260;
export const limiti: [Posizione, Posizione] = [
  [Math.atan(Math.sinh(nord - lato / k)) / rad, ovest],
  [39.05, ovest + lato / k / rad],
];
function proietta([lat, lon]: Posizione): Posizione {
  return [(lon - ovest) * rad * k, (nord - mercatore(lat)) * k];
}

// Integrale unitario: la superficie della finestra non moltiplica gli episodi.
function area(griglia: Float64Array, luogo: Luogo, peso: number) {
  const [x0, y1] = proietta(luogo.bounds[0]);
  const [x1, y0] = proietta(luogo.bounds[1]);
  const quota = peso / ((x1 - x0) * (y1 - y0));
  for (let y = Math.floor(y0); y < y1; y++) {
    const h = Math.min(y + 1, y1) - Math.max(y, y0);
    for (let x = Math.floor(x0); x < x1; x++) {
      const w = Math.min(x + 1, x1) - Math.max(x, x0);
      griglia[y * lato + x] += quota * w * h;
    }
  }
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
    const passi = Math.ceil(s.lunghezza * 4);
    for (let i = 0; i < passi; i++) {
      const t = (i + 0.5) / passi;
      const x = Math.floor(s.x0 + t * s.dx), y = Math.floor(s.y0 + t * s.dy);
      griglia[y * lato + x] += peso * s.lunghezza / (passi * totale);
    }
  }
  return true;
}

// Gaussiana separabile, sigma 500 m, troncata a 3 sigma. Trasponendo
// l'uscita ad ogni passaggio si usa lo stesso filtro sui due assi.
const raggio = 15;
const pesi = Array.from({ length: 31 }, (_, i) => Math.exp(-0.5 * ((i - raggio) / 5) ** 2));
const somma = pesi.reduce((a, b) => a + b, 0);
function sfuma(input: Float64Array) {
  const out = new Float64Array(input.length);
  for (let i = 0; i < input.length; i++) {
    if (!input[i]) continue;
    const x = i % lato, y = Math.floor(i / lato);
    for (let j = Math.max(0, x - raggio); j <= Math.min(lato - 1, x + raggio); j++) {
      out[j * lato + y] += input[i] * pesi[j - x + raggio] / somma;
    }
  }
  return out;
}

export function calcolaCalore(items: Voce[], tracciati: Map<string, Tratto[]>) {
  const griglia = new Float64Array(lato * lato);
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
    if (!linee || !strada(griglia, linee, n)) area(griglia, luogo, n);
  }
  const valori = sfuma(sfuma(griglia));
  // Da celle di 100 × 100 m a episodi per km².
  for (let i = 0; i < valori.length; i++) valori[i] *= 100;
  return { valori, localizzati: visti.size - soloComune, soloComune };
}

// Stessa scala cromatica con tutti i filtri e a ogni livello di zoom.
const scala = [
  [0, 60, 82, 246, 0],
  [0.035, 57, 78, 246, 96],
  [0.12, 72, 91, 250, 174],
  [0.35, 155, 75, 235, 206],
  [0.7, 235, 63, 139, 223],
  [1.2, 255, 104, 57, 235],
  [2, 255, 181, 41, 242],
  [3, 255, 245, 148, 248],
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
