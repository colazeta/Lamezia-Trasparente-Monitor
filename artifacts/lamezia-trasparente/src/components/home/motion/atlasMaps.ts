import {
  clamp,
  easeOut,
  isPaused,
  mix,
  overshoot,
  settle,
  time,
  wake,
  type Scene,
} from "./clock";

type Point = [number, number];
/** Whole metres from (610000, 4310000), EPSG:32633. First point, then steps. */
type Path = number[];
export type HomeMaps = {
  boundary: Path[];
  roads: Path[];
  streets: Path[];
  census: [density: number, Path[]][];
  housing: [zone: string, range: Point | null, Path[]][];
  light: [radiance: number, Path[]][];
  stretches: Path[];
  cycleways: Path[];
  accidents: [road: string, km: number, count: number, Path[]][];
  sections: [section: number, turnout: number, Path[]][];
  places: [name: string, x: number, y: number][];
  lines: [line: string, colour: string, paths: Point[][]][];
  stops: [x: number, y: number, width: number, height: number][];
};
type Area = { path: Path2D; centre: Point; order: number };
type Line = { path: Path2D; points: Point[]; steps: number[]; length: number };
type View = {
  box: [number, number, number, number];
  lasts: number;
  ground?: string;
  /** Drawn during the entrance, then kept as a picture. */
  base(g: CanvasRenderingContext2D, p: number, k: number): void;
  /** Drawn on every frame. */
  over(g: CanvasRenderingContext2D, t: number, k: number, p: number): void;
  /** Keeps `over` running during the entrance. */
  early?: boolean;
};

const TOWN: View["box"] = [-3300, -6500, 7000, 3000];
const BLUES = [
  "hsl(216.8 63.3% 28.8%)",
  "hsl(215.6 63.1% 38.2%)",
  "hsl(214.6 62.7% 49.4%)",
  "hsl(213.2 82.6% 61.8%)",
  "hsl(212.7 93.8% 74.7%)",
  "hsl(211.3 100% 86.9%)",
  "hsl(212.3 100% 97.5%)",
];
const LIGHTS = [
  "hsl(217.7 44.3% 19%)",
  "hsl(221 41.1% 28.6%)",
  "hsl(232.6 28.4% 39.4%)",
  "hsl(258.5 23.2% 43.9%)",
  "hsl(310.6 22.3% 44.9%)",
  "hsl(345.6 35.7% 56.7%)",
  "hsl(19.7 69.8% 64.9%)",
  "hsl(30.4 87.8% 64.7%)",
  "hsl(38.3 100% 73.9%)",
  "hsl(49.4 100% 84.5%)",
];
const ORANGES = [
  "hsl(35.2 100% 82%)",
  "hsl(31.7 100% 72.5%)",
  "hsl(23.9 100% 68%)",
  "hsl(16.9 100% 65.1%)",
];
const INK = "hsl(216.2 66.3% 18.6%)";
const FONT = "600 13px Inter, system-ui, sans-serif";
const number = new Intl.NumberFormat("it-IT", {
  useGrouping: "always",
  maximumFractionDigits: 1,
});

/** One map for each atlas, keyed by its address. */
export const captions: Record<string, string> = {
  "/atlante-territoriale": "Residenti per km² nelle sezioni ISTAT, 2023.",
  "/atlante-territoriale?tema=casa":
    "Quotazioni OMI delle abitazioni civili, primo semestre 2026, in € al m².",
  "/atlante-notturno":
    "Luce vista dal satellite, 2023–2025. In giallo i 30 tratti da verificare.",
  "/atlante-mobilita":
    "Schema delle 18 linee. I mezzi in movimento sono illustrativi, non in tempo reale.",
  "/lamezia-ciclabile":
    "Piste mappate su OpenStreetMap, zona Municipio e ospedale.",
  "/atlante-territoriale?tema=incidenti":
    "Incidenti con lesioni per chilometro, 2023–2025, su A2, SS 18 e SS 280. Copertura parziale.",
  "/temi": "Quartieri e luoghi della città.",
  "/atlante-elettorale":
    "Affluenza al primo turno, comunali 2025. Confini delle sezioni stimati.",
};

const bin = (value: number, breaks: number[]) =>
  breaks.filter((b) => b <= value).length;

