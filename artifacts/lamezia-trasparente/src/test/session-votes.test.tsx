import { expect, it } from "vitest";
import {
  choices,
  decisions,
  participants,
  voteFor,
} from "../data/sessionVotes";
import { getStaticOfficial } from "../lib/institutionalStaticData";
import { july21CouncilSession as session } from "../data/councilSessionJuly21";
it("matches the notice by proposal and the roll calls by decision", () => {
  expect(decisions.map((d) => d.number)).toEqual([60, 61, 63, 62]);
  decisions.forEach((d, i) =>
    expect(session.agenda.value?.[i]).toContain("proposta n. " + d.proposal),
  );
  expect(
    decisions.map((d) =>
      d.roll ? choices.map((c) => d.roll?.[c].length) : null,
    ),
  ).toEqual([[15, 9, 0, 1], [15, 9, 0, 1], [15, 0, 0, 10], null]);
  for (const d of decisions.filter((row) => row.roll)) {
    expect(choices.flatMap((c) => d.roll?.[c] ?? []).sort()).toEqual(
      Object.keys(participants).sort(),
    );
  }
  expect(decisions.map((d) => voteFor(d, "oscar-branca"))).toEqual([
    "Contrario",
    "Contrario",
    "Favorevole",
    undefined,
  ]);
  expect(decisions.map((d) => voteFor(d, "matteo-folino"))).toEqual([
    "Favorevole",
    "Favorevole",
    "Assente",
    undefined,
  ]);
});
it("links each established profile by slug, keeping the historical profile separate", () => {
  for (const [slug, name] of Object.entries(participants)) {
    if (slug !== "salvatore-gennaro-vescio")
      expect(getStaticOfficial(slug)?.name).toBe(name);
  }
});
