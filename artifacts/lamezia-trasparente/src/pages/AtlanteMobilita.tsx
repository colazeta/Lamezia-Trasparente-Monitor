import { useState } from "react";
import {
  BusFront,
  TrainFront,
  Plane,
  Hospital,
  ExternalLink,
  Printer,
} from "lucide-react";
import "./mobilita.css";

const source = "https://www.lameziamultiservizi.it/trasporti/orari-e-linee/";
const names = {
  terminal: "Terminal Colombo",
  moro: "Via Aldo Moro",
  stadio: "Viale Marconi · Stadio",
  osp: "Ospedale",
  comune: "Municipio",
  piscina: "Piscina comunale",
  piazza: "Piazza Fiorentino",
  cimitero: "Cimitero Sambiase",
  vetere: "Vetere",
  marinella: "Marinella",
  lido: "Lido Cafarone",
  bruno: "Via San Bruno",
  europa: "Via Europa",
  mare: "Via del Mare · Bastioni-Coraci",
  fs: "Stazione centrale",
  azienda: "Azienda Daniele · SS18",
  nucleo: "Nucleo industriale",
  pietro: "San Pietro Lametino",
  air: "Aeroporto",
};
type Stop = keyof typeof names;
const ids = ["4", "5", "90"] as const;
type Line = (typeof ids)[number];
const routes: Record<Line, { colour: string; via: string; stops: Stop[] }> = {
  "4": {
    colour: "#005bb8",
    via: "Marinella · Stazione centrale",
    stops: [
      "terminal",
      "moro",
      "osp",
      "comune",
      "piscina",
      "piazza",
      "cimitero",
      "vetere",
      "marinella",
      "bruno",
      "europa",
      "fs",
    ],
  },
  "5": {
    colour: "#ce3924",
    via: "Cafarone · San Pietro",
    stops: [
      "terminal",
      "moro",
      "stadio",
      "osp",
      "piazza",
      "cimitero",
      "lido",
      "bruno",
      "mare",
      "fs",
      "azienda",
      "nucleo",
      "pietro",
    ],
  },
  "90": { colour: "#00755b", via: "Navetta aeroporto", stops: ["fs", "air"] },
};
const icons: Partial<Record<Stop, typeof Plane>> = {
  terminal: BusFront,
  osp: Hospital,
  fs: TrainFront,
  air: Plane,
};
type Point = [number, number];
type Label = [
  number,
  number,
  number,
  number,
  "start" | "middle" | "end",
  string?,
];
type Layout = {
  width: number;
  height: number;
  coast: string;
  zones: [number, number, string][];
  paths: Record<Line, Point[]>;
  labels: Record<Stop, Label>;
  badges: [Line, number, number][];
};
// Coordinates are typographic units. Shared corridors have parallel centre lines.
// Each stop defines the centre of its marker and a separate label anchor.
const wide: Layout = {
  width: 1200,
  height: 700,
  coast: "M0 128 L48 176 V414 L200 566 V615 L285 700 H0Z",
  zones: [
    [958, 76, "NICASTRO"],
    [148, 77, "SAMBIASE"],
    [542, 350, "SANT’EUFEMIA"],
  ],
  paths: {
    "4": [
      [1060, 164],
      [665, 164],
      [577, 76],
      [501, 76],
      [413, 164],
      [248, 164],
      [114, 298],
      [114, 408],
      [220, 514],
      [390, 514],
      [468, 592],
      [565, 592],
      [643, 514],
      [700, 514],
    ],
    "5": [
      [1060, 180],
      [908, 180],
      [818, 270],
      [796, 270],
      [706, 180],
      [248, 180],
      [218, 210],
      [218, 430],
      [286, 498],
      [390, 498],
      [468, 420],
      [565, 420],
      [643, 498],
      [1028, 498],
      [1100, 570],
    ],
    "90": [
      [700, 514],
      [700, 570],
      [780, 650],
      [834, 650],
    ],
  },
  labels: {
    terminal: [1060, 172, 1060, 133, "middle"],
    moro: [925, 172, 928, 221, "start"],
    stadio: [807, 270, 807, 307, "middle", "Stadio|Viale Marconi"],
    osp: [700, 172, 700, 134, "middle"],
    comune: [575, 78, 595, 45, "start"],
    piscina: [503, 78, 488, 45, "end"],
    piazza: [390, 172, 390, 213, "middle"],
    cimitero: [248, 172, 214, 119, "middle", "Cimitero|Sambiase"],
    vetere: [116, 300, 96, 304, "end"],
    marinella: [116, 406, 97, 414, "end"],
    lido: [218, 345, 238, 351, "start"],
    bruno: [360, 506, 345, 463, "middle"],
    europa: [515, 592, 515, 629, "middle"],
    mare: [515, 420, 515, 458, "middle", "Via del Mare|Bastioni-Coraci"],
    fs: [700, 506, 700, 454, "middle", "Stazione|centrale"],
    azienda: [850, 498, 850, 537, "middle", "Azienda Daniele|SS18"],
    nucleo: [998, 498, 998, 471, "middle"],
    pietro: [1100, 570, 1100, 610, "middle", "San Pietro|Lametino"],
    air: [834, 650, 865, 657, "start"],
  },
  badges: [
    ["4", 1110, 158],
    ["5", 1110, 194],
    ["4", 114, 352],
    ["5", 218, 285],
    ["4", 608, 549],
    ["5", 1142, 570],
    ["90", 740, 610],
  ],
};
const tall: Layout = {
  width: 420,
  height: 904,
  coast: "M0 381 L25 406 V522 L53 550 V695 L0 748Z",
  zones: [
    [288, 110, "NICASTRO"],
    [292, 365, "SAMBIASE"],
    [299, 537, "SANT’EUFEMIA"],
  ],
  paths: {
    "4": [
      [164, 48],
      [164, 204],
      [114, 254],
      [114, 312],
      [164, 362],
      [164, 415],
      [105, 474],
      [105, 516],
      [164, 575],
      [164, 586],
      [112, 638],
      [164, 690],
      [164, 709],
    ],
    "5": [
      [178, 48],
      [178, 112],
      [225, 159],
      [178, 206],
      [178, 415],
      [234, 471],
      [234, 519],
      [178, 575],
      [178, 586],
      [230, 638],
      [178, 690],
      [178, 708],
      [225, 755],
      [225, 862],
    ],
    "90": [
      [164, 709],
      [164, 740],
      [86, 818],
      [86, 862],
    ],
  },
  labels: {
    terminal: [171, 48, 207, 54, "start"],
    moro: [171, 107, 146, 113, "end"],
    stadio: [220, 159, 246, 158, "start", "Stadio|Viale Marconi"],
    osp: [171, 206, 206, 212, "start"],
    comune: [116, 256, 94, 260, "end"],
    piscina: [116, 310, 94, 309, "end", "Piscina|comunale"],
    piazza: [171, 362, 146, 368, "end"],
    cimitero: [171, 415, 199, 421, "start"],
    vetere: [107, 476, 88, 480, "end"],
    marinella: [107, 514, 88, 522, "end"],
    lido: [234, 495, 255, 501, "start"],
    bruno: [171, 578, 199, 584, "start"],
    europa: [117, 638, 94, 644, "end"],
    mare: [225, 638, 250, 635, "start", "Via del Mare|Bastioni-Coraci"],
    fs: [171, 708, 205, 714, "start"],
    azienda: [225, 766, 244, 764, "start", "Azienda Daniele|SS18"],
    nucleo: [225, 814, 244, 820, "start"],
    pietro: [225, 862, 244, 860, "start", "San Pietro|Lametino"],
    air: [86, 862, 86, 896, "middle"],
  },
  badges: [
    ["4", 88, 48],
    ["5", 126, 48],
    ["4", 114, 282],
    ["5", 178, 282],
    ["4", 128, 711],
    ["90", 113, 791],
    ["5", 193, 862],
  ],
};
// Round only the corners. Straight sections retain their original bearing.
function track(points: Point[]) {
  const towards = ([x, y]: Point, [u, v]: Point) => {
    const ratio = Math.min(0.44, 14 / Math.hypot(u - x, v - y));
    return [x + (u - x) * ratio, y + (v - y) * ratio].join(" ");
  };
  return points
    .map((p, i) => {
      const prev = points[i - 1],
        next = points[i + 1];
      if (!prev) return "M" + p.join(" ");
      if (!next) return "L" + p.join(" ");
      return (
        "L" + towards(p, prev) + " Q" + p.join(" ") + " " + towards(p, next)
      );
    })
    .join(" ");
}
function Diagram({
  layout,
  selected,
}: {
  layout: Layout;
  selected: Line | null;
}) {
  const mobile = layout === tall;
  const dim = (id: Line) => selected && selected !== id;
  return (
    <svg
      className={mobile ? "bus-tall" : "bus-wide"}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      aria-hidden="true"
      fill="#122841"
    >
      <path d={layout.coast} fill="#dceff5" />
      {!mobile && (
        <text
          x="41"
          y="661"
          fontSize="13"
          fill="#44778e"
          letterSpacing="1.5"
          transform="rotate(-45 41 661)"
        >
          GOLFO DI SANT’EUFEMIA
        </text>
      )}
      {layout.zones.map(([x, y, name]) => (
        <text
          key={name}
          x={x}
          y={y}
          textAnchor="middle"
          fill="#64778b"
          letterSpacing={mobile ? 2 : 4}
          fontWeight="bold"
          fontSize={mobile ? 11 : 15}
        >
          {name}
        </text>
      ))}
      {ids.map((id) => (
        <path
          key={id}
          d={track(layout.paths[id])}
          fill="none"
          strokeWidth={mobile ? 8 : 10}
          stroke={dim(id) ? "#dce2e7" : routes[id].colour}
        />
      ))}
      {(Object.keys(layout.labels) as Stop[]).map((stop) => {
        const [x, y, tx, ty, anchor, words] = layout.labels[stop];
        const serving = ids.filter((id) => routes[id].stops.includes(stop));
        const active = !selected || serving.includes(selected);
        const shared = serving.length > 1;
        const Icon = icons[stop];
        const label = (words ?? names[stop]).split("|");
        const w = Icon ? 32 : mobile ? 30 : 15;
        const h = Icon ? 32 : mobile ? 15 : 32;
        return (
          <g key={stop} opacity={active ? 1 : 0.33} data-stop={stop}>
            {shared || Icon ? (
              <rect
                x={x - w / 2}
                y={y - h / 2}
                width={w}
                height={h}
                rx={Icon ? 9 : 8}
                fill="white"
                stroke="#122841"
                strokeWidth="3"
              />
            ) : (
              <circle
                cx={x}
                cy={y}
                r={mobile ? 5 : 6}
                stroke={routes[serving[0]!].colour}
                strokeWidth="3.5"
                fill="#fff"
              />
            )}
            {Icon && (
              <Icon
                x={x - 10}
                y={y - 10}
                size={20}
                stroke="#122841"
                fill="none"
                strokeWidth={2.25}
              />
            )}
            <text
              x={tx}
              y={ty}
              textAnchor={anchor}
              fontSize={mobile ? (Icon ? 18 : 15.5) : Icon ? 21 : 17}
              fontWeight={Icon ? 800 : shared || stop === "pietro" ? 700 : 500}
            >
              {label.map((word, i) => (
                <tspan key={word} x={tx} dy={i ? (mobile ? 17 : 20) : 0}>
                  {word}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
      {layout.badges.map(([id, x, y], i) =>
        dim(id) ? null : (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect
              x="-16"
              y="-14"
              width="32"
              height="28"
              rx="6"
              fill={routes[id].colour}
              stroke="white"
              strokeWidth="2"
            />
            <text
              fill="white"
              textAnchor="middle"
              y="6"
              fontSize="17"
              fontWeight="800"
            >
              {id}
            </text>
          </g>
        ),
      )}
    </svg>
  );
}
export function AtlanteMobilita() {
  const [selected, setSelected] = useState<Line | null>(null);
  const showing = selected ? [selected] : ids;
  return (
    <section className="lt-bus" aria-labelledby="bus-title">
      <div className="bus-sheet">
        <header>
          <div>
            <p>Lamezia Terme · Autobus urbani</p>
            <h1 id="bus-title">Dal centro alla costa</h1>
          </div>
          <button
            type="button"
            className="bus-print"
            onClick={() => window.print()}
          >
            <Printer size={16} /> Stampa
          </button>
        </header>
        <div
          className="bus-filters"
          role="group"
          aria-label="Evidenzia una linea"
        >
          <button
            type="button"
            aria-pressed={!selected}
            onClick={() => setSelected(null)}
          >
            Tutte
          </button>
          {ids.map((id) => (
            <button
              type="button"
              key={id}
              aria-label={`Linea ${id} · ${routes[id].via}`}
              aria-pressed={selected === id}
              onClick={() => setSelected(selected === id ? null : id)}
            >
              <b style={{ background: routes[id].colour }}>{id}</b>
              <span>{routes[id].via}</span>
            </button>
          ))}
        </div>
        <div
          role="img"
          aria-label={`Schema di Lamezia Terme, linee ${showing.join(", ")}. Percorsi descritti in ordine sotto la mappa.`}
        >
          <Diagram layout={wide} selected={selected} />
          <Diagram layout={tall} selected={selected} />
        </div>
        <div className="bus-key">
          <span>
            <i />
            Fermata
          </span>
          <span>
            <i />
            Più linee
          </span>
          <span>Schema parziale · fuori scala</span>
        </div>
      </div>
      <p className="bus-source">
        Anteprima indipendente delle linee 4, 5 e 90. Le fermate con lo stesso
        nome sono raggruppate. Verifica direzione, coincidenze e orari su{" "}
        <a href={source}>
          Lamezia Multiservizi <ExternalLink size={14} />
        </a>
        .
      </p>
      <h2 aria-live="polite">
        {selected
          ? "Linea " + selected + " · " + routes[selected].via
          : "Fermate per linea"}
      </h2>
      <div className="bus-list">
        {showing.map((id) => {
          const { colour, stops } = routes[id];
          return (
            <details key={id + (selected ?? "")} open={!!selected}>
              <summary>
                <b style={{ background: colour }}>{id}</b>
                {names[stops[0]!]} – {names[stops[stops.length - 1]!]}
              </summary>
              <ol style={{ borderColor: colour }}>
                {stops.map((stop) => (
                  <li key={stop} style={{ borderColor: colour }}>
                    {names[stop]}
                  </li>
                ))}
              </ol>
            </details>
          );
        })}
      </div>
      <p className="bus-source">
        Percorsi di sintesi del gestore consultati il 18 dicembre 2026. Le
        singole corse possono avere varianti. Colori e posizioni sono scelte
        grafiche di Lamezia Trasparente.
      </p>
    </section>
  );
}
