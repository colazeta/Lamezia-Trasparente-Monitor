import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { expect, it } from "vitest";

const read = (file: string) => readFileSync("public/plastico/" + file);
const gz = (file: string) => JSON.parse(gunzipSync(read(file)).toString());

it("keeps interpreted works separate from mapped cycling infrastructure", () => {
  const routes = JSON.parse(read("routes.json").toString());
  const original = JSON.parse(
    readFileSync("public/ciclabilita/rete.geojson", "utf8"),
  );
  const types = new Map(
    original.features.map(({ properties: p }: any) => [p.id, p.categoria]),
  );
  const projects = new Set();
  for (const [kind, id, points] of routes) {
    expect(points.length).toBeGreaterThan(1);
    expect(types.get(id)).toBe(
      kind === "bike" ? "pista_mappata_osm" : "progetto_ricostruito_indicativo",
    );
    if (kind === "proposal") projects.add(id);
  }
  expect(projects).toEqual(new Set(["P1", "P2", "P3"]));
});

it("keeps estimates separate, includes the licence and preserves DEM gaps", () => {
  const audit = JSON.parse(read("audit.json").toString());
  const estimates = gz("candidates.json.gz");
  expect(estimates.city).toBe(audit.sha256);
  expect(read("CDLA.txt").toString()).toContain(
    "Community Data License Agreement",
  );
  const terrain = gz("terrain.json.gz");
  expect(terrain.step).toBe(100);
  expect(terrain.z.flat()).toContain(terrain.nodata);
  expect(
    terrain.z.flat().filter((h: number) => h !== terrain.nodata).length,
  ).toBeGreaterThan(15000);
  const doc = new DOMParser().parseFromString(
    read("index.html").toString(),
    "text/html",
  );
  expect(doc.querySelector("#ml")?.hasAttribute("checked")).toBe(false);
  expect(doc.querySelector("#bar")?.getAttribute("role")).toBe("slider");
  expect(doc.querySelector("#north")?.firstElementChild?.localName).toBe("svg");
});

it("provides metadata outside the SPA", () => {
  const page = new DOMParser().parseFromString(read("index.html").toString(), "text/html");
  const url = page.querySelector("link[rel=canonical]")?.getAttribute("href");
  expect(url).toMatch(/^https:.*\/plastico\/$/);
  expect(page.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe(url);
  for (const selector of ['name="description"', 'property="og:image"', 'name="twitter:card"']) {
    expect(page.querySelector("meta[" + selector + "]")?.getAttribute("content")).toBeTruthy();
  }
});
