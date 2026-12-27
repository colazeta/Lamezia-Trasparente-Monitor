// Run from the repository root. See docs/geo/benchmark-atlante.md.
const { chromium } = require("playwright");
const { readFileSync } = require("node:fs");
const { join, dirname } = require("node:path");
const { gzipSync } = require("node:zlib");
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const app = "artifacts/lamezia-trasparente";
const folder = app + "/public/ciclabilita/";
const census = json(
  "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
);
const color = (n) =>
  n == null
    ? "gray"
    : ["#eff3ff", "#bdd7e7", "#6baed6", "#3182bd", "#08519c"][
        [50, 150, 300, 450].filter((t) => n > t).length
      ];
for (const f of census.features) {
  const p = f.properties;
  f.properties = {
    a: color(p.indicators_istat_2023?.popolazione_totale),
    b: color(p.indicators_istat_2021?.pop21),
  };
}
const lines = [
  json(folder + "rete.geojson")
    .features.filter(
      ({ properties: p }) =>
        p.categoria === "pista_mappata_osm" && p.conteggio_piste === true,
    )
    .map((f) => f.geometry.coordinates),
  json(folder + "confronto.json")
    .segments.filter((s) => s.counts.some(([n]) => n > 0))
    .flatMap((s) =>
      s.lines.map((path) => path.map(([lat, lon]) => [lon, lat])),
    ),
].map((coordinates) => ({
  type: "Feature",
  properties: {},
  geometry: { type: "MultiLineString", coordinates },
}));
const assets = {
  leaflet: [app + "/node_modules/leaflet/dist", ["leaflet.css", "leaflet.js"]],
  gl: [
    dirname(require.resolve("maplibre-gl/dist/maplibre-gl.mjs")),
    [
      "maplibre-gl.css",
      "maplibre-gl.mjs",
      "maplibre-gl-shared.mjs",
      "maplibre-gl-worker.mjs",
    ],
  ],
};
async function measure({ engine, census, lines }) {
  const gl = engine === "gl";
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  const stats = { start: [], indicator: [], pan: [], zoom: [], dragFrame: [] };
  const centers = [
    [16.298, 38.965],
    [16.309, 38.972],
  ];
  const errors = [];
  let map, sections;
  async function time(key, fn) {
    await frame();
    const start = performance.now();
    fn();
    if (gl)
      await Promise.race([
        map.once("idle"),
        new Promise((_, reject) =>
          setTimeout(() => reject(Error("idle timeout " + errors)), 15000),
        ),
      ]);
    await frame();
    await frame();
    stats[key].push(performance.now() - start);
    if (errors.length) throw Error(errors.join(", "));
  }
  const style = (key) => (f) => ({
    fillColor: f.properties[key],
    fillOpacity: 0.85,
    color: "white",
    weight: 1,
  });
  const colors = ["purple", "orangered"];
  await time("start", () => {
    if (gl) {
      const sources = {},
        layers = [];
      [census, ...lines].forEach((data, i) => {
        const source = "s" + i;
        sources[source] = { type: "geojson", data };
        if (!i)
          layers.push({
            id: "fill",
            type: "fill",
            source,
            paint: { "fill-color": ["get", "a"], "fill-opacity": 0.85 },
          });
        layers.push({
          id: source,
          type: "line",
          source,
          paint: {
            "line-width": i ? 4 : 1,
            "line-color": i ? colors[i - 1] : "white",
          },
        });
      });
      map = new lib.Map({
        container: "map",
        center: centers[0],
        zoom: 11,
        style: {
          version: 8,
          sources,
          layers,
          transition: { duration: 0, delay: 0 },
        },
        fadeDuration: 0,
        attributionControl: false,
      });
      map.on("error", (e) => errors.push(String(e.error)));
    } else {
      map = L.map("map", {
        zoomControl: false,
        attributionControl: false,
        zoomAnimation: false,
        fadeAnimation: false,
      }).setView([...centers[0]].reverse(), 12);
      sections = L.geoJSON(census, { style: style("a") }).addTo(map);
      lines.forEach((f, i) =>
        L.geoJSON(f, {
          style: { weight: 4, color: colors[i] },
          interactive: false,
        }).addTo(map),
      );
    }
  });
  const visible = () =>
    gl
      ? map.queryRenderedFeatures({ layers: ["fill"] }).length
      : sections
          .getLayers()
          .filter((l) => l.getBounds().intersects(map.getBounds())).length;
  if (!visible()) throw Error("No visible sections");
  const move = (center, z) =>
    gl
      ? map.jumpTo({ center, zoom: z - 1 })
      : map.setView([...center].reverse(), z, { animate: false });
  for (let i = 0; i < 8; i++) {
    const key = i % 2 ? "a" : "b";
    await time("indicator", () =>
      gl
        ? map.setPaintProperty("fill", "fill-color", ["get", key])
        : sections.setStyle(style(key)),
    );
  }
  for (let i = 0; i < 8; i++)
    await time("pan", () => move(centers[1 - (i % 2)], 12));
  for (let i = 0; i < 8; i++)
    await time("zoom", () => move(centers[0], 13 - (i % 2)));
  if (!visible() || map.getZoom() !== (gl ? 11 : 12))
    throw Error("Camera or geometry error");
  // Sustained drag: one pointer move per animation frame, no wait for idle.
  const target = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
  const mouse = (type, x) =>
    target.dispatchEvent(
      new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        clientX: innerWidth / 2 + x,
        clientY: innerHeight / 2,
        buttons: type === "mouseup" ? 0 : 1,
        button: 0,
        view: window,
      }),
    );
  const lng = map.getCenter().lng;
  mouse("mousedown", 0);
  let prev = await new Promise((r) => requestAnimationFrame(r));
  for (let i = 1; i <= 48; i++) {
    mouse("mousemove", i * 3);
    const now = await new Promise((r) => requestAnimationFrame(r));
    stats.dragFrame.push(now - prev);
    prev = now;
  }
  mouse("mouseup", 144);
  if (map.getCenter().lng >= lng - 0.01 || errors.length)
    throw Error("Drag failed " + errors);
  map.remove();
  return stats;
}
async function run() {
  const software = process.argv.includes("--software");
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: software
      ? [
          "--enable-unsafe-swiftshader",
          "--use-gl=angle",
          "--use-angle=swiftshader",
        ]
      : [],
  });
  try {
    console.log(
      browser.version(),
      census.features.length,
      lines.map((f) => f.geometry.coordinates.length),
    );
    const runs = {};
    for (const [engine, [dir, files]] of Object.entries(assets))
      console.log(
        engine,
        "gzip",
        files.reduce(
          (s, f) => s + gzipSync(readFileSync(join(dir, f))).length,
          0,
        ),
      );
    for (const width of [390, 1280]) {
      for (let round = 0; round < Number(process.env.ROUNDS || 4); round++) {
        for (const engine of round % 2
          ? ["gl", "leaflet"]
          : ["leaflet", "gl"]) {
          const [dir, files] = assets[engine];
          const page = await browser.newPage({
            viewport: { width, height: 720 },
            deviceScaleFactor: 1,
          });
          await page.route("**/*", (route) => {
            const f = new URL(route.request().url()).pathname.slice(1);
            if (!f)
              return route.fulfill({
                contentType: "text/html",
                body: '<!doctype html><style>body{margin:0}#map{height:100vh}</style><div id="map"></div>',
              });
            if (!files.includes(f)) return route.abort();
            return route.fulfill({
              path: join(dir, f),
              contentType: f.endsWith(".css") ? "text/css" : "text/javascript",
            });
          });
          await page.goto("http://localhost/");
          await page.addStyleTag({ url: "/" + files[0] });
          if (engine === "gl") {
            console.log(
              await page.evaluate(async () => {
                window.lib = await import("/maplibre-gl.mjs");
                const ctx = document
                  .createElement("canvas")
                  .getContext("webgl2");
                if (!ctx) throw Error("WebGL2 unavailable");
                const ext = ctx.getExtension("WEBGL_debug_renderer_info");
                return ext
                  ? ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL)
                  : "unknown renderer";
              }),
            );
          } else await page.addScriptTag({ url: "/" + files[1] });
          const result = await page.evaluate(measure, {
            engine,
            census,
            lines,
          });
          await page.close();
          console.log(width, engine, round, JSON.stringify(result));
          const group = (runs[width + engine] ??= {});
          for (const [k, v] of Object.entries(result))
            (group[k] ??= []).push(...v);
        }
      }
    }
    for (const [k, group] of Object.entries(runs))
      for (const [metric, values] of Object.entries(group)) {
        values.sort((a, b) => a - b);
        const n = values.length;
        console.log(
          k,
          metric,
          n,
          ((values[(n - 1) >> 1] + values[n >> 1]) / 2).toFixed(1),
          values[Math.ceil(0.95 * n) - 1].toFixed(1),
        );
      }
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
