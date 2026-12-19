import { describe, it, expect, vi } from "vitest";
import type {
  Report,
  MonitoringReport,
  FundamentalAct,
} from "@workspace/api-client-react";
import { webcrypto } from "node:crypto";
import snapshot from "../../../../data/public/canonical/civic-snapshot.json";
import { apiFetch } from "@/lib/apiBaseUrl";
import { buildCivicIndex } from "../../../../lib/civic-atlas/src";
import { liveInputs, refreshAtlas } from "@/lib/civicLive";

const apis = vi.hoisted(() => ({
  listQuestions: vi.fn(async (): Promise<unknown[]> => []),
  listConfiscatedAssets: vi.fn(async (): Promise<unknown[]> => []),
  listPerformanceIndicators: vi.fn(async (): Promise<unknown[]> => []),
  listOpendataDatasets: vi.fn(async (): Promise<unknown[]> => []),
  listOversightOpinions: vi.fn(async (): Promise<unknown[]> => []),
  listBandi: vi.fn(async (): Promise<unknown[]> => []),
  listReports: vi.fn(async () => []),
  listThemes: vi.fn(async () => []),
  listMonitoringReports: vi.fn(async (): Promise<MonitoringReport[]> => []),
  listFundamentalActs: vi.fn(async () => []),
}));
vi.mock("@workspace/api-client-react", () => apis);
vi.mock("@/lib/apiBaseUrl", () => ({
  apiFetch: vi.fn(async () => ({ ok: false })),
}));

const published = {
  id: 700,
  title: "Lavori alla scuola di Nicastro",
  subjectTitle: "Edilizia scolastica",
  status: "pubblicato",
  publishedAt: "2026-03-22",
  cig: "B001234567",
  cup: "A12B12345678901",
  deskAnalysis: "Note riservate",
  authorName: "Nome non indicizzato",
} as MonitoringReport;

