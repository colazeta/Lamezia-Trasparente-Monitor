import { useState } from "react";
import {
  fmt,
  pct,
  short,
  title,
  type Settings,
  stats,
  I,
  zones,
  median,
  unit,
} from "./model";
import { cluster } from "./cluster";

export type Line = { name: string; data: (number | null)[] };
const pens = [
  "var(--sea)",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-1))",
  "hsl(var(--chart-5))",
];
export function Lines({
  lines,
  end,
  start,
  labels,
  onPick,
  compact = false,
}: {
  lines: Line[];
  end: number;
  start?: number;
  labels: string[];
  onPick?: (i: number) => void;
  compact?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const cursor = hover != null && hover < labels.length ? hover : end;
  const vals = lines
    .flatMap((l) => l.data)
    .filter((x): x is number => x != null && Number.isFinite(x));
  if (!vals.length)
    return (
      <p className="hm-note">Nessun dato confrontabile in questa selezione.</p>
    );
  const min = Math.min(...vals),
    max = Math.max(...vals),
    span = Math.max(max - min, 0.1);
  const w = compact ? 380 : 720,
    h = compact ? 170 : 220;
  const x = (i: number) => 52 + ((w - 68) * i) / Math.max(1, labels.length - 1);
  const y = (v: number) => h - 31 - ((h - 50) * (v - min)) / span;
  const at = (
    e: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>,
  ) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.min(
      labels.length - 1,
      Math.max(
        0,
        Math.round(
          ((((e.clientX - r.left) * w) / r.width - 52) / (w - 68)) *
            (labels.length - 1),
        ),
      ),
    );
  };
  return (
    <div className="hm-plot">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={
          lines.map((l) => l.name).join(", ") +
          " · " +
          labels[0] +
          " – " +
          labels.at(-1)
        }
        onPointerMove={(e) => setHover(at(e))}
        onPointerLeave={() => setHover(null)}
        onClick={(e) => onPick?.(at(e))}
        style={{ cursor: onPick ? "crosshair" : "default" }}
      >
        {start != null && start < end && (
          <rect
            x={x(start)}
            width={x(end) - x(start)}
            y={8}
            height={h - 34}
            fill="var(--tint)"
          />
        )}
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line
              x1={52}
              x2={w - 16}
              y1={y(min + span * f)}
              y2={y(min + span * f)}
              stroke="var(--hair)"
            />
            <text x={45} y={y(min + span * f) + 4} textAnchor="end">
              {fmt(min + span * f, span <= 10 ? 2 : 0)}
            </text>
          </g>
        ))}
        {Array.from(
          new Set([0, Math.floor(labels.length / 2), labels.length - 1]),
        ).map((i) => (
          <text
            key={i}
            x={x(i)}
            y={h - 8}
            textAnchor={
              i === labels.length - 1 ? "end" : i ? "middle" : "start"
            }
          >
            {labels[i]}
          </text>
        ))}
        <line
          x1={x(cursor)}
          x2={x(cursor)}
          y1={6}
          y2={h - 24}
          stroke="var(--dim)"
          strokeDasharray="3 4"
        />
        {lines.map(({ name, data }, n) => (
          <g key={name}>
            <path
              fill="none"
              stroke={pens[n % pens.length]}
              strokeWidth={2.6}
              strokeLinejoin="round"
              strokeLinecap="round"
              d={data
                .map((v, i) =>
                  v == null
                    ? ""
                    : (data[i - 1] != null ? "L" : "M") + x(i) + " " + y(v),
                )
                .join(" ")}
            />
            {data.map((v, i) =>
              v == null ? null : (
                <circle
                  key={i}
                  cx={x(i)}
                  cy={y(v)}
                  r={cursor === i ? 4.8 : 1.75}
                  fill={pens[n % pens.length]}
                >
                  <title>
                    {name} · {labels[i]} · {fmt(v, 2)}
                  </title>
                </circle>
              ),
            )}
          </g>
        ))}
      </svg>
      <div className="hm-keys">
        <b>{labels[cursor]}</b>
        {lines.map((l, i) => (
          <span key={l.name}>
            <i style={{ background: pens[i % pens.length] }} />
            {l.name} <strong>{fmt(l.data[cursor], 2)}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}

type Axis = "price" | "change" | "vacant" | "age" | "people" | "annual";
const axes: Record<Axis, string> = {
  price: "Punto medio",
  change: "Variazione nel periodo (%)",
  vacant: "Case non occupate 2023 (%)",
  age: "Residenti 65+ nel 2023 (%)",
  people: "Residenti 2021–23 (Δ %)",
  annual: "Variazione annua (%)",
};
export function Patterns({
  s,
  end,
  start,
  picked,
  select,
}: {
  s: Settings;
  end: number;
  start: number;
  picked: string[];
  select: (z: string) => void;
}) {
  const [ax, setX] = useState<Axis>("vacant"),
    [ay, setY] = useState<Axis>("change"),
    [k, setK] = useState(3);
  const [focus, setFocus] = useState<string | null>(null);
  const [x0, setX0] = useState(""),
    [y0, setY0] = useState("");
  const ref = stats(picked[0], end, start, s).v?.basis ?? "L";
  const points = zones(end, s.fixed).flatMap((id) => {
    const a = stats(id, end, start, s),
      local = I.zones[id];
    if (!a.v || a.v.basis !== ref) return [];
    const values: Record<Axis, number | null> = {
      price: a.v.mid,
      change: a.change,
      vacant: local?.unoccupiedPct,
      age: local?.over65Pct,
      people: local?.popChangePct,
      annual: a.year,
    };
    return [
      {
        id,
        x: values[ax],
        y: values[ay],
        series: a.seq.slice(start, end + 1).map((v) => v?.mid ?? NaN),
      },
    ];
  });
  const data = points.filter(
    (p): p is typeof p & { x: number; y: number } => p.x != null && p.y != null,
  );
  const xs = data.map((p) => p.x),
    ys = data.map((p) => p.y);
  const tx = x0 === "" ? (median(xs) ?? 0) : Number(x0),
    ty = y0 === "" ? (median(ys) ?? 0) : Number(y0);
  const startX = Math.min(...xs, tx),
    endX = Math.max(...xs, tx),
    startY = Math.min(...ys, ty),
    endY = Math.max(...ys, ty);
  const px = (v: number) =>
      56 + ((v - startX) / Math.max(endX - startX, 0.01)) * 420,
    py = (v: number) =>
      236 - ((v - startY) / Math.max(endY - startY, 0.01)) * 201;
  const { base, ari } = cluster(
    points.map((p) => ({ id: p.id, values: p.series })),
    k,
  );
  const current = data.find((p) => p.id === (focus || picked[0]));
  const active = (id: string) =>
    pens[base.findIndex((c) => c.ids.includes(id))] ?? "var(--dim)";
  const filtered = data.filter((p) => p.x >= tx && p.y >= ty);
  return (
    <section className="hm-split">
      <div>
        <h2>Quali zone superano entrambe le soglie?</h2>
        <p className="hm-note">
          Scegli gli assi e imposta le soglie. Lascia i campi vuoti per usare le
          mediane delle {data.length} zone con dati su entrambi gli assi. Le
          stime censuarie si riferiscono ai confini attuali.
        </p>
        {(
          [
            ["X", ax, setX, x0, setX0, tx],
            ["Y", ay, setY, y0, setY0, ty],
          ] as const
        ).map(([name, value, set, txt, write, t]) => (
          <div className="hm-flex" key={name}>
            <label>
              {name}
              <select
                value={value}
                onChange={(e) => {
                  set(e.target.value as Axis);
                  write("");
                }}
              >
                {Object.entries(axes).map(([key, l]) => (
                  <option key={key} value={key}>
                    {key === "price" ? l + " (" + unit(s.metric) + ")" : l}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Soglia {name}
              <input
                type="number"
                step="any"
                value={txt}
                onChange={(e) => write(e.target.value)}
                placeholder={fmt(t, 2)}
              />
            </label>
          </div>
        ))}
        {!!data.length && (
          <svg
            viewBox="0 0 510 278"
            className="hm-scatter"
            role="group"
            aria-label="Seleziona una zona dal grafico"
          >
            <rect
              x={px(tx)}
              y={22}
              width={490 - px(tx)}
              height={py(ty) - 22}
              fill="var(--tint)"
            />
            {[startX, tx, endX].map((v, j) => (
              <g key={j}>
                <path
                  d={`M${px(v)},20V244`}
                  stroke={j === 1 ? "var(--dim)" : "var(--hair)"}
                  strokeDasharray="4 3"
                />
                {(j === 1 || Math.abs(px(v) - px(tx)) > 40) && (
                  <text x={px(v)} textAnchor="middle" y={265}>
                    {fmt(v, 1)}
                  </text>
                )}
              </g>
            ))}
            {[startY, ty, endY].map((v, j) => (
              <g key={j}>
                <path
                  d={`M52,${py(v)}H491`}
                  stroke={j === 1 ? "var(--dim)" : "var(--hair)"}
                  strokeDasharray="4 3"
                />
                {(j === 1 || Math.abs(py(v) - py(ty)) > 16) && (
                  <text x="46" textAnchor="end" y={py(v) + 4}>
                    {fmt(v, 1)}
                  </text>
                )}
              </g>
            ))}
            {data.map((p) => (
              <circle
                key={p.id}
                cx={px(p.x)}
                cy={py(p.y)}
                r={picked.includes(p.id) ? 8 : 5.8}
                tabIndex={0}
                role="button"
                aria-label={
                  p.id +
                  " " +
                  title(p.id) +
                  " · " +
                  fmt(p.x, 2) +
                  " / " +
                  fmt(p.y, 2)
                }
                fill={active(p.id)}
                stroke={picked.includes(p.id) ? "var(--ink)" : "white"}
                strokeWidth={2}
                onClick={() => select(p.id)}
                onPointerEnter={() => setFocus(p.id)}
                onPointerLeave={() => setFocus(null)}
                onFocus={() => setFocus(p.id)}
                onBlur={() => setFocus(null)}
                onKeyDown={(e) => {
                  if (["Enter", " "].includes(e.key)) {
                    e.preventDefault();
                    select(p.id);
                  }
                }}
              >
                <title>{title(p.id)}</title>
              </circle>
            ))}
          </svg>
        )}
        <p aria-live="polite">
          {current ? (
            <>
              <b>
                {current.id} · {title(current.id)}
              </b>{" "}
              &nbsp; X {fmt(current.x, 2)} · Y {fmt(current.y, 2)}
            </>
          ) : (
            "Seleziona un punto per leggere i valori."
          )}
        </p>
        <div className="hm-pills">
          <b>{filtered.length} sopra o sulle soglie</b>
          {filtered.map((p) => (
            <button key={p.id} onClick={() => select(p.id)} title={title(p.id)}>
              {p.id}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h2>Quali zone si muovono insieme?</h2>
        <p>
          Dal {short(start)} al {short(end)} ·{" "}
          {s.metric === "sale" ? "Vendite" : "Canoni"} ·{" "}
          {s.real ? "euro 2025" : "euro correnti"} · superficie{" "}
          {ref === "L" ? "lorda" : "netta"}
        </p>
        <label>
          Numero di gruppi
          <select value={k} onChange={(e) => setK(+e.target.value)}>
            {[2, 3, 4, 5].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        {base.length ? (
          <>
            <Lines
              labels={Array.from({ length: end - start + 1 }, (_, i) =>
                short(start + i),
              )}
              lines={base.map((g, i) => ({
                name: "Gruppo " + (i + 1),
                data: g.center,
              }))}
              end={end - start}
              compact
            />
            {base.map((g, i) => (
              <div className="hm-pills" key={i}>
                <strong>
                  <i style={{ background: pens[i] }} /> {i + 1} ·{" "}
                  {pct(g.center.at(-1)! - 100)}
                </strong>
                {g.ids.map((id) => (
                  <button
                    key={id}
                    onClick={() => select(id)}
                    title={title(id)}
                    aria-pressed={picked.includes(id)}
                  >
                    {id}
                  </button>
                ))}
              </div>
            ))}
            <p className="hm-note">
              Si raggruppano {base.reduce((n, g) => n + g.ids.length, 0)} serie
              complete con il metodo di Ward sulle curve in base 100. Il grafico
              mostra la media di ciascun gruppo. Togliendo il primo semestre
              l’indice di Rand corretto vale <b>{fmt(ari, 2)}</b>. Vale 1 se i
              gruppi coincidono, circa 0 se l’accordo è quello atteso per caso.
              In grigio le serie incomplete.
            </p>
          </>
        ) : (
          <p className="hm-note">
            Servono almeno cinque semestri e più serie complete che gruppi.
            Allunga il periodo, riduci i gruppi o scegli le vendite.
          </p>
        )}
        <p className="hm-note">
          I valori di C4 e D18 cambiano bruscamente nella revisione del 2024. Il
          gruppo che formano può riflettere il nuovo perimetro. Il riquadro
          evidenziato indica una coincidenza fra indicatori. Cambi di confine,
          poche osservazioni e stime territoriali possono modificare i gruppi.
          Non si può attribuire una causa ai movimenti osservati.
        </p>
      </div>
    </section>
  );
}
