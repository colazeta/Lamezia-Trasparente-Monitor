export type Stop = {
  name: string;
  ref: string | null;
  quality: "fermata" | "riferimento" | "assente";
  node: number | null;
  gap: number | null;
  check?: {
    method: string;
    note: string;
    near?: string;
    offset?: number;
    cross?: string;
    between?: string[];
  };
};
export type Network = {
  walking: number;
  points: number[];
  edges: number[];
  stops: Record<string, Stop>;
  context: [string, number[]][];
  border: number[][];
};
export const geo = (network: Network, i: number): [number, number] => [
  38 + network.points[2 * i + 1] / 1e5,
  16 + network.points[2 * i] / 1e5,
];
export type Section = [
  id: string,
  residents: number | null,
  outline: number[],
  samples: number[],
];
export type Call = [key: string, minute: number];
export type Trip = [line: string, days: string, calls: Call[], extra?: boolean];
export type Leg = {
  line: string;
  from: string;
  to: string;
  dep: number;
  arr: number;
  extra: boolean;
};
export type Times = { time: Float64Array; legs: Leg[][] };
export type Graph = { network: Network; adjacent: [number, number][][] };
export type Query = {
  origin: number;
  start: number;
  speed: number;
  maxRides: number;
  strict: boolean;
};
export const limits = [15, 30, 45, 60, 90];
export const transfer = 5;
const it = new Intl.NumberFormat("it-IT", { useGrouping: true });
export const number = (x: number) => it.format(Math.round(x));
export const clock = (minute: number) => {
  if (!Number.isFinite(minute)) return "—";
  const m = Math.ceil(minute);
  return (
    [Math.floor(m / 60) % 24, m % 60]
      .map((n) => String(n).padStart(2, "0"))
      .join(":") + (m >= 1440 ? " (+1)" : "")
  );
};
export const asMinutes = (value: string) =>
  /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
    ? Number(value.slice(0, 2)) * 60 + Number(value.slice(-2))
    : NaN;
export const useStop = (s: Stop, strict: boolean) =>
  s.node !== null && (!strict || s.quality === "fermata");
