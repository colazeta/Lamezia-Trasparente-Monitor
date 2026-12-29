/**
 * Distribuzione dei fatti sul territorio.
 *
 * Ogni fatto pesa uno e occupa tutta la forma del suo luogo: il perimetro se è
 * una zona, la via se è una strada, un intorno se è un punto. Il peso si divide
 * per la superficie, quindi un quartiere grande diluisce e un incrocio
 * concentra. Nessuna sfumatura: fuori dalla forma il contributo è zero.
 */

/** Coordinate in metri, alternate x e y. */
export type Tracciato = readonly number[];
export interface Forma {
  /** Ogni poligono è un elenco di anelli: il primo è il contorno, gli altri i vuoti. */
  poligoni?: readonly (readonly Tracciato[])[];
  linee?: readonly Tracciato[];
  punti?: Tracciato;
  /** Distanza dalle linee e dai punti, in metri. */
  raggio?: number;
}
export interface Griglia {
  /** Angolo in alto a sinistra, in metri. */
  x: number;
  y: number;
  /** Lato della cella, in metri. */
  passo: number;
  colonne: number;
  righe: number;
}
export interface Voce {
  forma: Forma;
  peso: number;
}

export function estensione(forma: Forma): [number, number, number, number] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const leggi = (t: Tracciato, margine: number) => {
    for (let i = 0; i < t.length; i += 2) {
      x0 = Math.min(x0, t[i] - margine);
      x1 = Math.max(x1, t[i] + margine);
      y0 = Math.min(y0, t[i + 1] - margine);
      y1 = Math.max(y1, t[i + 1] + margine);
    }
  };
  const r = forma.raggio ?? 0;
  for (const anelli of forma.poligoni ?? []) for (const anello of anelli) leggi(anello, 0);
  for (const linea of forma.linee ?? []) leggi(linea, r);
  if (forma.punti) leggi(forma.punti, r);
  return [x0, y0, x1, y1];
}

/**
 * Celle il cui centro cade nella forma, ciascuna una volta sola anche dove i
 * pezzi si sovrappongono. `segni` si riusa fra una forma e l’altra.
 */
export function copri(
  forma: Forma,
  g: Griglia,
  segni = new Uint8Array(g.colonne * g.righe),
): number[] {
  const celle: number[] = [];
  const segna = (i: number) => {
    if (!segni[i]) {
      segni[i] = 1;
      celle.push(i);
    }
  };
  const riga = (y: number) => (y - g.y) / g.passo - 0.5;
  const colonna = (x: number) => (x - g.x) / g.passo - 0.5;
  for (const anelli of forma.poligoni ?? []) {
    let alto = Infinity, basso = -Infinity;
    for (const a of anelli)
      for (let i = 1; i < a.length; i += 2) {
        alto = Math.min(alto, a[i]);
        basso = Math.max(basso, a[i]);
      }
    const fine = Math.min(g.righe - 1, Math.floor(riga(basso)));
    for (let r = Math.max(0, Math.ceil(riga(alto))); r <= fine; r++) {
      const y = g.y + (r + 0.5) * g.passo;
      const tagli: number[] = [];
      for (const a of anelli) {
        const n = a.length;
        for (let i = 0; i < n; i += 2) {
          const j = (i + 2) % n;
          if (a[i + 1] > y === a[j + 1] > y) continue;
          tagli.push(a[i] + ((y - a[i + 1]) / (a[j + 1] - a[i + 1])) * (a[j] - a[i]));
        }
      }
      tagli.sort((a, b) => a - b);
      for (let i = 0; i + 1 < tagli.length; i += 2) {
        const ultima = Math.min(g.colonne - 1, Math.floor(colonna(tagli[i + 1])));
        for (let c = Math.max(0, Math.ceil(colonna(tagli[i]))); c <= ultima; c++)
          segna(r * g.colonne + c);
      }
    }
  }
  const raggio = forma.raggio ?? 0;
  const vicino = (ax: number, ay: number, bx: number, by: number) => {
    const c0 = Math.max(0, Math.ceil(colonna(Math.min(ax, bx) - raggio)));
    const c1 = Math.min(g.colonne - 1, Math.floor(colonna(Math.max(ax, bx) + raggio)));
    const r0 = Math.max(0, Math.ceil(riga(Math.min(ay, by) - raggio)));
    const r1 = Math.min(g.righe - 1, Math.floor(riga(Math.max(ay, by) + raggio)));
    const dx = bx - ax, dy = by - ay, lungo = dx * dx + dy * dy;
    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++) {
        const px = g.x + (c + 0.5) * g.passo - ax, py = g.y + (r + 0.5) * g.passo - ay;
        const t = lungo ? Math.max(0, Math.min(1, (px * dx + py * dy) / lungo)) : 0;
        if ((px - t * dx) ** 2 + (py - t * dy) ** 2 <= raggio * raggio)
          segna(r * g.colonne + c);
      }
  };
  for (const l of forma.linee ?? [])
    for (let i = 0; i + 3 < l.length; i += 2) vicino(l[i], l[i + 1], l[i + 2], l[i + 3]);
  const p = forma.punti ?? [];
  for (let i = 0; i < p.length; i += 2) vicino(p[i], p[i + 1], p[i], p[i + 1]);
  for (const i of celle) segni[i] = 0;
  return celle;
}

