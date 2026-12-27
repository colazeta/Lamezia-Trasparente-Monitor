import { describe, expect, it } from "vitest";
import {
  areas,
  canMap,
  caution,
  coverage,
  csv,
  hours,
  locate,
  locations,
  municipality,
  outcome,
  outlets,
  reports,
  selectReports,
  selectSegments,
  sources,
  sum,
} from "@/components/atlas/roads/model";

describe("Road safety · eligibility and limits", () => {
  it("fails closed if a source or the basemap is unsuitable", () => {
    expect(canMap(sources.aci)).toBe(true);
    expect(canMap(sources.news)).toBe(true);
    for (const s of [
      sources.istat,
      sources.time,
      sources.municipality,
      sources.police,
      { ...sources.news, reuse: " " },
      { ...sources.news, scope: "" },
      { ...sources.aci, url: "" },
      { ...sources.news, status: "needs-review" as const },
      { ...sources.news, status: "not-reusable" as const },
    ]) {
      expect(canMap(s)).toBe(false);
      expect(canMap(sources.aci, s)).toBe(false);
    }
    expect(caution).toMatch(/non misurano il rischio/);
    expect(outcome("missing")).toBe("Esito incerto");
    expect(outcome("U")).not.toBe(outcome("D"));
  });

  it("does not turn a locality into a point or fabricate coordinates", () => {
    expect(locate("Savutano")).toBe("Solo elenco");
    expect(locate("Via dei Bizantini")).toBe("Strada");
    expect(locate("Via Giorgio La Pira × Via Luigi Longo")).toBe("Incrocio");
    for (const geo of locations.values()) {
      expect(Boolean(geo.point.length)).toBe(!geo.lines.length);
      const points = geo.point.length ? [geo.point] : geo.lines.flat();
      expect(points.length).toBeGreaterThan(0);
      expect(
        points.every(
          ([lat, lon]) =>
            lat > 38.8 && lat < 39.1 && lon > 16.14 && lon < 16.45,
        ),
      ).toBe(true);
    }
  });

  it("counts unique episodes, keeping different reports and updates together", () => {
    expect(new Set(reports.map((r) => r.id)).size).toBe(reports.length);
    const links = reports.flatMap((r) => r.links);
    expect(new Set(links).size).toBe(links.length);
    expect(
      links.every(
        (link) =>
          link.startsWith("https://") && outlets[new URL(link).hostname],
      ),
    ).toBe(true);
    expect(
      reports.every(
        (r) =>
          r.links.length > 0 &&
          /^[MFDU]$/.test(r.outcome) &&
          /^202[3-6]-(0[1-9]|1[0-2])$/.test(r.month),
      ),
    ).toBe(true);
    expect(areas(reports).reduce((a, r) => a + r.count, 0)).toEqual(
      reports.length,
    );
    const updated = selectReports("2023", "M", "bivio bagni");
    expect(updated).toHaveLength(1);
    expect(updated[0].links.length).toBeGreaterThan(1);
    expect(selectReports("2023", "M", "terme pedone")).toHaveLength(2);
    expect(selectReports("2023", "D", "Davoli")).toHaveLength(1);
    expect(selectReports("2026", "", "località inesistente")).toHaveLength(0);
  });

  it("keeps cases, fatalities, casualties and the three geographic scopes separate", () => {
    const kms = selectSegments("", "", "");
    expect(kms).toHaveLength(27);
    expect(kms.every((r) => locations.has(r.place))).toBe(true);
    expect(sum(kms)).toEqual({ count: 70, fatal: 2, deaths: 2, injured: 118 });
    expect(sum(selectSegments("", "M", "")).count).toBe(2);
    expect(sum(selectSegments("", "F", "")).count).toBe(68);
    expect(sum(selectSegments("", "", "A2 320")).count).toBe(15);
    expect(sum(selectSegments("2025", "", "")).count).toBeLessThan(70);
    expect(sum(hours).count).toBe(49);
    expect(coverage.reduce((a, r) => a + r.expected, 0)).toBe(52);
    expect(coverage.reduce((a, r) => a + r.far, 0)).toBe(16);
    for (const row of coverage) {
      expect(
        sum(hours.filter((h) => h.year === row.year && h.road === row.road))
          .count,
      ).toBe(row.available);
    }
    expect(municipality.reduce((a, t) => a + t.count, 0)).toBe(473);
    expect(municipality.reduce((a, t) => a + t.urban, 0)).toBe(316);
  });
  it("escapes quotes and prevents formulas in CSV cells", () => {
    expect(csv([['a"b', " =1+1"]])).toBe('\uFEFF"a""b";"\' =1+1"');
  });
});
