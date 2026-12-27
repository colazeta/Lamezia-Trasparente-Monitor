import { describe, expect, it } from "vitest";
import { resolveGeography } from "../../../../lib/civic-atlas/src/geography";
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

  it("espone solo l’attribuzione principale pubblica delle proposte senza identificare cittadini o firmatari", () => {
    for (const p of PUBLIC_PROPOSALS as readonly PublicProposal[]) {
      const row = byId.get("proposta:" + p.id);
      if (!row) continue;
      if (
        p.promoterType === "cittadino_comitato" ||
        p.promoterType === "altro"
      ) {
        expect(row.proponent).toBeUndefined();
      } else if (
        p.promoterType === "consigliere" ||
        p.promoterType === "associazione"
      ) {
        expect(row.proponent).toBe(p.promoter);
      }
    }
    const group = byId.get(
      "proposta:teatro-costabile-cronoprogramma-progetto-civico-2026",
    );
    expect(group?.proponent).toBe("Progetto Civico Italia — Lamezia Terme");
    const person = (PUBLIC_PROPOSALS as readonly PublicProposal[]).find(
      (p) => p.promoterId === "domenico-taverna-pd-lamezia",
    )!;
    expect(byId.get("proposta:" + person.id)?.proponent).toBe(
      "Esponente · PD Lamezia",
    );
    expect(
      rows.filter((r) => r.kind !== "proposta").every((r) => !r.proponent),
    ).toBe(true);
  });

  it("assegna la provenienza di ogni riferimento consiliare e distingue la seconda convocazione", () => {
    for (const r of rows.filter(
      (r) => r.kind === "consiglio" || r.kind === "commissione",
    )) {
      const evidence = r.id.startsWith("discussione:")
        ? "discussion"
        : r.id.includes(":odg:")
          ? "agenda"
          : r.id.includes(":ricostruzione:")
            ? "reported"
            : "notice";
      expect(r.sessionEvidence).toBe(evidence);
      if (evidence === "discussion") expect(r.phase).toBe("menzione");
    }
    const october = byId.get(
      "discussione:polizia-locale-mobilita-serratore-vescio-2026-discussione",
    )!;
    expect(october.date).toBe("2026-10-12");
    expect(october.relations).toContain(
      "seduta:albo-2026-3221-consiglio-comunale-2026-10-09",
    );
    const cinema = byId.get(
      "discussione:grandinetti-mozione-approvata-13-agosto",
    )!;
    expect(cinema.relations).toContain(
      "seduta:albo-2026-2673-consiglio-comunale",
    );
    expect(resolveGeography(cinema.title).map((p) => p.id)).toEqual([
      "edificio:ex-cinema-grandinetti",
    ]);
    expect(cinema.phaseEvidence).toContain("Non certifica");
  });

  it("distingue la portata comunale dai luoghi citati in una misura puntuale", () => {
    const transport = byId.get(
      "proposta:trasporto-pubblico-serale-progetto-civico-italia-2026",
    )!;
    expect(transport.citywide).toBe(true);
    const measure = transport.geoHints!.find(({ text }) =>
      text.includes("Nicastro e Sambiase"),
    )!;
    expect(measure.method).toBe("documento");
    expect(measure.source.url).toBe(transport.href);
    expect(resolveGeography(measure.text).map((g) => g.id)).toEqual(
      expect.arrayContaining(["quartiere:nicastro", "quartiere:sambiase"]),
    );
    const roads = byId.get("proposta:illuminazione-bucolia-branca-raso-2026")!;
    expect(
      roads.geoHints?.some((h) => h.text.includes("via dei Bizantini")),
    ).toBe(true);
    expect(byId.get("proposta:" + MICROFOREST_PROPOSAL_ID)?.citywide).toBe(
      true,
    );
    for (const id of [
      "tutela-cane-kira-progetto-gestione-controllata-solla-2026",
      "beni-confiscati-fug-libera-lamezia-2026",
      "petizione-preintese-autonomia-differenziata-comitato-2026",
    ]) {
      const record = byId.get("proposta:" + id)!;
      expect(record).toBeDefined();
      expect(record.citywide).toBeUndefined();
    }
  });

  it("esclude la sede di raccolta, le ipotesi e le strade solo rappresentative", () => {
    const places = (id: string) => {
      const row = byId.get("proposta:" + id)!;
      expect(row).toBeDefined();
      return (row.geoHints ?? []).flatMap((h) =>
        resolveGeography(h.text).map((g) => g.label),
      );
    };
    expect(places("scuole-posticipo-apertura-petizione-2026")).not.toContain(
      "CORSO GIOVANNI NICOTERA",
    );
    expect(places("palestre-allenamento-raffaele-arpaia-lamezia-2026")).toEqual(
      [],
    );
    // The street is expressly named in the request, independent of a
    // representative point from a third-party private address directory.
    const bella = byId.get("proposta:quartiere-bella-manutenzione-masi-2026")!;
    expect(places("quartiere-bella-manutenzione-masi-2026")).toContain(
      "VIA LAZIO",
    );
    expect(bella.geoHints?.every((h) => h.method === "documento")).toBe(true);
    expect(
      bella.geoHints?.some((h) => h.source.url.includes("impresaitalia")),
    ).toBe(false);
    expect(
      places("ex-cinema-grandinetti-gestione-salvatore-vescio-2026"),
    ).not.toContain("Teatro comunale Grandinetti");
    expect(
      places("tutela-cane-kira-progetto-gestione-controllata-solla-2026"),
    ).toEqual([]);
    const hospital = byId.get(
      "proposta:emodinamica-h24-giovanni-paolo-ii-2026",
    );
    expect(hospital?.geoHints).toContainEqual({
      method: "repertorio",
      text: expect.stringMatching(/via Senatore Arturo Perugini/),
      source: expect.objectContaining({
        url: expect.stringContaining("www.regione.calabria.it/"),
      }),
    });
  });

  it("circoscrive i riscontri documentali al punto della seduta cui si riferiscono", () => {
    const october = "seduta:albo-2026-3221-consiglio-comunale-2026-10-09:odg:";
    const august = "seduta:albo-2026-2673-consiglio-comunale:ricostruzione:";
    const sites = (id: string) => {
      const row = byId.get(id)!;
      expect(row.phase).toBe("menzione");
      return (row.geoHints ?? []).flatMap((h) =>
        resolveGeography(h.text).map((g) => g.id),
      );
    };
    expect(sites(october + "12")).toEqual(["loc:07916030011"]);
    expect(byId.get(october + "12")?.geoHints?.[0].source.url).toContain(
      "senato.it",
    );
    expect(sites(august + "9")).toEqual([
      "area:parco-barisco",
      "anncsu:1245513",
    ]);
    expect(byId.get(august + "9")?.geoHints?.[0].source.label).toContain(
      "54744/2026",
    );
    expect(sites(october + "11")).toEqual([]);
    expect(sites(august + "3")).toEqual([]);
    expect(sites(august + "6")).toEqual([]);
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
