import { describe, expect, it } from "vitest";

import { ALBO_RECORDS } from "../lib/alboRegister";
import { ALBO_PUBLICATION_ENDS } from "../lib/scadenze";
import {
  attiConImportoRegistry,
  parseAttiConImportoRegistry,
} from "./attiConImporto";

describe("atti con importo", () => {
  it("tiene un elenco parziale di atti letti sull’Albo, con i due numeri quando ci sono", () => {
    expect(attiConImportoRegistry.coverage).toBe("partial");
    expect(attiConImportoRegistry.records.length).toBeGreaterThanOrEqual(5);

    for (const record of attiConImportoRegistry.records) {
      const albo = ALBO_RECORDS.find(
        (item) => String(item.detail) === record.alboDetailId,
      );
      expect(albo, record.id).toBeTruthy();
      expect(albo?.number).toBe(record.alboPublication);
      expect(albo?.act?.number).toBe(record.registroGenerale);
      expect(albo?.act?.date).toBe(record.date);
      expect(albo?.end).toBe(record.publicationEnd);
      expect(ALBO_PUBLICATION_ENDS[record.alboDetailId]).toBe(
        record.publicationEnd,
      );
      expect(record.verificationLevel).toBe("verificato-su-fonte");
      if (record.actType === "determina") {
        expect(record.settoreNumber).toMatch(/^\d+$/);
      }
    }
  });

  it("registra gli importi verificati e lascia senza cifra la Giunta 320", () => {
    const byId = Object.fromEntries(
      attiConImportoRegistry.records.map((record) => [record.id, record]),
    );
    expect(byId["det-2135-2026"].amounts[0]?.valueEur).toBe(414000);
    expect(byId["det-2183-2026"].amounts.map((amount) => amount.valueEur)).toEqual(
      [148500, 90000],
    );
    expect(byId["det-2154-2026"].amounts.map((amount) => amount.valueEur)).toContain(
      193980,
    );
    expect(byId["dgc-327-2026"].amounts[0]?.valueEur).toBe(360000);
    expect(byId["det-2233-2026"].amounts[0]?.valueEur).toBe(360000);
    expect(byId["dgc-320-2026"].amounts).toEqual([]);
    expect(byId["det-2234-2026"].amounts[0]?.valueEur).toBe(5349811);
    expect(byId["det-2234-2026"].beneficiary).toBeNull();
    expect(byId["det-2234-2026"].subject).toMatch(/9\.287/);
  });

  it("rifiuta un beneficiario privato e un URL che non torna con la scheda", () => {
    const withPrivate = structuredClone(attiConImportoRegistry) as unknown as {
      records: Array<{ beneficiary: { name: string; kind: string } | null }>;
    };
    withPrivate.records[0].beneficiary = {
      name: "Mario Rossi",
      kind: "private-person",
    };
    expect(() => parseAttiConImportoRegistry(withPrivate)).toThrow();

    const withWrongUrl = structuredClone(attiConImportoRegistry) as unknown as {
      records: Array<{ documentUrl: string }>;
    };
    withWrongUrl.records[0].documentUrl =
      "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/1";
    expect(() => parseAttiConImportoRegistry(withWrongUrl)).toThrow(
      /document URL must match/,
    );
  });
});
