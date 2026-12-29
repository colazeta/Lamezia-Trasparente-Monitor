import { expect, it } from "vitest";
import {
  actsWithoutText,
  choices,
  decisionOf,
  decisions,
  decisionsOf,
  participants,
  present,
  voteFor,
  votePath,
} from "../data/sessionVotes";
import { getStaticOfficial } from "../lib/institutionalStaticData";
import { july21CouncilSession as session } from "../data/councilSessionJuly21";

const july = decisionsOf(session.id);

it("matches the notice by proposal and the roll calls by decision", () => {
  expect(july.map((d) => d.number)).toEqual([60, 61, 62, 63]);
  for (const d of july)
    expect(
      session.agenda.value?.some((row) =>
        row.includes("(proposta n. " + d.proposal + ")"),
      ),
    ).toBe(true);
  expect(july.map((d) => choices.map((c) => d.roll[c].length))).toEqual([
    [15, 9, 0, 1],
    [15, 9, 0, 1],
    [14, 4, 1, 6],
    [15, 0, 0, 10],
  ]);
  expect(july.map((d) => voteFor(d, "oscar-branca"))).toEqual([
    "Contrario",
    "Contrario",
    "Astenuto",
    "Favorevole",
  ]);
  expect(july.map((d) => voteFor(d, "matteo-folino"))).toEqual([
    "Favorevole",
    "Favorevole",
    "Assente",
    "Assente",
  ]);
});

it("names every member once in every roll call of every act", () => {
  const all = Object.keys(participants).sort();
  for (const d of decisions) {
    expect(d.published, "manca il titolo breve della delibera " + d.number).not.toBe("");
    for (const vote of d.votes) {
      expect(choices.flatMap((c) => vote.roll[c]).sort()).toEqual(all);
      expect(vote.time).toMatch(/^\d{2}:\d{2}$/);
    }
  }
});

it("keeps the amendment apart from the vote on the text", () => {
  const tari = decisions.find((d) => d.number === 62)!;
  expect(tari.votes.map((v) => [v.stage, v.time])).toEqual([
    ["emendamento", "19:09"],
    ["testo emendato", "19:21"],
  ]);
  expect(tari.time).toBe("19:21");
  expect(tari.copy).toContain("466300_CIMUNIC-03cz26m208d.pdf#page=4");
  // The two roll calls differ here: showing one for the other would be wrong.
  const rates = decisions.find((d) => d.number === 64)!;
  expect(rates.votes.map((v) => v.roll.Contrario.length)).toEqual([3, 8]);
  for (const d of decisions) expect(d.votes.at(-1)!.stage).not.toBe("emendamento");
});

it("says how many acts of the sitting of 13 August cannot be read", () => {
  const august = decisionsOf("albo-2026-2673-consiglio-comunale");
  expect(august.map((d) => d.number)).toEqual([65, 66, 67, 68, 78]);
  expect(august.map(present)).toEqual([23, 23, 24, 21, 20]);
  expect(actsWithoutText("albo-2026-2673-consiglio-comunale")).toBe(11);
  expect(decisionsOf("altra")).toEqual([]);
});

it("sends each vote to its sitting, or to the act when there is no sitting page", () => {
  const path = (n: number) => votePath(decisions.find((d) => d.number === n)!);
  expect(path(60)).toBe(
    `/convocazioni/${session.id}?delibera=60#ordine-del-giorno`,
  );
  expect(path(67)).toBe(
    "/convocazioni/albo-2026-2673-consiglio-comunale?delibera=67#votazioni",
  );
  expect(path(64)).toBe("/delibere/albo-2026-2567#votazioni");
  expect(decisionOf("albo-2026-2567")?.number).toBe(64);
});

it("links each established profile by slug, keeping the historical profile separate", () => {
  for (const [slug, name] of Object.entries(participants)) {
    if (slug !== "salvatore-gennaro-vescio")
      expect(getStaticOfficial(slug)?.name).toBe(name);
  }
});
