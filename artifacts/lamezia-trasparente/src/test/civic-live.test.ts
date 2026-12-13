import { describe, it, expect, vi } from "vitest";
import type {
  MonitoringReport,
  FundamentalAct,
} from "@workspace/api-client-react";
import { webcrypto } from "node:crypto";
import snapshot from "../../../../data/public/canonical/civic-snapshot.json";
import { apiFetch } from "@/lib/apiBaseUrl";
import { buildCivicIndex } from "../../../../lib/civic-atlas/src";
import { liveInputs, refreshAtlas } from "@/lib/civicLive";

const apis = vi.hoisted(() => ({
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
    apis.listThemes.mockRejectedValueOnce(new Error("assente"));
    apis.listMonitoringReports.mockResolvedValueOnce([published]);
    const refreshed = await refreshAtlas(base, new AbortController().signal);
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
