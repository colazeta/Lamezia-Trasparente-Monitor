import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LameziaCiclabile } from "@/pages/LameziaCiclabile";
import {
  type Data,
  reach,
  services,
  sumCounts,
  type Service,
  geometry,
} from "@/components/ciclabilita/model";

vi.mock("@/components/ciclabilita/BikeMap", () => ({ BikeMap: () => null }));
const source = (name: string) =>
  readFileSync(resolve("public/ciclabilita", name), "utf8");
const { sections, stops } = JSON.parse(
  source("accesso.json"),
) as Data["access"];
const { features } = JSON.parse(source("rete.geojson")) as Data["network"];
const { segments, routes } = JSON.parse(
  source("confronto.json"),
) as Data["comparison"];

afterEach(() => {
  window.history.replaceState({}, "", "/");
  vi.unstubAllGlobals();
});

describe("Lamezia ciclabile", () => {
  it("counts each mapped way once, keeping proposals and examples separate", () => {
    expect(new Set(features.map((f) => f.id)).size).toBe(features.length);
    const ways = features.filter((f) => f.properties.conteggio_piste);
    expect(ways.every((f) => f.id.startsWith("OSM-"))).toBe(true);
    expect(ways).toHaveLength(20);
    expect(ways.reduce((s, f) => s + f.properties.lunghezza_m, 0)).toBeCloseTo(
      6486,
      0,
    );
    for (const f of features) {
      expect(
        geometry(f).every(
          ([lat, lon]) => lat > 38 && lat < 40 && lon > 16 && lon < 17,
        ),
      ).toBe(true);
      if (!f.properties.conteggio_piste && f.geometry.type === "LineString")
        expect(routes[f.id].profile?.length).toBeGreaterThan(2);
    }
    expect(JSON.parse(source("pendenze.json"))).toHaveLength(490);
  });
  it("uses known populations and reachable origins only, with an inclusive time boundary", () => {
    expect(sections).toHaveLength(317);
    expect(new Set(sections.map((s) => s.id)).size).toBe(317);
    for (const k of Object.keys(services) as Service[]) {
      expect(stops.some((s) => s.kind === k)).toBe(true);
      const times = [5, 10, 15].map((t) => reach(sections, k, t));
      expect(times[0].covered).toBeLessThanOrEqual(times[1].covered);
      expect(times[1].covered).toBeLessThanOrEqual(times[2].covered);
      expect(times[2].matched).toBe(246);
      expect(times[2].estimated + times[2].missing).toBe(67240);
    }
    expect(reach(sections, "station", 15)).toMatchObject({
      covered: 53995,
      estimated: 66354,
      missing: 886,
    });
    const sample = [900, 901, null].map((t) => ({
      ...sections[0],
      population: 2,
      times: { ...sections[0].times, school: t },
    }));
    expect(reach(sample, "school", 15)).toMatchObject({
      percent: 50,
      missing: 2,
    });
    expect(reach([], "station", 15).percent).toBeNull();
  });
  it("keeps yearly ACI counts and distinguishes a zero from no nearby km", () => {
    expect(new Set(segments.map((s) => s.code + s.km)).size).toBe(27);
    expect(sumCounts(segments, "tutti")).toEqual([70, 2, 2, 118]);
    expect(routes.A.near).toEqual([]);
    expect(routes.B.near).toEqual(routes.C.near);
    const shared = routes.B.near.map((i) => segments[i]);
    expect(shared[0]).toMatchObject({ road: "SS 18", km: 373 });
    expect(sumCounts(shared, "2024")).toEqual([1, 0, 0, 1]);
    expect(sumCounts(shared, "2025")).toEqual([0, 0, 0, 0]);
  });
  it("restores shared filters and switches between a proposal and the incident overlay", async () => {
    window.history.replaceState(
      {},
      "",
      "/lamezia-ciclabile?vista=rete&traccia=A",
    );
    vi.stubGlobal(
      "fetch",
      async (url: string) => new Response(source(url.split("/").pop()!)),
    );
    render(<LameziaCiclabile />);
    fireEvent.click(
      await screen.findByRole("button", {
        name: "Confronta con gli incidenti",
      }),
    );
    expect(await screen.findByText(/Dato non disponibile\./)).toBeVisible();
    fireEvent.change(screen.getByLabelText("Tracciato"), {
      target: { value: "B" },
    });
    expect(
      await screen.findByText("SS 18 · km 373–374", { selector: "span" }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "15 minuti" }));
    expect(
      await screen.findByText("81,4%", { selector: ".bike-big" }),
    ).toBeVisible();
    expect(window.location.search).toContain("vista=accesso");
  });
  it("makes every slope readable without interacting with the canvas, including disconnected axes", async () => {
    window.history.replaceState(
      {},
      "",
      "/lamezia-ciclabile?vista=pendenze&via=Via+Savutano",
    );
    vi.stubGlobal(
      "fetch",
      async (url: string) => new Response(source(url.split("/").pop()!)),
    );
    render(<LameziaCiclabile />);
    const summary = await screen.findByText("Pendenza di ogni tratto (63)");
    fireEvent.click(summary);
    const tables = screen.getAllByRole("table", {
      name: /Via Savutano · asse/,
    });
    expect(tables).toHaveLength(2);
    expect(tables[0].querySelectorAll("tbody tr")).toHaveLength(10);
    expect(tables[1].querySelectorAll("tbody tr")).toHaveLength(53);
    expect(tables[0].querySelector("tbody tr")).toHaveTextContent("3,8%");
    expect(tables[1].querySelector("tbody tr")).toHaveTextContent("0,7%");
  });
  it("offers a retry instead of empty indicators after a data failure", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
    render(<LameziaCiclabile />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Riprova");
  });
});