export function build(network: Network): Graph {
  const adjacent: Graph["adjacent"] = Array.from(
    { length: network.points.length / 2 },
    () => [],
  );
  const e = network.edges;
  for (let j = 0; j < e.length; j += 4) {
    const a = e[j],
      b = e[j + 1],
      length = e[j + 2] / 10;
    if (e[j + 3] & 1) adjacent[a].push([b, length]);
    if (e[j + 3] & 2) adjacent[b].push([a, length]);
  }
  return { network, adjacent };
}
export function service(trips: Trip[], day: string, line: string) {
  return trips
    .filter(([l, d]) => d.includes(day) && (!line || line === l))
    .flatMap<Trip>((trip) => {
      const [l, d, c] = trip;
      // La corsa delle 00:15 è la prosecuzione dell'orario estivo della sera.
      if (l === "10" && c[0][1] === 15)
        return [trip, [l, d, c.map(([key, t]): Call => [key, t + 1440])]];
      if (l === "10" && c.at(-1)![1] >= 1440)
        return [trip, [l, d, c.map(([key, t]): Call => [key, t - 1440])]];
      return [trip];
    });
}
export function duplicate(trip: Trip, at: number, minute: number): Trip {
  const [l, d, c] = trip;
  return [l, d, c.slice(at).map(([k, t]) => [k, t - c[at][1] + minute]), true];
}
// Coda di Dijkstra. I tempi sono minuti assoluti, senza arrotondare i tratti.
function walk(
  g: Graph,
  result: Times,
  seeds: number[],
  until: number,
  speed: number,
) {
  const { time, legs } = result;
  const heap: [number, number][] = [];
  function push(n: number) {
    const t = time[n];
    let i = heap.length;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (heap[parent][0] <= t) break;
      heap[i] = heap[parent];
      i = parent;
    }
    heap[i] = [t, n];
  }
  for (const n of seeds) push(n);
  while (heap.length) {
    const [t, n] = heap[0],
      last = heap.pop()!;
    if (heap.length) {
      let i = 0;
      while (2 * i + 1 < heap.length) {
        let child = 2 * i + 1;
        if (child + 1 < heap.length && heap[child + 1][0] < heap[child][0])
          child++;
        if (heap[child][0] >= last[0]) break;
        heap[i] = heap[child];
        i = child;
      }
      heap[i] = last;
    }
    if (t > time[n]) continue;
    for (const [v, metres] of g.adjacent[n]) {
      const next = t + metres / ((speed * 1000) / 60);
      if (next > until || next >= time[v]) continue;
      time[v] = next;
      legs[v] = legs[n];
      push(v);
    }
  }
}
// Un giro = una sola salita. Si può restare sul mezzo oltre una fermata
// senza coordinate. Nessuna salita, discesa o coincidenza su punti ignoti.
export function route(g: Graph, trips: Trip[], q: Query, horizon = 90) {
  const { origin, start, speed, maxRides, strict } = q;
  if (
    !Number.isInteger(origin) ||
    !g.adjacent[origin] ||
    !(speed > 0) ||
    !Number.isFinite(start)
  )
    throw Error("Origine, ora o velocità non valida");
  const foot: Times = {
    time: new Float64Array(g.adjacent.length).fill(Infinity),
    legs: Array(g.adjacent.length).fill([]),
  };
  foot.time[origin] = start;
  const until = start + horizon;
  walk(g, foot, [origin], until, speed);
  let best = foot;
  const stops = g.network.stops;
  for (let round = 0; round < maxRides; round++) {
    const next: Times = { time: best.time.slice(), legs: best.legs.slice() };
    const improve = new Set<number>();
    for (const [line, , calls, extra] of trips) {
      if (calls[0][1] > until || calls[calls.length - 1][1] < start) continue;
      let onboard: { from: string; dep: number; legs: Leg[] } | null = null;
      for (const [key, t] of calls) {
        if (t > until) break;
        const stop = stops[key];
        if (!useStop(stop, strict)) continue;
        const n = stop.node!;
        if (onboard && t < next.time[n]) {
          next.time[n] = t;
          next.legs[n] = [
            ...onboard.legs,
            {
              line,
              from: onboard.from,
              to: key,
              dep: onboard.dep,
              arr: t,
              extra: !!extra,
            },
          ];
          improve.add(n);
        }
        const prior = best.legs[n];
        // Il primo giro ha già considerato tutte le salite accessibili a piedi.
        if (!onboard && best.time[n] + (prior.length ? transfer : 0) <= t)
          onboard = { from: key, dep: t, legs: prior };
      }
    }
    if (!improve.size) break;
    walk(g, next, [...improve], until, speed);
    best = next;
  }
  return { foot, best };
}
export function population(sections: Section[], times: Float64Array, q: Query) {
  const totals = limits.map(() => 0);
  let known = 0,
    allocated = 0,
    missing = 0,
    zero = 0;
  const results = sections.map(([, pop, , s]) => {
    if (pop === null) {
      missing++;
      return null;
    }
    known += pop;
    if (!pop) zero++;
    if (!s.length) return pop === 0 ? limits.map(() => 0) : null;
    allocated += pop;
    const weights = limits.map(() => 0);
    let total = 0;
    const metres = (q.speed * 1000) / 60;
    for (let i = 0; i < s.length; i += 5) {
      const t =
        Math.min(
          times[s[i]] + s[i + 2] / metres,
          times[s[i + 1]] + s[i + 3] / metres,
        ) - q.start;
      total += s[i + 4];
      for (let k = 0; k < limits.length; k++)
        if (t <= limits[k]) weights[k] += s[i + 4];
    }
    return weights.map((w, k) => {
      const count = (pop * w) / total;
      totals[k] += count;
      return count;
    });
  });
  return { totals, known, allocated, missing, zero, results };
}
