import { expect, it } from "vitest";
import {
  applies,
  overlaps,
  areaSearch,
  ballots,
  groups,
  totals,
} from "../lib/councilProfile";
import { decisions, participants } from "../data/sessionVotes";
import { getStaticOfficial } from "../lib/institutionalStaticData";
it("keeps all nominal participants distinct and treats missing counts separately", () => {
  for (const [slug, name] of Object.entries(participants)) {
    const rows = ballots({ slug, name, votes: [] });
    expect(rows).toHaveLength(decisions.length);
    expect(totals(rows)).toMatchObject({ known: decisions.length, missing: 0 });
  }
  // Absent at every roll call of 21 July, not at every roll call on record.
  const rows = ballots(getStaticOfficial("davide-mastroianni")!);
  expect(totals(rows.filter((r) => r.day === "2026-07-21")).present).toBe(0);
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
