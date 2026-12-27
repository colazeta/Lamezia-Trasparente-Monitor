// Costruisce le mappe animate della home dai dati già pubblicati nel progetto.
// Non aggiunge fonti: semplifica le geometrie e le riporta a metri interi.
// Uso: node scripts/build-home-maps.mjs [--check]
//
// Fonti (le stesse degli atlanti): ISTAT sezioni e popolazione 2023, Agenzia
// delle Entrate OMI 2026/1, VIIRS 2023–2025, OpenStreetMap (ODbL), ACI–ISTAT
// 2023–2025, sezioni elettorali 2025 stimate. I confini semplificati servono
// solo al disegno: per i dati si aprono i singoli atlanti.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lines, places } from "../artifacts/lamezia-trasparente/src/pages/busMap.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const app = join(root, "artifacts/lamezia-trasparente");
const target = join(app, "public/data/home/mappe.json");
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const HOUSING_PERIOD = "20261";

// Coordinate metriche locali: EPSG:32633 meno questa origine, come nella mappa
// notturna. Proiezione diretta di Krüger, sufficiente al metro.
const ORIGIN = [610000, 4310000];
function project([lon, lat]) {
  const f = 1 / 298.257223563;
  const n = f / (2 - f);
  const radius = (6378137 / (1 + n)) * (1 + n ** 2 / 4 + n ** 4 / 64);
  const alpha = [
    n / 2 - (2 * n ** 2) / 3 + (5 * n ** 3) / 16,
    (13 * n ** 2) / 48 - (3 * n ** 3) / 5,
    (61 * n ** 3) / 240,
  ];
  const e = (2 * Math.sqrt(n)) / (1 + n);
  const sin = Math.sin((lat * Math.PI) / 180);
  const l = ((lon - 15) * Math.PI) / 180;
  const t = Math.sinh(Math.atanh(sin) - e * Math.atanh(e * sin));
  const xi = Math.atan2(t, Math.cos(l));
  const eta = Math.atanh(Math.sin(l) / Math.sqrt(1 + t * t));
  let x = eta;
  let y = xi;
  alpha.forEach((a, i) => {
    const k = 2 * (i + 1);
    x += a * Math.cos(k * xi) * Math.sinh(k * eta);
    y += a * Math.sin(k * xi) * Math.cosh(k * eta);
  });
  return [
    500000 + 0.9996 * radius * x - ORIGIN[0],
    0.9996 * radius * y - ORIGIN[1],
  ];
}
const pairs = (flat) =>
  Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]]);
const span = (points) =>
  points.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - points[i][0], y - points[i][1]), 0);
const surface = (ring) =>
  Math.abs(ring.slice(1).reduce((sum, [x, y], i) => sum + ring[i][0] * y - x * ring[i][1], 0)) / 2;
const ringsOf = ({ type, coordinates }) =>
  (type === "MultiPolygon" ? coordinates : [coordinates]).flat();

// Douglas–Peucker. Un anello si divide nel punto più lontano dall'inizio.
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const last = points.length - 1;
  const keep = new Set([0, last]);
  let stack = [[0, last]];
  const [x0, y0] = points[0];
  if (Math.hypot(points[last][0] - x0, points[last][1] - y0) < 1e-6) {
    const far = points.reduce(
      (best, [x, y], i) => {
        const d = (x - x0) ** 2 + (y - y0) ** 2;
        return d > best[1] ? [i, d] : best;
      },
      [0, -1],
    )[0];
    keep.add(far);
    stack = [[0, far], [far, last]];
  }
  while (stack.length) {
    const [i, j] = stack.pop();
    const [ax, ay] = points[i];
    const dx = points[j][0] - ax;
    const dy = points[j][1] - ay;
    const size = Math.hypot(dx, dy);
    let best = tolerance;
    let at = -1;
    for (let k = i + 1; k < j; k++) {
      const px = points[k][0] - ax;
      const py = points[k][1] - ay;
      const d = size ? Math.abs(dx * py - dy * px) / size : Math.hypot(px, py);
      if (d > best) [best, at] = [d, k];
    }
    if (at < 0) continue;
    keep.add(at);
    stack.push([i, at], [at, j]);
  }
  return points.filter((_, i) => keep.has(i));
}
function path(points, tolerance) {
  let previous = [0, 0];
  return simplify(points, tolerance).flatMap((point) => {
    const rounded = point.map(Math.round);
    const step = [rounded[0] - previous[0], rounded[1] - previous[1]];
    previous = rounded;
    return step;
  });
}
const polygon = (rings, tolerance, smallest = 0) =>
  rings
    .filter((ring) => ring.length > 3 && surface(ring) >= smallest)
    .map((ring) => path(ring, tolerance))
    .filter((flat) => flat.length >= 6);

