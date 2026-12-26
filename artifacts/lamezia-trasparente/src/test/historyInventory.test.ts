import { expect, it } from "vitest";
import {
  historyGeoJson,
  historyCsv,
  historyRows,
  selectHistory,
} from "@/lib/historyInventory";
import { buildHistoryGraph } from "@/lib/historyGraph";
import { places } from "@/data/tracceLuoghi";
import { plainThemes, traces } from "@/data/tracce";

it("non raddoppia i siti e mantiene distinte le località omonime", () => {
  expect(new Set(historyRows.map((r) => r.sight.id)).size).toBe(
    historyRows.length,
  );
  const names = new Map<string, string>();
  for (const { sight } of traces) {
    if (!sight.site) continue;
    const { id, name } = sight.site;
    if (sight.place) expect(id).toBe(sight.place);
    else expect(Object.hasOwn(places, id)).toBe(false);
    if (names.has(id)) expect(name).toBe(names.get(id));
    names.set(id, name);
  }
  expect(names.get("palazzo")).toBe("Palazzo");
  expect(names.get("palazzi")).toBe("Palazzi");
});

it("filtra sulle singole testimonianze e mantiene i siti senza coordinate", () => {
  const settlements = selectHistory("romani", true, "");
  expect(
    settlements.some((r) => r.sight.site?.id === "palazzo" && !r.place),
  ).toBe(true);
  expect(settlements.some((r) => r.sight.site?.id === "san-sidero")).toBe(
    false,
  );
  expect(
    selectHistory("romani", false, "Sidero").find(
      (row) => row.sight.place === "san-sidero",
    )?.sight.site?.confidence,
  ).toBe("discusso");
  expect(selectHistory("romani", false, "aquae")[0].place).toBeUndefined();
  expect(selectHistory("normanni", false, "senatore")[0].place).toBeUndefined();
  expect(selectHistory("angioini", true, "quaranta")).toHaveLength(0);
  expect(selectHistory("bizantini", true, "quaranta")).toHaveLength(1);
});

it("esporta la sola selezione con i riferimenti e la precisione della posizione", () => {
  const selected = selectHistory("romani", false, "carra");
  const csv = historyCsv(selected);
  expect(csv).toContain("loc:07916030006");
  expect(csv).toContain("zona indicativa");
  expect(csv).toContain("scheda 32");
  expect(csv).not.toContain("sidero-laterizi");
  expect(csv.trim().split("\r\n")).toHaveLength(selected.length + 1);
});

it("ogni scheda ha periodo e fonti nel grafo, anche senza punto", () => {
  const result = buildHistoryGraph();
  expect(result.ok).toBe(true);
  const { nodes, edges } = result.graph;
  const memories = nodes.filter((n) => n.type === "memory");
  expect(memories).toHaveLength(historyRows.length);
  for (const node of memories) {
    const links = edges.filter((e) => e.sourceId === node.id);
    expect(links.some((e) => e.type === "memory_on_topic")).toBe(true);
    expect(links.some((e) => e.type === "memory_from_source")).toBe(true);
  }
  const port = nodes.find(
    (n) => n.type === "place" && n.metadata?.siteId === "porto-san-senatore",
  );
  expect(port?.metadata?.mapped).toBe(false);
  expect(port?.metadata?.atlasId).toBeUndefined();
});

it("mantiene ogni citazione e il suo numero di scheda anche a URL condiviso", () => {
  const {
    graph: { nodes, edges },
  } = buildHistoryGraph();
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const sheets = new Set<string>();
  for (const { sight } of traces) {
    const memory = nodes.find(
      (n) => n.type === "memory" && n.metadata?.href === "/tracce/#" + sight.id,
    );
    expect(memory, sight.id).toBeDefined();
    const refs = edges
      .filter(
        (e) => e.sourceId === memory?.id && e.type === "memory_from_source",
      )
      .map((e) => byId.get(e.targetId));
    for (const { url, label, locator } of sight.sources) {
      expect(
        refs.some(
          (n) =>
            n?.title === label &&
            n.metadata?.url === url &&
            n.metadata?.locator === locator,
        ),
        sight.id,
      ).toBe(true);
      if (locator) sheets.add(locator);
    }
  }
  expect(sheets.has("scheda-32")).toBe(true);
  expect(sheets.has("scheda-38")).toBe(true);
});

