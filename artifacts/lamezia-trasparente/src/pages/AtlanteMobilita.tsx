import { ArchivePlaces } from "@/components/ArchivePlaces";
import { useState, useRef } from "react";
import {
  BusFront,
  TrainFront,
  Plane,
  Plus,
  Minus,
  Maximize2,
  Printer,
  Search,
  X,
} from "lucide-react";
import { stops, directory, type Line } from "./busStops";
import { order, lines, places, tags } from "./busMap";
import "./mobilita.css";

function curve(path: string) {
  const pts = path
    .split(" ")
    .map((p) => p.split(",").map(Number) as [number, number]);
  const step = ([x, y]: [number, number], [a, b]: [number, number]) => {
    const dx = a - x,
      dy = b - y,
      t = Math.min(0.42, 13 / Math.hypot(dx, dy));
    return [x + dx * t, y + dy * t].join(" ");
  };
  return pts
    .map((p, i) => {
      const prev = pts[i - 1],
        next = pts[i + 1];
      return !prev
        ? "M" + p.join(" ")
        : !next
          ? "L" + p.join(" ")
          : "L" + step(p, prev) + " Q" + p.join(" ") + " " + step(p, next);
    })
    .join(" ");
}
const tracks = order.map((id) => ({
  id,
  paths: lines[id].slice(2).map(curve),
}));
const ink = "hsl(208.2 61.4% 16.3%)";
const paper = "hsl(60.0 40.0% 98.0%)";
const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
// Only exact normalised names are linked in the stop list. Keep direction
// qualifiers and different stations separate, even when names look similar.
const servingByName = new Map<string, Set<Line>>();
for (const id of order) {
  for (const s of stops[id]) {
    const key = normalise(s);
    const entry = servingByName.get(key) ?? new Set<Line>();
    entry.add(id);
    servingByName.set(key, entry);
  }
}
function alsoAt(stop: string, id: Line) {
  return Array.from(servingByName.get(normalise(stop)) ?? []).filter(
    (other) => other !== id,
  );
}
function Code({ id }: { id: Line }) {
  return <b style={{ background: lines[id][0] }}>{id}</b>;
}
export function AtlanteMobilita() {
  const [line, setLine] = useState<Line | null>(
    () =>
      order.find(
        (id) => id === new URLSearchParams(window.location.search).get("linea"),
      ) ?? null,
  );
  const [place, setPlace] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [zoom, setZoom] = useState(1);
  const view = useRef<HTMLDivElement>(null);
  const node = place === null ? null : places[place];
  const q = normalise(query);
  const containsQuery = (text: string) =>
    text
      .split(/[^a-zA-Z0-9À-ÿ]+/)
      .some((_, i, words) => normalise(words.slice(i).join("")).startsWith(q));
  const matches = order.filter(
    (id) =>
      !q ||
      (/^\d+(bis)?$/.test(q)
        ? normalise(id) === q
        : [id, lines[id][1], ...stops[id]].some((s) => containsQuery(s))),
  );
  const active = (id: Line) =>
    line ? id === line : node ? node[8].includes(id) : matches.includes(id);
  const ids = order.filter(active);
  function reset() {
    setPlace(null);
    setLine(null);
    setQuery("");
  }
  function pick(id: Line) {
    reset();
    setLine(id === line ? null : id);
    if (zoom > 1) resize(1);
  }
  function focus(i: number) {
    const item = places[i],
      box = view.current;
    reset();
    if (place === i || !item || !box) return;
    setPlace(i);
    if (box.clientWidth < 890 || zoom > 1) {
      setZoom(Math.max(zoom, Math.min(5, Math.ceil(1460 / box.clientWidth))));
      requestAnimationFrame(() => {
        box.scrollLeft =
          (box.scrollWidth * item[1]) / 1650 - box.clientWidth / 2;
        box.scrollTop =
          (box.scrollHeight * item[2]) / 1090 - box.clientHeight / 2;
      });
    }
  }
  function resize(z: number) {
    const box = view.current;
    if (!box) return;
    const x = (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth,
      y = (box.scrollTop + box.clientHeight / 2) / box.scrollHeight;
    setZoom(z);
    requestAnimationFrame(() => {
      box.scrollLeft = x * box.scrollWidth - box.clientWidth / 2;
      box.scrollTop = y * box.scrollHeight - box.clientHeight / 2;
    });
  }
  return (
    <section className="lt-bus" aria-labelledby="bus-title">
      <div className="bus-sheet">
        <header>
          <div>
            <p>Lamezia Trasparente　 /　 Atlante della mobilità</p>
            <h1 id="bus-title">Lamezia in autobus</h1>
          </div>
          <div className="bus-brand">
            <BusFront size={32} />
            <div>
              Rete urbana<small>18 linee · schema di sintesi</small>
            </div>
          </div>
        </header>
        <div className="bus-tools">
          <label>
            <Search size={18} />
            <input
              aria-label="Cerca linea o fermata"
              placeholder="Cerca linea o fermata"
              value={query}
              onChange={(e) => {
                reset();
                setQuery(e.target.value);
              }}
            />
          </label>
          <select
            aria-label="Linea da evidenziare"
            value={line ?? ""}
            onChange={(e) =>
              e.target.value ? pick(e.target.value as Line) : reset()
            }
          >
            <option value="">Tutte le linee</option>
            {order.map((id) => (
              <option key={id} value={id}>
                {id} · {lines[id][1]}
              </option>
            ))}
          </select>
          <select
            aria-label="Nodi della mappa"
            value={place ?? ""}
            onChange={(e) =>
              e.target.value ? focus(+e.target.value) : reset()
            }
          >
            <option value="">Tutti i nodi</option>
            {places
              .map((p, i) => ({ name: p[0].replace("|", " "), i }))
              .sort((a, b) => a.name.localeCompare(b.name, "it"))
              .map(({ name, i }) => (
                <option key={i} value={i}>
                  {name}
                </option>
              ))}
          </select>
          <div>
            <button
              aria-label="Riduci"
              disabled={zoom <= 1}
              onClick={() => resize(Math.max(1, zoom - 0.5))}
            >
              <Minus />
            </button>
            <button
              aria-label="Ingrandisci"
              disabled={zoom >= 5}
              onClick={() => resize(Math.min(5, zoom + (zoom < 2 ? 1 : 0.5)))}
            >
              <Plus />
            </button>
            <button
              aria-label="Adatta allo schermo"
              onClick={() => {
                reset();
                resize(1);
              }}
            >
              <Maximize2 />
            </button>
            <button aria-label="Stampa" onClick={() => window.print()}>
              <Printer />
            </button>
          </div>
        </div>
        <div aria-live="polite">
          {(node || line || query) && (
            <div className="bus-focus">
              <button onClick={reset} aria-label="Mostra tutta la rete">
                <X size={18} />
              </button>
              <strong>
                {node
                  ? node[0].replace("|", " ")
                  : line
                    ? "Linea " + line + " · " + lines[line][1]
                    : ids.length
                      ? ids.length + " linee trovate"
                      : "Nessuna linea trovata"}
              </strong>
              {!line &&
                ids.map((id) => (
                  <button key={id} onClick={() => pick(id)}>
                    <Code id={id} />
                  </button>
                ))}
            </div>
          )}
        </div>
        <div
          ref={view}
          className="bus-view"
          role="region"
          aria-label="Schema della rete. Usa i selettori per esplorare linee e nodi."
          tabIndex={0}
        >
          <svg
            className="bus-drawing"
            data-zoom={zoom > 1}
            viewBox="0 0 1650 1090"
            style={{ width: zoom * 100 + "%" }}
            fill={ink}
            aria-hidden="true"
          >
            <path
              fill="hsl(193.3 55.1% 90.4%)"
              d="M0 552 L65 617 V816 L182 933 H385 L451 999 H492 L583 1090 H0Z"
            />
            <path
              fill="none"
              stroke="hsl(194.4 50.9% 79.2%)"
              strokeWidth="2"
              d="M0 567 L54 621 V820 L178 944 H380 L446 1010 H487 L567 1090"
            />
            <text
              x="50"
              y="966"
              fill="hsl(198.4 43.6% 39.6%)"
              fontSize="16"
              letterSpacing="3"
            >
              GOLFO DI SANT’EUFEMIA
            </text>
            {(
              [
                [530, 312, "SAMBIASE"],
                [1280, 195, "NICASTRO"],
                [260, 655, "SANT’EUFEMIA"],
              ] as const
            ).map(([x, y, name]) => (
              <text
                key={name}
                x={x}
                y={y}
                fontSize="20"
                letterSpacing="5"
                fontWeight="bold"
                fill="hsl(212.2 16.7% 52.0%)"
              >
                {name}
              </text>
            ))}
            {[...tracks]
              .sort((a, b) => Number(active(a.id)) - Number(active(b.id)))
              .map(({ id, paths }) => (
                <g key={id} className="bus-action" onClick={() => pick(id)}>
                  <title>
                    {id} · {lines[id][1]}
                  </title>
                  {paths.map((d, i) => (
                    <g
                      key={i}
                      fill="none"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    >
                      <path d={d} stroke={paper} strokeWidth="11" />
                      <path
                        d={d}
                        stroke={
                          active(id) ? lines[id][0] : "hsl(203.1 20.0% 87.3%)"
                        }
                        strokeWidth={line === id ? 10 : 8}
                        strokeDasharray={id === "10" ? "13 10" : undefined}
                      />
                    </g>
                  ))}
                </g>
              ))}
            <path
              d="M926 328 L900 302 H796 M1020 318 L992 290 M714 578 V648 L734 668 M638 566 V610 L581 667 M430 575 L410 585 M542 566 V592 L531 603 M1132 120 V90 L1142 80 M221 795 L238 778 H249 M839 643 L854 658 M887 584 L902 599 H912"
              stroke="hsl(204.6 17.0% 55.1%)"
              strokeWidth="1.7"
              fill="none"
            />
            {places.map(
              ([name, x, y, w, h, tx, ty, anchor, serving, icon], i) => {
                const live = serving.some(active),
                  picked = i === place;
                const Icon =
                  icon === "air"
                    ? Plane
                    : icon === "bus"
                      ? BusFront
                      : icon === "train"
                        ? TrainFront
                        : null;
                const bold =
                  !!icon ||
                  serving.length >= 3 ||
                  name === "San Pietro Lametino";
                return (
                  <g
                    className="bus-action"
                    data-place={name}
                    key={name}
                    opacity={live ? 1 : 0.27}
                    onClick={() => focus(i)}
                  >
                    <title>
                      {name.replace("|", " ")} · {serving.join(", ")}
                    </title>
                    {picked && (
                      <rect
                        x={x - (w || 18) / 2 - 7}
                        y={y - (h || 18) / 2 - 7}
                        width={(w || 18) + 14}
                        height={(h || 18) + 14}
                        fill="hsl(45.3 100.0% 71.2%)"
                        rx={15}
                      />
                    )}
                    {w ? (
                      <rect
                        x={x - w / 2}
                        y={y - h / 2}
                        width={w}
                        height={h}
                        rx={Math.min(w, h) / 2}
                        fill="white"
                        stroke={ink}
                        strokeWidth={3.5}
                      />
                    ) : (
                      <circle
                        cx={x}
                        cy={y}
                        r={6}
                        stroke={lines[serving[0]!][0]}
                        fill="white"
                        strokeWidth={3.5}
                      />
                    )}
                    {Icon && (
                      <Icon
                        x={x - 10}
                        y={y - 10}
                        size={20}
                        stroke={ink}
                        fill="none"
                      />
                    )}
                    {icon === "hospital" && (
                      <path
                        d={`M${x - 6} ${y}h12m-6 -6v12`}
                        stroke="hsl(0.0 59.5% 46.5%)"
                        strokeWidth="4"
                      />
                    )}
                    <text
                      x={tx}
                      y={ty}
                      textAnchor={anchor}
                      stroke={paper}
                      strokeWidth={3}
                      paintOrder="stroke"
                      strokeLinejoin="round"
                      fontSize={icon ? 23 : bold ? 21 : 18}
                      fontWeight={bold ? 750 : 500}
                    >
                      {name.split("|").map((s, j) => (
                        <tspan key={j} x={tx} dy={j ? 22 : 0}>
                          {s}
                        </tspan>
                      ))}
                    </text>
                  </g>
                );
              },
            )}
            {tags.map(([id, x, y], i) => {
              const w = id.length > 3 ? 62 : id.length === 3 ? 45 : 34;
              return active(id) ? (
                <g
                  key={i}
                  transform={`translate(${x} ${y})`}
                  onClick={() => pick(id)}
                  className="bus-action"
                >
                  <rect
                    x={-w / 2}
                    y="-14"
                    width={w}
                    height="28"
                    fill={lines[id][0]}
                    rx="6"
                    stroke="white"
                    strokeWidth="2"
                  />
                  <text
                    y="6"
                    textAnchor="middle"
                    fill="white"
                    fontWeight="bold"
                    fontSize="17"
                  >
                    {id}
                  </text>
                </g>
              ) : null;
            })}
          </svg>
        </div>
        <div className="bus-key">
          <span>
            <i />
            Fermata
          </span>
          <span>
            <i />
            Nodo comune
          </span>
          <span>
            <i />
            Linea estiva
          </span>
          <span>Incrocio senza simbolo · nessun cambio indicato</span>
          <span>Fuori scala</span>
        </div>
        <div className="bus-grid">
          {order.map((id) => (
            <button
              key={id}
              aria-pressed={line === id}
              className={active(id) ? "" : "bus-muted"}
              onClick={() => pick(id)}
            >
              <Code id={id} />
              {lines[id][1]}
            </button>
          ))}
        </div>
      </div>
      <p className="bus-source">
        Schema indipendente dei collegamenti principali. Alcuni ritorni e
        passaggi intermedi sono omessi. I nodi raggruppano nomi comuni e non
        garantiscono coincidenze o la stessa palina.{" "}
        <a href={directory}>Orari e varianti festive · Lamezia Multiservizi</a>{" "}
        · 18 dicembre 2026
      </p>
      <div className="bus-detail">
        <h2>
          {node
            ? "Linee del nodo"
            : line
              ? "Fermate della linea " + line
              : "Percorsi per linea"}
        </h2>
        <p>
          I numeri accanto alle fermate indicano le altre linee con lo stesso
          nome di fermata. Seleziona un numero per aprire il percorso.
        </p>
        {ids.map((id) => (
          <details key={id + (line ?? "")} open={!!line}>
            <summary>
              <Code id={id} />
              {lines[id][1]}
            </summary>
            {line === id && <ArchivePlaces archive="linee" id={id} />}
            {id === "17" && (
              <p>
                La scheda riunisce più circuiti dal Terminal Colombo. Verifica
                la singola corsa.
              </p>
            )}
            {id === "14" && (
              <p>Per San Minà in estate consulta anche la linea 13.</p>
            )}
            <ol style={{ borderColor: lines[id][0] }}>
              {stops[id].map((s, i) => (
                <li key={i} style={{ borderColor: lines[id][0] }}>
                  <span>{q && containsQuery(s) ? <mark>{s}</mark> : s}</span>
                  {alsoAt(s, id).map((other) => (
                    <button
                      key={other}
                      aria-label={`Vedi linea ${other} a ${s}`}
                      onClick={() => {
                        pick(other);
                        view.current
                          ?.closest("section")
                          ?.querySelector("h2")
                          ?.scrollIntoView({ block: "start" });
                      }}
                    >
                      <Code id={other} />
                    </button>
                  ))}
                </li>
              ))}
            </ol>
          </details>
        ))}
      </div>
    </section>
  );
}
