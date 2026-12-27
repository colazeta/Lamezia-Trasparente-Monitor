import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import Explorer from "./Explorer";
import commuting from "./pendolari.json";
import olives from "./oliveti.json";
import coast from "./costa.json";
import archaeology from "./archeologia.json";
import schools from "./scuole.json";
import buildings from "./barriere.json";
import waste from "./rifiuti.json";

vi.mock("react-leaflet", () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  TileLayer: () => null,
  Polyline: () => null,
  GeoJSON: () => null,
  CircleMarker: () => null,
  Popup: () => null,
  Tooltip: () => null,
}));
afterEach(cleanup);
function show(id: string) {
  const loc = memoryLocation({
    path: "/atlante-territoriale?tema=territorio&fonte=" + id,
  });
  render(
    <Router hook={loc.hook} searchHook={loc.searchHook}>
      <Explorer />
    </Router>,
  );
}
describe("Come cambia Lamezia", () => {
  it("switches all nine views and offers the selected dataset", () => {
    show("costa");
    const select = screen.getByRole("combobox", { name: "Dati territoriali" });
    expect(select.querySelectorAll("option")).toHaveLength(9);
    for (const option of select.querySelectorAll("option")) {
      fireEvent.change(select, { target: { value: option.value } });
      const file =
        option.value === "suolo"
          ? "consumo-suolo-079160.csv"
          : "lamezia-" + option.value + ".json";
      expect(document.querySelector('a[download="' + file + '"]')).toBeTruthy();
    }
  });
  it("distinguishes an unknown response from missing measures and school addresses", () => {
    show("scuole");
    const link = document.querySelector('a[download="lamezia-edifici.json"]');
    if (!buildings.data) {
      expect(link).toBeNull();
      expect(screen.getByText(/schede ministeriali/)).toBeTruthy();
      return;
    }
    expect(screen.getByText("48 edifici su 60")).toBeTruthy();
    expect(screen.getByText("Non definiti").closest("tr")?.textContent).toBe(
      "Non definiti12",
    );
    expect(screen.getByText("Assenti").closest("tr")?.textContent).toBe(
      "Assenti0",
    );
    expect(
      screen.getByText(/non certifica la piena accessibilità/),
    ).toBeTruthy();
    expect(
      JSON.parse(decodeURIComponent(link!.getAttribute("href")!.split(",")[1])),
    ).toEqual(buildings);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "xxxx" },
    });
    expect(screen.getByText("48 edifici su 60")).toBeTruthy();
  });
  it("keeps local commuters out of both external totals and searches towns", () => {
    show("pendolari");
    const rows = commuting.data;
    expect(rows.reduce((n, r) => n + r.incoming, 0)).toBe(4430);
    expect(rows.reduce((n, r) => n + r.outgoing, 0)).toBe(3663);
    expect(rows.find((r) => r.code === "079160")?.internal).toBe(15183);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "079023" },
    });
    expect(screen.getByText("Catanzaro")).toBeTruthy();
    expect(screen.getByText("1.505")).toBeTruthy();
  });
  it("does not imply a survey of parcels", () => {
    show("oliveti");
    expect(olives.data.every((r) => [r.before, r.after].includes("223"))).toBe(
      true,
    );
    fireEvent.change(screen.getByLabelText(/Intervallo/), {
      target: { value: "2012–2018" },
    });
    expect(screen.getByText(/Nessun passaggio/)).toBeTruthy();
  });
  it("checks coordinate order, aggregates archaeological evidence and distinguishes school codes", () => {
    expect(new Set(coast.data.map((r) => r.year))).toEqual(
      new Set([2006, 2020]),
    );
    expect(
      coast.data.every((r) =>
        r.points.every(
          ([lat, lon]) =>
            lat > 38.83 && lat < 39.05 && lon > 16.18 && lon < 16.38,
        ),
      ),
    ).toBe(true);
    for (const r of archaeology.data)
      expect(Object.keys(r).sort()).toEqual(["category", "count"]);
    expect(new Set(schools.data.rows.map((r) => r.code)).size).toBe(
      schools.data.rows.length,
    );
    for (const r of waste.data)
      expect((r.separate / r.total) * 100).toBeCloseTo(r.share, 2);
  });
});
