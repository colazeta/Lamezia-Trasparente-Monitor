import { afterEach, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { defaultFilter } from "cmdk";
import { searchSections } from "@/components/search/sectionSearch";
import calendar from "@/data/calendario.json";
import { stories } from "@/data/leggende";
import {
  periodOfWord,
  periods,
  traceHref,
  traces,
  tracesIn,
  tracesLinkedTo,
} from "@/data/tracce";
import {
  placeHref,
  placeIds,
  places,
  placesOnAtlas,
  type HistoricPlace,
} from "@/data/tracceLuoghi";
import { chronology, dateOf, dates, kindOf, kinds, spans, summaries } from "@/data/tracceTempo";
import { entries } from "@/data/vocabolario";
import { Leggende } from "@/pages/Leggende";
import { buildHistoryGraph } from "@/lib/historyGraph";
import { Tracce } from "@/pages/Tracce";
import { geoEntity } from "../../../../lib/civic-atlas/src/geography";

afterEach(() => {
  cleanup();
  history.replaceState(null, "", "/");
});

it("parte dal più antico e segue gli anni", () => {
  render(<Tracce />);
  expect(chronology).toHaveLength(periods.length);
  expect(chronology[0].id).toBe("origini");
  expect(chronology.at(-1)?.id).toBe("novecento");
  expect(
    screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent),
  ).toEqual(chronology.map((p) => p.name));
  for (const [i, period] of chronology.entries()) {
    const [from, to] = spans[period.id];
    expect(from, period.id).toBeLessThan(to);
    if (i) expect(from, period.id).toBeGreaterThanOrEqual(spans[chronology[i - 1].id][0]);
    expect(summaries[period.id].trim(), period.id).not.toBe("");
    const order = period.sights.map((s) => dates[s.id][0]);
    expect(order, period.id).toEqual([...order].sort((a, b) => a - b));
  }
});

it("dà una data leggibile e un tipo a ogni traccia", () => {
  expect(new Set(Object.keys(dates))).toEqual(new Set(traces.map((t) => t.sight.id)));
  render(<Tracce />);
  for (const { sight } of traces) {
    expect(dateOf(sight).trim(), sight.id).not.toBe("");
    expect(Object.hasOwn(kinds, kindOf(sight)), sight.id).toBe(true);
    const summary = document.getElementById(sight.id)!.querySelector("summary")!;
    expect(summary.querySelector("small")?.textContent).toBe(dateOf(sight));
    expect(summary.querySelector("strong")?.textContent).toBe(sight.title);
  }
});

it("porta dalla scala degli anni a ogni periodo", () => {
  render(<Tracce />);
  const index = screen.getByRole("navigation", { name: "Periodi" });
  for (const p of periods) {
    expect(index.querySelector(`a[href="#${p.id}"] strong`)?.textContent).toBe(p.name);
    expect(index.querySelector(`a[href="#${p.id}"] small`)?.textContent).toBe(p.years);
    expect(document.getElementById(p.id)?.tagName).toBe("SECTION");
  }
});

it("dà un’ancora univoca a ogni periodo e a ogni traccia", () => {
  const ids = [...periods.map((p) => p.id), ...traces.map((t) => t.sight.id)];
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  render(<Tracce />);
  for (const { sight } of traces)
    expect(document.getElementById(sight.id)?.tagName).toBe("DETAILS");
});

it("apre la traccia indicata dall’indirizzo", () => {
  history.replaceState(null, "", traceHref("enrico"));
  render(<Tracce />);
  expect((document.getElementById("enrico") as HTMLDetailsElement).open).toBe(true);
  expect(document.querySelectorAll("details[open]")).toHaveLength(1);
});

it("cerca fra titoli, testi, date e luoghi, e mostra solo le epoche trovate", () => {
  render(<Tracce />);
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "BRÉBION" } });
  fireEvent.change(search, { target: { value: "castello di nicastro" } });
  const shown = Array.from(document.querySelectorAll(".tr-voce"), (el) => el.id);
  expect(shown.length).toBeGreaterThan(0);
  expect(shown.length).toBeLessThan(traces.length);
  for (const sight of tracesIn("castello")) expect(shown).toContain(sight.id);
  expect(screen.queryByRole("navigation", { name: "Periodi" })).toBeNull();
  fireEvent.change(search, { target: { value: "zzzz" } });
  expect(screen.getByRole("status").textContent).toBe("Nessuna traccia trovata");
  fireEvent.change(search, { target: { value: "" } });
  expect(document.querySelectorAll("section.tr-period")).toHaveLength(periods.length);
});

