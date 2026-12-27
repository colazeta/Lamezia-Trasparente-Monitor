import { gunzipSync } from "node:zlib";
import {
  busPoints,
  checkedPoints,
  nightPoints,
} from "@/lib/spatial/atlasPoints";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cyclingSnapshots, fetchData } from "@/components/ciclabilita/model";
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
    expect(result.current.piste.data).toBeNull();
    act(() => result.current.piste.toggle(true));
    await waitFor(() => expect(result.current.piste.data).toHaveLength(20));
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
    const lines = result.current.piste.data;
    expect(lines).toHaveLength(20);
    act(() => result.current.incidenti.toggle(true));
    await waitFor(() =>
      expect(result.current.incidenti.data?.length).toBeGreaterThan(0),
    );
    expect(result.current.piste.data).toBe(lines);
    expect(fetch).toHaveBeenCalledTimes(3);
  });
});

describe("Fermate e verifiche notturne", () => {
  const network = JSON.parse(
    gunzipSync(readFileSync("public/data/mobilita/rete.json.gz")).toString(),
  );
  const priorities = JSON.parse(
    readFileSync("src/components/notte/tratti.json", "utf8"),
  );
  const stops = busPoints(network);
  const night = nightPoints(priorities);

  it("uses only identified OSM stops, without timetable or routing data", () => {
    expect(stops).toHaveLength(32);
    expect(stops.map((p) => p.id).sort()).toEqual(
      Object.keys(network.stops)
        .filter(
          (key) =>
            network.stops[key].quality === "fermata" &&
            network.stops[key].node !== null,
        )
        .sort(),
    );
    expect(stops[0]).toEqual({
      id: expect.any(String),
      name: expect.any(String),
      center: [expect.any(Number), expect.any(Number)],
    });
    expect(stops.find((p) => p.id === "nicotera")).toBeUndefined();
    expect(() =>
      busPoints({
        ...network,
        stops: { fs: { ...network.stops.fs, node: -1 } },
      }),
    ).toThrow();
  });

  it("requires the 30 ordered dossiers, valid coordinates and unique keys", () => {
    expect(night).toHaveLength(30);
    expect(night[0]).toEqual({
      id: "1",
      name: priorities[0].titolo,
      center: [priorities[0].centro_lat, priorities[0].centro_lon],
    });
    expect(() => nightPoints(priorities.slice(1))).toThrow();
    expect(() => checkedPoints("notte", night.slice(0, 29))).toThrow();
    expect(() => checkedPoints("fermate", [stops[0], stops[0]])).toThrow();
    expect(() =>
      checkedPoints("fermate", [{ ...stops[0], center: [16.28, 38.95] }]),
    ).toThrow();
    expect(() =>
      checkedPoints("fermate", [{ ...stops[0], id: "?fermata=fs" }]),
    ).toThrow();
  });

  it("opens compact layers on demand and keeps their selection in the link", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json(stops))
      .mockResolvedValueOnce(Response.json(night));
    vi.stubGlobal("fetch", fetch);
    const { result } = renderHook(() => useMobilityLayers([]));
    expect(fetch).not.toHaveBeenCalled();
    act(() => {
      result.current.fermate.toggle(true);
      result.current.notte.toggle(true);
    });
    await waitFor(() => expect(result.current.notte.data).toHaveLength(30));
    expect(result.current.fermate.data).toHaveLength(32);
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      "/data/mobilita/fermate-atlante.json",
      "/notte/priorita-atlante.json",
    ]);
    const url = atlasViewHref(
      { ...readAtlasView(""), mobility: result.current.active },
      null,
    );
    expect(
      readAtlasView(new URL(url, "https://example.test").search).mobility,
    ).toEqual(["fermate", "notte"]);
    act(() => result.current.notte.toggle(false));
    expect(result.current.notte.data).toBeNull();
    act(() => result.current.notte.toggle(true));
    expect(result.current.notte.data).toHaveLength(30);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

it("reuses validated overlays on the cycling page without filtering its original network", async () => {
  const saved = history.state,
    previous = location.href;
  const calls: string[] = [];
  vi.stubGlobal("fetch", async (url: string) => {
    const file = url.split("/").pop()!;
    calls.push(file);
    return new Response(
      readFileSync(resolve("public/ciclabilita", file), "utf8"),
    );
  });
  try {
    const { result, unmount } = renderHook(() =>
      useMobilityLayers(["piste", "incidenti"]),
    );
    await waitFor(() => expect(result.current.incidenti.data).not.toBeNull());
    expect(result.current.piste.data).toHaveLength(20);
    unmount();
    history.replaceState(
      {
        ltAtlas: { search: "?vista=1", carry: true, panel: false, focus: null },
      },
      "",
      "/lamezia-ciclabile",
    );
    const cycling = await fetchData(new AbortController().signal);
    expect(cycling.network).toEqual(bikes);
    expect(cycling.comparison).toEqual(roads);
    expect(calls.sort()).toEqual([
      "accesso.json",
      "confronto.json",
      "pendenze.json",
      "rete.geojson",
    ]);
  } finally {
    history.replaceState(saved, "", previous);
    cyclingSnapshots.piste.clear();
    cyclingSnapshots.incidenti.clear();
  }
});
