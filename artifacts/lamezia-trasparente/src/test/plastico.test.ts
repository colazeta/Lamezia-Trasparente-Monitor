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
    read("vista.html").toString(),
    "text/html",
  );
  expect(doc.querySelector("#ml")?.hasAttribute("checked")).toBe(false);
  expect(doc.querySelector("#bar")?.getAttribute("role")).toBe("slider");
  expect(doc.querySelector("#north")?.firstElementChild?.localName).toBe("svg");
});

it("provides metadata outside the SPA", () => {
  const page = new DOMParser().parseFromString(
    read("index.html").toString(),
    "text/html",
  );
  const url = page.querySelector("link[rel=canonical]")?.getAttribute("href");
  expect(url).toMatch(/^https:.*\/plastico\/$/);
  expect(
    page.querySelector('meta[property="og:url"]')?.getAttribute("content"),
  ).toBe(url);
  for (const selector of [
    'name="description"',
    'property="og:image"',
    'name="twitter:card"',
  ]) {
    expect(
      page.querySelector("meta[" + selector + "]")?.getAttribute("content"),
    ).toBeTruthy();
  }
});

it("reconciles all municipal cells and the immutable first batch", () => {
  const { progress, history, grid, sha256 } = JSON.parse(
    read("audit.json").toString(),
  );
  expect(Object.keys(progress.cells)).toHaveLength(202);
  expect(grid).toHaveLength(202);
  expect(history.at(-1)).toEqual(progress.stats);
  expect(progress.stats.digest).toBe(sha256);
  expect(
    Object.values<number[]>(progress.cells).reduce((n, c) => n + c[2], 0),
  ).toEqual(gz("candidates.json.gz").candidates.length);
  const rows = read("lotto-01.csv")
    .toString()
    .trim()
    .split("\n")
    .slice(1)
    .map((l) => l.split(","));
  expect(new Set(rows.map((r) => r[1])).size).toBe(1280);
  expect(rows).toHaveLength(1280);
  const counts = [0, 0, 0];
  const byCell: Record<string, number> = {};
  for (const row of rows) {
    const ratio = Number(row[10]) / Number(row[11]);
    if (!(ratio >= 0 && ratio <= 1)) throw new Error(row[1]);
    counts[ratio >= 0.7 ? 0 : ratio >= 0.2 ? 1 : 2]++;
    byCell[row[0]] = (byCell[row[0]] || 0) + 1;
  }
  expect(counts).toEqual([57, 744, 479]);
  expect(Object.keys(byCell)).toHaveLength(10);
  for (const [code, n] of Object.entries(byCell))
    expect(progress.batch[code].total).toBe(n);
});
