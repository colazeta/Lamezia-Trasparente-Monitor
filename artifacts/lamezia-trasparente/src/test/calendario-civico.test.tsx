import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import axe from "axe-core";
import { geoEntity } from "../../../../lib/civic-atlas/src/geography";
import { territoryDestinations } from "@/lib/territoryDestinations";
import AccaddeOggi from "@/components/calendar/AccaddeOggi";
import { CalendarioCivico } from "@/pages/CalendarioCivico";
import {
  calendar,
  calendarPath,
  dailyReading,
  dayInRome,
  days,
  filterMemories,
  onDay,
  placeProfile,
  readingFor,
  storiesInLocality,
  storyPath,
} from "@/lib/civicCalendar";
import {
  buildCalendarGraph,
  graphExport,
  samePlace,
} from "@/lib/calendarGraph";
import {
  getOutgoingRelations,
  makeCivicNodeId,
  makeInverseEdge,
} from "@/lib/civicGraph";
import { searchCivicIndex } from "@/lib/civicSearchIndex";
import places from "@/data/atlas-places.json";
import streets from "@/data/atlas-streets.json";

const episode = (id: string) => calendar.episodes.find((e) => e.id === id)!;
const snow = episode("neve-a-sambiase");
const openPage = (query: string) => {
  window.history.replaceState(null, "", calendarPath + query);
  return render(<CalendarioCivico />);
};

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

