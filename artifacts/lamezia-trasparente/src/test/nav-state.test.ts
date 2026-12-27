import { describe, expect, it } from "vitest";
import { currentTab, findPlace } from "../components/layout/navState";

function place(path: string, search = "") {
  const found = findPlace(path, search);
  return found && [found.branch.slug, found.item?.href ?? null, found.exact];
}

describe("navigation state resolution", () => {
  it("marks the section and tells its page from its records", () => {
    expect(place("/contratti")).toEqual(["spesa", "/contratti", true]);
    expect(place("/contratti/42")).toEqual(["spesa", "/contratti", false]);
    expect(place("/organi")).toEqual(["chi-governa", "/organi", true]);
  });

  it("normalizes trailing slashes", () => {
    expect(place("/albo")).toEqual(["decisioni", "/albo/", true]);
    expect(place("/albo/")).toEqual(["decisioni", "/albo/", true]);
  });

  it("ignores query strings and fragments in a full address", () => {
    expect(place("/contratti/42?tab=fonti#documenti")).toEqual([
      "spesa",
      "/contratti",
      false,
    ]);
  });

  it("tells apart the maps that share one route", () => {
    const path = "/atlante-territoriale";
    expect(place(path)?.[1]).toBe(path);
    expect(place(path, "zona=B1&tema=casa")?.[1]).toBe(`${path}?tema=casa`);
    expect(place(path, "tema=incidenti")?.[1]).toBe(`${path}?tema=incidenti`);
    expect(place(path, "tema=altro")?.[1]).toBe(path);
  });

  it("follows old addresses to the section that replaced them", () => {
    expect(place("/bandi")).toEqual(["spesa", "/contratti", false]);
    expect(place("/performance/confronta")).toEqual([
      "osservatorio",
      "/performance",
      false,
    ]);
    expect(place("/monitoraggio/nuovo")).toEqual([
      "partecipa",
      "/segnalazioni",
      false,
    ]);
  });

  it("keeps the branch of the pages outside the menu without marking a section", () => {
    expect(place("/iscrizioni")).toEqual(["partecipa", null, false]);
    expect(place("/pareri")).toEqual(["decisioni", null, false]);
    expect(place("/legalita/trame-festival")).toEqual(["legalita", null, false]);
  });

  it("apre la guida e mantiene il vecchio collegamento alla timeline", () => {
    expect(place("/legalita")).toEqual(["legalita", "/legalita", true]);
    expect(place("/legalita/timeline")).toEqual(["legalita", "/legalita", false]);
  });

  it("knows the page of a collection and refuses an invented one", () => {
    expect(place("/esplora/mappe")).toEqual(["mappe", null, false]);
    expect(place("/esplora/inventata")).toBeNull();
  });

  it("lights one entry of the bar", () => {
    expect(currentTab("/")).toBe("oggi");
    expect(currentTab("/vivere-lamezia")).toBe("oggi");
    expect(currentTab("/esplora")).toBe("archivio");
    expect(currentTab("/esplora/dati")).toBe("dati");
    expect(currentTab("/convocazioni/una-seduta")).toBe("archivio");
    expect(currentTab("/opendata/123")).toBe("dati");
    expect(currentTab("/esplora/mappe")).toBe("atlante");
    expect(currentTab("/atlante-territoriale", "tema=casa")).toBe("atlante");
    expect(currentTab("/esplora/osservatorio")).toBe("osservatorio");
    expect(currentTab("/monitoraggio/42")).toBe("osservatorio");
    expect(currentTab("/performance/confronta")).toBe("osservatorio");
    expect(currentTab("/accesso-civico")).toBe("partecipa");
    expect(currentTab("/esplora/partecipa")).toBe("partecipa");
    expect(currentTab("/pagina-che-non-esiste")).toBeNull();
  });
});