it("raccoglie le tre epoche della piana senza duplicare le schede", () => {
  const all = selectHistory("", false, "", "Tutti");
  const themes = plainThemes.flatMap((t) => selectHistory("", false, "", t));
  const ids = (rows: typeof all) => rows.map((r) => r.sight.id).sort();
  expect(ids(themes)).toEqual(ids(all));
  expect(ids(all)).toEqual(
    ids(
      historyRows.filter((r) =>
        ["greci", "brettii", "romani"].includes(r.period.id),
      ),
    ),
  );
  expect(
    all.every((r) => r.sight.site?.confidence && r.sight.sources.length),
  ).toBe(true);
  expect(
    selectHistory("romani", false, "Scolacium", "Vie e approdi").map(
      (r) => r.sight.id,
    ),
  ).toContain("ad-turres");
  expect(
    selectHistory("greci", true, "Zuppello", "Campagne").map((r) => r.sight.id),
  ).toEqual(["zuppello-fattoria"]);
  expect(
    selectHistory("brettii", true, "Terina", "Città")[0].sight.site?.confidence,
  ).toBe("discusso");
  expect(
    selectHistory("romani", false, "", "Città").some(
      (row) => row.sight.id === "villa-palazzo",
    ),
  ).toBe(false);
});

it("conserva le ipotesi senza disegnare strade, stazioni, approdi o coste", () => {
  const selected = selectHistory("", false, "", "Vie e approdi");
  const geo = historyGeoJson(selected);
  expect(geo.type).toBe("FeatureCollection");
  expect(geo.features).toHaveLength(selected.length);
  for (const id of [
    "via-cona-bagni",
    "via-amatello",
    "ad-turres",
    "aquae-angae",
    "ormeggi-terina",
    "piana-costa",
  ]) {
    const feature = geo.features.find((f) => f.id === id);
    expect(feature?.geometry, id).toBeNull();
    expect(feature?.properties.id_atlante, id).toBeNull();
    expect(feature?.properties.interpretazione, id).toMatch(
      /ipotizzato|discusso/,
    );
  }
  expect(historyGeoJson([]).features).toEqual([]);
});

it("esporta le coordinate in ordine longitudine, latitudine e i collegamenti della sola selezione", () => {
  const rows = selectHistory("greci", false, "Anthropiskos", "Città");
  const { features } = historyGeoJson(rows);
  expect(features).toHaveLength(1);
  expect(features[0].geometry).toEqual({
    type: "Point",
    coordinates: [...places.terina.at].reverse(),
  });
  expect(features[0].properties).toMatchObject({
    id_atlante: places.terina.atlas,
    tema_piana: "Città",
    percorso: "/tracce/#terina-anthropiskos",
    url_fonti: rows[0].sight.sources[0].url,
  });
  const memories = buildHistoryGraph().graph.nodes.filter(
    (n) => n.type === "memory",
  );
  expect(
    memories.find((m) => m.metadata?.href === rows[0].href)?.metadata?.plain,
  ).toBe("Città");
  expect(historyCsv(rows)).toContain("tema_piana");
});

it("distingue la città emittente dall'ipotesi sui rapporti fra popolazioni", () => {
  const results = selectHistory("greci", false, "Lametinoi", "Città");
  expect(results).toHaveLength(1);
  expect(results[0].sight.site).toMatchObject({
    id: "terina",
    confidence: "ipotizzato",
    settlement: false,
  });
  expect(selectHistory("greci", true, "Lametinoi", "Città")).toHaveLength(0);
  expect(
    selectHistory("greci", false, "damiurgo", "Città")[0].sight.sources.length,
  ).toBeGreaterThan(1);
});