describe("Calendario civico lametino", () => {
  it("passes the documented offline calendar validation", () => {
    const validator = resolve(process.cwd(), "../../scripts/calendario-civico.mjs");
    const summary = JSON.parse(
      execFileSync(process.execPath, [validator], { encoding: "utf8" }),
    );
    expect(summary.episodes).toBe(calendar.episodes.length);
    expect(summary.covered + summary.missing).toBe(days.length);
  });
  it("uses 366 distinct month/day keys, including leap day in ordinary years", () => {
    expect(new Set(days).size).toBe(366);
    expect(days.slice(58, 61)).toEqual(["02-28", "02-29", "03-01"]);
    expect(onDay("02-29")).toContain(episode("giorno-che-non-ce"));
    expect(readingFor(new URLSearchParams("giorno=02-31"), "03-08").day).toBe(
      "03-08",
    );
    expect(
      readingFor(
        new URLSearchParams("giorno=03-08&storia=porta-santa"),
        "03-08",
      ).day,
    ).toBe("12-13");
  });
  it("resolves Italian civil time in winter, summer and across the new year", () => {
    expect(dayInRome(new Date("2026-12-12T23:15Z"))).toBe("12-13");
    expect(dayInRome(new Date("2026-06-02T22:15Z"))).toBe("06-03");
    expect(dayInRome(new Date("2026-12-31T23:01Z"))).toBe("01-01");
  });
  it("rolls the open home page forward at local midnight", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-07T22:59:59Z"));
    render(<AccaddeOggi />);
    const card = screen.getByRole("link");
    expect(card.textContent).toContain(dailyReading("03-07").reading.title);
    act(() => vi.advanceTimersByTime(1100));
    expect(card.textContent).toContain("Accadde oggi");
    expect(card.textContent).toContain(dailyReading("03-08").reading.title);
  });
  it("does not promote a suggested story into a false anniversary", () => {
    for (const day of days) {
      const { reading, events } = dailyReading(day);
      expect(readingFor(new URLSearchParams(), day).reading).toBe(reading);
      expect(reading.day === day).toBe(events.length > 0);
    }
    const empty = days.find((day) => !onDay(day).length);
    if (empty) {
      const { container } = openPage("?giorno=" + empty);
      expect(container.querySelector(".memory-kicker")?.textContent).toBe(
        "Dall’album",
      );
      expect(container.querySelector(".memory-notice")?.textContent).toContain(
        "non ha ancora",
      );
    }
  });
  it("keeps all geographies resolvable and the historical and civic indices in sync", () => {
    for (const [key, place] of Object.entries(calendar.places)) {
      if (place.locality)
        expect(Object.hasOwn(places.places, place.locality), key).toBe(true);
      if (place.street)
        expect(
          streets.streets.some((s) => s.name === place.street),
          key,
        ).toBe(true);
      for (const area of place.areas)
        expect(calendar.areas[area], key).toBeTruthy();
    }
    expect(searchCivicIndex("neve Sambiase")).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: "memoria", href: storyPath(snow) }),
      ]),
    );
    expect(storiesInLocality("07916010008")).toContain(snow);
    expect(
      filterMemories(
        new URLSearchParams("localita=07916010008&tema=natura&q=neve"),
      ),
    ).toContain(snow);
    const pre = filterMemories(new URLSearchParams("epoca=prima"));
    expect(pre).toContain(episode("fichi-india"));
    expect(pre.every((e) => e.year !== null && e.year < 1968)).toBe(true);
    expect(filterMemories(new URLSearchParams("epoca=tradizione"))).toContain(
      episode("santa-lucia"),
    );
  });
  it("connects the same registered sites in both directions without new administrative records", () => {
    for (const e of calendar.episodes) {
      const place = calendar.places[e.place];
      for (const id of place.atlasIds ?? []) {
        const destination = geoEntity(id);
        expect(destination, id).toBeDefined();
        const href = territoryDestinations(destination!).find(
          (l) => l.label === "Calendario civico",
        )?.href;
        expect(href, id).toBeTruthy();
        expect(
          filterMemories(new URL(href!, "https://example.test").searchParams),
        ).toContain(e);
      }
    }
    const stadium = calendar.places.stadio;
    expect(placeProfile(stadium)).toBe(
      "/temi?luogo=edificio%3Astadio-dippolito",
    );
    expect(
      filterMemories(new URLSearchParams("sito=edificio%3Astadio-dippolito")),
    ).not.toContain(snow);
  });
  it("exports a valid graph, bidirectional place, topic and source links", () => {
    const { graph, issues } = buildCalendarGraph();
    expect(issues).toEqual([]);
    expect(JSON.parse(graphExport()).graph).toEqual(graph);
    for (const e of calendar.episodes) {
      const edges = getOutgoingRelations(
        graph,
        makeCivicNodeId("memory", e.id),
      );
      expect(edges.map((a) => a.type)).toEqual(
        expect.arrayContaining([
          "memory_at_place",
          "memory_on_topic",
          "memory_from_source",
        ]),
      );
      expect(edges.filter((a) => a.type === "memory_from_source")).toHaveLength(
        e.evidence.sources.length,
      );
      for (const edge of edges) {
        const inverse = makeInverseEdge(edge);
        expect(
          getOutgoingRelations(graph, edge.targetId).some(
            (a) => a.targetId === edge.sourceId && a.type === inverse.type,
          ),
        ).toBe(true);
      }
    }
    expect(samePlace(episode("parco"))).toContain(episode("albero"));
    expect(samePlace(episode("albero"))).toContain(episode("parco"));
  });
  it("switches between a tradition and a dated account with its own deep link", () => {
    openPage("?giorno=12-13&storia=santa-lucia");
    fireEvent.click(
      screen.getByRole("button", { name: /^13 dicembre 2015 · Corso/ }),
    );
    expect(screen.getByRole("article").getAttribute("aria-labelledby")).toBe(
      "story-title",
    );
    expect(
      screen.getByRole("heading", { name: episode("porta-santa").title }),
    ).toBeTruthy();
    expect(window.location.search).toContain("storia=porta-santa");
    expect(screen.getByText("Foto di contesto")).toBeTruthy();
  });
  it("opens an accessible photo story and links to the atlas and original evidence", async () => {
    const { container } = openPage("?storia=neve-a-sambiase");
    expect(screen.getByText("Foto del giorno")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Foto successiva" }));
    expect(screen.getByAltText(calendar.photos.snow.caption)).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: /Corso Vittorio Emanuele/ })
        .getAttribute("href"),
    ).toContain("localita=07916010008");
    fireEvent.click(screen.getByText("Fonti e testimonianze"));
    expect(container.querySelectorAll(".memory-evidence li a")).toHaveLength(
      snow.evidence.sources.length,
    );
    const result = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(
      result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    ).toEqual([]);
  }, 15000);
  it("recovers from an empty search and keeps leap day navigable", () => {
    openPage("?q=zzznointrovabile");
    fireEvent.click(
      screen.getByRole("button", { name: "Rivedi tutte le storie" }),
    );
    fireEvent.click(screen.getByRole("button", { name: /^febbraio ·/ }));
    fireEvent.click(screen.getByRole("button", { name: /^29 febbraio ·/ }));
    expect(window.location.search).toContain("giorno=02-29");
    expect(
      screen.getByRole("heading", { name: episode("giorno-che-non-ce").title }),
    ).toBeTruthy();
  });
});
