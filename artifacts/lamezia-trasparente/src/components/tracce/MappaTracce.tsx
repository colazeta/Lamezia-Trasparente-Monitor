import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Maximize2, Minimize2, Minus, Plus, Scan } from "lucide-react";
import { kinds, type Kind } from "@/data/tracceTempo";
import { leggiCarta, type Carta as Dati } from "@/lib/atlante/carta";
import {
  CITTA,
  FINO,
  FONDO,
  inquadra,
  LARGO,
  leggiColori,
  nomi,
  via,
  type Vista,
} from "@/lib/atlante/fondo";
import { inMetri, LATO } from "@/lib/atlante/proiezione";
import "@/pages/atlante/atlante.css";

export type Segno = {
  id: string;
  name: string;
  at: [latitude: number, longitude: number];
  approximate?: boolean;
  atlas?: string;
  kind: Kind;
  count: number;
};
type Gruppo = { items: (Segno & { x: number; y: number })[]; x: number; y: number };

const DITO = 30;

/** I luoghi più vicini di un dito stanno in un solo segno, finché non si ingrandisce. */
function raggruppa(items: Gruppo["items"], mpp: number, scelto: string | null): Gruppo[] {
  const gruppi: Gruppo[] = [];
  for (const segno of items) {
    const vicino =
      segno.id !== scelto &&
      gruppi.find(
        (g) =>
          g.items[0].id !== scelto &&
          Math.hypot(g.x - segno.x, g.y - segno.y) < DITO * mpp,
      );
    if (vicino) {
      vicino.items.push(segno);
      vicino.x = vicino.items.reduce((s, i) => s + i.x, 0) / vicino.items.length;
      vicino.y = vicino.items.reduce((s, i) => s + i.y, 0) / vicino.items.length;
    } else gruppi.push({ items: [segno], x: segno.x, y: segno.y });
  }
  return gruppi;
}

const riquadro = (items: Gruppo["items"], respiro: number) => {
  const xs = items.map((i) => i.x), ys = items.map((i) => i.y);
  return [
    Math.min(...xs) - respiro, Math.min(...ys) - respiro,
    Math.max(...xs) + respiro, Math.max(...ys) + respiro,
  ];
};

/** Lo stesso fondo, gli stessi colori e gli stessi comandi dell’Atlante. */
export default function MappaTracce({
  segni,
  scelto,
  onScelta,
  tutti,
  testata,
}: {
  segni: Segno[];
  scelto: string | null;
  onScelta: (id: string) => void;
  /** Vero quando un’epoca o un tipo restringono i segni: la mappa li inquadra. */
  tutti: boolean;
  testata: ReactNode;
}) {
  const [intera, setIntera] = useState(false);
  const [vista, setVista] = useState<Vista | null>(null);
  const [dati, setDati] = useState<Dati | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  // Resta qui, perché la tela si rimonta passando a pagina intera e ritorno.
  const ultima = useRef<string | null>(null);
  useEffect(() => {
    let vivo = true;
    // Senza i perimetri la mappa resta leggibile: mancano solo confine e zone.
    leggiCarta().then((d) => vivo && setDati(d), () => undefined);
    return () => {
      vivo = false;
    };
  }, []);
  useEffect(() => {
    if (intera && !dialogo.current?.open) dialogo.current?.showModal?.();
  }, [intera]);
  const tela = (
    <Tela
      segni={segni}
      scelto={scelto}
      onScelta={(id) => {
        setIntera(false);
        onScelta(id);
      }}
      tutti={tutti}
      dati={dati}
      vista={vista}
      onVista={setVista}
      ultima={ultima}
      intera={intera}
      onIntera={() => setIntera((v) => !v)}
    />
  );
  if (!intera) return <div className="au tr-mappa">{tela}</div>;
  return (
    <>
      <div className="au tr-mappa" aria-hidden>
        <div className="au-tela" />
      </div>
      <dialog
        ref={dialogo}
        className="au au-intera tr-intera"
        aria-label="Mappa di Tracce"
        onCancel={(e) => {
          e.preventDefault();
          setIntera(false);
        }}
      >
        <div className="au-cima">{testata}</div>
        {tela}
      </dialog>
    </>
  );
}

