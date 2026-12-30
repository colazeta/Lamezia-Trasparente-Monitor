import { describe, it, expect } from "vitest";
import {
  analyse,
  archive,
  areaExample,
  closeTo,
  distanceLabel,
  mapped,
  perMetre,
  previousMonth,
  serviceComparison,
  snapshot,
  zoneOf,
  type Observation,
} from "./offerModel";

const offers = snapshot(archive.observations, "2026-12", "sale");
const example = offers.find((r) => r.street === "Via Adda")!;
const batch = (date: string, price: number) =>
  Array.from(
    { length: 5 },
    (_, i): Observation => ({
      ...example,
      id: String(i),
      price,
      date,
    }),
  );
describe("offerte residenziali", () => {
  it("uses the last sighting, separates tenures and never carries an old price forward", () => {
    const discount = { ...example, price: 140000, date: "2026-12-29" };
    const items = [
      discount,
      { ...example, date: "2026-12-26" },
      { ...example, id: "rent", market: "rent" as const },
    ];
    expect(snapshot(items, "2026-12", "sale")).toEqual([discount]);
    expect(snapshot(items, "2026-12", "rent")).toHaveLength(1);
    expect(snapshot(items, "2027-01", "sale")).toEqual([]);
    expect(previousMonth("2027-01")).toEqual("2026-12");
  });
  it("does not substitute headline area for total commercial area", () => {
    expect(perMetre(example)).toBeCloseTo(155000 / 157);
    expect(perMetre({ ...example, commercial: null })).toBeNull();
    const [a, b] = areaExample(offers)!;
    expect(a.area).toBe(b.area);
    expect(a.price).toBe(b.price);
    expect(a.commercial).not.toBe(b.commercial);
    expect(
      analyse(offers.filter((r) => r.street !== "Via Adda").slice(0, 4), [])
        .median,
    ).toBeNull();
  });
  it("distinguishes changing mix and repricing, suppresses thin panels", () => {
    const old = batch("2026-10-10", 100000);
    const now = batch("2026-11-10", 90000);
    const many = now.map((r) => ({ ...r, id: "new-" + r.id, price: 150000 }));
    const stats = analyse([...now, ...many], old);
    expect(stats.entrants).toBe(5);
    expect(stats.change).toBeCloseTo(20);
    expect(stats.revision).toBeCloseTo(-10);
    expect(stats.cuts).toBe(5);
    now[0].condition = "ottimo";
    expect(analyse(now, old).revision).toBeNull();
    expect(analyse(now, []).change).toBeNull();
  });
  it("does not pool incomparable streets to infer a service premium", () => {
    const comparable = batch("2026-12-01", 180000);
    const others = batch("2026-12-01", 150000).map((r) => ({
      ...r,
      street: "Viale dei Mille",
      id: "v" + r.id,
    }));
    expect(
      serviceComparison([...comparable, ...others], example, "station"),
    ).toMatchObject({ nNear: 5, nFar: 5 });
    expect(
      serviceComparison([...comparable, ...others], example, "pharmacy"),
    ).toBeNull();
    others[0].area = 195;
    expect(
      serviceComparison([...comparable, ...others], example, "station"),
    ).toBeNull();
  });
  it("keeps ambiguous streets outside zone totals and filters on the far end of the range", () => {
    const ambiguous = snapshot(archive.observations, "2026-12", "rent").find(
      (r) => r.street.includes("Perugini"),
    )!;
    expect(zoneOf(ambiguous)).toBe("other");
    expect(mapped(ambiguous)).toBe(true);
    expect(archive.streets[example.street].nearby.pharmacy!.min).toBeLessThan(
      500,
    );
    expect(closeTo(example, "pharmacy")).toBe(false);
    expect(closeTo(example, "school")).toBe(true);
    expect(distanceLabel(archive.streets[example.street].nearby.bus!)).toBe(
      "100–350 m",
    );
    const unknown = offers.find((r) => !mapped(r))!;
    expect(closeTo(unknown, "bus")).toBe(false);
  });
  it("keeps price conflicts out of levels, trends and service comparisons", () => {
    const current = batch("2026-12-01", 100000);
    const prior = batch("2026-11-01", 150000);
    current[0].priceReview = true;
    expect(perMetre(current[0])).toBeNull();
    expect(analyse(current, prior)).toMatchObject({
      n: 4,
      paired: 4,
      median: null,
      change: null,
      revision: null,
      sources: ["FRIMM"],
    });
    const [a, b] = areaExample(offers)!;
    expect(areaExample([a, { ...b, priceReview: true }])).toBeNull();
    expect(areaExample([a, { ...b, basis: "calpestabile" }])).toBeNull();
  });
  it("checks floor-area basis and known amenities before comparing groups", () => {
    const near = batch("2026-12-01", 180000);
    const far = batch("2026-12-01", 150000).map((r) => ({
      ...r,
      street: "Viale dei Mille",
      id: "v" + r.id,
    }));
    far[0].basis = "calpestabile";
    expect(serviceComparison([...near, ...far], example, "station")).toBeNull();
    const unknown = [...near, ...far].map((r) => ({ ...r, extra: null }));
    expect(serviceComparison(unknown, unknown[0], "station")).toBeNull();
  });
});
