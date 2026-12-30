import { zonaCitta, zoneDiOmi, zoneInOrdine } from "@/lib/zoneCitta";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import production from "../../../config/production.json";
import { lazy, Suspense, useState, useRef, useEffect, useMemo } from "react";
import type { Map as LeafletMap } from "leaflet";
import {
  ArrowDownToLine,
  ChevronLeft,
  ChevronRight,
  Copy,
  MapPin,
  Play,
  Pause,
  Plus,
  Printer,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { AtlasSwitcher } from "../AtlasShell";
import { atlasColors, atlasScale } from "@/lib/spatial/atlasView";
import {
  M,
  G,
  V,
  groups,
  defaults,
  quote,
  unit,
  label,
  short,
  pct,
  fmt,
  stats,
  median,
  asIndex,
  basis,
  zones,
  times,
  last,
  origin,
  title,
  saveFile,
  csvFile,
  type Settings,
} from "./model";
import { Lines, Patterns } from "./Charts";
import { HousingMap, features } from "./Map";
import { Cost, Locality, Cities, Sales, Listings, Timeline } from "./Insights";
import "./housing.css";

const Offers = lazy(() => import("./Offers"));
const Changes = lazy(() => import("./Changes"));
const Micro = lazy(() => import("./Micro"));
const modes = ["Valori", "Variazione", "Due mappe"] as const;
const tabs = [
  "Scheda della zona",
  "Quanto costa?",
  "Traiettorie",
  "Altre città",
  "Compravendite",
  "Annunci",
  "Trasformazioni",
  "Tutte le zone",
  "Fonti e dati",
];
const palette = atlasScale([1, 2, 3, 4, 5]).map((x) => x.color);
const diverging = atlasScale([-10, -1, 0, 1, 10], true).map((x) => x.color);
const read = () => new URLSearchParams(location.search);
const find = (p: string | null, d: number) =>
  times.includes(p ?? "") ? times.indexOf(p!) : d;
const option = (s: string) =>
  s
    .replace("Abitazioni di tipo economico", "Abitazioni economiche")
    .replace("Ville e Villini", "Ville e villini");
const decimals = (m: string) => (m === "sale" ? 0 : 2);

export default function Explorer() {
  const url = useMemo(read, []);
  useEffect(() => {
    const old = document.title;
    document.title = "Atlante immobiliare di Lamezia Terme — a Lumera";
    return () => {
      document.title = old;
    };
  }, []);
  // Preserve published bookmarks to the earlier street, census and OMI reports.
  const scale = url.get("scala");
  if (scale === "annunci") return <Offers url={url} />;
  if (
    scale === "vie" ||
    scale === "sezioni" ||
    (!scale && ["zone", "tipo", "modo", "confini"].some((k) => url.has(k)))
  ) {
    return <ZoneExplorer url={url} />;
  }
  return (
    <Suspense
      fallback={
        <div className="civic-wrap py-6">
          <ListSkeleton label="Calcolo delle variazioni per foglio…" rows={6} />
        </div>
      }
    >
      <Changes />
    </Suspense>
  );
}

function ZoneExplorer({ url }: { url: URLSearchParams }) {
  const maps = useMemo(() => new Set<LeafletMap>(), []);
  const [micro, setMicro] = useState(() =>
    ["vie", "fogli", "sezioni"].includes(url.get("scala") ?? ""),
  );
  const [s, set] = useState<Settings>(() => ({
    ...defaults,
    kind: groups.includes(url.get("tipo") ?? "")
      ? url.get("tipo")!
      : defaults.kind,
    metric: url.get("mercato") === "rent" ? "rent" : "sale",
    real: url.get("euro") === "2025",
    fixed: url.get("confini") !== "originali",
    tolerance: url.get("copertura") === "0.99" ? 0.99 : 0.95,
  }));
  const [end, move] = useState(
      Math.max(s.fixed ? origin : 0, find(url.get("al"), last)),
    ),
    [start, from] = useState(find(url.get("dal"), last - 10));
  const [view, change] = useState(
    end > (s.fixed ? origin : 0) &&
      (s.fixed || url.get("modo") !== "1") &&
      [0, 1, 2].includes(Number(url.get("modo")))
      ? Number(url.get("modo"))
      : 0,
  );
  const [active, open] = useState(0),
    [index, indexed] = useState(false),
    [playing, play] = useState(false),
    [roads, roadsOn] = useState(false);
  const [camera, locate] = useState({ id: 0, focus: "" }),
    [copied, copy] = useState("");
  const [ids, pick] = useState(() =>
    [...new Set((url.get("zone") ?? "B6").split(","))].slice(0, 4),
  );
  const [filters, show] = useState(false);
  const [zona, setZona] = useState("");
  const box = useRef<HTMLElement>(null),
    top = useRef<HTMLDivElement>(null);
  const originIndex = s.fixed ? origin : 0,
    ref = s.fixed ? last : end,
    p = times[end],
    first = Math.max(originIndex, Math.min(start, end - 1));
  const selected = zones(end, s.fixed),
    usable = selected.filter((z) => quote(z, end, s));
  const picked = ids.filter((z) => selected.includes(z));
  if (!picked.length) picked.push(usable[0] ?? selected[0]);
  // I nomi delle zone valgono per i confini OMI in vigore dal 2024.
  const current = ref >= times.indexOf("20242");
  const z = picked[0],
    inside = zoneDiOmi(z),
    place = zonaCitta(zona)?.omi === z ? zonaCitta(zona) : inside[0],
    info = stats(z, end, first, s),
    v = info.v;
  const rows = selected.map((id) => ({ id, ...stats(id, end, first, s) }));
  const measureBasis = v?.basis ?? (s.metric === "rent" ? "N" : "L");
  const sorted = rows
    .filter((a) => a.v?.basis === measureBasis)
    .map((a) => a.v!.mid)
    .sort((a, b) => a - b);
  const d = decimals(s.metric),
    med = median(sorted);
  const comparable = rows.flatMap((a) =>
    a.v?.basis === measureBasis && a.change != null && first < end
      ? [a.change]
      : [],
  );
  const medianChange = median(comparable);
  const limits =
    view === 1
      ? [-10, -1, 1, 10]
      : s.metric === "sale"
        ? [550, 700, 850, 1000]
        : [2.5, 3.5, 4.5, 5.5];
  const colors = view === 1 ? diverging : palette;
  const settings = (a: Partial<Settings>) => {
    set((old) => ({ ...old, ...a }));
    play(false);
  };
  const focus = (id: string) => locate((c) => ({ id: c.id + 1, focus: id }));
  function when(i: number) {
    const n = Math.max(originIndex, Math.min(last, i));
    move(n);
    if (n <= start) from(Math.max(originIndex, n - 1));
    if (n === originIndex) change(0);
  }
  function choose(id: string, zoom = false) {
    pick([id, ...picked.slice(1).filter((t) => t !== id)]);
    if (zoom) focus(id);
  }
  const go = (n: number) => {
    open(n);
    requestAnimationFrame(() => {
      box.current?.scrollIntoView({ block: "start" });
      box.current?.focus({ preventScroll: true });
    });
  };
  const type = s.kind.split("|")[0];
  const offset = s.fixed ? origin : 0;
  const series = picked.map((id) => {
    const a = stats(id, end, first, s);
    const vals = a.seq.map((pt) =>
      pt && a.v?.basis === measureBasis ? pt.mid : null,
    );
    return {
      name: id,
      data: (index ? asIndex(vals, first) : vals).slice(offset),
    };
  });
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (end >= last) play(false);
      else when(end + 1);
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [playing, end]);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => copy(""), 5000);
    return () => clearTimeout(t);
  }, [copied]);
  const share = async () => {
    const params = new URLSearchParams({
      tema: "casa",
      dal: times[first],
      al: p,
      mercato: s.metric,
      tipo: s.kind,
      confini: s.fixed ? "costanti" : "originali",
      euro: s.real ? "2025" : "correnti",
      zone: picked.join(","),
      modo: String(view),
      copertura: String(s.tolerance),
    });
    const href =
      (location.protocol === "file:"
        ? `${production.origin}/atlante-territoriale/`
        : location.origin + location.pathname) +
      "?" +
      params;
    try {
      await navigator.clipboard.writeText(href);
      copy("Link copiato");
    } catch {
      copy(href);
    }
  };
  const exportCsv = () => {
    const output: unknown[][] = [
      [
        "semestre",
        "zona",
        "denominazione",
        "link_zona",
        "tipologia",
        "stato",
        "vendita_min_euro_mq",
        "vendita_max_euro_mq",
        "superficie_vendita",
        "canone_min_euro_mq_mese",
        "canone_max_euro_mq_mese",
        "superficie_canone",
        "cartografia_web",
        "copertura",
        "fonte",
      ],
    ];
    for (const t of times)
      for (const [kind, zone] of Object.entries(M.raw[t]))
        for (const [code, row] of Object.entries(zone))
          output.push([
            t,
            code,
            M.names[t][code],
            M.links[t][code],
            ...kind.split("|"),
            ...row,
            G.shapes[G.index[t]]?.[code] ? "sì" : "no",
            t < "20091" ? "appendice parziale" : "serie",
            "Agenzia delle Entrate - OMI · CC BY 4.0",
          ]);
    saveFile("Lamezia_OMI.csv", csvFile(output), "text/csv;charset=utf-8");
  };
  const exportGeo = () => {
    const o = features(end, s.fixed);
    for (const f of o.features) {
      const id = f.properties!.zona,
        q = stats(id, end, first, s);
      f.properties = {
        zona: id,
        periodo: p,
        confini: times[ref],
        nome: title(id, ref),
        tipo: s.kind,
        misura: s.metric,
        base: q.v?.basis ?? null,
        euro: s.real ? "2025" : "correnti",
        min: q.v?.lo ?? null,
        max: q.v?.hi ?? null,
        medio: q.v?.mid ?? null,
        stima: q.v?.estimated ?? null,
        copertura: q.v?.coverage ?? null,
        dal: times[first],
        var_pct: first < end ? q.change : null,
        fonte:
          "Agenzia delle Entrate - OMI · CC BY 4.0 · a Lumera · geometrie semplificate",
      };
    }
    saveFile(
      "Lamezia_" + p + ".geojson",
      JSON.stringify(o),
      "application/geo+json",
    );
  };
  const map = (i: number) => {
    const area = zones(i, s.fixed),
      values: Record<string, number | null> = {},
      bases: Record<string, string> = {};
    for (const id of area) {
      const q = quote(id, i, s);
      values[id] =
        q?.basis !== measureBasis
          ? null
          : view === 1
            ? stats(id, i, first, s).change
            : q.mid;
      bases[id] = q?.basis ?? "";
    }
    return (
      <HousingMap
        key={i === end ? "end" : "start"}
        i={i}
        s={s}
        maps={maps}
        camera={camera}
        picked={picked}
        values={values}
        bases={bases}
        palette={colors}
        limits={limits}
        delta={view === 1}
        select={(id) => {
          if (i !== end && !s.fixed) {
            when(i);
            change(0);
          }
          choose(id);
        }}
        roads={roads}
        compare={view === 2}
        reset={() => focus("")}
      />
    );
  };
  const panel = { s, z, end, start: first };
  const chooseFilter = (newKind: string) => {
    settings({ kind: newKind });
    if (!M.raw[p][newKind]) {
      const next = times.findLastIndex((t) => !!M.raw[t][newKind]);
      if (next >= 0) {
        move(next);
        change(0);
        from(Math.max(0, next - 10));
        if (next < origin) settings({ fixed: false });
      }
    }
  };
  if (micro)
    return (
      <Suspense fallback={<p role="status">Apertura dello stradario…</p>}>
        <Micro
          back={(codes, metric) => {
            if (codes?.length) {
              pick(codes);
              set({ ...defaults, metric: metric ?? "sale" });
              move(last);
              from(last - 10);
              change(0);
              open(0);
              focus(codes.length === 1 ? codes[0] : "");
              indexed(false);
            }
            setMicro(false);
            window.scrollTo(0, 0);
          }}
        />
      </Suspense>
    );
  return (
    <div ref={top} className="atlas-explorer hm">
      <h1 className="sr-only">Atlante immobiliare di Lamezia Terme</h1>
      <header className="hm-head">
        <AtlasSwitcher edition="housing" />
        <a
          className="hm-icon hm-changes"
          href={
            "?tema=casa&scala=variazioni&mercato=" +
            s.metric +
            (s.real ? "&euro=2025" : "")
          }
        >
          Fogli catastali
        </a>
        <button
          className="hm-icon hm-micro"
          onClick={() => {
            play(false);
            show(false);
            setMicro(true);
            window.scrollTo(0, 0);
          }}
        >
          <MapPin size={16} /> Cerca una via
        </button>
        <div className="hm-group">
          {["Vendite", "Affitti"].map((l, i) => (
            <button
              key={l}
              aria-pressed={s.metric === (i ? "rent" : "sale")}
              onClick={() => settings({ metric: i ? "rent" : "sale" })}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="hm-group hm-mode">
          {modes.map((l, i) => (
            <button
              key={l}
              disabled={i > 0 && end <= originIndex}
              aria-pressed={view === i}
              onClick={() => {
                if (i === 1 && !s.fixed) {
                  settings({ fixed: true });
                  if (end <= origin) {
                    move(last);
                    from(last - 10);
                  }
                }
                change(i);
              }}
            >
              {l}
            </button>
          ))}
        </div>
        <button
          className="hm-icon"
          onClick={() => show(!filters)}
          aria-expanded={filters}
        >
          <SlidersHorizontal size={17} /> Filtri
        </button>
        <button
          className="hm-icon"
          onClick={share}
          aria-label="Copia link alla selezione"
          title="Copia link alla selezione"
        >
          <Copy size={17} />
        </button>
        {copied && (
          <span className="hm-pop" role="status">
            {copied}
          </span>
        )}
      </header>
      {filters && (
        <div className="hm-options">
          <label>
            Tipologia
            <select
              value={type}
              onChange={(e) => chooseFilter(e.target.value + "|NORMALE")}
            >
              {[...new Set(groups.map((v) => v.split("|")[0]))].map((t) => (
                <option key={t} value={t}>
                  {option(t)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Stato
            <select
              value={s.kind}
              onChange={(e) => chooseFilter(e.target.value)}
            >
              {groups
                .filter((g) => g.startsWith(type + "|"))
                .map((g) => (
                  <option key={g} value={g}>
                    {g.split("|")[1].toLowerCase()}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Valuta
            <select
              value={+s.real}
              onChange={(e) => settings({ real: !!+e.target.value })}
            >
              <option value="0">Euro correnti</option>
              <option value="1">Euro 2025 · FOI</option>
            </select>
          </label>
          <label>
            Geografia
            <select
              value={+s.fixed}
              onChange={(e) => {
                settings({ fixed: !!+e.target.value });
                change(0);
                if (+e.target.value && end < origin) {
                  move(last);
                  from(last - 10);
                }
                focus("");
              }}
            >
              <option value="1">Confini costanti · {short(last)}</option>
              <option value="0">Originali del semestre</option>
            </select>
          </label>
          {s.fixed && (
            <label>
              Copertura minima
              <select
                value={s.tolerance}
                onChange={(e) => settings({ tolerance: +e.target.value })}
              >
                <option value="0.95">95%</option>
                <option value="0.99">99%</option>
              </select>
            </label>
          )}
          <label>
            Fonte
            <select value="omi" onChange={(e) => go(+e.target.value)}>
              <option value="omi">Quotazioni OMI</option>
              <option value="5">Annunci comunali ↘</option>
              <option value="4">Volumi OMI ↘</option>
              <option value="8">Atti e disponibilità ↘</option>
            </select>
          </label>
          <label>
            Sfondo
            <select value={+roads} onChange={(e) => roadsOn(!!+e.target.value)}>
              <option value="0">Atlante</option>
              <option value="1">Strade · OSM</option>
            </select>
          </label>
        </div>
      )}
      <div className="hm-layout">
        <div className="hm-left">
          <div className="hm-meta">
            <span>
              {option(type)} · {s.kind.split("|")[1].toLowerCase()}
            </span>
            <button onClick={() => settings({ real: !s.real })}>
              {s.real ? "Euro 2025" : "Euro correnti"} ⇄
            </button>
          </div>
          <div className={"hm-canvas" + (view === 2 ? " hm-dual" : "")}>
            {view === 2 && map(first)}
            {map(end)}
          </div>
          <div className="hm-legend">
            <b>
              {view === 1 ? "Δ %" : unit(s.metric)} · {basis(measureBasis)}
            </b>
            {colors.map((c, i) => (
              <span key={c}>
                <i style={{ background: c }} />
                {i === 0
                  ? "< " + fmt(limits[0], 1)
                  : i === 4
                    ? "≥ " + fmt(limits[3], 1)
                    : fmt(limits[i - 1], 1) + " – <" + fmt(limits[i], 1)}
              </span>
            ))}
            <span>
              <i style={{ background: atlasColors.missing }} />
              N.d. o altra base
            </span>
          </div>
          <div className="hm-time">
            <div className="hm-timehead">
              <label>
                Da
                <select
                  aria-label="Semestre iniziale"
                  value={first}
                  disabled={end === originIndex}
                  onChange={(e) => from(+e.target.value)}
                >
                  {times.map((t, i) =>
                    i >= originIndex && i <= Math.max(end - 1, originIndex) ? (
                      <option key={t} value={i}>
                        {short(i)}
                      </option>
                    ) : null,
                  )}
                </select>
              </label>
              <button
                aria-label="Semestre precedente"
                disabled={end <= originIndex}
                onClick={() => when(end - 1)}
              >
                <ChevronLeft size={17} />
              </button>
              <button
                aria-label={playing ? "Pausa" : "Riproduci serie"}
                className="hm-start"
                onClick={() => {
                  if (!playing && end === last)
                    when(view === 0 ? first : Math.min(last, first + 1));
                  play(!playing);
                }}
              >
                {playing ? <Pause size={15} /> : <Play size={15} />}
              </button>
              <button
                aria-label="Semestre successivo"
                disabled={end === last}
                onClick={() => when(end + 1)}
              >
                <ChevronRight size={17} />
              </button>
              <label>
                A
                <select
                  aria-label="Semestre finale"
                  value={end}
                  onChange={(e) => when(+e.target.value)}
                >
                  {times.map((t, i) =>
                    i >= originIndex ? (
                      <option key={t} value={i}>
                        {short(i)}
                      </option>
                    ) : null,
                  )}
                </select>
              </label>
            </div>
            <input
              aria-label="Scorri i semestri"
              aria-valuetext={label(end)}
              type="range"
              min={originIndex}
              max={last}
              value={end}
              onChange={(e) => {
                play(false);
                when(+e.target.value);
              }}
            />
            <div className="hm-between">
              <span>{short(originIndex)}</span>
              <button
                onClick={() => {
                  settings({ fixed: !s.fixed });
                  change(0);
                  if (!s.fixed && end < origin) {
                    move(last);
                    from(last - 10);
                  }
                  focus("");
                }}
              >
                {s.fixed
                  ? "Confini costanti · " + short(last)
                  : "Confini del semestre"}{" "}
                ⇄
              </button>
              <span>{short(last)}</span>
            </div>
          </div>
          {s.fixed && medianChange != null && (
            <p className="hm-story">
              Da {short(first)} a {short(end)} · mediana delle variazioni{" "}
              {s.real ? "reali" : "nominali"} in {comparable.length} zone{" "}
              <b>{pct(medianChange)}</b>
            </p>
          )}
          <p className="hm-credit">
            Agenzia delle Entrate – OMI · Fondo ISTAT · CC BY 4.0 ·{" "}
            {s.fixed
              ? "Storico stimato per quota di superficie."
              : "Zone originarie, non sempre confrontabili."}{" "}
            {s.fixed && (
              <button
                onClick={() => {
                  settings({ fixed: false });
                  change(0);
                  move(0);
                  from(0);
                  go(7);
                }}
              >
                Archivio dal 2006 ↘
              </button>
            )}{" "}
            {p < "20091" ? "Archivio parziale sui codici del 2009." : ""}{" "}
            {p === "20182"
              ? "R1 incompleta, omessa dalla mappa."
              : p === "20141"
                ? "Nessun perimetro disponibile."
                : p >= "20142" && p <= "20161"
                  ? "E6 non cartografabile."
                  : ""}{" "}
            {p === "20242" ? "E8 e R2 si sovrappongono." : ""}
          </p>
        </div>
        <aside className="hm-side">
          <div className="hm-zone">
            <MapPin size={17} />
            <select
              aria-label="Zona in primo piano"
              value={(current && place?.id) || z}
              onChange={(e) => {
                setZona(e.target.value);
                choose(zonaCitta(e.target.value)?.omi ?? e.target.value, true);
              }}
            >
              {current
                ? zoneInOrdine.map(({ id, nome }) => (
                    <option key={id} value={id}>
                      {nome}
                    </option>
                  ))
                : selected.map((id) => (
                    <option key={id} value={id}>
                      {id} · {title(id, ref)}
                    </option>
                  ))}
            </select>
          </div>
          <div className="hm-between">
            <h2>
              {current && place ? place.nome : title(z, ref)}
              <small>
                Zona OMI {z}
                {current && place && title(z, ref) !== place.nome
                  ? " · " + title(z, ref)
                  : ""}
              </small>
            </h2>
            <button
              className="hm-target"
              onClick={() => focus(z)}
              aria-label="Ingrandisci zona"
            >
              <MapPin size={18} />
            </button>
          </div>
          {v ? (
            <>
              <div className="hm-value">
                <strong>{fmt(v.mid, d)}</strong> {unit(s.metric)}{" "}
                <span>
                  {pct(first < end ? info.change : null)}
                  {info.change != null && first < end
                    ? " dal " + short(first)
                    : ""}
                </span>
              </div>
              <p className="hm-note">
                Punto medio {v.estimated ? "stimato" : "OMI"} · superficie{" "}
                {basis(v.basis)} · {short(end)}
              </p>
              <div className="hm-range">
                <span>
                  Minimo <b>{fmt(v.lo, d)}</b>
                </span>
                <span>
                  Massimo <b>{fmt(v.hi, d)}</b>
                </span>
              </div>
              <div className="hm-rail">
                <i />
              </div>
              <p>
                {med != null && sorted.length > 1 && (
                  <>
                    La mediana delle {sorted.length} zone confrontabili è{" "}
                    <b>
                      {fmt(med, d + 1)} {unit(s.metric)}
                    </b>
                    .{" "}
                    {sorted.at(-1)! <= v.mid + 0.00001 ? (
                      "È il valore più alto."
                    ) : (
                      <>
                        Zone con valore più alto ·{" "}
                        {sorted.filter((n) => n > v.mid + 0.00001).length}.
                      </>
                    )}
                  </>
                )}
              </p>
            </>
          ) : (
            <p className="hm-alert">
              Non c’è un intervallo utilizzabile con questi filtri.{" "}
              {usable.length
                ? "Scegli una zona colorata o cambia tipologia."
                : "Prova un altro semestre o seleziona i confini originari."}
            </p>
          )}
          {["C4", "D18"].includes(z) &&
            s.fixed &&
            first < times.indexOf("20242") &&
            end >= times.indexOf("20242") && (
              <p className="hm-alert">
                Forte salto al cambio dei confini nel 2024. Il confronto include
                l’effetto della riclassificazione.
              </p>
            )}
          <div className="hm-between">
            <h3>Andamento nel tempo</h3>
            <button className="hm-link" onClick={() => indexed(!index)}>
              {index ? "Mostra euro" : "Base 100"}
            </button>
          </div>
          <Lines
            compact
            lines={series}
            start={first - offset}
            end={end - offset}
            labels={times.slice(offset).map((_, i) => short(i + offset))}
            onPick={(i) => when(i + offset)}
          />
          <p className="hm-note">
            {index ? "Base 100 al " + short(first) + ". " : ""}
            {s.fixed
              ? "Prima del 2024 S2 i confini cambiano. Le interruzioni sono dati mancanti o non omogenei."
              : "La curva collega solo perimetri e codici invariati."}{" "}
            {s.metric === "rent"
              ? "Superfici nette e lorde sono separate."
              : ""}
          </p>
          <div className="hm-pills">
            {picked.map((id, i) => (
              <button
                key={id}
                title={title(id, ref)}
                onClick={() =>
                  i ? pick(picked.filter((k) => k !== id)) : focus(id)
                }
              >
                {id}
                {i > 0 && <X size={12} />}
              </button>
            ))}
            {picked.length < 4 && (
              <label className="hm-add">
                <Plus size={14} /> Confronta
                <select
                  aria-label="Aggiungi zona al confronto"
                  value=""
                  onChange={(e) => pick([...picked, e.target.value])}
                >
                  <option value="" disabled>
                    Scegli una zona
                  </option>
                  {rows
                    .filter(
                      (a) =>
                        !picked.includes(a.id) && a.v?.basis === measureBasis,
                    )
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.id} · {title(a.id, ref)}
                      </option>
                    ))}
                </select>
              </label>
            )}
          </div>
          <div className="hm-quick">
            <button onClick={() => go(0)}>Scheda della zona ↓</button>
            <button onClick={() => go(1)}>Quanto costa?</button>
          </div>
        </aside>
      </div>
      <section
        className="hm-bottom"
        ref={box}
        tabIndex={-1}
        aria-label="Approfondimenti"
      >
        <nav aria-label="Esplora il mercato">
          {tabs.map((t, i) => (
            <button key={t} aria-pressed={active === i} onClick={() => go(i)}>
              {t}
            </button>
          ))}
        </nav>
        <div className="hm-content">
          <div className="hm-between hm-print">
            <button
              className="hm-link"
              onClick={() => top.current?.scrollIntoView()}
            >
              ↑ Torna alla mappa
            </button>
            <button onClick={() => window.print()}>
              <Printer size={15} /> Stampa
            </button>
          </div>
          {active === 0 && <Locality {...panel} />}
          {active === 1 && <Cost {...panel} />}
          {active === 2 &&
            (s.fixed ? (
              <Patterns
                {...panel}
                picked={picked}
                select={(id) => choose(id)}
              />
            ) : (
              <button
                className="hm-link"
                onClick={() => {
                  settings({ fixed: true });
                  move(last);
                  from(last - 10);
                }}
              >
                Per confrontare le traiettorie attiva i confini costanti →
              </button>
            ))}
          {active === 3 && <Cities {...panel} />}
          {active === 4 && <Sales />}
          {active === 5 && <Listings />}
          {active === 6 && <Timeline {...panel} />}
          {active === 7 && (
            <div className="hm-overflow">
              <table>
                <caption>
                  {label(end)} · {unit(s.metric)} ·{" "}
                  {s.real ? "euro 2025" : "euro correnti"} ·{" "}
                  {s.fixed ? "confini costanti" : "valori originari"}
                </caption>
                <thead>
                  <tr>
                    <th>Zona</th>
                    <th>Superficie</th>
                    <th>Min.</th>
                    <th>Medio</th>
                    <th>Max.</th>
                    <th>Δ 1 anno</th>
                    <th>Δ 5 anni</th>
                    <th>Δ 10 anni</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((a) => (
                    <tr key={a.id}>
                      <th>
                        <button
                          onClick={() => {
                            choose(a.id, true);
                            top.current?.scrollIntoView();
                          }}
                        >
                          {a.id} · {title(a.id, ref)}
                        </button>
                      </th>
                      <td>{basis(a.v?.basis)}</td>
                      <td>{fmt(a.v?.lo, d)}</td>
                      <td>
                        {fmt(a.v?.mid, d)}
                        {a.v?.estimated ? " *" : ""}
                      </td>
                      <td>{fmt(a.v?.hi, d)}</td>
                      <td>{pct(a.year)}</td>
                      <td>{pct(a.five)}</td>
                      <td>{pct(a.ten)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                * Stima su confini costanti. Un trattino indica un dato assente
                o non confrontabile.
              </p>
              {sorted.length > 1 && (
                <p>
                  Dispersione dei punti medi su superficie {basis(measureBasis)}{" "}
                  · da {fmt(sorted[0], d)} a {fmt(sorted.at(-1), d)}{" "}
                  {unit(s.metric)}. Rapporto massimo/minimo{" "}
                  {fmt(sorted.at(-1)! / sorted[0], 2)}.
                </p>
              )}
            </div>
          )}
          {active === 8 && (
            <div className="hm-split">
              <section>
                <h2>Da dove vengono i numeri?</h2>
                <p>
                  L’
                  <a
                    className="hm-link"
                    href="https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/index.htm"
                  >
                    Agenzia delle Entrate – OMI
                  </a>{" "}
                  pubblica intervalli per zona, non prezzi pagati né perizie. Il punto medio
                  è la semisomma degli estremi.
                </p>
                <details className="method">
                  <summary>Serie, confini e licenze</summary>
                  <p>Riscontro campionario della trascrizione OMI · <a className="hm-link" href="https://zornade.com">Dati elaborati da Zornade</a>. Il riscontro resta escluso da calcoli e download.</p>
                  <p>
                    Serie 2009–{short(last)} da{" "}
                    <a
                      className="hm-link"
                      href="https://github.com/addisfederico-web/omi-portale"
                    >
                      Federico Addis
                    </a>
                    , controllo finale con{" "}
                    <a
                      className="hm-link"
                      href="https://cruscotto-italia.dati.gov.it/"
                    >
                      Cruscotto Italia
                    </a>
                    . Appendice 2006–08 su 24 codici del 2009. Nessuna mappa prima
                    del 2012 o per il primo semestre 2014. I confini storici
                    derivano da GeoPOI, riparati e semplificati per il web. Omessi
                    E6 dal 2014 S2 al 2016 S1 e R1 nel 2018 S2 per anomalie
                    geometriche.
                  </p>
                  <p>
                    Per confrontare zone costanti si ponderano minimo e massimo
                    per superficie intersecata con i confini di {short(last)},
                    escludendo sovrapposizioni e coperture inferiori al{" "}
                    {s.tolerance * 100}%. I pesi descrivono terreno, non
                    abitazioni. I valori sono stime, particolarmente fragili nelle
                    aree rurali. Nessun riempimento dei semestri mancanti. La
                    scala percentuale ha una fascia centrale fra −1% e +1%.
                  </p>
                  <p>
                    Annotazioni e dati ISTAT, FOI senza tabacchi (media
                    semestrale, euro 2025), MEF, Banca d’Italia, ANNCSU e ISPRA
                    sono descritti nel{" "}
                    <a
                      className="hm-link"
                      href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/tree/main/docs/geo/casa"
                    >
                      metodo e audit ↗
                    </a>
                    . Rielaborazioni di Lumera. Licenza OMI secondo AgID e fondo
                    ISTAT{" "}
                    <a
                      className="hm-link"
                      href="https://creativecommons.org/licenses/by/4.0/"
                    >
                      CC BY 4.0
                    </a>
                    . La licenza non è stata verificata separatamente per ogni
                    edizione storica.
                  </p>
                </details>
              </section>
              <div>
                <h2>Scarica i dati</h2>
                <div className="hm-pills">
                  <button onClick={exportCsv}>
                    <ArrowDownToLine size={15} /> Serie originali CSV
                  </button>
                  <button disabled={!G.index[times[ref]]} onClick={exportGeo}>
                    <ArrowDownToLine size={15} /> Mappa GeoJSON
                  </button>
                  <a
                    className="hm-link"
                    href={
                      import.meta.env.BASE_URL + "data/casa/Lamezia_OMI.zip"
                    }
                    download="Lamezia_OMI.zip"
                  >
                    GeoPackage · ZIP 4,7 MB ↓
                  </a>
                </div>
                <p>Le righe assenti non sono zeri.</p>
                <details className="method">
                  <summary>Che cosa contengono i file</summary>
                  <p>
                    Il CSV conserva gli intervalli nominali di Lamezia per
                    tipologia e stato. Il GeoJSON usa i filtri della mappa e i
                    confini semplificati. Il GeoPackage include i perimetri
                    integrali con gli indicatori di qualità e tutte le dieci città
                    nella tabella delle quotazioni. Le righe assenti non sono
                    zeri.
                  </p>
                </details>
                <h3>Volumi e approfondimenti</h3>
                {V.sources.map((v, i) => (
                  <p key={i}>
                    <a className="hm-link" href={v.url}>
                      {v.title} ↗
                    </a>
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
