import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  alboDocumentServingFiles,
  readVerifiedAlboDocument,
} from "../../albo-document-serving";
import manifest from "../../../../data/public/albo/documents-manifest.json";
import snapshot from "../../../../data/public/canonical/civic-snapshot.json";
import { contractActEvidence, contractActPdf } from "./contractActEvidence";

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
      }
    }
    expect(contractActPdf("2026/2730")).toMatch(
      /^\/data\/public\/albo\/documents\/2026\/8afc9d6e/,
    );
    expect(contractActPdf("2026/273")).toBeUndefined();
  });

  it("pins each review to the verified PDF, exact CIG and cited page", () => {
    for (const cig of [
      "B63A87D3EA",
      "A0187A63A4",
      "B43A3A975A",
      "9705430633",
      "80442759B9",
      "BC59BBA1AD",
      "B9E7D56EB2",
      "BBD93EF334",
      "BCD358274C",
      "BA40458244",
    ]) {
      const items = contractActEvidence(cig);
      expect(items.length).toBeGreaterThan(0);
      const first = items[0]!;
      const ref = first.reference.replace(/^Albo /, "");
      const act = snapshot.albo.items.find(
        (row) => row.publication_number === ref,
      );
      expect(act?.subject).toContain(cig);
      const path = contractActPdf(ref)!;
      expect(
        readVerifiedAlboDocument(root, path.slice(1))
          ?.subarray(0, 5)
          .toString(),
      ).toBe("%PDF-");
      for (const event of items) {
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
    expect(contractActEvidence("B4A8CE6CE1")).toEqual([]);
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
      "executionChecks",
      "regularExecution",
    ]);
    expect(contractActEvidence("BCD358274C").map((x) => x.kind)).toEqual([
      "checks",
    ]);
  });
});