// Polilinea codificata di Google con cinque decimali, longitudine prima.
function decode(text) {
  const points = [];
  let i = 0;
  const at = [0, 0];
  while (i < text.length) {
    for (const axis of [0, 1]) {
      let shift = 0;
      let value = 0;
      let byte;
      do {
        byte = text.charCodeAt(i++) - 63;
        value |= (byte & 31) << shift;
        shift += 5;
      } while (byte >= 32);
      at[axis] += value & 1 ? ~(value >> 1) : value >> 1;
    }
    points.push([at[0] / 1e5, at[1] / 1e5]);
  }
  return points;
}

const night = read(join(app, "public/notte/carta.json"));
const census = read(join(root, "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson"));
const zones = read(join(app, "src/data/casa/geo.json"));
const prices = read(join(app, "src/data/casa/market.json")).raw[HOUSING_PERIOD]["Abitazioni civili|NORMALE"];
const cycling = read(join(app, "public/ciclabilita/rete.geojson"));
const roads = read(join(app, "public/ciclabilita/confronto.json"));
const elections = read(join(app, "public/data/elezioni/2025/v01/sezioni_2025.geojson"));

const maps = {
  boundary: night.boundary.flat().map((ring) => path(pairs(ring), 18)),
  roads: [...night.roads, ...night.flowMap.map(([line]) => line)]
    .map(pairs)
    .filter((line) => span(line) > 60)
    .map((line) => path(line, 14)),
  streets: night.context
    .map(pairs)
    .filter((line) => span(line) > 150)
    .map((line) => path(line, 16)),
  census: census.features.map(({ properties, geometry }) => [
    Math.round(properties.indicators_istat_2023?.residenti_per_kmq ?? 0),
    polygon(ringsOf(geometry).map((ring) => ring.map(project)), 9),
  ]),
  housing: Object.entries(zones.shapes[HOUSING_PERIOD]).map(([zone, shape]) => [
    zone,
    prices[zone]?.slice(0, 2) ?? null,
    polygon(zones.geometries[shape].flat().map((ring) => decode(ring).map(project)), 14),
  ]),
  light: night.grid.map(([parts, median]) => [median, polygon(parts.flat().map(pairs), 20)]),
  stretches: Array.from({ length: 30 }, (_, i) => path(pairs(night.profiles[`p${i + 1}`].xy), 8)),
  cycleways: cycling.features
    .filter(({ properties }) => properties.conteggio_piste === true)
    .map(({ geometry }) => path(geometry.coordinates.map(project), 3)),
  accidents: roads.segments.map(({ road, km, counts, lines: parts }) => [
    road,
    km,
    counts.reduce((sum, [n]) => sum + n, 0),
    parts.map((part) => path(part.map(([lat, lon]) => project([lon, lat])), 8)),
  ]),
  sections: elections.features.map(({ properties, geometry }) => [
    properties.sezione,
    Math.round(properties.aff1 * 100) / 100,
    polygon(ringsOf(geometry).map((ring) => ring.map(project)), 10, 300),
  ]),
  places: night.places.map(({ n, xy }) => [n, ...xy.map(Math.round)]),
  // I colori dello schema, schiariti per il fondo scuro della home.
  lines: Object.entries(lines).map(([line, [colour, , ...strokes]]) => {
    const [h, s, l] = colour.match(/[\d.]+/g).map(Number);
    return [
      line,
      `hsl(${h} ${Math.max(s, 62)}% ${Math.max(l, 66)}%)`,
      strokes.map((stroke) => stroke.split(" ").map((point) => point.split(",").map(Number))),
    ];
  }),
  stops: places.map(([, x, y, width, height]) => [x, y, width, height]),
};

const body = JSON.stringify(maps) + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8") !== body) {
    console.error("Le mappe della home non corrispondono ai dati. Esegui: node scripts/build-home-maps.mjs");
    process.exitCode = 1;
  } else console.log("Mappe della home allineate ai dati.");
} else {
  writeFileSync(target, body);
  console.log(`${target.replace(root, "").slice(1)}: ${Math.round(body.length / 1024)} KB`);
}