const misurate = new WeakMap<Forma, number>();
/** Superficie in km², con celle più fini dove la forma è più piccola. */
export function superficie(forma: Forma): number {
  const nota = misurate.get(forma);
  if (nota !== undefined) return nota;
  const [x, y, x1, y1] = estensione(forma);
  if (!Number.isFinite(x)) return 0;
  const passo = Math.max(2, Math.min(40, Math.max(x1 - x, y1 - y) / 320));
  const celle = copri(forma, {
    x, y, passo,
    colonne: Math.ceil((x1 - x) / passo) || 1,
    righe: Math.ceil((y1 - y) / passo) || 1,
  });
  const km2 = (celle.length * passo * passo) / 1e6;
  misurate.set(forma, km2);
  return km2;
}

/**
 * Fatti per km² in ogni cella. Il peso si ripartisce fra le celle coperte: la
 * somma sulla griglia torna sempre al numero di fatti. Una forma più piccola di
 * una cella resta nella cella che la contiene.
 */
export function spalma(voci: readonly Voce[], g: Griglia): Float32Array {
  const densita = new Float32Array(g.colonne * g.righe);
  const segni = new Uint8Array(densita.length);
  const cella = (g.passo * g.passo) / 1e6;
  const insieme = new Map<Forma, number>();
  for (const { forma, peso } of voci) insieme.set(forma, (insieme.get(forma) ?? 0) + peso);
  for (const [forma, peso] of insieme) {
    let celle = copri(forma, g, segni);
    if (!celle.length) {
      const [x0, y0, x1, y1] = estensione(forma);
      const c = Math.floor(((x0 + x1) / 2 - g.x) / g.passo);
      const r = Math.floor(((y0 + y1) / 2 - g.y) / g.passo);
      if (!(c >= 0 && r >= 0 && c < g.colonne && r < g.righe)) continue;
      celle = [r * g.colonne + c];
    }
    const quota = peso / (celle.length * cella);
    for (const i of celle) densita[i] += quota;
  }
  return densita;
}

/** La stessa densità alla risoluzione dello schermo, con i bordi netti. */
export function disegna(
  voci: readonly { forma: Forma; valore: number }[],
  g: Griglia,
): Float32Array {
  const valori = new Float32Array(g.colonne * g.righe);
  const segni = new Uint8Array(valori.length);
  for (const { forma, valore } of voci)
    for (const i of copri(forma, g, segni)) valori[i] += valore;
  return valori;
}

export function contiene(forma: Forma, x: number, y: number): boolean {
  return copri(forma, { x: x - 0.5, y: y - 0.5, passo: 1, colonne: 1, righe: 1 }).length > 0;
}

/**
 * Quota di territorio, partendo da dove è più fitto, che raccoglie metà del
 * totale. Vicino al 50% la distribuzione è uniforme, vicino a zero concentrata.
 */
export function concentrazione(
  tessere: readonly { quantita: number; km2: number }[],
  quota = 0.5,
): number | null {
  const utili = tessere.filter((t) => t.km2 > 0);
  const totale = utili.reduce((n, t) => n + t.quantita, 0);
  const area = utili.reduce((n, t) => n + t.km2, 0);
  if (!(totale > 0) || !area) return null;
  utili.sort((a, b) => b.quantita / b.km2 - a.quantita / a.km2);
  let q = 0, km2 = 0;
  for (const t of utili) {
    const manca = totale * quota - q;
    if (t.quantita >= manca) return (km2 + (t.km2 * manca) / t.quantita) / area;
    q += t.quantita;
    km2 += t.km2;
  }
  return 1;
}
