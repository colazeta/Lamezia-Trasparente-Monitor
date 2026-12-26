import { describe, it, expect } from "vitest";
import {
  compute,
  localRow,
  readView,
  linkTo,
  zoneRow,
  ready,
  panel,
  pathFor,
  downloadRows,
  percent,
  levels,
} from "./changeModel";
import { last, times, ratio } from "./model";
const annual = {
  start: last - 2,
  end: last,
  metric: "sale" as const,
  real: false,
};
const five = { ...annual, start: last - 10 };
const road = "CORSO GIOVANNI NICOTERA";
describe("Variazioni delle quotazioni zonali e delle stime a civici costanti", () => {
  it("ties every profile to the reviewed vintages and keeps missing maps absent", () => {
    expect(ready).toBe(true);
    expect(panel.periods).toHaveLength(28);
    expect(panel.periods.includes("20141")).toBe(false);
    expect(panel.periods.at(-1)).toBe("20261");
    expect(panel.profiles).toHaveLength(676);
    expect(panel.audit.civicsJoined).toBe(22585);
  });
  it("keeps the original units and weights the same cohort at both endpoints", () => {
    const r = localRow("vie", road, annual);
    expect(r.included).toBe(238);
    expect(r.before).toBeCloseTo((640 * 68 + 980 * 170) / 238, 7);
    expect(r.after).toBeCloseTo((630 * 68 + 1020 * 170) / 238, 7);
    expect(r.change).toBeCloseTo(2.91262, 4);
    expect(r.pairs).toHaveLength(2);
    expect(r.changed).toBe(0);
    expect(localRow("sezioni", "0791600000016", annual).change).toBeCloseTo(
      100 * ((205 * 1020 + 102 * 630) / (205 * 980 + 102 * 640) - 1),
      4,
    );
  });
  it("counts zoning transitions and shows no false precision through gaps", () => {
    const r = localRow("vie", road, five);
    expect(r.changed).toBe(238);
    expect(r.pairs).toHaveLength(4);
    expect(r.change).toBeCloseTo(-4.0596, 3);
    const a = localRow("vie", "VIA ADDA", five);
    expect(a.included).toBe(91);
    expect(a.total).toBe(122);
    expect(a.change).toBeNull();
    const b = localRow("vie", "VIA ALDO MORO", five);
    expect(b.change).toBeCloseTo(5.3, 1);
    expect(localRow("vie", "VIA CAPITANO MANFREDI", five).change).toBeCloseTo(
      -1,
      1,
    );
    const series = pathFor(r, { ...five, layer: "vie", id: road });
    expect(series).toHaveLength(11);
    expect(series[0]).toBe(r.before);
    expect(series[10]).toBe(r.after);
  });
  it("distinguishes coverage from price stability for every geography", () => {
    const expected = [
      [185, 162, 23, 172],
      [951, 767, 184, 862],
      [125, 117, 8, 115],
      [28, 26, 2, 26],
    ];
    levels.forEach((layer, i) => {
      const values = Object.values(compute(layer, annual)),
        ok = values.filter((x) => x.change != null);
      expect([
        ok.length,
        ok.filter((x) => x.change! > 0).length,
        ok.filter((x) => x.change! < 0).length,
        Object.values(compute(layer, five)).filter((x) => x.change != null)
          .length,
      ]).toEqual(expected[i]);
      expect(ok.every((x) => x.coverage! >= 0.95)).toBe(true);
    });
    expect(zoneRow("E25", annual).change).toBeNull();
    expect(zoneRow("B5", annual).change).toBeCloseTo(-1.5625, 4);
    expect(zoneRow("B6", annual).change).toBeCloseTo(4.08163, 4);
  });
  it("rejects net/gross mixtures and normalises arithmetic noise", () => {
    const rents = { ...five, metric: "rent" as const };
    expect(
      Object.values(compute("zone", rents)).filter((x) => x.change != null),
    ).toHaveLength(2);
    expect(
      Object.values(compute("vie", rents)).filter((x) => x.change != null),
    ).toHaveLength(67);
    const semi = Object.values(
      compute("zone", { ...rents, start: last - 1 }),
    ).filter((x) => x.change != null);
    expect(semi).toHaveLength(27);
    expect(semi.every((x) => percent(x.change) === "0%")).toBe(true);
    expect(ratio(3, 3 + 1e-14)).toBe(0);
  });
  it("shares the chosen endpoints and exports values with method and missing reasons", () => {
    const v = { ...five, layer: "vie" as const, id: road, real: true };
    expect(readView(new URLSearchParams(linkTo(v)))).toEqual(v);
    const q = readView(
      new URLSearchParams(
        "livello=__proto__&area=constructor&dal=20261&al=20141",
      ),
    );
    expect(q.id).toBe("");
    expect(times[q.end]).toBe("20261");
    expect(q.start).toBeLessThan(q.end);
    const csv = downloadRows([localRow("vie", "VIA ADDA", five)], {
      ...v,
      real: false,
    });
    expect(csv).toContain("Meno del 95%");
    expect(csv).toContain("Agenzia Entrate - OMI");
    expect(csv).toContain("verifica_trascrizione");
    expect(csv).toContain("verifica_url");
    expect(csv).toContain("Dati elaborati da Zornade");
    expect(csv).toContain("non fonte dei valori esportati");
    expect(csv).toContain("https://zornade.com");
  });
});