function open(path: Path): Point[] {
  const points: Point[] = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i < path.length; i += 2) {
    x += path[i];
    y += path[i + 1];
    points.push([x, -y]);
  }
  return points;
}
function trace(points: Point[], closed: boolean, path = new Path2D()) {
  points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
  if (closed) path.closePath();
  return path;
}
function merge(paths: Path[], closed = false) {
  const path = new Path2D();
  for (const item of paths) trace(open(item), closed, path);
  return path;
}
function centre(rings: Point[][]): Point {
  const ring = rings.reduce((a, b) => (b.length > a.length ? b : a));
  let area = 0;
  let sx = 0;
  let sy = 0;
  ring.forEach(([x, y], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    const cross = x * v - u * y;
    area += cross;
    sx += (x + u) * cross;
    sy += (y + v) * cross;
  });
  return Math.abs(area) > 1 ? [sx / (3 * area), sy / (3 * area)] : ring[0];
}
function areas<T extends object>(rows: { rings: Path[]; data: T }[]) {
  return rows
    .filter(({ rings }) => rings.length)
    .map(({ rings, data }) => ({
      ...data,
      path: merge(rings, true),
      centre: centre(rings.map(open)),
      order: 0,
    }));
}
function line(points: Point[]): Line {
  const steps = [0];
  for (let i = 1; i < points.length; i++)
    steps.push(
      steps[i - 1] +
        Math.hypot(
          points[i][0] - points[i - 1][0],
          points[i][1] - points[i - 1][1],
        ),
    );
  return {
    path: trace(points, false),
    points,
    steps,
    length: steps[steps.length - 1],
  };
}
function along({ points, steps, length }: Line, distance: number): Point {
  const d = clamp(distance, 0, length);
  let i = 1;
  while (i < steps.length - 1 && steps[i] < d) i++;
  const f = (d - steps[i - 1]) / (steps[i] - steps[i - 1] || 1);
  return [
    mix(points[i - 1][0], points[i][0], f),
    mix(points[i - 1][1], points[i][1], f),
  ];
}
/** Back and forth along a line, at a steady pace. */
function shuttle(item: Line, t: number, pace: number) {
  const trip = item.length / pace;
  const u = (t % (2 * trip)) / trip;
  return { at: (u < 1 ? u : 2 - u) * item.length, forward: u < 1 };
}
function rank<T extends { order: number }>(items: T[], by: (item: T) => number) {
  [...items]
    .sort((a, b) => by(a) - by(b))
    .forEach((item, i) => (item.order = i / items.length));
  return items;
}
const entrance = (p: number, order: number, tail = 0.35) =>
  easeOut(clamp((p - order * (1 - tail)) / tail));
function turn<T>(items: T[], t: number, every = 2100): [T, number] {
  const f = (t % every) / every;
  return [
    items[Math.floor(t / every) % items.length],
    Math.min(1, f * 7, (1 - f) * 7),
  ];
}

