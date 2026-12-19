import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { gunzipSync } from "node:zlib";
import { describe, it, expect } from "vitest";
import { order } from "../busMap";
import {
  build,
  useStop,
  route,
  service,
  duplicate,
  population,
  clock,
  type Section,
  type Trip,
  type Network,
  type Stop,
} from "./routing";

const read = (name: string) =>
  readFileSync(
    resolve(import.meta.dirname, "../../../public/data/mobilita", name),
  );
const net: Network = JSON.parse(gunzipSync(read("rete.json.gz")).toString());
const sections: Section[] = JSON.parse(
  gunzipSync(read("sezioni.json.gz")).toString(),
);
const trips: Trip[] = JSON.parse(read("orari.json").toString());
const graph = build(net);
const node = (k: string) => net.stops[k].node!;
const example = {
  origin: node("fs"),
  start: 425,
  speed: 4.5,
  maxRides: 2,
  strict: false,
};
const winter = service(trips, "I", "");
describe("Dati dell'Atlante", () => {
  it("conserva le 18 linee dello schema e gli orari anche delle fermate non risolte", () => {
    expect(
      [...new Set(trips.map((t) => t[0].replace("-BIS", " bis")))].sort(),
    ).toEqual([...order].sort());
    expect(trips.length).toBe(348);
    expect(trips.reduce((v, t) => v + t[2].length, 0)).toBe(3306);
    for (const [, , calls] of trips) {
      expect(
        new Set(calls.map(([k]) => node(k)).filter((v) => v != null)).size,
      ).toBeGreaterThanOrEqual(2);
      expect(
        calls.every(
          ([k, t], i) =>
            net.stops[k] && Number.isInteger(t) && (!i || t > calls[i - 1][1]),
        ),
      ).toBe(true);
    }
    expect(
      ["fermata", "riferimento", "assente"].map(
        (type) =>
          Object.values(net.stops).filter((s) => s.quality === type).length,
      ),
    ).toEqual([32, 60, 2]);
    expect(
      Object.values(net.stops)
        .filter((s) => s.node !== null && !graph.adjacent[s.node].length)
        .map((s) => s.name)
        .sort(),
    ).toEqual(["Caria", "Gabella", "Mercuri"]);
  });
  it("distingue luoghi stimati, paline senza nome e due riferimenti irrisolti", () => {
    const { stops } = net;
    const entries = Object.entries(stops);
    expect(
      entries
        .filter(([, v]) => v.node === null)
        .map(([k]) => k)
        .sort(),
    ).toEqual(["azienda", "ss18"]);
    for (const [k, v] of entries) {
      expect(v.node === null).toBe(v.quality === "assente");
      if (v.quality !== "fermata") expect(v.check?.note).toBeTruthy();
      if (v.check?.near) {
        expect(v.check.offset).toBeLessThanOrEqual(20);
        expect(useStop(v, true)).toBe(false);
        expect(useStop(v, false)).toBe(true);
      }
      if (v.node !== null)
        expect(graph.adjacent[node(k)].length).toBe(
          (v.gap ?? Infinity) <= 100 ? 1 : 0,
        );
    }
    expect(
      entries
        .filter(([, v]) => v.check?.near)
        .map(([k]) => k)
        .sort(),
    ).toEqual(["borelli", "dicembre", "reillo"]);
    expect(
      trips.flatMap((t) => t[2]).filter(([k]) => stops[k].node === null),
    ).toHaveLength(30);
    expect(
      winter
        .filter((t) => t[0] === "17-BIS")
        .flatMap((t) => t[2])
        .every(([k]) => useStop(stops[k], false)),
    ).toBe(true);
  });
  it("separa i due punti di via Murat, evitando un cambio diretto inesistente", () => {
    const keys = (line: string) =>
      new Set(
        trips
          .filter((t) => t[0] === line)
          .flatMap((t) => t[2].map((c) => c[0])),
      );
    expect(keys("3").has("murat")).toBe(false);
    expect(keys("3").has("murat3")).toBe(true);
    expect(keys("211").has("murat3")).toBe(false);
    expect(keys("211").has("murat")).toBe(true);
    expect(
      net.points[node("murat") * 2 + 1] - net.points[node("murat3") * 2 + 1],
    ).toBeGreaterThan(2000);
  });
  it("separa stagioni, festivi e servizio oltre la mezzanotte", () => {
    expect(
      ["I", "E", "F", "D"].map(
        (d) => trips.filter((t) => t[1].includes(d)).length,
      ),
    ).toEqual([217, 212, 81, 90]);
    expect(service(trips, "I", "10")).toHaveLength(0);
    expect(service(trips, "D", "10").some((t) => t[2][0][1] === 1455)).toBe(
      true,
    );
    expect(
      service(trips, "E", "10").some((t) => t[2].at(-1)?.[1] === 1443),
    ).toBe(true);
    expect(clock(1443)).toBe("00:03 (+1)");
    expect(service(trips, "E", "18")).toHaveLength(0);
    expect(service(trips, "F", "5")).toHaveLength(0);
    expect(
      service(trips, "I", "90").find((t) => t[2][0][1] === 470)?.[2],
    ).toEqual([
      ["fs", 470],
      ["air", 480],
    ]);
    expect(
      service(trips, "F", "90").find((t) => t[2][0][1] === 470),
    ).toBeUndefined();
  });
  it("rispetta direzione e distanza massima dei raccordi", () => {
    expect(net.walking).toBe(29726);
    expect(net.edges.length / 4).toBe(31125);
    expect(
      graph.adjacent
        .flat()
        .every(([v, d]) => d > 0 && v < graph.adjacent.length),
    ).toBe(true);
    expect(
      Object.values(net.stops).every(
        (s) =>
          s.node === null ||
          (s.node >= net.walking &&
            graph.adjacent[s.node].every(([, m]) => m <= 100)),
      ),
    ).toBe(true);
  });
  it("mantiene P1 mancante, zero e popolazione senza supporto distinti", () => {
    const all = new Float64Array(graph.adjacent.length);
    const info = population(sections, all, example);
    expect(new Set(sections.map((s) => s[0])).size).toBe(317);
    expect([info.known, info.allocated, info.missing, info.zero]).toEqual([
      67240, 65891, 71, 22,
    ]);
    expect(info.totals).toEqual([65891, 65891, 65891, 65891, 65891]);
    expect(info.results.filter((x) => x === null)).toHaveLength(101);
    expect(info.results.filter((x) => x?.[0] === 0)).toHaveLength(22);
  });
});
describe("Tempi e stime", () => {
  it("calcola l'accesso a piedi e la corsa delle 07:10 senza duplicare gli abitanti", () => {
    const { foot, best } = route(graph, winter, example);
    expect(best.time[node("terminal")]).toBe(463);
    expect(best.legs[node("terminal")][0]).toMatchObject({
      line: "4",
      dep: 430,
      arr: 463,
    });
    const a = population(sections, foot.time, example),
      b = population(sections, best.time, example);
    expect(b.totals.map(Math.round)).toEqual([2907, 6212, 28664, 50696, 60410]);
    expect(
      b.totals.every(
        (v, i) =>
          v >= a.totals[i] && v <= b.allocated && (!i || v >= b.totals[i - 1]),
      ),
    ).toBe(true);
    expect(foot.time[node("terminal")]).toBe(Infinity);
  });
  it("riproduce il cambio dalle 17:15 alle 17:25 e una copia ipotetica senza alterare la corsa vera", () => {
    const qs = { ...example, start: 1045 },
      end = node("terminal");
    const t = winter.find(
      (t) => t[0] === "4" && t[2][0][0] === "fs" && t[2][0][1] === 1105,
    )!;
    const extra = duplicate(t, 0, 1055);
    expect(
      route(graph, winter, { ...example, start: 1035 }).best.time[end],
    ).toBe(1070);
    const real = route(graph, winter, qs).best,
      whatIf = route(graph, [...winter, extra], qs).best;
    expect(clock(real.time[end])).toBe("18:55");
    expect(clock(whatIf.time[end])).toBe("18:05");
    expect(whatIf.legs[end][0].extra).toBe(true);
    expect(t[2][0][1]).toBe(1105);
    expect(
      [real, whatIf].map(
        (r) => Math.round(population(sections, r.time, qs).totals[2] / 10) * 10,
      ),
    ).toEqual([3750, 26240]);
  });
  it("consente un solo cambio, con margine di 5 minuti oltre al cammino, e non attraversa archi vietati", () => {
    const stop = (
      node: number | null,
      quality: Stop["quality"] = "fermata",
    ): Stop => ({ node, quality, name: "", ref: null, gap: 0 });
    const tiny = build({
      walking: 6,
      points: Array(12).fill(0),
      edges: [0, 1, 750, 1, 2, 3, 750, 3],
      border: [],
      context: [],
      stops: {
        a: stop(1),
        x: stop(null, "assente"),
        b: stop(2),
        c: stop(3),
        d: stop(4, "riferimento"),
        e: stop(5),
      },
    });
    const tt: Trip[] = [
      [
        "1",
        "I",
        [
          ["a", 1],
          ["x", 4],
          ["b", 10],
        ],
      ],
      [
        "2",
        "I",
        [
          ["c", 15],
          ["e", 18],
        ],
      ],
      [
        "3",
        "I",
        [
          ["c", 16],
          ["d", 21],
        ],
      ],
      [
        "4",
        "I",
        [
          ["d", 27],
          ["e", 31],
        ],
      ],
    ];
    const q = { ...example, origin: 0, start: 0 };
    const { foot, best } = route(tiny, tt, q);
    expect(foot.time[1]).toBe(1);
    expect(route(tiny, tt, { ...q, origin: 1 }).foot.time[0]).toBe(Infinity);
    expect(best.time[4]).toBe(21);
    expect(best.time[5]).toBe(Infinity);
    expect(best.legs[4].map((l) => l.line)).toEqual(["1", "3"]);
    expect(route(tiny, tt, { ...q, strict: true }).best.time[4]).toBe(Infinity);
    expect(route(tiny, tt, { ...q, speed: 3 }).best.time[2]).toBe(Infinity);
    expect(route(tiny, tt, { ...q, maxRides: 1 }).best.time[4]).toBe(Infinity);
  });
});