function Tela({
  segni, scelto, onScelta, tutti, dati, vista, onVista, ultima, intera, onIntera,
}: {
  segni: Segno[];
  scelto: string | null;
  onScelta: (id: string) => void;
  tutti: boolean;
  dati: Dati | null;
  vista: Vista | null;
  onVista: (v: Vista) => void;
  ultima: { current: string | null };
  intera: boolean;
  onIntera: () => void;
}) {
  const ospite = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const [[l, h], setMisura] = useState<[number, number]>([0, 0]);
  const [tema, setTema] = useState(0);
  const dita = useRef(new Map<number, [number, number]>());
  const punti = useMemo(
    () =>
      segni.map((s) => {
        const [x, y] = inMetri(...s.at);
        return { ...s, x, y };
      }),
    [segni],
  );
  const corrente = punti.find((p) => p.id === scelto);
  const casa = useMemo<Vista | null>(() => {
    if (!l || !h) return null;
    if (corrente)
      return { x: corrente.x, y: corrente.y, mpp: corrente.approximate ? 9 : 5 };
    if (tutti && punti.length) return inquadra(riquadro(punti, 600), l, h, 0.08);
    return inquadra(CITTA, l, h, 0.02);
  }, [corrente, tutti, punti, l, h]);
  const chiave = [scelto, tutti && segni.map((s) => s.id).join()].join("|");
  // La mappa si sposta quando cambia la scelta, non a ogni disegno.
  useEffect(() => {
    if (!casa || ultima.current === chiave) return;
    ultima.current = chiave;
    onVista(casa);
  }, [casa, chiave, ultima, onVista]);
  const v = vista ?? casa;

  const base = useMemo(() => {
    if (typeof Path2D === "undefined") return null;
    const p = (d: string) => new Path2D(d);
    const f = FONDO.dati;
    return {
      mare: p(f.sea), verde: p(f.green), abitato: p(f.urban), acqua: p(f.water),
      pista: p(f.runway), vie: p(f.streets), strade: p(f.main),
    };
  }, []);
  useLayoutEffect(() => {
    const el = ospite.current;
    if (!el) return;
    const misura = () => setMisura([el.clientWidth, el.clientHeight]);
    misura();
    if (typeof ResizeObserver === "undefined") return;
    const o = new ResizeObserver(misura);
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
      const px = v.mpp, k = dpr / px;
      const metri = () =>
        g.setTransform(k, 0, 0, k, (l / 2) * dpr - v.x * k, (h / 2) * dpr - v.y * k);
      const { x0, y0, x1, y1 } = FONDO;
      const sfondo = () => {
        metri();
        g.translate((x0 + x1) / 2, (y0 + y1) / 2);
        g.scale((x1 - x0) / 10000, (y1 - y0) / 10000);
      };
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.fillStyle = colori.terra;
      g.fillRect(0, 0, c.width, c.height);
      sfondo();
      for (const [forma, colore] of [
        [base.mare, colori.mare], [base.verde, colori.verde], [base.abitato, colori.abitato],
      ] as const) {
        g.fillStyle = colore;
        g.fill(forma);
      }
      metri();
      if (dati) {
        // Dove il punto è solo indicativo si vede la zona, non una precisione che manca.
        for (const p of punti) {
          if (!p.atlas || (!p.approximate && p.id !== scelto)) continue;
          const luogo = dati.luogo(p.atlas);
          if (!luogo?.forma.poligoni) continue;
          g.globalAlpha = p.id === scelto ? 0.3 : 0.13;
          g.fillStyle = colori.traccia;
          g.fill(via(luogo.forma), "evenodd");
          g.globalAlpha = p.id === scelto ? 1 : 0.45;
          g.strokeStyle = colori.traccia;
          g.lineWidth = (p.id === scelto ? 2 : 1) * px;
          g.stroke(via(luogo.forma));
        }
        g.globalAlpha = 1;
      }
      const unita = (px * 10000) / (x1 - x0);
      sfondo();
      g.lineCap = g.lineJoin = "round";
      const linea = (p: Path2D, tratto: string, spessore: number, alfa = 1) => {
        g.globalAlpha = alfa;
        g.strokeStyle = tratto;
        g.lineWidth = spessore * unita;
        g.stroke(p);
      };
      linea(base.acqua, colori.acqua, 1);
      if (px < 22) linea(base.vie, colori.via, px < 8 ? 1.4 : 0.7, 0.75);
      linea(base.pista, colori.strada, Math.max(1.5, 60 / px));
      linea(base.strade, colori.strada, px < 12 ? 2 : 1.1, 0.9);
      g.globalAlpha = 1;
      if (dati) {
        metri();
        g.strokeStyle = colori.confine;
        g.lineWidth = 1.2 * px;
        g.globalAlpha = 0.6;
        g.stroke(via(dati.comune));
        g.globalAlpha = 1;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      // Da vicino parlano i nomi dei luoghi di Tracce, scritti sopra la mappa.
      for (const { nome, grado, punto } of nomi) {
        if (grado !== 1 || px < 9) continue;
        g.font = "600 12px Inter, system-ui, sans-serif";
        const x = (punto[0] - v.x) / px + l / 2, y = (punto[1] - v.y) / px + h / 2 + 24;
        g.globalAlpha = 0.72;
        g.lineWidth = 3.5;
        g.strokeStyle = colori.alone;
        g.strokeText(nome, x, y);
        g.fillStyle = colori.testo;
        g.fillText(nome, x, y);
        g.globalAlpha = 1;
      }
    });
    return () => cancelAnimationFrame(richiesta);
  }, [l, h, v?.x, v?.y, v?.mpp, dati, punti, scelto, tema, base]);

  const muovi = useCallback(
    (n: Vista) =>
      onVista({
        x: Math.min(LATO, Math.max(0, n.x)),
        y: Math.min(LATO, Math.max(0, n.y)),
        mpp: Math.min(LARGO, Math.max(FINO, n.mpp)),
      }),
    [onVista],
  );
  const ingrandisci = useCallback(
    (fattore: number, dx = 0, dy = 0) => {
      if (!v) return;
      const mpp = Math.min(LARGO, Math.max(FINO, v.mpp / fattore));
      muovi({ x: v.x + dx * (v.mpp - mpp), y: v.y + dy * (v.mpp - mpp), mpp });
    },
    [v, muovi],
  );
  // La rotella ingrandisce a pagina intera. Nella pagina, scorre.
  useEffect(() => {
    const el = ospite.current;
    if (!el) return;
    const rotella = (e: WheelEvent) => {
      if (!intera && !e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      ingrandisci(
        Math.exp(-e.deltaY * 0.0022),
        e.clientX - r.left - r.width / 2,
        e.clientY - r.top - r.height / 2,
      );
    };
    el.addEventListener("wheel", rotella, { passive: false });
    return () => el.removeEventListener("wheel", rotella);
  }, [ingrandisci, intera]);

  const giu = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dita.current.set(e.pointerId, [e.clientX, e.clientY]);
  };
  const trascina = (e: PointerEvent<HTMLCanvasElement>) => {
    const prima = dita.current.get(e.pointerId);
    if (!prima || !v) return;
    const altra = [...dita.current].find(([id]) => id !== e.pointerId)?.[1];
    const dx = e.clientX - prima[0], dy = e.clientY - prima[1];
    dita.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (!altra) {
      muovi({ ...v, x: v.x - dx * v.mpp, y: v.y - dy * v.mpp });
      return;
    }
    const [ax, ay] = altra;
    const r = e.currentTarget.getBoundingClientRect();
    const largo = Math.hypot(prima[0] - ax, prima[1] - ay);
    const ora = Math.hypot(e.clientX - ax, e.clientY - ay);
    const cx = (e.clientX + ax) / 2 - r.left - r.width / 2;
    const cy = (e.clientY + ay) / 2 - r.top - r.height / 2;
    const mpp = Math.min(LARGO, Math.max(FINO, v.mpp * (largo / Math.max(1, ora))));
    muovi({
      x: v.x + cx * (v.mpp - mpp) - (dx / 2) * mpp,
      y: v.y + cy * (v.mpp - mpp) - (dy / 2) * mpp,
      mpp,
    });
  };
  const su = (e: PointerEvent<HTMLCanvasElement>) => {
    dita.current.delete(e.pointerId);
  };
  const tasti = (e: KeyboardEvent) => {
    if (!v || e.ctrlKey || e.metaKey || e.altKey) return;
    const passo = 60 * v.mpp;
    const mossa: Record<string, () => void> = {
      ArrowLeft: () => muovi({ ...v, x: v.x - passo }),
      ArrowRight: () => muovi({ ...v, x: v.x + passo }),
      ArrowUp: () => muovi({ ...v, y: v.y - passo }),
      ArrowDown: () => muovi({ ...v, y: v.y + passo }),
      "+": () => ingrandisci(1.5),
      "=": () => ingrandisci(1.5),
      "-": () => ingrandisci(1 / 1.5),
    };
    if (!mossa[e.key]) return;
    e.preventDefault();
    mossa[e.key]();
  };

  const sullo = (x: number, y: number) =>
    v ? [(x - v.x) / v.mpp + l / 2, (y - v.y) / v.mpp + h / 2] : [0, 0];
  const gruppi = v ? raggruppa(punti, v.mpp, scelto) : punti.map((p) => ({ items: [p], x: p.x, y: p.y }));
  // I nomi compaiono dove non coprono un segno o un altro nome.
  const occupati = gruppi.map((g) => {
    const [x, y] = sullo(g.x, g.y);
    return [x - 13, y - 13, x + 13, y + 13];
  });
  const conNome = new Set<string>();
  for (const g of [...gruppi].sort(
    (a, b) =>
      Number(b.items[0].id === scelto) - Number(a.items[0].id === scelto) ||
      b.items[0].count - a.items[0].count,
  )) {
    const [primo] = g.items;
    if (!v || g.items.length > 1) continue;
    if (v.mpp > 16 && gruppi.length > 14 && primo.count < 2 && primo.id !== scelto) continue;
    const [x, y] = sullo(g.x, g.y);
    const box = [x + 14, y - 10, x + 20 + primo.name.length * 7, y + 10];
    if (box[2] > l - 4 || y < 14 || y > h - 60) continue;
    if (occupati.some(([a, b, c, d]) => box[0] < c && box[2] > a && box[1] < d && box[3] > b)) continue;
    occupati.push(box);
    conNome.add(primo.id);
  }
  return (
    <div className="au-tela" ref={ospite} data-intera={intera || undefined}>
      <canvas
        ref={tela}
        tabIndex={0}
        role="application"
        aria-roledescription="mappa"
        aria-label="Mappa delle tracce. Frecce per spostarsi, più e meno per ingrandire. Gli stessi luoghi sono nell’elenco."
        onPointerDown={giu}
        onPointerMove={trascina}
        onPointerUp={su}
        onPointerCancel={su}
        onKeyDown={tasti}
      />
      {gruppi.map((g) => {
        const [x, y] = sullo(g.x, g.y);
        const [primo] = g.items;
        const molti = g.items.length > 1;
        if (v && (x < -20 || y < -20 || x > l + 20 || y > h + 20)) return null;
        return (
          <button
            key={g.items.map((i) => i.id).join()}
            type="button"
            className="tr-segno"
            data-tipo={molti ? undefined : primo.kind}
            data-molti={molti || undefined}
            data-nome={conNome.has(primo.id) || undefined}
            aria-current={primo.id === scelto ? "true" : undefined}
            style={{ transform: `translate(${x}px, ${y}px)` }}
            aria-label={
              molti
                ? "Ingrandisci: " + g.items.map((i) => i.name).join(", ")
                : primo.name + ", " + primo.count + (primo.count === 1 ? " traccia" : " tracce")
            }
            title={molti ? undefined : primo.name + " · " + kinds[primo.kind]}
            onClick={() =>
              molti ? muovi(inquadra(riquadro(g.items, 90), l, h, 0.2)) : onScelta(primo.id)
            }
          >
            <i>{molti ? g.items.length : ""}</i>
            {!molti && <span>{primo.name}</span>}
          </button>
        );
      })}
      <div className="au-comandi">
        <button type="button" aria-label="Ingrandisci" onClick={() => ingrandisci(1.7)}>
          <Plus aria-hidden size={19} />
        </button>
        <button type="button" aria-label="Riduci" onClick={() => ingrandisci(1 / 1.7)}>
          <Minus aria-hidden size={19} />
        </button>
        <button
          type="button"
          aria-label="Inquadra tutti i luoghi"
          onClick={() => l && punti.length && muovi(inquadra(riquadro(punti, 700), l, h, 0.06))}
        >
          <Scan aria-hidden size={18} />
        </button>
        <button
          type="button"
          aria-label={intera ? "Riduci la mappa" : "Mappa a pagina intera"}
          onClick={onIntera}
        >
          {intera ? <Minimize2 aria-hidden size={18} /> : <Maximize2 aria-hidden size={18} />}
        </button>
      </div>
      <a className="au-credito" href="https://www.openstreetmap.org/copyright">
        © OpenStreetMap
      </a>
    </div>
  );
}