it("apre il confronto anche quando la ricerca non lo comprende", () => {
  history.replaceState(null, "", "/tracce/?q=mastio");
  render(<Tracce />);
  const link = screen.getAllByRole("link", { name: /^Confronta con/ })[0];
  const id = link.getAttribute("href")!.split("#")[1];
  expect(document.getElementById(id)).toBeNull();
  fireEvent.click(link);
  expect(location.search).toBe("");
  expect((document.getElementById(id) as HTMLDetailsElement).open).toBe(true);
});

it("porta i vecchi indirizzi di Lamezia nel tempo alla linea del tempo", () => {
  history.replaceState(null, "", "/tracce/?vista=tempo&epoca=romani");
  render(<Tracce />);
  expect(screen.getByRole("navigation", { name: "Periodi" })).toBeTruthy();
});

it("collega ogni parola alla voce del Vocabolario", () => {
  const words = new Map(entries.map((e) => [e.id, e]));
  render(<Tracce />);
  for (const period of periods)
    for (const word of period.words) {
      expect(words.get(word.voce)?.lemma).toBe(word.lemma);
      expect(words.get(word.voce)?.italian).toBe(word.italian);
      expect(periodOfWord(word.voce)).toBe(period);
      expect(
        document.querySelector(`a[href="/vocabolario/?voce=${word.voce}"]`),
      ).toBeTruthy();
    }
});

it("rimanda a pagine esistenti delle altre sezioni", () => {
  const known: Record<string, Set<string>> = {
    "/leggende/": new Set(stories.map((s) => s.id)),
    "/calendario-civico/": new Set(calendar.episodes.map((e) => e.id)),
    "/vocabolario/": new Set(entries.map((e) => e.id)),
  };
  const links = [
    ...traces.flatMap((t) => t.sight.related ?? []),
    ...placeIds.flatMap((id) => (places[id] as HistoricPlace).related ?? []),
  ];
  expect(new Set(links.map((l) => l.kind)).size).toBe(4);
  for (const { href } of links) {
    const url = new URL(href, "https://example.org");
    const [[key, value]] = [...url.searchParams];
    if (url.pathname === "/temi/") {
      expect(key).toBe("luogo");
      expect(geoEntity(value), href).toBeTruthy();
    } else {
      expect(key).toBe(url.pathname === "/vocabolario/" ? "voce" : "storia");
      expect(known[url.pathname]?.has(value), href).toBe(true);
    }
  }
});

it("torna dal racconto alla traccia", () => {
  history.replaceState(null, "", "/leggende/?storia=ingrid");
  render(<Leggende />);
  const [{ sight }] = tracesLinkedTo("/leggende/?storia=ingrid");
  expect(
    screen
      .getByRole("link", { name: new RegExp(sight.title) })
      .getAttribute("href"),
  ).toBe(traceHref(sight.id));
});

it("distingue Vetere dal centro ferroviario e lascia aperta la sede della chiesa di San Michele", () => {
  const ids = (place: "san-giovanni" | "eufemia-nuova") =>
    tracesIn(place).map((t) => t.id);
  expect(ids("san-giovanni")).toContain("pastelli-malta");
  expect(ids("san-giovanni")).not.toContain("lapide-eufemia");
  expect(ids("eufemia-nuova")).toContain("lapide-eufemia");
  const [miceli] = tracesLinkedTo("/vocabolario/?voce=santu-miceli");
  expect(miceli.sight.id).toBe("contrada-miceli");
  expect(miceli.sight.place).toBeUndefined();
});

it("georeferenzia ogni luogo e ne dichiara la precisione", () => {
  for (const id of placeIds) {
    const place: HistoricPlace = places[id];
    const [lat, lon] = place.at;
    expect(lat > 38.8 && lat < 39.05 && lon > 16.1 && lon < 16.45, id).toBe(
      true,
    );
    // Without an OpenStreetMap object the position can only orient.
    if (place.osm) expect(place.osm).toMatch(/^(node|way)\/\d+$/);
    else expect(place.approximate, id).toBe(true);
    if (place.atlas) {
      expect(geoEntity(place.atlas), place.atlas).toBeTruthy();
      expect(placesOnAtlas(place.atlas)).toContain(id);
    }
    if (place.within) {
      expect(geoEntity(place.within), place.within).toBeTruthy();
      expect(placesOnAtlas(place.within)).toContain(id);
    }
    expect(tracesIn(id).length, id).toBeGreaterThan(0);
  }
  const objects = placeIds.flatMap(
    (id) => (places[id] as HistoricPlace).osm ?? [],
  );
  expect(new Set(objects).size).toBe(objects.length);
  expect(placesOnAtlas(null)).toEqual([]);
});

