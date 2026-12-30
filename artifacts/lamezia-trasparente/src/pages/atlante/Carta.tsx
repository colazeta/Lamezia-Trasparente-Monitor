import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Maximize2, Minimize2, Minus, Plus, Scan } from "lucide-react";
import fondo from "@/components/atlas/roads/context.json";
import type { Carta as Dati } from "@/lib/atlante/carta";
import { LATO, inMetri } from "@/lib/atlante/proiezione";
import { disegna, estensione, type Forma } from "@/lib/atlante/spalma";
import { classeDi, leggi, type Quadro, type Riga, type Statistica } from "@/lib/atlante/statistiche";

/** Centro in metri e metri per pixel. La stessa vista passa dall’anteprima alla pagina intera. */
export type Vista = { x: number; y: number; mpp: number };
export type Traccia = { chiave: string; punti?: { x: number; y: number; n: number }[]; linee?: readonly (readonly number[])[] };

const [[sud, ovest], [nord, est]] = fondo.bounds as [[number, number], [number, number]];
const [fx0, fy0] = inMetri(nord, ovest);
const [fx1, fy1] = inMetri(sud, est);
const FINO = 1.2, LARGO = 110;
const NOMI: [string, number, number, number][] = [
  ["Nicastro", 38.978, 16.3194, 1], ["Sambiase", 38.969, 16.2805, 1], ["Sant’Eufemia", 38.9195, 16.254, 1],
  ["Aeroporto", 38.906, 16.243, 2], ["San Pietro Lametino", 38.87, 16.278, 2], ["Marinella", 38.927, 16.218, 2],
  ["Gabella", 38.984, 16.274, 3], ["Zangarona", 38.97, 16.348, 2], ["Fronti", 38.984, 16.349, 3],
  ["Caronte", 38.965, 16.253, 3], ["Ospedale", 38.9583, 16.3003, 3], ["Area industriale", 38.862, 16.243, 2],
];
/** Un nome lungo va su due righe di lunghezza simile. */
export function inRighe(nome: string): string[] {
  if (nome.length < 13) return [nome];
  const tagli = [...nome.matchAll(/ /g)].map((m) => m.index!);
  if (!tagli.length) return [nome];
  const taglio = tagli.reduce((a, b) => (Math.abs(b - nome.length / 2) < Math.abs(a - nome.length / 2) ? b : a));
  return [nome.slice(0, taglio), nome.slice(taglio + 1)];
}
const nomi = NOMI.map(([nome, lat, lon, grado]) => ({ nome, grado, punto: inMetri(lat, lon) }));
const TOKEN = [
  "mare", "terra", "verde", "abitato", "acqua", "strada", "via", "confine", "fuori", "testo", "alone", "scelta", "traccia", "vuoto",
] as const;
type Colori = Record<(typeof TOKEN)[number], string> & { rampa: string[]; divergente: string[]; altra: (nome: string) => string };

function leggiColori(el: Element): Colori {
  const css = getComputedStyle(el);
  const v = (nome: string) => css.getPropertyValue("--au-" + nome).trim() || "gray";
  return {
    ...(Object.fromEntries(TOKEN.map((t) => [t, v(t)])) as Record<(typeof TOKEN)[number], string>),
    rampa: [1, 2, 3, 4, 5, 6].map((i) => v("r" + i)),
    divergente: [1, 2, 3, 4, 5].map((i) => v("d" + i)),
    altra: v,
  };
}
/** Con meno classi la scala resta distesa dal chiaro allo scuro. */
export function tinta(classe: number, quante: number, divergente = false) {
  if (divergente) return "d" + (classe + 1);
  return "r" + (quante < 2 ? 4 : 1 + Math.round((classe * 5) / (quante - 1)));
}
const sentiero = (forma: Forma) => {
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
const via = (f: Forma) => {
  if (!sentieri.has(f)) sentieri.set(f, sentiero(f));
  return sentieri.get(f)!;
};
const rgb = (colore: string, g: CanvasRenderingContext2D) => {
  g.fillStyle = "transparent";
  g.fillStyle = colore;
  const v = String(g.fillStyle);
  const n = v.startsWith("#") ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)) : (v.match(/[\d.]+/g) ?? []).map(Number);
  return [n[0] ?? 0, n[1] ?? 0, n[2] ?? 0];
};