describe("Rinnovo dell’indice pubblico", () => {
  it("espone la prima emersione valida e l’esito pubblico senza dedurre il completamento di opere", () => {
    const report = {
      id: 402,
      title: "Riparazione marciapiedi",
      category: "viabilita",
      location: "Sambiase",
      publicEmergenceDate: "2025-08-03T00:00:00.000Z",
      publishedAt: "2026-01-15T12:00:00.000Z",
      createdAt: "2025-01-05",
      outcome: "risolta",
      description: "Appunto personale",
      status: "presa_in_carico",
    } as Report;
    const entries = liveInputs(
      [
        report,
        { ...report, id: 403, publicEmergenceDate: "2025-02-31" },
        {
          ...report,
          id: 404,
          publicEmergenceDate: "2026-12-31",
          outcome: "parzialmente_risolta",
        },
        { ...report, id: 405, publishedAt: null },
        { ...report, id: 406, location: "abitazione in via Garibaldi" },
        { ...report, id: 407, outcome: "nota privata" as Report["outcome"] },
      ],
      [],
    );
    expect(entries).toHaveLength(5);
    const index = buildCivicIndex(entries, "test");
    const row = (id: number) =>
      index.records.find((r) => r.id === "segnalazione:" + id)!;
    expect(row(402)).toMatchObject({
      date: "2025-08-03",
      firstReported: "2025-08-03",
      reportStatus: "Risolta",
      phase: "menzione",
    });
    for (const id of [403, 404, 406]) {
      expect(row(id).date).toBe("2026-01-15");
      expect(row(id).firstReported).toBeUndefined();
    }
    expect(row(404).reportStatus).toBe("Parzialmente risolta");
    expect(row(406).reportStatus).toBeUndefined();
    expect(row(406).placeIds).toEqual([]);
    expect(row(407).reportStatus).toBeUndefined();
    expect(JSON.stringify(index.records)).not.toMatch(
      /Appunto personale|presa_in_carico|nota privata|Garibaldi|2025-01-05/,
    );
  });

  it("collega soltanto monitoraggi pubblicati e schede manuali con un allegato", () => {
    const act = {
      source: "manual",
      slug: "bilancio",
      label: "Bilancio",
      updatedAt: "2026-03-01",
      attachments: [{ id: 2 }],
    } as FundamentalAct;
    const inputs = liveInputs(
      [],
      [],
      [
        published,
        { ...published, id: 701, status: "in_revisione" },
        { ...published, id: 702, publishedAt: null },
      ],
      [
        act,
        { ...act, source: "auto", slug: "automatico" },
        { ...act, slug: "vuoto", attachments: [] },
      ],
    );
    const records = buildCivicIndex(inputs, "test").records;
    expect(records.map((r) => r.id)).toEqual([
      "monitoraggio:700",
      "atto-manuale:bilancio",
    ]);
    expect(records[0].relations).toEqual([
      "contratto:B001234567",
      "progetto:A12B12345678901",
    ]);
    expect(records[0].placeIds).toContain("quartiere:nicastro");
    expect(records[0].phase).toBe("menzione");
    expect(records[0].reportStatus).toBe("Monitoraggio pubblicato");
    expect(records[0].firstReported).toBeUndefined();
    expect(records[1].href).toBe("/atti-fondamentali#atto-bilancio");
    expect(JSON.stringify(records)).not.toMatch(
      /Note riservate|Nome non indicizzato/,
    );
  });
  it("ritira i monitoraggi rimossi senza perdere gli atti statici se un altro servizio è assente", async () => {
    const base = buildCivicIndex(
      [
        {
          id: "atto:1",
          title: "Bilancio",
          kind: "atto",
          href: "/albo/",
          sources: [{ url: "/albo/", label: "Albo" }],
        },
      ],
      "test",
    );
    base.population = {
      byPlace: {},
      source: { url: "/dati", label: "Prova" },
      city: {
        population: 100,
        previous: 103,
        children: 20,
        seniors: 30,
        sections: 1,
        covered: 1,
        previousCovered: 1,
        matched: 1,
        comparablePopulation: 100,
        comparablePrevious: 103,
      },
    };
    apis.listThemes.mockRejectedValueOnce(new Error("assente"));
    apis.listMonitoringReports.mockResolvedValueOnce([published]);
    const refreshed = await refreshAtlas(base, new AbortController().signal);
    expect(refreshed.population).toBe(base.population);
    expect(refreshed.records.map((r) => r.id)).toEqual([
      "monitoraggio:700",
      "atto:1",
    ]);
    expect(refreshed.live).toMatchObject({
      canonical: false,
      themes: false,
      monitoring: true,
    });
    const withdrawn = await refreshAtlas(base, new AbortController().signal);
    expect(withdrawn.records).toEqual(base.records);
  });

  it("sostituisce l’intera edizione canonica solo dopo aver verificato il contenuto", async () => {
    const shared = {
      title: "Atto",
      kind: "atto" as const,
      href: "/albo/",
      sources: [{ url: "/albo/", label: "Albo" }],
    };
    const base = buildCivicIndex(
      [
        { ...shared, id: "atto:precedente", edition: "canonical" },
        { ...shared, id: "atto:separato" },
      ],
      "previous",
    );
    vi.stubGlobal("crypto", webcrypto);
    try {
      vi.mocked(apiFetch).mockResolvedValueOnce(
        Response.json({ ...snapshot, body_hash: "0".repeat(64) }),
      );
      const invalid = await refreshAtlas(base, new AbortController().signal);
      expect(invalid.live?.canonical).toBe(false);
      expect(invalid.records).toEqual(base.records);
      vi.mocked(apiFetch).mockResolvedValueOnce(Response.json(snapshot));
      const current = await refreshAtlas(base, new AbortController().signal);
      expect(current.live?.canonical).toBe(true);
      expect(current.sourceHash).toBe(snapshot.body_hash);
      const ids = current.records.map((r) => r.id);
      expect(ids).not.toContain("atto:precedente");
      expect(ids).toContain("atto:separato");
      expect(current.records.some((r) => r.kind === "progetto")).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
      const refreshed = current.records.find(
        (r) => r.id === "albo:albo-2026-2849",
      );
      expect(
        refreshed?.placeEvidence?.["area:parco-gancia"].source.label,
      ).toContain("2026/2849");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

it("usa soltanto campi pubblici e revoca i rimandi dopo un ritiro o un errore", async () => {
  const base = buildCivicIndex([], "unit");
  const id = "quartiere:nicastro";
  base.places[id] = {
    id,
    label: "Nicastro",
    kind: "quartiere",
    source: "Comune",
    confidence: "alta",
  };
  apis.listOversightOpinions.mockResolvedValueOnce([
    {
      id: 1,
      status: "pubblicato",
      title: "Lavori a Nicastro",
      subject: "privato",
    },
    { id: 2, status: "bozza", title: "Lavori a Nicastro" },
    { id: 3, status: "pubblicato", title: "Abitazione a Nicastro" },
    { id: 4, status: "pubblicato", title: "Relazione", subject: "Nicastro" },
  ]);
  apis.listConfiscatedAssets.mockResolvedValueOnce([
    { id: 7, slug: "uno", geoQuartiere: null, indirizzo: "Nicastro" },
    { id: 8, slug: "due", geoQuartiere: "nicastro", indirizzo: "privato" },
    { id: 9, slug: "tre", geoQuartiere: "Via Nicastro" },
  ]);
  const current = await refreshAtlas(base, new AbortController().signal);
  expect(current.archiveIndex!.references.map((r) => r.id)).toEqual(["1", "8"]);
  expect(JSON.stringify(current.archiveIndex)).not.toContain("privato");
  apis.listConfiscatedAssets.mockRejectedValueOnce(Error("offline"));
  const withdrawn = await refreshAtlas(current, new AbortController().signal);
  expect(withdrawn.archiveIndex!.references).toEqual([]);
  expect(withdrawn.archiveIndex!.coverage.beni).toBeUndefined();
  expect(withdrawn.records).toEqual(base.records);
});
