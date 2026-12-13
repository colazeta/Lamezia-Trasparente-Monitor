import { describe, expect, it } from "vitest";
import { contractProjectContext } from "./contractProjectContext";

describe("CUP context and CIG-specific notices", () => {
  it("uses only one verified municipal project and rejects conflicting identifiers", () => {
    expect(
      contractProjectContext("B63A87D3EA", "C86F24000150006"),
    ).toMatchObject({
      title: expect.stringMatching(/NIKE/),
    });
    expect(
      contractProjectContext("B4A8CE6CE1", "C86F24000150006")?.events,
    ).toEqual([]);
    expect(contractProjectContext("A0187A63A4", "C86F24000150006")).toBeNull();
    expect(contractProjectContext("B63A87D3EA", "C84E21000290001")).toBeNull();
    expect(contractProjectContext("B123456789", "C86F2400015000")).toBeNull();
    expect(contractProjectContext("B123456789", null)).toBeNull();
  });

  it("links Nike SAL 1 only to the works contract and its verified project", () => {
    const subject = contractProjectContext("B63A87D3EA", "C86F24000150006");
    expect(subject?.events.filter((item) => item.kind === "progress")).toEqual([
      expect.objectContaining({
        kind: "progress",
        also: "liquidation",
        date: "2026-05-19",
        label: expect.stringContaining("117.580,10"),
        source: "Comune · R.G. 747/2026 · pag. 6",
        url: expect.stringMatching(/18-05-2026\.pdf#page=6$/),
      }),
    ]);
    expect(contractProjectContext("B9D855CBB2", "C86F24000150006")?.events).toEqual([]);
    expect(contractProjectContext("B4A8CE6CE1", "C86F24000150006")?.events).toEqual([]);
    expect(contractProjectContext("B63A87D3EA", "C86F25000170004")).toBeNull();
  });

  it("keeps the Nike creditors notice date distinct from the work end date", () => {
    const subject = contractProjectContext("B63A87D3EA", "C86F24000150006");
    expect(subject?.events.filter((item) => item.kind === "completion")).toEqual([
      expect.objectContaining({
        date: "2026-12-04",
        dateLabel: "Pubblicato avviso ai creditori",
        label: "Pubblicato l’avviso ai creditori per i lavori ultimati",
        url: expect.stringMatching(/avviso-ai-creditori-asilo-nido-nike_signed\.pdf#page=1$/),
        note: expect.stringMatching(/data di pubblicazione.*non indica quando.*collaudo.*saldo.*apertura/i),
      }),
    ]);
    for (const other of ["B4A8CE6CE1", "B9D855CBB2", "B280C7CFC7"]) {
      expect(contractProjectContext(other, "C86F24000150006")?.events).toEqual([]);
    }
  });

  it("separates the published Più servizi notice from delivery and the framework", () => {
    const subject = contractProjectContext("A0187A63A4", "C81B21003520001");
    expect(subject?.events.map((item) => [item.kind, item.date])).toEqual([
      ["delivery", "2025-10-24"],
      ["completion", "2026-12-04"],
    ]);
    expect(subject?.events[1]).toMatchObject({
      dateLabel: "Pubblicato avviso ai creditori",
      url: expect.stringMatching(/avviso-ai-creditori-piu-servizi-al-territorio_signed\.pdf#page=1$/),
      note: expect.stringMatching(/data di pubblicazione.*non indica quando.*collaudo.*saldo/i),
    });
    expect(contractProjectContext("91813376F9", "C81B21003520001")?.events).toEqual([]);
    expect(contractProjectContext("A01B55677B", "C81B21003520001")).toBeNull();
  });

  it("distinguishes publication concerning one property from whole-lot completion", () => {
    const subject = contractProjectContext("A01D5289C5", "C84E21000290001");
    expect(subject?.events).toEqual([
      {
        kind: "partial",
        dateLabel: "Pubblicato avviso di fine parziale",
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
