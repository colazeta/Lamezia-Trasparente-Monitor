import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  alboDocumentServingFiles,
  readVerifiedAlboDocument,
} from "../../albo-document-serving";
import manifest from "../../../../data/public/albo/documents-manifest.json";
import snapshot from "../../../../data/public/canonical/civic-snapshot.json";
import {
  contractActEvidence,
  contractActPdf,
  reviewedActCig,
} from "./contractActEvidence";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("selected municipal contract evidence", () => {
  it("only resolves approved documents, and never an excluded publication", () => {
    const allowed = new Set(alboDocumentServingFiles(root));
    for (const decision of manifest.decisions) {
      const path = contractActPdf(decision.publication_number);
      if (path) expect(allowed.has(path.slice(1))).toBe(true);
      if (
        decision.public_visibility !== "publishable" ||
        decision.privacy_risk !== "low"
      ) {
        expect(path).toBeUndefined();
        expect(reviewedActCig(decision.publication_number)).toBeUndefined();
      }
    }
    expect(contractActPdf("2026/2730")).toMatch(
      /^\/data\/public\/albo\/documents\/2026\/8afc9d6e/,
    );
    expect(contractActPdf("2026/273")).toBeUndefined();
  });

  it("withholds both the identity and the timeline if a PDF is replaced", () => {
    const number = "2026/2740";
    const document = manifest.documents.find(
      (item) => item.publication_number === number,
    )!;
    const decision = manifest.decisions.find(
      (item) => item.publication_number === number,
    )!;
    const { sha256, storage_path } = document;
    const replacement = "1".repeat(64);
    try {
      for (const row of [document, decision]) {
        row.sha256 = replacement;
        row.storage_path = storage_path.replace(sha256, replacement);
      }
      expect(contractActPdf(number)).toContain(replacement);
      expect(reviewedActCig(number)).toBeUndefined();
      expect(contractActEvidence("9149428AD4")).toEqual([]);
    } finally {
      for (const row of [document, decision])
        Object.assign(row, { sha256, storage_path });
    }
  });

  it("pins each review to the verified PDF, exact CIG and cited page", () => {
    const references: Record<string, string[]> = {
      "2026/2725": ["B5E1FED7EA"],
      "2026/2765": ["B315DC888E", "9705430633"],
      "2026/2848": ["BC89409ED8"],
    };
    for (const cig of [
      "9149428AD4",
      "9149468BD6",
      "9149490DFD",
      "8043231C2F",
      "B2DFC427E8",
      "B5E1FED7EA",
      "B315DC888E",
      "BC89409ED8",
      "B63A87D3EA",
      "A0187A63A4",
      "B43A3A975A",
      "9705430633",
      "80442759B9",
      "BC59BBA1AD",
      "B9E7D56EB2",
      "BBD93EF334",
      "BCD358274C",
      "B4A8CE6CE1",
      "A01D5289C5",
      "B9C8AB7512",
      "BA558BFAEF",
      "BCBA630FB9",
      "BCBA16AF4C",
      "BCC389A2DD",
      "BCB680D8DC",
      "B24820344C",
      "B10F05AA17",
      "B94F3C7834",
      "BA17F7B9CE",
      "BA19CCDBF3",
      "BA40458244",
    ]) {
      const items = contractActEvidence(cig);
      expect(items.length).toBeGreaterThan(0);
      const verified = new Set<string>();
      for (const event of items) {
        const ref = event.reference.replace(/^Albo /, "");
        const act = snapshot.albo.items.find(
          (row) => row.publication_number === ref,
        );
        const path = contractActPdf(ref)!;
        if (!verified.has(ref)) {
          if (!references[ref]?.includes(cig) && !act?.subject.includes(cig)) {
            expect(reviewedActCig(ref)?.cig).toBe(cig);
          }
          expect(
            readVerifiedAlboDocument(root, path.slice(1))
              ?.subarray(0, 5)
              .toString(),
          ).toBe("%PDF-");
          verified.add(ref);
        }
        expect(event.page).toBeGreaterThan(0);
        expect(event.url).toBe(`${path}#page=${event.page}`);
        expect(event.date).toBe(
          new Date(event.date).toISOString().slice(0, 10),
        );
        expect(event.date <= act!.act_date!).toBe(true);
        expect(event.kind).not.toBe("payment");
      }
      expect(new Set(items.map((item) => item.label)).size).toBe(items.length);
    }
  });

  it.each([
    ["2026/2740", "9149428AD4", 3, "C81H21000440005", "Lotto 1"],
    ["2026/2741", "9149490DFD", 3, "C81H21000440005", "Lotto 3"],
    ["2026/2742", "9149468BD6", 4, "C81H21000440005", "Lotto 2"],
    ["2026/2770", "8043231C2F", 4, "C88E18000170005", "Bella"],
    ["2026/2782", "B2DFC427E8", 1, undefined, "postali"],
  ] as const)(
    "returns only the reviewed identity for %s",
    (ref, cig, page, cup, title) => {
      const act = snapshot.albo.items.find(
        (row) => row.publication_number === ref,
      );
      expect(act?.subject).not.toContain(cig);
      expect(reviewedActCig(ref)).toEqual({
        cig,
        page,
        cup,
        date: act?.act_date,
        title: expect.stringContaining(title),
      });
    },
  );

  it("separates the three nursery lots and their liquidations despite their shared CUP", () => {
    for (const [cig, amount] of [
      ["9149428AD4", "102.581,49"],
      ["9149468BD6", "87.915,89"],
      ["9149490DFD", "70.774,29"],
    ] as const) {
      const events = contractActEvidence(cig);
      expect(events.filter((e) => e.kind === "liquidation")).toEqual([
        expect.objectContaining({ label: expect.stringContaining(amount) }),
      ]);
      expect(events.find((e) => e.kind === "extension")?.date).toBe(
        "2026-02-24",
      );
    }
  });

  it("assigns only specific references from documents mentioning other contracts", () => {
    for (const ref of ["2026/2725", "2026/2765", "2026/2848", "2026/274"]) {
      expect(reviewedActCig(ref)).toBeUndefined();
    }
    expect(
      contractActEvidence("9705430633").filter((e) => e.kind === "inspection"),
    ).toEqual([
      expect.objectContaining({ reference: "Albo 2026/2726", page: 5 }),
      expect.objectContaining({ reference: "Albo 2026/2765", page: 6 }),
    ]);
    expect(
      contractActEvidence("B315DC888E").some((e) => e.kind === "inspection"),
    ).toBe(false);
    expect(contractActEvidence("BC89409ED8").map((e) => e.kind)).toEqual([
      "decision",
      "award",
    ]);
    expect(
      contractActEvidence("B5E1FED7EA").filter((e) => e.kind === "progress"),
    ).toHaveLength(2);
  });

  it("keeps the approved budget, the commitment and actual payments distinct", () => {
    const file = contractActEvidence("B43A3A975A");
    expect(file[0]?.headline).toContain("Calabria Food");
    expect(file.find((e) => e.kind === "change")?.label).toContain("1.459.000");
    expect(file.find((e) => e.kind === "commitment")).toMatchObject({
      date: "2025-10-23",
      page: 4,
      label: expect.stringContaining("204.100,15"),
    });
    expect(file.some((e) => e.kind === "payment")).toBe(false);
  });

  it("separates the specific works from framework contracts and other assignments", () => {
    expect(contractActEvidence("B280C7CFC7")).toEqual([]);
    expect(contractActEvidence("9181061337")).toEqual([]);
    expect(contractActEvidence("91813376F9")).toEqual([]);
    expect(contractActEvidence("B8862F096D")).toEqual([]);
    const services = contractActEvidence("B4A8CE6CE1");
    expect(
      services.every((event) => event.reference === "Albo 2026/2735"),
    ).toBe(true);
    expect(services.some((event) => event.kind === "progress")).toBe(false);
    expect(services.find((event) => event.kind === "signature")?.date).toBe(
      "2026-04-23",
    );
    expect(contractActEvidence(" B63A87D3EA ".toLowerCase())).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: "delivery",
          date: "2025-06-17",
          page: 3,
        }),
        expect.objectContaining({
          kind: "signature",
          date: "2026-02-06",
          page: 2,
        }),
      ]),
    );
    expect(contractActEvidence("A0187A63A4")).toContainEqual(
      expect.objectContaining({
        kind: "subcontract",
        date: "2026-04-30",
        page: 7,
      }),
    );
    expect(contractActEvidence("BC59BBA1AD").map((x) => x.kind)).toEqual([
      "award",
      "executionChecks",
      "regularExecution",
    ]);
    for (const code of [
      "BCBA16AF4C",
      "BCC389A2DD",
      "BA19CCDBF3",
      "BA17F7B9CE",
    ]) {
      // The acts mention future signatures or authorised, not actual, starts.
      expect(contractActEvidence(code).map((x) => x.kind)).toEqual(["checks"]);
    }
    expect(contractActEvidence("BCD358274C").map((x) => x.kind)).toEqual([
      "checks",
    ]);
  });
});
