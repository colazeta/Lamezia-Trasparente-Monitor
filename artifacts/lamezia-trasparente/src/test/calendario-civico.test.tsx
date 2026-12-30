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
  archivedStory,
  calendar,
  memoryResources,
  calendarPath,
  dailyReading,
  dayInRome,
  days,
  filterMemories,
  onDay,
  placeProfile,
  readingFor,
  storiesInLocality,
  storiesInZone,
  storyPath,
} from "@/lib/civicCalendar";
import { buildCalendarGraph, graphExport } from "@/lib/calendarGraph";
import {
  getOutgoingRelations,
  makeCivicNodeId,
  makeInverseEdge,
} from "@/lib/civicGraph";
import { CIVIC_SEARCH_INDEX, searchCivicIndex } from "@/lib/civicSearchIndex";
import records from "@/data/calendario.json";
import places from "@/data/atlas-places.json";
import streets from "@/data/atlas-streets.json";

const episode = (id: string) => calendar.episodes.find((e) => e.id === id)!;
const snow = archivedStory("neve-a-sambiase")!;
const union = episode("tre-comuni");
const quake = episode("terremoto");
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
    const validator = resolve(
      process.cwd(),
      "../../scripts/calendario-civico.mjs",
    );
    const summary = JSON.parse(
      execFileSync(process.execPath, [validator], { encoding: "utf8" }),
    );
    expect(summary.episodes).toBe(calendar.episodes.length);
    expect(summary.archived + summary.episodes).toBe(records.episodes.length);
    expect(summary.photos).toBe(Object.keys(calendar.photos).length);
    expect(summary.sources).toBe(Object.keys(calendar.sources).length);
    expect(summary.covered).toBe(
      new Set(calendar.episodes.map((e) => e.day)).size,
    );
    expect(summary.covered + summary.missing).toBe(days.length);
  });
  it("uses 366 distinct month/day keys, including leap day in ordinary years", () => {
    expect(new Set(days).size).toBe(366);
    expect(days.slice(58, 61)).toEqual(["02-28", "02-29", "03-01"]);
    expect(onDay("02-29").map((e) => e.id)).not.toContain("giorno-che-non-ce");
    expect(readingFor(new URLSearchParams("giorno=02-31"), "03-08").day).toBe(
      "03-08",
    );
    expect(
      readingFor(new URLSearchParams("giorno=03-08&storia=tre-comuni"), "03-08")
        .day,
    ).toBe("01-04");
  });
  it("resolves Italian civil time in winter, summer and across the new year", () => {
    expect(dayInRome(new Date("2026-12-12T23:15Z"))).toBe("12-13");
    expect(dayInRome(new Date("2026-06-02T22:15Z"))).toBe("06-03");
    expect(dayInRome(new Date("2026-12-31T23:01Z"))).toBe("01-01");
  });
  it("rolls the open home page forward at local midnight", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-03T22:59:59Z"));
    render(<AccaddeOggi />);
    expect(screen.getByRole("link").getAttribute("href")).toBe(calendarPath);
    expect(screen.queryByText(/Accadde oggi/)).toBeNull();
    act(() => vi.advanceTimersByTime(1100));
    const card = screen.getByRole("link");
    expect(card.textContent).toContain("Accadde oggi");
    expect(card.textContent).toContain(union.title);
    expect(card.getAttribute("href")).toBe(storyPath(union));
    vi.setSystemTime(new Date("2026-01-04T23:00:00Z"));
    act(() => {
      window.dispatchEvent(new Event("pageshow"));
    });
    expect(screen.queryByText(/Accadde oggi/)).toBeNull();
    expect(screen.queryByText(union.title)).toBeNull();
  });
  it("never substitutes a story from another date or promotes an unreviewed item", () => {
    const historicalIds = records.episodes
      .filter(
        (e) =>
          e.year &&
          "historicalSignificance" in e &&
          e.historicalSignificance?.trim(),
      )
      .map((e) => e.id);
    expect(calendar.episodes.map((e) => e.id)).toEqual(historicalIds);
    expect(historicalIds).toEqual(
      expect.arrayContaining([
        "tre-comuni",
        "abbazia",
        "santa-eufemia",
        "primo-aereo",
        "trame",
        "titolo-citta",
        "terremoto",
        "piana",
      ]),
    );
    for (const id of [
      "visone",
      "brindisi",
      "santa-lucia",
      "christmas-carols-santeufemia-2026",
      "bella",
      "neve-a-sambiase",
      "piano-spiaggia-2014",
    ]) {
      expect(archivedStory(id)?.id).toBe(id);
      expect(historicalIds).not.toContain(id);
    }
    for (const day of days) {
      const reading = dailyReading(day);
      expect(readingFor(new URLSearchParams(), day).reading).toBe(reading);
      expect(reading).toBe(onDay(day)[0]);
      if (reading) expect(reading.day).toBe(day);
    }
    expect(onDay("09-08")).toContain(quake);
    expect(onDay("09-08").map((e) => e.id)).not.toContain("bella");
  });
  it("leaves an empty day blank even when the day has several archive entries", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-13T10:00:00Z"));
    const { container } = openPage("");
    expect(screen.queryByRole("article")).toBeNull();
    expect(container.querySelector(".memory-notice")?.textContent).toContain(
      "13 dicembre",
    );
    expect(container.querySelector(".memory-kicker")).toBeNull();
    expect(screen.queryByText(archivedStory("porta-santa")!.title)).toBeNull();
    const next = readingFor(new URLSearchParams(), "12-13").next;
    fireEvent.click(screen.getByRole("button", { name: /^La prossima/ }));
    expect(screen.getByRole("heading", { name: next.title })).toBeTruthy();
    expect(screen.getByText("In questo giorno")).toBeTruthy();
  });
  it("keeps all geographies resolvable and the historical and civic indices in sync", () => {
    for (const [key, place] of Object.entries(memoryResources.places)) {
      if (place.locality)
        expect(Object.hasOwn(places.places, place.locality), key).toBe(true);
      if (place.street)
        expect(
          streets.streets.some((s) => s.name === place.street),
          key,
        ).toBe(true);
      for (const area of place.areas)
        expect(memoryResources.areas[area], key).toBeTruthy();
    }
    expect(searchCivicIndex("terremoto Sambiase")).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: "memoria", href: storyPath(quake) }),
      ]),
    );
    expect(storiesInLocality("07916010008")).toContain(quake);
    expect(storiesInLocality("07916010008")).not.toContain(snow);
    expect(
      CIVIC_SEARCH_INDEX.filter((item) => item.kind === "memoria").map(
        (item) => item.href,
      ),
    ).toEqual(calendar.episodes.map(storyPath));
    expect(
      filterMemories(
        new URLSearchParams("localita=07916010008&tema=natura&q=terremoto"),
      ),
    ).toContain(quake);
    // Il centro storico di Nicastro ha le sue storie, Nicastro intera non è una zona.
    expect(storiesInZone("nicastro-centro-storico").length).toBeGreaterThan(0);
    expect(filterMemories(new URLSearchParams("zona=nicastro-centro-storico"))).toEqual(
      storiesInZone("nicastro-centro-storico"),
    );
    const pre = filterMemories(new URLSearchParams("epoca=prima"));
    expect(pre).toContain(episode("abbazia"));
    expect(pre.every((e) => e.year !== null && e.year < 1968)).toBe(true);
    expect(filterMemories(new URLSearchParams("epoca=tradizione"))).toEqual([]);
    expect(filterMemories(new URLSearchParams("q=neve"))).not.toContain(snow);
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
    const stadium = memoryResources.places.stadio;
    expect(placeProfile(stadium)).toBe(
      "/temi?luogo=edificio%3Astadio-dippolito",
    );
    expect(
      filterMemories(new URLSearchParams("sito=edificio%3Astadio-dippolito")),
    ).toEqual([]);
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
    const exported = JSON.parse(graphExport());
    expect(exported.episodes).toEqual(calendar.episodes);
    expect(exported.places.stadio).toBeUndefined();
    expect(exported.sources.brindisi).toBeUndefined();
    expect(exported.photos.snow).toBeUndefined();
    expect(exported.episodes.map((e: { id: string }) => e.id)).not.toContain(
      "neve-a-sambiase",
    );
  });
  it("says why each date is remembered and pages through the year in order", () => {
    openPage("?giorno=01-04&storia=tre-comuni");
    expect(screen.getByRole("article").getAttribute("aria-labelledby")).toBe(
      "story-title",
    );
    expect(
      screen.getByText("Perché lo ricordiamo").parentElement?.textContent,
    ).toContain(union.historicalSignificance);
    for (const event of [...calendar.episodes.slice(1), calendar.episodes[0]]) {
      fireEvent.click(screen.getByRole("button", { name: /^Dopo/ }));
      expect(new URLSearchParams(window.location.search).get("storia")).toBe(event.id);
      expect(screen.getByRole("heading", { level: 2, name: event.title })).toBeTruthy();
    }
    fireEvent.click(screen.getByRole("button", { name: /^Prima/ }));
    expect(new URLSearchParams(window.location.search).get("storia")).toBe(
      calendar.episodes.at(-1)!.id,
    );
  });
  it("lists every date once, month by month", () => {
    openPage("");
    const year = screen.getByRole("region", { name: "Tutto l’anno" });
    const links = Array.from(year.querySelectorAll("li a"), (a) => a.getAttribute("href"));
    expect(links).toEqual(calendar.episodes.map(storyPath));
    const months = Array.from(
      screen.getByRole("navigation", { name: "Mesi" }).querySelectorAll("a"),
      (a) => a.getAttribute("href")!.slice(1),
    );
    expect(months.length).toBeGreaterThan(9);
    for (const id of months) expect(document.getElementById(id)?.tagName).toBe("SECTION");
  });
  it("shows a date without a photograph instead of an unrelated picture", () => {
    const plain = calendar.episodes.filter((e) => !e.photos.length);
    expect(plain.length).toBeGreaterThan(0);
    for (const event of plain) {
      openPage("?storia=" + event.id);
      const card = screen.getByRole("article");
      expect(card.querySelector("img")).toBeNull();
      expect(card.textContent).toContain(event.story);
      cleanup();
    }
  });
  it("keeps an archived permalink distinct even on a selected anniversary", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-09-08T10:30:00Z"));
    openPage("?giorno=09-08&storia=bella");
    expect(
      screen.getByRole("heading", { name: archivedStory("bella")!.title }),
    ).toBeTruthy();
    expect(screen.getByText("Scheda d’archivio")).toBeTruthy();
    expect(screen.queryByText("Accadde oggi")).toBeNull();
    expect(screen.queryByText(quake.title)).toBeNull();
    fireEvent.click(screen.getByRole("link", { name: "Calendario civico" }));
    expect(screen.getByText("Accadde oggi")).toBeTruthy();
    expect(screen.getByRole("heading", { name: quake.title })).toBeTruthy();
  });
  it("opens an accessible photo story and links to the atlas and original evidence", async () => {
    const { container } = openPage("?storia=neve-a-sambiase");
    expect(screen.getByText("Foto del giorno")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Foto successiva" }));
    expect(
      screen.getByAltText(memoryResources.photos.snow.caption),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: /Corso Vittorio Emanuele/ })
        .getAttribute("href"),
    ).toContain("/atlante-territoriale");
    fireEvent.click(screen.getByText("Fonti"));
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
  it("keeps the historical reader and unfilled dates accessible", async () => {
    for (const query of ["?giorno=04-08&storia=santa-eufemia", "?giorno=12-18"]) {
      const { container } = openPage(query);
      const result = await axe.run(container, {
        rules: { "color-contrast": { enabled: false } },
      });
      expect(
        result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      ).toEqual([]);
      cleanup();
    }
  }, 20000);
  it("finds a person and starts again from an empty search", () => {
    openPage("");
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "costabile" } });
    const found = filterMemories(new URLSearchParams("q=costabile"));
    expect(found.map((e) => e.id)).toContain("costabile");
    const year = screen.getByRole("region", { name: "Tutto l’anno" });
    expect(
      Array.from(year.querySelectorAll("li a"), (a) => a.getAttribute("href")),
    ).toEqual(found.map(storyPath));
    fireEvent.change(search, { target: { value: "zzznointrovabile" } });
    expect(screen.getByRole("heading", { name: "Nessuna data trovata" })).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: "Mostra tutto l’anno" })[0]);
    expect(window.location.search).toBe("");
  });
  it("keeps leap day readable without turning an archive entry into an anniversary", () => {
    openPage("?giorno=02-29");
    expect(document.querySelector(".memory-notice")?.textContent).toContain(
      "29 febbraio",
    );
    expect(
      screen.queryByRole("heading", {
        name: archivedStory("giorno-che-non-ce")!.title,
      }),
    ).toBeNull();
  });
});
