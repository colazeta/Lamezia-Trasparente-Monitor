import { describe, it, expect } from "vitest";
import {
  index,
  initial,
  aligned,
  roads,
  details,
  lookup,
  readSelection,
  vacancy,
  exportText,
  exportGeo,
  marketLinks,
  agreement,
  dots,
  audit,
} from "./microModel";
describe("Abitare a scala locale", () => {
  it("preserves the reviewed coverage and all matched street profiles", () => {
    expect(aligned).toBe(true);
    expect([
      index.vie.length,
      index.sezioni.length,
      index.fogli.length,
    ]).toEqual([1115, 317, 237]);
    expect(
      index.vie.filter((id) => details({ layer: "vie", id }).parts.length > 1),
    ).toHaveLength(215);
    expect(Object.keys(marketLinks)).toHaveLength(22);
    expect(
      Object.keys(marketLinks).every(
        (id) =>
          !!roads[id] &&
          marketLinks[id].startsWith("https://www.immobiliare.it/"),
      ),
    ).toBe(true);
    expect(Object.keys(agreement.zones)).toHaveLength(29);
    expect(
      Object.values(roads)
        .flat()
        .reduce((n, r) => n + r[2], 0),
    ).toEqual(audit.civicsJoined);
    expect(
      Object.values(dots)
        .flat()
        .every((r) => r[2] >= 3),
    ).toBe(true);
  });
  it("keeps the two zones of the same road, including the split in section 16", () => {
    const d = details({ layer: "vie", id: "CORSO GIOVANNI NICOTERA" });
    expect(d.total).toBe(238);
    expect(d.ids.length).toBe(9);
    expect(d.parts.map((p) => [p.zone, p.n])).toEqual([
      ["B6", 170],
      ["B5", 68],
    ]);
    expect(
      d.rows.filter((r) => r[0] === "0791600000016").map((r) => r[2]),
    ).toEqual([28, 14]);
  });
  it("searches without case or punctuation and rejects unknown identifiers", () => {
    expect(lookup("vie", "Nicotéra!")).toContain("CORSO GIOVANNI NICOTERA");
    expect(lookup("vie", "", true)).toHaveLength(22);
    expect(lookup("fogli", "a-12")[0]).toBe("A-12");
    expect(lookup("sezioni", "374")[0]).toBe("0791600000374");
    expect(
      readSelection(new URLSearchParams("scala=vie&via=__proto__")),
    ).toEqual(initial);
  });
  it("computes ratios per section and exports intersections without imputing prices", () => {
    expect(vacancy("0791600000374")).toBeCloseTo(32.3, 1);
    expect(vacancy("0791600000144")).toBeCloseTo(16.9, 1);
    expect(vacancy("missing")).toBeNull();
    const a = JSON.parse(exportGeo(initial));
    expect(a.features).toHaveLength(9);
    expect(exportText(initial)).toContain("sezione_istat");
    expect(exportText(initial)).not.toMatch(/prezzo|quotazione|€/);
    expect(
      JSON.parse(exportGeo({ layer: "fogli", id: "A-12" })).features[0]
        .properties,
    ).not.toHaveProperty("abitazioni_2023");
  });
});
