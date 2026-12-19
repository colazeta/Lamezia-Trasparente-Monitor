import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { VivereLamezia } from "@/pages/VivereLamezia";
import {
  available,
  calendarFile,
  dateWindow,
  ended,
  events,
  initial,
  inRome,
  places,
  selectEvents,
  type Appointment,
} from "@/lib/vivere";

const now = "2026-12-18T19:00";
const item: Appointment = {
  id: "test",
  title: "Un tè, un libro",
  category: "Libri",
  place: "museo",
  start: "2026-12-18T20:00",
  end: "2026-12-18T21:00",
  cost: "unknown",
  checked: "2026-12-17",
  sources: ["https://example.org/program"],
};
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.replaceState({}, "", "/");
});
describe("Vivere Lamezia", () => {
  it("calcola le date italiane anche a cavallo di anno e cambio d’ora", () => {
    expect(inRome(new Date("2026-12-31T23:15Z"))).toBe("2027-01-01T00:15");
    expect(inRome(new Date("2027-03-28T01:15Z"))).toBe("2027-03-28T03:15");
    expect(dateWindow("weekend", "2026-12-18", "")).toEqual([
      "2026-12-19",
      "2026-12-20",
    ]);
    expect(dateWindow("weekend", "2026-12-20", "")).toEqual([
      "2026-12-20",
      "2026-12-20",
    ]);
    expect(dateWindow("weekend", "2026-12-21", "")).toEqual([
      "2026-12-26",
      "2026-12-27",
    ]);
  });
  it("mantiene le mostre in corso e separa le repliche dai duplicati", () => {
    const expo = { ...item, start: "2026-11-18", end: "2026-12-19" };
    const repeat = { ...item, start: "2026-12-18T22:00", end: undefined };
    expect(selectEvents([expo, item, repeat], initial, now)).toHaveLength(3);
    expect(
      selectEvents(
        [expo, item, repeat],
        { ...initial, period: "tomorrow" },
        now,
      ),
    ).toEqual([expo]);
    expect(selectEvents([item], { ...initial, free: true }, now)).toEqual([]);
    expect(
      selectEvents([item], { ...initial, query: "TE museo" }, now),
    ).toEqual([item]);
    expect(ended(expo, "2026-12-19T23:59")).toBe(false);
    expect(ended(item, "2026-12-18T21:00")).toBe(true);
    expect(
      selectEvents([item], { ...initial, period: "past" }, "2026-12-18T21:00"),
    ).toEqual([item]);
    expect(available({ ...item, status: "postponed" })).toBe(false);
    expect(available({ ...item, status: "cancelled" })).toBe(false);
  });
  it("esporta un iCalendar UTC, con fine esclusiva per intervalli di giorni", () => {
    const file = calendarFile(item);
    expect(file).toContain(
      "DTSTART:20261218T190000Z\r\nDTEND:20261218T200000Z",
    );
    expect(file).toContain("SUMMARY:Un tè\\, un libro");
    expect(
      file.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75),
    ).toBe(true);
    expect(
      calendarFile({ ...item, start: "2027-04-04T20:00", end: undefined }),
    ).toContain("DTSTART:20270404T180000Z");
    expect(
      calendarFile({ ...item, start: "2026-12-30", end: "2026-12-31" }),
    ).toContain("DTEND;VALUE=DATE:20270101");
  });
  it("mantiene ogni appuntamento rintracciabile", () => {
    expect(new Set(events.map((e) => e.id)).size).toBe(events.length);
    for (const e of events) {
      expect(e.sources[0]).toMatch(/^https:\/\//);
      expect(places[e.place]).toBeDefined();
      expect(e.checked).toMatch(/^\d{4}-\d\d-\d\d$/);
      if (places[e.place].point)
        expect(places[e.place].geoSource).toMatch(/^https:\/\//);
    }
  });
  it("consente di filtrare e ritrovare una scheda permanente", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-18T11:00Z"));
    const view = render(<VivereLamezia />);
    fireEvent.click(screen.getByRole("button", { name: "Weekend" }));
    fireEvent.change(screen.getByLabelText("Categoria"), {
      target: { value: "Cinema" },
    });
    expect(screen.getAllByText("Va’ sentiero")).toHaveLength(2);
    fireEvent.click(screen.getByRole("checkbox", { name: "Gratuiti" }));
    expect(screen.queryByText("Va’ sentiero")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    view.unmount();
    window.history.replaceState({}, "", "/vivere-lamezia?evento=colma-26");
    render(<VivereLamezia />);
    expect(screen.getByText(/^Colma 2/).closest("details")?.open).toBe(true);
  });
});
