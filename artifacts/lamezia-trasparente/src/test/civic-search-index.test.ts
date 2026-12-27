import { describe, expect, it } from "vitest";
import { PUBLIC_PROPOSALS, type PublicProposal } from "@/data/propostePubbliche";

import {
  CIVIC_SEARCH_INDEX,
  buildOpenDataArchiveHref,
  searchCivicIndex,
} from "@/lib/civicSearchIndex";

describe("civic search index", () => {
  it("opens poems by author and title without losing the reading id", () => {
    expect(searchCivicIndex("borelli natali")[0]).toMatchObject({
      kind: "poesia",
      href: "/poesie/?testo=natale-borelli",
    });
    expect(searchCivicIndex("vindigna")[0].href).toBe("/poesie/?testo=vendemmia");
  });

  it("indexes the real static institutional registry and published datasets", () => {
    const kinds = CIVIC_SEARCH_INDEX.reduce<Record<string, number>>(
      (counts, item) => {
        counts[item.kind] = (counts[item.kind] ?? 0) + 1;
        return counts;
      },
      {},
    );

    expect(kinds.persona).toBeGreaterThan(30);
    expect(kinds.organo).toBeGreaterThanOrEqual(10);
    expect(kinds.dataset).toBe(11);
    expect(new Set(CIVIC_SEARCH_INDEX.map((item) => item.id)).size).toBe(
      CIVIC_SEARCH_INDEX.length,
    );
  });

  it("finds a public proposal and opens its existing dossier URL", () => {
    const id = "microforesta-urbana-lamezia-respira-vescio-scaramuzzino-2026";
    const proposal = PUBLIC_PROPOSALS.find((item) => item.id === id)!;
    expect(searchCivicIndex(proposal.title)[0]).toMatchObject({
        id: `proposta:${id}`,
        kind: "proposta",
        href: `/proposte-civiche?proposta=${id}`,
        statusLabel: "Scheda e fonti",
    });
    expect(searchCivicIndex("microforesta urbana").map((item) => item.id))
      .toContain(`proposta:${id}`);
  });

  it("excludes internal and source-less proposal records from search", () => {
    const included = CIVIC_SEARCH_INDEX.filter((item) => item.kind === "proposta");
    const allowed = (PUBLIC_PROPOSALS as readonly PublicProposal[]).filter((proposal) =>
      Boolean(proposal.sourceUrl) && proposal.evidenceLevel !== "fonte_interna_documentale"
    );
    expect(included.map((item) => item.id)).toEqual(allowed.map((p) => `proposta:${p.id}`));
    expect(included.every((item) => item.keywords === "dossier proposta civica")).toBe(true);
  });

  it("ranks exact profile and dataset matches ahead of generic metadata", () => {
    expect(searchCivicIndex("Paolo Mascaro")[0]).toMatchObject({
      kind: "persona",
      label: "Paolo Mascaro",
    });
    expect(searchCivicIndex("trend demografico")[0]).toMatchObject({
      kind: "dataset",
      label: "Osservatorio demografico - Lamezia Terme",
    });
    expect(searchCivicIndex("famiglie numero componenti")[0]).toMatchObject({
      kind: "dataset",
      label: "Famiglie per numero di componenti 2023 - Lamezia Terme",
    });
  });

  it.each(["passeggeri aeroporto", "movimenti aeroporto", "traffico aeroportuale"])(
    "finds the existing air traffic dataset for %s",
    (query) => {
      expect(searchCivicIndex(query)[0]).toMatchObject({
        id: "dataset:lamezia-air-traffic-monthly",
        kind: "dataset",
        href: "/opendata?tema=mobility-connections&dataset=lamezia-air-traffic-monthly",
      });
    },
  );

  it("does not present airport statistics as a flight timetable", () => {
    expect(searchCivicIndex("orari voli aeroporto").map((item) => item.id))
      .not.toContain("dataset:lamezia-air-traffic-monthly");
  });

  it("matches accent-insensitive civic queries and requires two characters", () => {
    expect(searchCivicIndex("mobilita")[0]).toMatchObject({ kind: "dataset" });
    expect(searchCivicIndex("c")).toEqual([]);
  });

  it("builds a shareable deep-link to the selected OpenData record", () => {
    expect(
      buildOpenDataArchiveHref(
        "population-society",
        "lamezia-demographic-trend",
      ),
    ).toBe(
      "/opendata?tema=population-society&dataset=lamezia-demographic-trend",
    );
  });
  it("finds reviewed sessions by topic without claiming editorial records are official", () => {
    expect(searchCivicIndex("Scordovillo")[0]).toMatchObject({
      kind: "seduta",
      href: "/convocazioni/editorial-consiglio-aperto-scordovillo-2026-11",
      statusLabel: "Stato della seduta non verificato",
    });
    expect(searchCivicIndex("Scordovillo")[0].detail).toContain(
      "Contesto da fonti editoriali",
    );
    expect(
      searchCivicIndex("bilancio").some((item) => item.kind === "seduta"),
    ).toBe(true);
    expect(CIVIC_SEARCH_INDEX.some((item) => item.id.includes("demo-"))).toBe(
      false,
    );
  });
});
