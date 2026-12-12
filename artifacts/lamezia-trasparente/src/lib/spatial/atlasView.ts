import {
  getActiveAtlasSpatialLayers,
  getInitialAtlasVisibleLayerIds,
} from "./layerRegistry";
import { parseAtlasNavigation, buildAtlasHref } from "./atlasNavigation";

export type AtlasCamera = [number, number, number];
export type AtlasView = {
  layers: string[];
  indicator: string | null;
  section: string | null;
  detailOpen: boolean;
  symbols: boolean;
  place: string | null;
  pinned: string[];
  basemap: string;
  opacity: number;
  camera: AtlasCamera | null;
};

// Existing entity links add layers to the defaults. Only an explicit saved
// view replaces the defaults, including an intentionally empty map.
export function readAtlasView(search: string): AtlasView {
  const params = new URLSearchParams(search);
  const { layerIds } = parseAtlasNavigation(search);
  const layers =
    params.get("vista") === "1"
      ? getActiveAtlasSpatialLayers()
          .map((layer) => layer.id)
          .filter((id) => layerIds.includes(id))
      : getInitialAtlasVisibleLayerIds(layerIds);
  const opacity = Number(params.get("opacita"));
  const coords = params.get("vistaMappa")?.split(",").map(Number);
  const camera =
    coords?.length === 3 &&
    coords[0] >= 38.8 &&
    coords[0] <= 39.1 &&
    coords[1] >= 16.1 &&
    coords[1] <= 16.5 &&
    coords[2] >= 9 &&
    coords[2] <= 18
      ? (coords as AtlasCamera)
      : null;
  return {
    layers,
    symbols: params.get("simboli") === "1",
    detailOpen:
      Boolean(params.get("sezione")) && params.get("scheda") !== "chiusa",
    place: params.get("localita"),
    indicator: params.get("indicatore"),
    section: params.get("sezione"),
    pinned: [
      ...new Set((params.get("confronto") ?? "").split(",").filter(Boolean)),
    ].slice(0, 3),
    basemap: params.get("sfondo") ?? "none",
    opacity:
      Number.isInteger(opacity) && opacity >= 15 && opacity <= 100
        ? opacity
        : 85,
    camera,
  };
}

export function atlasViewHref(view: AtlasView, focusAssetId: string | null) {
  const base = buildAtlasHref({
    layerIds: view.layers,
    entity:
      focusAssetId && view.layers.includes("confiscated-assets")
        ? { entityType: "confiscated_asset", entityId: focusAssetId }
        : null,
  });
  const params = new URLSearchParams({
    vista: "1",
    opacita: String(view.opacity),
  });
  if (view.symbols) params.set("simboli", "1");
  if (view.indicator) params.set("indicatore", view.indicator);
  if (view.place) params.set("localita", view.place);
  if (view.section) params.set("sezione", view.section);
  if (view.section && !view.detailOpen) params.set("scheda", "chiusa");
  if (view.pinned.length) params.set("confronto", view.pinned.join(","));
  if (view.basemap !== "none") params.set("sfondo", view.basemap);
  if (view.camera)
    params.set(
      "vistaMappa",
      view.camera.map((n) => Number(n.toFixed(5))).join(","),
    );
  return base + (base.includes("?") ? "&" : "?") + params.toString();
}

// Display thresholds are actual observations. Count ties once, and never
// split identical values across two colour classes.
export function atlasScale(values: Array<number | null>, change = false) {
  const sorted = values
    .filter((x): x is number => x !== null && Number.isFinite(x))
    .sort((a, b) => a - b);
  const palette = ["#d9f3eb", "#94dacd", "#44afa9", "#147590", "#163566"];
  if (!sorted.length) return [];
  if (change) {
    const magnitudes = sorted
      .map(Math.abs)
      .filter(Boolean)
      .sort((a, b) => a - b);
    const n = magnitudes.length;
    const mid = n
      ? Math.floor(
          (magnitudes[Math.floor((n - 1) / 2)] +
            magnitudes[Math.floor(n / 2)]) /
            2,
        )
      : 1;
    return [
      { max: -mid - 1, color: "#913d13" },
      { max: -1, color: "#f3a451" },
      { max: 0, color: "#f5f2da" },
      { max: mid, color: "#72bfcd" },
      { max: Math.max(mid + 1, sorted.at(-1)!), color: "#155788" },
    ];
  }
  const limits = [
    ...new Set(
      palette.map(
        (_, i) =>
          sorted[Math.ceil(((i + 1) * sorted.length) / palette.length) - 1],
      ),
    ),
  ];
  return limits.map((max, i) => ({
    max,
    color:
      palette[
        limits.length === 1 ? 2 : Math.round((i * 4) / (limits.length - 1))
      ],
  }));
}

export function atlasFill(
  value: number | null,
  scale: ReturnType<typeof atlasScale>,
) {
  return value === null
    ? "#a5a9b5"
    : (scale.find((bin) => value <= bin.max)?.color ?? "#a5a9b5");
}
