// @vitest-environment node
import { describe, it, expect } from "vitest";
import civico from "../../../../../data/public/canonical/civic-snapshot.json";
import { fattiGoverno, verificaDatePareri } from "./fattiGoverno";

const esamina = fattiGoverno();
const riga = (id: string) => civico.alboArchive.items.find((r) => r.id === id)!;

describe("Dalle delibere ai controlli puntuali", () => {
  it("richiede entrambe le date delle firme e non deduce gli orari", () => {
    const seduta = "2026-03-01",
      prima = "2026-02-28",
      dopo = "2026-03-02";
    expect(verificaDatePareri(seduta, prima, prima)).toBe("riscontrato");
    expect(verificaDatePareri(seduta, prima, seduta)).toBe("non_osservabile");
    expect(verificaDatePareri(seduta, "2026-02-29", prima)).toBe(
      "non_osservabile",
    );
    expect(verificaDatePareri(seduta, prima, "")).toBe("non_osservabile");
    expect(verificaDatePareri(seduta, dopo, prima)).toBe("da_verificare");
    expect(verificaDatePareri(seduta, prima, dopo)).toBe("da_verificare");
  });
  it("riconcilia per organo, anno e numero, senza esportare oggetti né nominativi", () => {
    const r = { ...riga("albo-2026-2822"), subject: "Testo da non pubblicare" };
    const p = fattiGoverno([r, r]);
    expect(p[0].casi).toHaveLength(1);
    expect(p[0].casi[0]).toMatchObject({
      id: "consiglio-2026-68",
      stato: "riscontrato",
      atti: [
        { data: "2026-08-13" },
        { data: "2026-06-04", url: expect.stringMatching(/#page=6$/) },
        { data: "2026-06-10", url: expect.stringMatching(/#page=6$/) },
      ],
    });
    expect(p[0].casi[0].fatto).toMatch(/04\/06\/2026.+10\/06\/2026/);
    expect(JSON.stringify(p)).not.toContain(r.subject);
    expect(() =>
      fattiGoverno([r, { ...r, publication_start: "2026-10-12" }]),
    ).toThrow(/ambigua/);
  });
  it("non riutilizza date estratte da un PDF diverso e protegge le copie non pubblicabili", () => {
    const r = riga("albo-2026-2829"),
      doc = r.archived_document!;
    expect(
      fattiGoverno([
        { ...r, public_visibility: "metadata_only" },
        { ...r, privacy_risk: "high" },
        { ...r, archived_document: null },
      ]),
    ).toEqual([]);
    const digest = "0".repeat(64);
    expect(
      fattiGoverno([
        {
          ...r,
          archived_document: {
            ...doc,
            sha256: digest,
            storage_path: doc.storage_path.replace(doc.sha256, digest),
          },
        },
      ]),
    ).toEqual([]);
    const nuove = fattiGoverno([{ ...r, act_number: "333" }]);
    expect(nuove).toHaveLength(1);
    expect(nuove[0].casi[0].stato).toBe("non_osservabile");
    expect(() => fattiGoverno([{ ...r, act_date: "2026-10-02" }])).toThrow(
      /riconciliare/,
    );
  });
  it("distingue la decisione sul ripiano dal versamento della somma", () => {
    const p = esamina.find((r) => r.scheda === "SOC-01")!;
    expect(p.casi[0].fatto).toMatch(/13\/07\/2026.*13\/08\/2026.*42.712,73/);
    expect(p.casi[0].atti.map((r) => r.url.split("#")[1])).toEqual([
      "page=2",
      "page=4",
    ]);
    expect(p.casi[0].atti.map((r) => r.data)).toEqual([
      "2026-07-13",
      "2026-08-13",
    ]);
    expect(p.limite).toContain("versamento resta da verificare");
  });
  it("verifica la pubblicazione anche in caso di data mancante o discordante", () => {
    const r = riga("albo-2026-2751");
    const esito = (d: string) =>
      fattiGoverno([{ ...r, publication_start: d }]).find(
        (p) => p.scheda === "URB-01",
      )!.casi[0];
    expect(esito("2026-08-24").stato).toBe("riscontrato");
    expect(esito("2026-08-24").atti[1].dataOsservazione).toBe(true);
    expect(esito("2026-08-24").atti[1].url).toContain("2026%2F2751");
    expect(esito("").stato).toBe("non_osservabile");
    expect(esito("2026-08-23").stato).toBe("da_verificare");
    expect(esito("2026-08-25").stato).toBe("da_verificare");
  });
});