export function createAtlasMaps(canvas: HTMLCanvasElement, data: HomeMaps) {
  const g = canvas.getContext("2d");
  if (!g) return null;
  let width = 0;
  let tall = 0;
  let ratio = 1;
  let current = "";
  let since = 0;
  let base: HTMLCanvasElement | null = null;
  let leaving: HTMLCanvasElement | null = null;

  const boundary = merge(data.boundary, true);
  const roads = merge(data.roads);
  const streets = merge(data.streets);
  const census = rank(
    areas(data.census.map(([density, rings]) => ({ rings, data: { density } }))),
    (s) => -s.density,
  );
  const housing = rank(
    areas(data.housing.map(([zone, range, rings]) => ({ rings, data: { zone, range } }))),
    (z) => Math.hypot(z.centre[0] - 4286, z.centre[1] + 4300),
  );
  const light = rank(
    areas(data.light.map(([radiance, rings]) => ({ rings, data: { radiance } }))),
    (c) => -c.radiance,
  );
  const sections = rank(
    areas(data.sections.map(([section, turnout, rings]) => ({ rings, data: { section, turnout } }))),
    (s) => s.section,
  );
  const stretches = data.stretches.map((p) => line(open(p)));
  const cycleways = data.cycleways.map((p) => line(open(p)));
  const accidents = data.accidents.map(([road, km, count, paths]) => ({
    road,
    km,
    count,
    lines: paths.map((p) => line(open(p))),
  }));
  const buses = data.lines.flatMap(([, colour, paths]) =>
    paths.map((points) => ({ ...line(points), colour })),
  );
  const places = new Map(data.places.map(([name, x, y]) => [name, [x, -y] as Point]));

  const inTown = ({ centre: [x, y] }: { centre: Point }) =>
    x > -2600 && x < 6300 && y > -5900 && y < 2300;
  const tour = {
    census: census.filter((s) => inTown(s) && s.density > 900).filter((_, i) => i % 7 === 0),
    housing: housing.filter((z) => z.range && z.zone !== "R2" && inTown(z)),
    sections: sections.filter(inTown).filter((_, i) => i % 4 === 0),
    accidents: accidents.filter((a) => a.count > 2).sort((a, b) => b.count - a.count),
  };

  function ground(c: CanvasRenderingContext2D, k: number, network: number) {
    c.fillStyle = "rgba(125,170,240,.1)";
    c.fill(boundary);
    c.strokeStyle = "rgba(170,205,255,.34)";
    c.lineWidth = 1.1 * k;
    c.stroke(boundary);
    if (!network) return;
    c.strokeStyle = `rgba(160,195,250,${0.13 * network})`;
    c.lineWidth = 0.7 * k;
    c.stroke(streets);
    c.strokeStyle = `rgba(175,208,255,${0.32 * network})`;
    c.lineWidth = k;
    c.stroke(roads);
  }
  function fill<T extends Area>(
    c: CanvasRenderingContext2D,
    items: T[],
    k: number,
    p: number,
    colour: (item: T) => string,
  ) {
    for (const item of items) {
      const shown = entrance(p, item.order);
      if (shown <= 0) continue;
      c.globalAlpha = shown;
      c.fillStyle = colour(item);
      c.fill(item.path);
      c.strokeStyle = "rgba(12,30,62,.55)";
      c.lineWidth = 0.6 * k;
      c.stroke(item.path);
    }
    c.globalAlpha = 1;
  }
  function onScreen(c: CanvasRenderingContext2D, [x, y]: Point): Point {
    const m = c.getTransform();
    return [(m.a * x + m.e) / ratio, (m.d * y + m.f) / ratio];
  }
  function flag(c: CanvasRenderingContext2D, point: Point, text: string, alpha: number) {
    const [px, py] = onScreen(c, point);
    c.save();
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.font = FONT;
    const w = c.measureText(text).width + 20;
    const x = clamp(px - w / 2, 8, width - w - 8);
    const above = py > 62;
    const y = above ? py - 46 : py + 20;
    const tip = clamp(px, x + 12, x + w - 12);
    const [edge, end] = above ? [y + 26, y + 33] : [y + 1, y - 6];
    c.globalAlpha = alpha;
    c.fillStyle = "hsl(0 0% 100%)";
    c.beginPath();
    c.roundRect(x, y, w, 27, 8);
    c.moveTo(tip - 5, edge);
    c.lineTo(tip, end);
    c.lineTo(tip + 5, edge);
    c.fill();
    c.fillStyle = INK;
    c.textBaseline = "middle";
    c.fillText(text, x + 10, y + 14);
    c.restore();
  }
  function name(
    c: CanvasRenderingContext2D,
    point: Point,
    text: string,
    alpha: number,
    side: "start" | "middle" | "end" = "middle",
  ) {
    if (alpha <= 0) return;
    const [px, y] = onScreen(c, point);
    c.save();
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.font = FONT;
    const w = c.measureText(text).width;
    const left = side === "start" ? px : side === "end" ? px - w : px - w / 2;
    const x = clamp(left, 8, width - w - 8);
    c.globalAlpha = alpha;
    c.lineJoin = "round";
    c.lineWidth = 4;
    c.strokeStyle = "rgba(13,33,70,.92)";
    c.fillStyle = "hsl(0 0% 100%)";
    c.strokeText(text, x, y);
    c.fillText(text, x, y);
    c.restore();
  }
  function outline(c: CanvasRenderingContext2D, item: Area, k: number, alpha: number, text: string) {
    c.globalAlpha = alpha;
    c.strokeStyle = "hsl(0 0% 100%)";
    c.lineWidth = 2.4 * k;
    c.lineJoin = "round";
    c.stroke(item.path);
    c.globalAlpha = 1;
    flag(c, item.centre, text, alpha);
  }
  function disc(c: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string) {
    c.fillStyle = colour;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  function bicycle(c: CanvasRenderingContext2D, x: number, y: number, k: number, left: boolean) {
    c.save();
    c.translate(x, y - 5 * k);
    c.scale(k * (left ? -1.05 : 1.05), k * 1.05);
    disc(c, 0, 0, 11, INK);
    c.strokeStyle = "hsl(0 0% 100%)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(-4.2, 2.6, 3, 0, 7);
    c.moveTo(7.2, 2.6);
    c.arc(4.2, 2.6, 3, 0, 7);
    c.stroke();
    c.stroke(new Path2D("M-4.2 2.6-1.2-2.2H2.9L4.2 2.6M-1.2-2.2.4 2.6 2.9-2.2 2.4-4.4 4.2-4.6"));
    c.restore();
  }

  const views: Record<string, View> = {
    "/atlante-territoriale": {
      box: TOWN,
      lasts: 1700,
      base(c, p, k) {
        ground(c, k, 0.6);
        fill(c, census, k, p, (s) => BLUES[bin(s.density, [150, 600, 1500, 3000, 5500, 9000])]);
      },
      over(c, t, k) {
        const [s, alpha] = turn(tour.census, t);
        outline(c, s, k, alpha, number.format(s.density) + " per km²");
      },
    },
    "/atlante-territoriale?tema=casa": {
      box: TOWN,
      lasts: 1500,
      base(c, p, k) {
        ground(c, k, 0);
        fill(c, housing, k, p, ({ range }) =>
          range
            ? BLUES[bin((range[0] + range[1]) / 2, [500, 600, 750, 900, 1000]) + 1]
            : "rgba(140,170,220,.18)",
        );
        c.globalAlpha = 0.6 * p;
        c.strokeStyle = "rgba(12,34,74,.8)";
        c.lineWidth = 0.8 * k;
        c.stroke(roads);
        c.globalAlpha = 1;
      },
      over(c, t, k) {
        const [z, alpha] = turn(tour.housing, t);
        if (z.range)
          outline(c, z, k, alpha, `${z.zone} · ${z.range.map((v) => number.format(v)).join("–")} €`);
      },
    },
    "/atlante-notturno": {
      box: [-7200, -11000, 9400, 9600],
      lasts: 2300,
      ground: "hsl(217.5 64.5% 12.2%)",
      base(c, p, k) {
        c.fillStyle = "hsl(219.1 57.3% 14.7%)";
        c.fill(boundary);
        for (const cell of light) {
          const shown = entrance(p, cell.order, 0.25);
          if (shown <= 0) continue;
          c.globalAlpha = shown;
          c.fillStyle = LIGHTS[bin(cell.radiance, [1, 2, 3, 5, 8, 12, 17, 23, 30])];
          c.fill(cell.path);
        }
        c.globalAlpha = 1;
        c.strokeStyle = "rgba(10,20,42,.45)";
        c.lineWidth = 0.8 * k;
        c.stroke(roads);
        c.strokeStyle = "rgba(170,195,240,.4)";
        c.stroke(boundary);
      },
      over(c, t, k) {
        c.strokeStyle = "hsl(46.9 100% 73.9%)";
        c.lineCap = "round";
        stretches.forEach((s, i) => {
          const pulse = 0.5 + 0.5 * Math.sin(t / 620 - i * 0.7);
          c.globalAlpha = 0.2 + 0.25 * pulse;
          c.lineWidth = (5 + 4 * pulse) * k;
          c.stroke(s.path);
          c.globalAlpha = 0.75 + 0.25 * pulse;
          c.lineWidth = 1.9 * k;
          c.stroke(s.path);
        });
        c.globalAlpha = 1;
      },
    },
    "/atlante-mobilita": {
      box: [10, 20, 1610, 1075],
      lasts: 2200,
      early: true,
      base(c, p, k) {
        c.lineCap = c.lineJoin = "round";
        buses.forEach((bus, i) => {
          const shown = entrance(p, i / buses.length, 0.5);
          if (shown <= 0) return;
          c.strokeStyle = bus.colour;
          c.lineWidth = 2.3 * k;
          c.setLineDash([bus.length * shown, bus.length + 9]);
          c.stroke(bus.path);
        });
        c.setLineDash([]);
        c.globalAlpha = clamp((p - 0.55) * 3);
        c.fillStyle = "hsl(0 0% 100%)";
        c.strokeStyle = INK;
        c.lineWidth = 1.2 * k;
        for (const [x, y, sw, sh] of data.stops) {
          const w = Math.max(sw, 13);
          const h = Math.max(sh, 13);
          c.beginPath();
          c.roundRect(x - w / 2, y - h / 2, w, h, Math.min(w, h) / 2);
          c.fill();
          c.stroke();
        }
        c.globalAlpha = 1;
      },
      over(c, t, k, p) {
        c.globalAlpha = clamp((p - 0.8) * 5);
        buses.forEach((bus, i) => {
          const [x, y] = along(bus, shuttle(bus, t + i * 3100, 0.075).at);
          disc(c, x, y, 5.6 * k, INK);
          disc(c, x, y, 4.3 * k, "hsl(0 0% 100%)");
          disc(c, x, y, 2.5 * k, bus.colour);
        });
        c.globalAlpha = 1;
        const shown = clamp((p - 0.7) * 4);
        name(c, [1118, 520], "Terminal Colombo", shown, "start");
        name(c, [640, 936], "Stazione centrale", shown, "start");
        name(c, [300, 1000], "Aeroporto", shown, "end");
        name(c, [58, 205], "Terme di Caronte", shown, "start");
      },
    },
    "/lamezia-ciclabile": {
      box: [1500, -4350, 4700, -1900],
      lasts: 1500,
      early: true,
      base(c, p, k) {
        ground(c, k, 1);
        c.lineCap = c.lineJoin = "round";
        c.strokeStyle = "hsl(172.3 70.2% 63.1%)";
        cycleways.forEach((track, i) => {
          const shown = entrance(p, i / cycleways.length, 0.6);
          if (shown <= 0) return;
          c.setLineDash([track.length * shown, track.length + 99]);
          c.globalAlpha = 0.25;
          c.lineWidth = 8 * k;
          c.stroke(track.path);
          c.globalAlpha = 1;
          c.lineWidth = 3 * k;
          c.stroke(track.path);
        });
        c.setLineDash([]);
      },
      over(c, t, k, p) {
        c.globalAlpha = clamp((p - 0.8) * 5);
        cycleways
          .filter((track) => track.length > 300)
          .forEach((track, i) => {
            const { at, forward } = shuttle(track, t + i * 2700, 0.09);
            const [x, y] = along(track, at);
            const [ahead] = along(track, at + (forward ? 14 : -14));
            bicycle(c, x, y, k, ahead < x);
          });
        c.globalAlpha = 1;
        for (const label of ["Municipio", "Ospedale"]) {
          const at = places.get(label);
          if (at) name(c, at, label, clamp((p - 0.5) * 3));
        }
      },
    },
    "/atlante-territoriale?tema=incidenti": {
      box: [-6400, -5400, 8600, 8400],
      lasts: 1700,
      base(c, p, k) {
        ground(c, k, 0.55);
        c.lineCap = "round";
        accidents.forEach(({ count, lines }, i) => {
          const shown = entrance(p, i / accidents.length, 0.3);
          c.globalAlpha = shown;
          for (const { path } of lines) {
            c.strokeStyle = "hsl(214.7 73.6% 74.7%)";
            c.lineWidth = 1.8 * k;
            c.stroke(path);
            if (!count) continue;
            c.strokeStyle = ORANGES[bin(count, [3, 6, 12])];
            c.lineWidth = (2 + count * 0.62) * k * shown;
            c.stroke(path);
          }
        });
        c.globalAlpha = 1;
      },
      over(c, t, k) {
        const [item, alpha] = turn(tour.accidents, t, 2400);
        c.globalAlpha = alpha;
        c.strokeStyle = "hsl(0 0% 100%)";
        c.lineWidth = 1.6 * k;
        for (const { path } of item.lines) c.stroke(path);
        c.globalAlpha = 1;
        const [first] = item.lines;
        flag(
          c,
          along(first, first.length / 2),
          `${item.road}, km ${item.km} · ${item.count} incidenti`,
          alpha,
        );
      },
    },
    "/temi": {
      box: [-4700, -6700, 7700, 3000],
      lasts: 1100,
      early: true,
      base(c, _p, k) {
        ground(c, k, 1);
      },
      over(c, t, k, p) {
        [
          "Nicastro",
          "Sambiase",
          "Sant’Eufemia",
          "Marinella",
          "Fronti",
          "Gabella",
          "Magolà",
          "Ospedale",
          "Aeroporto",
        ].forEach((label, i) => {
          const at = places.get(label);
          const shown = overshoot(clamp(p * 2.2 - i * 0.07));
          if (!at || shown <= 0) return;
          const [x, y] = at;
          const wave = (t / 2600 + i * 0.23) % 1;
          c.strokeStyle = "hsl(19.5 100% 77.1%)";
          c.globalAlpha = (1 - wave) * 0.8;
          c.lineWidth = 1.5 * k;
          c.beginPath();
          c.arc(x, y, (5 + 20 * wave) * k, 0, 7);
          c.stroke();
          c.globalAlpha = 1;
          disc(c, x, y, 5 * k * shown, "hsl(17.1 100% 63.5%)");
          disc(c, x, y, 1.9 * k * shown, "hsl(0 0% 100%)");
          name(c, [x, y + (label === "Magolà" ? 34 : -9) * k], label, clamp(p * 2 - i * 0.07));
        });
      },
    },
    "/atlante-elettorale": {
      box: TOWN,
      lasts: 1700,
      base(c, p, k) {
        ground(c, k, 0);
        fill(c, sections, k, p, (s) => BLUES[bin(s.turnout, [45, 52, 57, 61, 65]) + 1]);
      },
      over(c, t, k) {
        const [s, alpha] = turn(tour.sections, t);
        outline(c, s, k, alpha, `Sezione ${s.section} · ${number.format(s.turnout)}%`);
      },
    },
  };

  function camera(c: CanvasRenderingContext2D, [x0, y0, x1, y1]: View["box"], zoom: number) {
    const scale = Math.min(width / (x1 - x0), tall / (y1 - y0)) * zoom * 0.97;
    c.setTransform(
      scale * ratio,
      0,
      0,
      scale * ratio,
      (width / 2 - (scale * (x0 + x1)) / 2) * ratio,
      (tall / 2 - (scale * (y0 + y1)) / 2) * ratio,
    );
    return 1 / scale;
  }
  function copy() {
    const sheet = document.createElement("canvas");
    sheet.width = canvas.width;
    sheet.height = canvas.height;
    if (canvas.width) sheet.getContext("2d")?.drawImage(canvas, 0, 0);
    return sheet;
  }
  function plain(c: CanvasRenderingContext2D) {
    c.setTransform(1, 0, 0, 1, 0, 0);
  }

  const scene: Scene = {
    visible: false,
    draw(now, _elapsed, still) {
      const view = views[current];
      if (!view || !width) return;
      const age = still ? Infinity : now - since;
      const p = clamp(age / view.lasts);
      let k: number;
      plain(g);
      g.clearRect(0, 0, canvas.width, canvas.height);
      if (p < 1 || !base) {
        if (view.ground) {
          g.fillStyle = view.ground;
          g.fillRect(0, 0, canvas.width, canvas.height);
        }
        k = camera(g, view.box, mix(0.93, 1, easeOut(p)));
        view.base(g, p, k);
        if (p >= 1) base = copy();
      } else {
        g.drawImage(base, 0, 0);
        k = camera(g, view.box, 1);
      }
      if (p >= 1 || view.early)
        view.over(g, still ? 1050 : view.early ? age : age - view.lasts, k, p);
      if (leaving && age < 380) {
        plain(g);
        g.globalAlpha = 1 - age / 380;
        g.drawImage(leaving, 0, 0);
        g.globalAlpha = 1;
      } else leaving = null;
    },
  };
  const observer = new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    width = box.width;
    tall = box.height;
    ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(tall * ratio);
    base = leaving = null;
    settle(scene);
    wake();
  });
  observer.observe(canvas);

  return {
    scene,
    show(key: string) {
      if (key === current || !views[key]) return;
      leaving = current && !isPaused() ? copy() : null;
      current = key;
      base = null;
      since = time();
      settle(scene);
      wake();
    },
    restart() {
      since = time();
      base = null;
    },
    destroy: () => observer.disconnect(),
  };
}
