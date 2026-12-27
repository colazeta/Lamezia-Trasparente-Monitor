import { describe, expect, it } from "vitest";
import { ALBO_PUBLICATION_ENDS, isClosedAlboAct } from "../lib/scadenze";
import { calendarFile, events, initial, selectEvents, sourceName } from "../lib/vivere";

const source = "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/298504";

describe("Adoremus: ordinanza 338 distinta dall’orario dell’evento", () => {
  it("conserva entrambe le rappresentazioni e la fascia pubblicata dal Comune", () => {
    const matching = events.filter((e) => ["adoremus-26", "adoremus-6"].includes(e.id));
    expect(matching.map((e) => e.start)).toEqual(["2026-12-26T18:30", "2027-01-06T18:30"]);
    expect(matching.map((e) => e.end)).toEqual(["2026-12-26T20:30", "2027-01-06T20:30"]);
    for (const e of matching) {
      expect(e.sources).toContain(source);
      expect(e.note).toMatch(/dalle 16 a fine rappresentazione/);
      expect(e.note).toMatch(/17:30.*18:30/);
      expect(e.note).toContain("Via".toLowerCase() + " Scalfaro");
    }
  });
  it("distingue la fine della pubblicazione Albo dalla fine dell’evento", () => {
    expect(ALBO_PUBLICATION_ENDS["298504"]).toBe("2027-01-10");
    expect(isClosedAlboAct(source, new Date("2027-01-10T22:59:59Z"))).toBe(false);
    expect(isClosedAlboAct(source, new Date("2027-01-10T23:00:00Z"))).toBe(true);
  });
  it("mantiene l’appuntamento di gennaio ricercabile, esportabile e con fonte riconoscibile", () => {
    const e = events.find((e) => e.id === "adoremus-6")!;
    const selected = selectEvents(events, { ...initial, day: "2027-01-06", query: "Scalfaro" }, "2026-12-27T15:00");
    expect(selected.map((x) => x.id)).toContain(e.id);
    expect(sourceName(source)).toBe("Albo Pretorio · Comune di Lamezia Terme");
    expect(calendarFile(e).replace(/\r\n /g, "")).toContain("DTSTART:20270106T173000Z");
    expect(calendarFile(e).replace(/\r\n /g, "")).toContain("dalle 16 a fine rappresentazione");
  });
});
