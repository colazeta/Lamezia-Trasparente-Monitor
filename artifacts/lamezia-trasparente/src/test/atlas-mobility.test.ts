import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useMobilityLayers } from "@/components/atlas/MobilityLayers";
import { mobilityLines } from "@/components/atlas/mobilityLines";
import { atlasViewHref, readAtlasView } from "@/lib/spatial/atlasView";

const snapshot = (name: string) =>
  JSON.parse(readFileSync(resolve("public/ciclabilita", name), "utf8"));
const bikes = snapshot("rete.geojson");
const roads = snapshot("confronto.json");

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Mobilità sulla mappa territoriale", () => {
  it("uses only counted cycleways and road segments with injuries, in Leaflet order", () => {
    const paths = mobilityLines("piste", bikes);
    expect(paths).toHaveLength(20);
    expect(paths[0][0]).toEqual(
      [...bikes.features[0].geometry.coordinates[0]].reverse(),
    );
    const segments = mobilityLines("incidenti", roads);
    expect(segments).toContainEqual(roads.segments[0].lines[0]);
    expect(segments).not.toContainEqual(roads.segments[1].lines[0]);
    expect(() =>
      mobilityLines("incidenti", {
        segments: [
          {
            counts: [[1], [0], [0]],
            lines: [
              [
                [16.3, 38.9],
                [16.4, 39],
              ],
            ],
          },
        ],
      }),
    ).toThrow();
    expect(() =>
      mobilityLines("incidenti", {
        segments: [{ counts: [[2]], lines: roads.segments[0].lines }],
      }),
    ).toThrow();
  });

  it("round-trips the camera, selected locality and known overlays independently of the basemap", () => {
    const view = readAtlasView(
      "?mobilita=incidenti,piste,unknown,piste&localita=07916010008&vistaMappa=38.95735,16.30563,12.5&indicatore=residenti-2021",
    );
    expect(view.mobility).toEqual(["piste", "incidenti"]);
    expect(
      readAtlasView(
        new URL(atlasViewHref(view, null), "https://example.test").search,
      ),
    ).toEqual(view);
    expect(readAtlasView("?layers=cycleways").mobility).toEqual([]);
  });

  it("keeps a late response hidden, then reuses it without a second request", async () => {
    let finish!: (value: Response) => void;
    const pending = new Promise<Response>((resolve) => {
      finish = resolve;
    });
    const fetch = vi.fn(() => pending);
    vi.stubGlobal("fetch", fetch);
    const { result } = renderHook(() => useMobilityLayers([]));
    expect(fetch).not.toHaveBeenCalled();
    act(() => result.current.piste.toggle(true));
    act(() => result.current.piste.toggle(false));
    await act(async () => finish(Response.json(bikes)));
    expect(result.current.piste.lines).toBeNull();
    act(() => result.current.piste.toggle(true));
    await waitFor(() => expect(result.current.piste.lines).toHaveLength(20));
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("can retry a failed layer without losing its neighbour", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json(bikes))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json(roads));
    vi.stubGlobal("fetch", fetch);
    const { result } = renderHook(() =>
      useMobilityLayers(["piste", "incidenti"]),
    );
    await waitFor(() => expect(result.current.incidenti.failed).toBe(true));
    const lines = result.current.piste.lines;
    expect(lines).toHaveLength(20);
    act(() => result.current.incidenti.toggle(true));
    await waitFor(() =>
      expect(result.current.incidenti.lines?.length).toBeGreaterThan(0),
    );
    expect(result.current.piste.lines).toBe(lines);
    expect(fetch).toHaveBeenCalledTimes(3);
  });
});
