import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { VivereLamezia } from "@/pages/VivereLamezia";
import {
  available,
  calendarFile,
  dateWindow,
  directionsTo,
  ended,
  endsOn,
  events,
  foldRepeats,
  initial,
  inRome,
  joinNear,
  lasting,
  places,
  sameSpot,
  selectEvents,
  zoneName,
  zonesOf,
  zones,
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
  it("mette ogni sede con un punto nella sua zona", () => {
    for (const [id, p] of Object.entries(places)) {
      // Senza un punto valgono le zone del vecchio comune.
      expect(zonesOf(id).length, id)[p.point ? "toBe" : "toBeGreaterThan"](1);
      expect(zoneName(id), id).toBeTruthy();
    }
    // Il lungomare tocca tre zone: vale il nome scritto dalla fonte.
    expect(zonesOf("riviera-dei-tramonti")).toEqual(["marinella"]);
    expect(zonesOf("bus")).toHaveLength(9);
    expect(zoneName("bus")).toBe("Sant’Eufemia");
    for (const [zone, name] of zones) {
      const found = selectEvents(events, { ...initial, zone }, now, true);
      expect(found.length, name).toBeGreaterThan(0);
      for (const e of found) expect(zonesOf(e.place), name).toContain(zone);
    }
  });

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
    }
  });
  it("mostra gli orari di San Silvestro nell’agenda del 31 dicembre", () => {
    const appointment = events.find((e) => e.id === "capodanno-radio2-31")!;
    expect(lasting(appointment)).toBe(true);
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-30T11:00Z"));
    window.history.replaceState(
      {},
      "",
      "/vivere-lamezia?evento=capodanno-radio2-31",
    );
    render(<VivereLamezia />);

    const entry = screen.getByText(/^Capodanno con Tony Effe/).closest("details");
    expect(entry?.closest("section")?.querySelector("h2")).toHaveTextContent(
      "31 dicembre",
    );
    expect(entry?.querySelector("summary")).toHaveTextContent("23:45");
    expect(entry?.querySelector("summary")).toHaveTextContent("01:00 del 1 gen");
  });
  it("colloca ogni sede in programma e dichiara quanto è precisa", () => {
    for (const p of Object.values(places)) {
      if (!p.point) continue;
      expect(["sede", "piazza", "strada", "zona"]).toContain(p.precision);
      expect(p.geoSource).toMatch(/^https:\/\//);
    }
    for (const e of events)
      if (endsOn(e) >= "2026-12-23")
        expect(places[e.place].point, e.id).toBeDefined();
    // L'indirizzario nazionale colloca via Aspromonte lontano dal TIP Teatro.
    expect(places.tip.point![0]).toBeGreaterThan(38.97);
    expect(sameSpot("foyer", "grandinetti")).toBe(true);
    expect(sameSpot("tip", "grandinetti")).toBe(false);
    expect(sameSpot("bus", "bus")).toBe(true);
    expect(decodeURIComponent(directionsTo(places.grandinetti))).toContain(
      places.grandinetti.point!.join(","),
    );
    expect(decodeURIComponent(directionsTo(places.tip))).toContain(
      "TIP Teatro, Via Aspromonte, Lamezia Terme",
    );
    expect(calendarFile(item)).toContain(
      "GEO:" + places.museo.point!.join(";"),
    );
    expect(calendarFile({ ...item, place: "tip" })).not.toContain("GEO:");
  });
  it("raccoglie in una riga le attività che si ripetono", () => {
    const on = (day: string, id: string) => ({
      ...item,
      id,
      start: day + "T10:00",
      end: undefined,
    });
    const three = [
      on("2026-12-24", "a"),
      on("2026-12-25", "b"),
      on("2026-12-26", "c"),
    ];
    const rows = foldRepeats([...three, { ...item, title: "Altro" }]);
    expect(rows).toHaveLength(2);
    expect(rows[0].event.id).toBe("a");
    expect(rows[0].others.map((e) => e.id)).toEqual(["b", "c"]);
    expect(foldRepeats(three.slice(0, 2))).toHaveLength(2);
    const near = joinNear(
      [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 90, y: 0 },
      ],
      34,
    );
    expect(near.map((g) => g.members.length)).toEqual([2, 1]);
  });
  it("consente di filtrare e ritrovare una scheda permanente", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-18T11:00Z"));
    const view = render(<VivereLamezia />);
    fireEvent.click(screen.getByRole("button", { name: "Weekend" }));
    fireEvent.click(screen.getByRole("button", { name: /^Cinema/ }));
    expect(screen.getAllByText("Va’ sentiero")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Gratuiti" }));
    expect(screen.queryByText("Va’ sentiero")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    view.unmount();
    window.history.replaceState({}, "", "/vivere-lamezia?evento=colma-26");
    render(<VivereLamezia />);
    expect(screen.getByText(/^Colma 2/).closest("details")?.open).toBe(true);
  });
});