it("legge un luogo dalla traccia più antica e porta all’Atlante", async () => {
  history.replaceState(null, "", placeHref("castello"));
  render(<Tracce />);
  const card = await screen.findByRole("region", { name: places.castello.name });
  const rows = within(card).getAllByRole("listitem");
  expect(rows).toHaveLength(tracesIn("castello").length);
  const order = chronology.map((p) => p.name);
  const found = rows.map((li) =>
    order.indexOf(li.querySelector("small span")?.textContent ?? ""),
  );
  expect(found).not.toContain(-1);
  expect(found).toEqual([...found].sort((a, b) => a - b));
  const links = within(card)
    .getAllByRole("link")
    .map((a) => a.getAttribute("href"));
  for (const href of [
    traceHref("enrico"),
    "/leggende/?storia=ingrid",
    "/atlante-territoriale/?luogo=edificio%3Acastello-normanno-svevo",
  ])
    expect(links).toContain(href);
});

it("elenca i luoghi e filtra per epoca e per tipo", async () => {
  history.replaceState(null, "", "/tracce/?vista=luoghi");
  render(<Tracce />);
  const listed = () =>
    within(screen.getByRole("region", { name: "I luoghi" }))
      .getAllByRole("link")
      .map((a) => a.querySelector("strong")?.textContent);
  const epoch = await screen.findByRole("combobox", { name: "Epoca" });
  expect(listed()).toHaveLength(placeIds.length);
  fireEvent.change(epoch, { target: { value: "brettii" } });
  expect(location.search).toBe("?vista=luoghi&epoca=brettii");
  expect(new Set(listed())).toEqual(new Set([places.terina.name, "San Sidero"]));
  fireEvent.click(screen.getByRole("link", { name: /^San Sidero/ }));
  expect(screen.getByRole("region", { name: "San Sidero" })).toBeTruthy();
  fireEvent.click(screen.getByRole("link", { name: "Chiudi la scheda" }));
  expect(screen.queryByRole("region", { name: "San Sidero" })).toBeNull();
  expect(location.search).toBe("?vista=luoghi&epoca=brettii");
  fireEvent.change(epoch, { target: { value: "" } });
  fireEvent.click(screen.getByRole("button", { name: kinds.reperto }));
  expect(location.search).toBe("?vista=luoghi&tipo=reperto");
  expect(listed().length).toBeGreaterThan(0);
  expect(listed().length).toBeLessThan(placeIds.length);
});

it("rende raggiungibile almeno una fonte per ogni traccia", () => {
  render(<Tracce />);
  for (const { sight } of traces) {
    expect(sight.sources.length).toBeGreaterThan(0);
    const card = document.getElementById(sight.id)!;
    for (const source of sight.sources) {
      expect(new URL(source.url).protocol).toBe("https:");
      // Compare literal hrefs. Interpolating percent-encoded URLs into a CSS
      // selector in jsdom misses valid links such as the Brébion study.
      const matches = Array.from(card.querySelectorAll("a[href]")).filter(
        (link) => link.getAttribute("href") === source.url,
      );
      expect(matches, sight.id).toHaveLength(1);
      expect(matches[0].textContent, sight.id).toContain(source.label);
    }
  }
});

it("dichiara i limiti della raccolta", () => {
  render(<Tracce />);
  expect(screen.getByText(/Raccolta parziale/)).toBeTruthy();
});

it("non compare nelle ricerche civiche per coincidenze di lettere", () => {
  const item = searchSections.find((s) => s.href === "/tracce")!;
  const value = `${item.label} ${item.keywords ?? ""} ${item.group}`;
  for (const query of ["Scordovillo", "Aeroporto", "Microforesta"])
    expect(defaultFilter(value, query)).toBe(0);
  for (const query of ["normanni", "monumenti"])
    expect(defaultFilter(value, query)).toBeGreaterThan(0);
});

it("il grafo scaricabile di Tracce comprende tutte le epoche anche dopo gli aggiornamenti", () => {
  const result = buildHistoryGraph();
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(result.graph.nodes.filter((node) => node.type === "topic")).toHaveLength(periods.length);
  for (const type of ["memory_on_topic", "memory_at_place", "memory_from_source"]) {
    expect(result.graph.edges.some((edge) => edge.type === type)).toBe(true);
  }
});

it("permette il ritorno anche su una scheda fuori dal percorso medievale", () => {
  render(<Tracce />);
  for (const [from, to] of [
    ["nicastro-rupe", "mastio"],
    ["mastio", "nicastro-rupe"],
    ["sambiase-comune", "san-biagio"],
    ["san-biagio", "sambiase-comune"],
  ]) {
    const card = document.getElementById(from)!;
    expect(card.querySelector('a[href="#' + to + '"]')?.textContent).toContain(
      "Confronta",
    );
  }
});