export function inquadra([x0, y0, x1, y1]: readonly number[], l: number, h: number, margine = 0.08): Vista {
  const mpp = Math.max((x1 - x0) / l, (y1 - y0) / h) * (1 + margine * 2);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, mpp: Math.min(LARGO, Math.max(FINO, mpp)) };
}
/** Un luogo con il suo intorno: abbastanza vicino da riconoscerlo, non da puntarlo. */
export function vicino(zona: readonly number[], l: number, h: number): Vista {
  const [x0, y0, x1, y1] = zona;
  // Una zona di chilometri ha già il suo intorno: troppo margine uscirebbe dalla carta.
  const v = inquadra(zona, l, h, Math.max(x1 - x0, y1 - y0) > 5000 ? 0.06 : 0.35);
  return { ...v, mpp: Math.max(v.mpp, 5) };
}
/** Da Marinella a Zangarona: qui vive quasi tutta la città. */
export const CITTA = [...inMetri(38.993, 16.222), ...inMetri(38.905, 16.348)] as const;

const NESSUNA: Traccia[] = [];

export function Carta({
  dati, quadro, statistica, vista, onVista, scelta, onScelta, tracce = NESSUNA, intera = false, onIntera, cornice, margine,
}: {
  dati: Dati;
  quadro: Quadro;
  statistica: Statistica;
  vista?: Vista | null;
  /** Senza, la carta è una figura ferma: niente comandi e nessun gesto. */
  onVista?: (v: Vista) => void;
  scelta: Riga | null;
  onScelta?: (riga: Riga | null, testo: string) => void;
  tracce?: Traccia[];
  intera?: boolean;
  onIntera?: () => void;
  /** Che cosa inquadrare all’apertura, al posto della città. */
  cornice?: readonly number[];
  /** Quanto intorno lasciare alla cornice. Senza, abbastanza da riconoscere il posto. */
  margine?: number;
}) {
  const ospite = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const [misura, setMisura] = useState<[number, number]>([0, 0]);
  const [tema, setTema] = useState(0);
  const dita = useRef(new Map<number, [number, number]>());
  const mosso = useRef(false);
  const inMoto = useRef(false);
  const riposo = useRef(0);
  const [fermo, setFermo] = useState(0);
  const [l, h] = misura;
  const v = vista ?? (l ? (!cornice ? inquadra(CITTA, l, h, 0.02) : margine === undefined ? vicino(cornice, l, h) : inquadra(cornice, l, h, margine)) : null);
  const base = useMemo(() => {
    if (typeof Path2D === "undefined") return null;
    const p = (d: string) => new Path2D(d);
    return {
      mare: p(fondo.sea), verde: p(fondo.green), abitato: p(fondo.urban), acqua: p(fondo.water),
      pista: p(fondo.runway), vie: p(fondo.streets), strade: p(fondo.main),
    };
  }, []);

  useLayoutEffect(() => {
    const el = ospite.current;
    if (!el) return;
    const misuraOra = () => setMisura([el.clientWidth, el.clientHeight]);
    misuraOra();
    if (typeof ResizeObserver === "undefined") return;
    const o = new ResizeObserver(misuraOra);
    o.observe(el);
    return () => o.disconnect();
  }, []);
  useEffect(() => {
    const o = new MutationObserver(() => setTema((n) => n + 1));
    o.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    const c = tela.current;
    const g = c?.getContext("2d");
    if (!c || !g || !v || !l || !base || !ospite.current) return;
    const richiesta = requestAnimationFrame(() => {
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      if (c.width !== Math.round(l * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(l * dpr);
        c.height = Math.round(h * dpr);
      }
      const colori = leggiColori(ospite.current!);
      const k = dpr / v.mpp;
      const px = v.mpp;
      const metri = () => g.setTransform(k, 0, 0, k, (l / 2) * dpr - v.x * k, (h / 2) * dpr - v.y * k);
      const sfondo = () => {
        metri();
        g.translate((fx0 + fx1) / 2, (fy0 + fy1) / 2);
        g.scale((fx1 - fx0) / 10000, (fy1 - fy0) / 10000);
      };
      const unita = (px * 10000) / (fx1 - fx0);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.fillStyle = colori.terra;
      g.fillRect(0, 0, c.width, c.height);
      sfondo();
      for (const [forma, colore] of [[base.mare, colori.mare], [base.verde, colori.verde], [base.abitato, colori.abitato]] as const) {
        g.fillStyle = colore;
        g.fill(forma);
      }
      metri();
      const comune = via(dati.comune);
      const quante = quadro.soglie.length + 1;
      const divergente = statistica.tipo === "maglia" && !!statistica.divergente;
      const colore = (valore: number) => {
        if (quadro.tinte) return colori.altra(quadro.tinte[classeDi(valore, quadro.soglie)]);
        const t = tinta(classeDi(valore, quadro.soglie), quante, divergente);
        return t[0] === "d" ? colori.divergente[Number(t[1]) - 1] : colori.rampa[Number(t[1]) - 1];
      };
      g.save();
      g.clip(comune);
      const d = quadro.disegno;
      if (d.tipo === "maglia") {
        // Un filo dello stesso colore chiude le fessure fra confini semplificati.
        g.lineWidth = 0.6 * px;
        d.maglia.forme.forEach((forma, i) => {
          const valore = d.valori[i];
          if (valore === null || quadro.tinte?.[classeDi(valore, quadro.soglie)] === "") return;
          g.fillStyle = g.strokeStyle = colore(valore);
          g.fill(via(forma), "evenodd");
          g.stroke(via(forma));
        });
        if (px < 26 || quadro.nomi) {
          g.strokeStyle = quadro.tinte ? colori.confine : colori.fuori;
          g.globalAlpha = quadro.tinte ? 0.45 : 1;
          g.lineWidth = (quadro.nomi ? 1.4 : 0.5) * px;
          d.maglia.forme.forEach((forma, i) => d.valori[i] !== null && g.stroke(via(forma)));
          g.globalAlpha = 1;
        }
        // Il vuoto è un tratteggio, non il colore più chiaro.
        const trama = document.createElement("canvas");
        trama.width = trama.height = Math.round(7 * dpr);
        const t = trama.getContext("2d");
        if (t) {
          t.strokeStyle = colori.vuoto;
          t.lineWidth = dpr;
          t.beginPath();
          for (const s of [-1, 0, 1]) {
            t.moveTo(s * trama.width, trama.height);
            t.lineTo((s + 1) * trama.width, 0);
          }
          t.stroke();
          const motivo = g.createPattern(trama, "repeat");
          if (motivo) {
            motivo.setTransform(new DOMMatrix([1 / k, 0, 0, 1 / k, 0, 0]));
            g.fillStyle = motivo;
            d.maglia.forme.forEach((forma, i) => d.valori[i] === null && g.fill(via(forma), "evenodd"));
          }
        }
      } else if (d.tipo === "forme") {
        // La densità si ricalcola alla risoluzione dello schermo: i bordi delle
        // aree restano netti a ogni ingrandimento. In movimento basta un pixel su due.
        const fine = inMoto.current ? 0.5 : Math.min(2, dpr);
        const colonne = Math.ceil(l * fine), righe = Math.ceil(h * fine);
        const valori = disegna(d.voci, {
          x: v.x - (l / 2) * px, y: v.y - (h / 2) * px, passo: px / fine, colonne, righe,
        });
        const foglio = document.createElement("canvas");
        foglio.width = colonne;
        foglio.height = righe;
        const f = foglio.getContext("2d");
        if (f) {
          const pixel = f.createImageData(colonne, righe);
          const tavolozza = Array.from({ length: quante }, (_, i) => rgb(colori.rampa[Number(tinta(i, quante)[1]) - 1], f));
          for (let i = 0; i < valori.length; i++) {
            const valore = valori[i] + d.base;
            if (!valore) continue;
            const [r, verde, b] = tavolozza[classeDi(valore, quadro.soglie)];
            pixel.data[i * 4] = r;
            pixel.data[i * 4 + 1] = verde;
            pixel.data[i * 4 + 2] = b;
            pixel.data[i * 4 + 3] = 235;
          }
          f.putImageData(pixel, 0, 0);
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.drawImage(foglio, 0, 0, c.width, c.height);
          metri();
        }
      }
      g.restore();
      // Acqua e strade sopra il dato: servono a ritrovarsi.
      sfondo();
      g.lineCap = g.lineJoin = "round";
      const linea = (p: Path2D, tratto: string, spessore: number, alfa = 1) => {
        g.globalAlpha = alfa;
        g.strokeStyle = tratto;
        g.lineWidth = spessore * unita;
        g.stroke(p);
      };
      linea(base.acqua, colori.acqua, 0.8);
      if (px < 22) linea(base.vie, colori.via, px < 8 ? 1.4 : 0.7, 0.75);
      linea(base.pista, colori.strada, Math.max(1.5, 60 / px));
      linea(base.strade, colori.strada, px < 12 ? 2 : 1.1, 0.9);
      metri();
      g.globalAlpha = 1;
      const fuori = new Path2D();
      fuori.rect(-LATO, -LATO, LATO * 3, LATO * 3);
      fuori.addPath(comune);
      g.fillStyle = colori.fuori;
      g.globalAlpha = 0.62;
      g.fill(fuori, "evenodd");
      g.globalAlpha = 1;
      g.strokeStyle = colori.confine;
      g.lineWidth = 1.2 * px;
      g.stroke(comune);
      if (d.tipo === "tratti")
        for (const t of d.tratti) {
          g.lineCap = "butt";
          for (const [spessore, stile] of [[9, colori.alone], [6, colore(t.valore)]] as const) {
            g.lineWidth = spessore * px;
            g.strokeStyle = stile;
            g.stroke(via(t.forma));
          }
          g.lineCap = "round";
        }
      for (const t of tracce) {
        for (const linee of t.linee ?? []) {
          const p = via(perLinea(linee));
          for (const [spessore, stile] of [[4.5, colori.alone], [2.4, colori.traccia]] as const) {
            g.lineWidth = spessore * px;
            g.strokeStyle = stile;
            g.stroke(p);
          }
        }
        for (const p of t.punti ?? []) {
          g.beginPath();
          g.arc(p.x, p.y, (2.6 + 1.9 * Math.sqrt(p.n)) * px, 0, Math.PI * 2);
          g.fillStyle = colori.traccia;
          g.globalAlpha = 0.82;
          g.fill();
          g.globalAlpha = 1;
          g.lineWidth = 1.3 * px;
          g.strokeStyle = colori.alone;
          g.stroke();
        }
      }
      if (scelta) {
        // Il contorno di tutto il luogo insieme: né un cerchio per ogni civico né
        // i confini interni fra le sezioni che lo compongono.
        const f = scelta.forma;
        const p = new Path2D();
        if (f.poligoni) p.addPath(via(f));
        const r = Math.max(f.raggio ?? 0, 3 * px);
        for (let i = 0; f.punti && i < f.punti.length; i += 2) {
          p.moveTo(f.punti[i] + r, f.punti[i + 1]);
          p.arc(f.punti[i], f.punti[i + 1], r, 0, Math.PI * 2);
        }
        const strato = document.createElement("canvas");
        strato.width = c.width;
        strato.height = c.height;
        const s = strato.getContext("2d");
        if (s) {
          s.setTransform(g.getTransform());
          s.lineCap = s.lineJoin = "round";
          s.strokeStyle = colori.scelta;
          s.lineWidth = 5 * px;
          s.stroke(p);
          if (f.linee) {
            s.lineWidth = 2 * r + 5 * px;
            s.stroke(via({ linee: f.linee }));
          }
          s.globalCompositeOperation = "destination-out";
          for (const anelli of f.poligoni ?? []) s.fill(sentiero({ poligoni: [anelli] }), "evenodd");
          if (f.punti) s.fill(p);
          s.lineWidth = 0.9 * px;
          if (f.poligoni) s.stroke(p);
          if (f.linee) {
            s.lineWidth = 2 * r;
            s.stroke(via({ linee: f.linee }));
          }
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.drawImage(strato, 0, 0);
        }
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const occupati: [number, number, number, number][] = [];
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      // Con le zone il nome sta dentro il suo perimetro. Se non ci sta, compare ingrandendo.
      for (const { nome, punto, largo } of quadro.nomi ?? []) {
        const righe = inRighe(nome);
        g.font = "620 12px Inter, system-ui, sans-serif";
        const x = (punto[0] - v.x) / px + l / 2, y = (punto[1] - v.y) / px + h / 2;
        const m = Math.max(...righe.map((r) => g.measureText(r).width)) / 2 + 4, a = righe.length * 7.5;
        if (2 * m > (largo / px) * 1.25 || x - m < 4 || x + m > l - 4 || y - a < 4 || y + a > h - 4) continue;
        if (occupati.some(([x0, y0, x1, y1]) => x - m < x1 && x + m > x0 && y - a < y1 && y + a > y0)) continue;
        occupati.push([x - m, y - a, x + m, y + a]);
        g.lineWidth = 3.5;
        g.strokeStyle = colori.alone;
        g.fillStyle = colori.testo;
        righe.forEach((r, i) => {
          const giu = y + (i - (righe.length - 1) / 2) * 14;
          g.strokeText(r, x, giu);
          g.fillText(r, x, giu);
        });
      }
      for (const { nome, grado, punto } of quadro.nomi ? [] : nomi) {
        if (grado === 3 && px > 14) continue;
        if (grado === 2 && px > 48) continue;
        g.font = `${grado === 1 ? 680 : 560} ${grado === 1 ? 13 : 12}px Inter, system-ui, sans-serif`;
        const x = (punto[0] - v.x) / px + l / 2, y = (punto[1] - v.y) / px + h / 2;
        const m = g.measureText(nome).width / 2 + 5;
        if (x - m < 4 || x + m > l - 4 || y < 14 || y > h - 14) continue;
        if (occupati.some(([a, b, a1, b1]) => x - m < a1 && x + m > a && y - 9 < b1 && y + 9 > b)) continue;
        occupati.push([x - m, y - 9, x + m, y + 9]);
        g.lineWidth = 3.5;
        g.strokeStyle = colori.alone;
        g.strokeText(nome, x, y);
        g.fillStyle = colori.testo;
        g.fillText(nome, x, y);
      }
    });
    return () => cancelAnimationFrame(richiesta);
  }, [l, h, v?.x, v?.y, v?.mpp, dati, quadro, statistica, scelta, tracce, tema, base, fermo]);

  const muovi = useCallback((n: Vista) => {
    inMoto.current = true;
    window.clearTimeout(riposo.current);
    riposo.current = window.setTimeout(() => {
      inMoto.current = false;
      setFermo((q) => q + 1);
    }, 140);
    onVista?.({
      x: Math.min(LATO, Math.max(0, n.x)), y: Math.min(LATO, Math.max(0, n.y)),
      mpp: Math.min(LARGO, Math.max(FINO, n.mpp)),
    });
  }, [onVista]);
  useEffect(() => () => window.clearTimeout(riposo.current), []);
  /** Ingrandisce tenendo fermo il punto indicato, in pixel dal centro. */
  const ingrandisci = useCallback((fattore: number, dx = 0, dy = 0) => {
    if (!v) return;
    const mpp = Math.min(LARGO, Math.max(FINO, v.mpp / fattore));
    muovi({ x: v.x + dx * (v.mpp - mpp), y: v.y + dy * (v.mpp - mpp), mpp });
  }, [v, muovi]);
  // La rotella ingrandisce a pagina intera. Nell’anteprima la pagina scorre.
  useEffect(() => {
    const el = tela.current;
    if (!el || !onVista) return;
    const rotella = (e: WheelEvent) => {
      if (!intera && !e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      ingrandisci(Math.exp(-e.deltaY * 0.0022), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
    };
    el.addEventListener("wheel", rotella, { passive: false });
    return () => el.removeEventListener("wheel", rotella);
  }, [ingrandisci, intera, onVista]);

  const giu = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dita.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (dita.current.size === 1) mosso.current = false;
  };
  const trascina = (e: PointerEvent<HTMLCanvasElement>) => {
    const prima = dita.current.get(e.pointerId);
    if (!prima || !v) return;
    const altre = [...dita.current].filter(([id]) => id !== e.pointerId).map(([, p]) => p);
    const dx = e.clientX - prima[0], dy = e.clientY - prima[1];
    if (!mosso.current && Math.hypot(dx, dy) < 5 && !altre.length) return;
    mosso.current = true;
    dita.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (altre.length) {
      const [ax, ay] = altre[0];
      const r = e.currentTarget.getBoundingClientRect();
      const largo = Math.hypot(prima[0] - ax, prima[1] - ay), ora = Math.hypot(e.clientX - ax, e.clientY - ay);
      const cx = (e.clientX + ax) / 2 - r.left - r.width / 2, cy = (e.clientY + ay) / 2 - r.top - r.height / 2;
      const mpp = Math.min(LARGO, Math.max(FINO, v.mpp * (largo / Math.max(1, ora))));
      muovi({ x: v.x + cx * (v.mpp - mpp) - (dx / 2) * mpp, y: v.y + cy * (v.mpp - mpp) - (dy / 2) * mpp, mpp });
    } else muovi({ ...v, x: v.x - dx * v.mpp, y: v.y - dy * v.mpp });
  };
  const su = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!dita.current.delete(e.pointerId) || mosso.current || !v || e.type === "pointercancel") return;
    const r = e.currentTarget.getBoundingClientRect();
    const esito = leggi(
      quadro, statistica,
      v.x + (e.clientX - r.left - r.width / 2) * v.mpp, v.y + (e.clientY - r.top - r.height / 2) * v.mpp,
    );
    onScelta?.(esito?.riga ?? null, esito?.testo ?? "");
  };
  const tasti = (e: KeyboardEvent) => {
    if (!v) return;
    const passo = 60 * v.mpp;
    const mossa: Record<string, () => void> = {
      ArrowLeft: () => muovi({ ...v, x: v.x - passo }), ArrowRight: () => muovi({ ...v, x: v.x + passo }),
      ArrowUp: () => muovi({ ...v, y: v.y - passo }), ArrowDown: () => muovi({ ...v, y: v.y + passo }),
      "+": () => ingrandisci(1.5), "=": () => ingrandisci(1.5), "-": () => ingrandisci(1 / 1.5),
    };
    if (e.ctrlKey || e.metaKey || e.altKey || !mossa[e.key]) return;
    e.preventDefault();
    mossa[e.key]();
  };
  const tutto = !!v && v.mpp > 40;
  return (
    <div className="au-tela" ref={ospite} data-intera={intera || undefined}>
      {!onVista ? <canvas ref={tela} role="img" aria-label={(scelta?.nome ?? statistica.titolo) + ", posizione nel comune"} /> : <><canvas
        ref={tela}
        tabIndex={0}
        role="application"
        aria-roledescription="mappa"
        aria-label={`Mappa di Lamezia Terme: ${statistica.titolo}. Frecce per spostarsi, più e meno per ingrandire. I valori sono nell’elenco.`}
        onPointerDown={giu}
        onPointerMove={trascina}
        onPointerUp={su}
        onPointerCancel={su}
        onKeyDown={tasti}
      />
      <div className="au-comandi">
        <button type="button" aria-label="Ingrandisci" onClick={() => ingrandisci(1.7)}><Plus aria-hidden size={19} /></button>
        <button type="button" aria-label="Riduci" onClick={() => ingrandisci(1 / 1.7)}><Minus aria-hidden size={19} /></button>
        <button type="button" aria-label={tutto ? "Inquadra la città" : "Inquadra tutto il comune"}
          onClick={() => l && muovi(inquadra(tutto ? CITTA : estensione(dati.comune), l, h, 0.02))}>
          <Scan aria-hidden size={18} />
        </button>
        {onIntera && (
          <button type="button" aria-label={intera ? "Riduci la mappa" : "Mappa a pagina intera"} onClick={onIntera}>
            {intera ? <Minimize2 aria-hidden size={18} /> : <Maximize2 aria-hidden size={18} />}
          </button>
        )}
      </div></>}
      <a className="au-credito" href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>
    </div>
  );
}
const linee = new WeakMap<readonly number[], Forma>();
function perLinea(l: readonly number[]): Forma {
  if (!linee.has(l)) linee.set(l, { linee: [l] });
  return linee.get(l)!;
}
