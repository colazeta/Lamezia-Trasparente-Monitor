import { describe, expect, it } from "vitest";
import { contractProjectContext } from "./contractProjectContext";

describe("CUP context and CIG-specific notices", () => {
  it("uses only one verified municipal project and rejects conflicting identifiers", () => {
    expect(
      contractProjectContext("B63A87D3EA", "C86F24000150006"),
    ).toMatchObject({
      title: expect.stringMatching(/NIKE/),
      events: [],
    });
    expect(
      contractProjectContext("B4A8CE6CE1", "C86F24000150006")?.events,
    ).toEqual([]);
    expect(contractProjectContext("A0187A63A4", "C86F24000150006")).toBeNull();
    expect(contractProjectContext("B63A87D3EA", "C84E21000290001")).toBeNull();
    expect(contractProjectContext("B123456789", "C86F2400015000")).toBeNull();
    expect(contractProjectContext("B123456789", null)).toBeNull();
  });

  it("distinguishes publication concerning one property from whole-lot completion", () => {
    const subject = contractProjectContext("A01D5289C5", "C84E21000290001");
    expect(subject?.events).toEqual([
      {
        kind: "partial",
        label: expect.stringMatching(/Pubblicato.*un solo immobile/),
        date: "2026-12-07",
        url: "https://comune.lamezia-terme.cz.it/it/news/2094885",
      },
    ]);
    expect(
      contractProjectContext("B9E7D56EB2", "C84E21000290001")?.events,
    ).toEqual([]);
    expect(contractProjectContext("9181061337", null)).toBeNull();
  });

  it("recovers only explicitly documented contract and project pairs", () => {
    expect(contractProjectContext(" b5172dce0c ", null)).toMatchObject({
      cup: "C83I22000170006",
      title: expect.stringMatching(/Riga/),
      events: [],
    });
    expect(
      contractProjectContext("A0187A63A4", undefined)?.events[0],
    ).toMatchObject({
      kind: "delivery",
      label: expect.stringMatching(/Consegna/),
      date: "2025-10-24",
    });
    expect(
      contractProjectContext("A01B55677B", undefined)?.events[0]?.date,
    ).toBe("2025-04-24");
  });
});
