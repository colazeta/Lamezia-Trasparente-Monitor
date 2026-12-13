import { describe, expect, it } from "vitest";
import type { CivicInput } from "../../../../lib/civic-atlas/src/types";
import {
  civicSessions,
  linkSessionDecisions,
} from "../../scripts/civic-sessions";
import { ALBO_DELIBERE_URL } from "../data/delibereRecenti";
import { councilSessionV0ReviewedRecords } from "../data/councilSessionV0Reviewed";
import {
  PUBLIC_PROPOSALS,
  type PublicProposal,
} from "../data/propostePubbliche";
import {
  MICROFOREST_SESSION_ID,
  MICROFOREST_PROPOSAL_ID,
  SCORDOVILLO_SESSION_ID,
} from "../data/proposalSessionRelations";

const rows = civicSessions();
const byId = new Map(rows.map((row) => [row.id, row]));

describe("Pubblicazione di sedute e proposte nell’atlante", () => {
  it("assegna riferimenti univoci e verificabili alle sole schede pubbliche", () => {
    expect(byId.size).toBe(rows.length);
    for (const row of rows) {
      expect(row.sources.length).toBeGreaterThan(0);
      expect(row.sources.every((s) => /^https?:\/\//.test(s.url))).toBe(true);
      expect(row.href).toMatch(
        /^\/(convocazioni\/|proposte-civiche\?proposta=)/,
      );
    }
    for (const proposal of PUBLIC_PROPOSALS as readonly PublicProposal[]) {
      const indexed = byId.get("proposta:" + proposal.id);
      if (
        !proposal.sourceUrl ||
        proposal.evidenceLevel === "fonte_interna_documentale"
      ) {
        expect(indexed).toBeUndefined();
      } else {
        expect(indexed?.date).toBe(proposal.firstSeen);
        expect(indexed?.themeIds?.[0]).toMatch(/^pa:/);
        expect(indexed?.phase).toBe("proposto");
      }
    }
    for (const session of councilSessionV0ReviewedRecords) {
      const ref = "seduta:" + session.id;
      const count = rows.filter((r) => r.id.startsWith(ref + ":odg:")).length;
      if (session.isDemoFixture) expect(count).toBe(0);
      else if (session.agenda.sourceStatus === "verificato")
        expect(count).toBe(session.agenda.value?.length);
    }
  });

  it("conserva le etichette delle fonti temporanee e collega le delibere corrette", () => {
    expect(
      rows
        .flatMap((row) => row.sources)
        .some((source) => source.url.includes("/papca/display/")),
    ).toBe(false);
    const nicotera = byId.get(
      "proposta:imposta-soggiorno-esenzione-disabilita-nicotera-2026",
    );
    expect(nicotera?.relations).toContain("delibera:albo-2026-3899");
    expect(nicotera?.relations).not.toContain("delibera:albo-2026-3900");
    expect(nicotera?.sources).toContainEqual({
      url: ALBO_DELIBERE_URL,
      label: expect.stringContaining("Giunta n. 285"),
    });
    const acu = byId.get(
      "proposta:turismo-imposta-soggiorno-trasparenza-acu-calabria-2026",
    );
    expect(acu?.relations).toEqual(
      expect.arrayContaining([
        "albo:albo-2026-3900",
        "delibera:albo-2026-3900",
      ]),
    );
    expect(acu?.sources).toContainEqual({
      url: ALBO_DELIBERE_URL,
      label: expect.stringContaining("Giunta n. 286"),
    });
  });

  it("collega mozione, proposta e convocazione senza dedurre svolgimento o approvazione", () => {
    const ref = "seduta:" + MICROFOREST_SESSION_ID;
    const proposal = byId.get("proposta:" + MICROFOREST_PROPOSAL_ID);
    const agenda = byId.get(ref + ":odg:1");
    expect(proposal?.relations).toEqual(
      expect.arrayContaining([ref, "protocollo:2026:76026"]),
    );
    expect(agenda?.relations).toEqual(
      expect.arrayContaining([
        ref,
        "protocollo:2026:76026",
        "albo:albo-2026-287714",
      ]),
    );
    expect(agenda?.phase).toBe("proposto");
    expect(agenda?.phaseEvidence).toContain("non prova");
    expect(
      rows.some(
        (r) => r.id.startsWith("discussione:") && r.relations?.includes(ref),
      ),
    ).toBe(false);
  });

  it("separa ricostruzioni senza data ufficiale e discussioni, consolidando l'evento comune ai due dossier", () => {
    const ref = "seduta:" + SCORDOVILLO_SESSION_ID;
    const editorial = byId.get(ref + ":ricostruzione:1");
    expect(editorial?.date).toBeNull();
    expect(editorial?.phase).toBe("menzione");
    const discussions = rows.filter(
      (row) =>
        row.id.startsWith("discussione:") && row.relations?.includes(ref),
    );
    expect(discussions).toHaveLength(1);
    expect(
      discussions[0].relations?.filter((id) => id.startsWith("proposta:")),
    ).toHaveLength(2);
    expect(discussions[0]).toMatchObject({
      date: "2026-11-19",
      kind: "consiglio",
      phase: "menzione",
    });
    const item = rows.find((row) =>
      row.id.startsWith("discussione:corso-numistrano-"),
    );
    expect(item).toMatchObject({
      date: "2026-12-01",
      kind: "commissione",
      phase: "menzione",
    });
    expect(item?.relations).toContain(
      "seduta:albo-2026-287720-commissione-vi-2026-12-01",
    );
  });

  it("associa decisioni solo tramite gli identificativi espliciti di pubblicazione, anche se alias", () => {
    const mock = (id: string, aliases: string[]): CivicInput => ({
      id,
      aliases,
      title: "Prova",
      kind: "delibera",
      href: "/delibere",
      sources: [],
      relations: ["progetto:esistente"],
    });
    const acts = [
      mock("albo:albo-2026-2491", []),
      mock("delibera:consiglio:2026:63", ["albo:albo-2026-2504"]),
      mock("delibera:consiglio:2026:64", []),
    ];
    linkSessionDecisions(acts);
    linkSessionDecisions(acts);
    const ref = "seduta:albo-2026-2491-consiglio-comunale-2026-07-21";
    expect(acts[0].relations).toEqual(["progetto:esistente", ref]);
    expect(acts[1].relations).toEqual(["progetto:esistente", ref]);
    expect(acts[2].relations).toEqual(["progetto:esistente"]);
  });
});
