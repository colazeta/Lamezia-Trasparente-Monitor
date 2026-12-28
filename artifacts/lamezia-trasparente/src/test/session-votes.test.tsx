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
  ).toEqual([[15, 9, 0, 1], [15, 9, 0, 1], [15, 0, 0, 10], [14, 4, 1, 6]]);
  for (const d of decisions.filter((row) => row.roll)) {
    expect(choices.flatMap((c) => d.roll?.[c] ?? []).sort()).toEqual(
      Object.keys(participants).sort(),
    );
  }
  expect(decisions.map((d) => voteFor(d, "oscar-branca"))).toEqual([
    "Contrario",
    "Contrario",
    "Favorevole",
    "Astenuto",
  ]);
  expect(decisions.map((d) => voteFor(d, "matteo-folino"))).toEqual([
    "Favorevole",
    "Favorevole",
    "Assente",
    "Assente",
  ]);
});
it("links each established profile by slug, keeping the historical profile separate", () => {
  for (const [slug, name] of Object.entries(participants)) {
    if (slug !== "salvatore-gennaro-vescio")
      expect(getStaticOfficial(slug)?.name).toBe(name);
  }
});

it("uses the final TARI vote at 19:21 and not the procedural votes", () => {
  const d = decisions.find((row) => row.number === 62);
  expect(d?.time).toBe("19:21");
  expect(d?.copy).toContain("466300_CIMUNIC-03cz26m208d.pdf#page=4");
  expect(decisions.filter((row) => row.proposal === 485)).toHaveLength(1);
  expect(decisions.flatMap((row) => choices.flatMap((c) => row.roll?.[c] ?? []))).toHaveLength(100);
});
