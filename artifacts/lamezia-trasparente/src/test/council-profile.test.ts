import { expect, it } from "vitest";
import {
  applies,
  overlaps,
  areaSearch,
  ballots,
  groups,
  totals,
} from "../lib/councilProfile";
import { participants } from "../data/sessionVotes";
import { getStaticOfficial } from "../lib/institutionalStaticData";
it("keeps all nominal participants distinct and treats missing counts separately", () => {
  for (const [slug, name] of Object.entries(participants)) {
    const rows = ballots({ slug, name, votes: [] });
    expect(totals(rows).known).toBe(3);
    expect(totals(rows).missing).toBe(1);
  }
  expect(
    totals(ballots(getStaticOfficial("davide-mastroianni")!)).present,
  ).toBe(0);
  expect(
    ballots({
      slug: "lidia-vescio",
      name: "Salvatore Gennaro Vescio",
      votes: [],
    }),
  ).toEqual([]);
});
it("filters by evidence year without assuming an undated appointment", () => {
  expect(applies("2026-07-21", "2025")).toBe(false);
  expect(overlaps("2025-01-01", "2026-07-21", "2026")).toBe(true);
  expect(overlaps(null, null, "2026")).toBe(false);
  expect(applies(null, "")).toBe(true);
});
it("counts each entry once and encodes atlas searches", () => {
  expect(groups(["A", "B", "A"], (x) => x)[0][1].length).toBe(2);
  expect(areaSearch("Via A & B, Lamezia")).toBe(
    "/atlante-territoriale?cercaLuogo=Via%20A%20%26%20B",
  );
});
