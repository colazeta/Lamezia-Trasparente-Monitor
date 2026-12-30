import {
  getActiveAtlasSpatialLayers,
  getInitialAtlasVisibleLayerIds,
} from "./layerRegistry";
import { parseAtlasNavigation, buildAtlasHref } from "./atlasNavigation";
import { zonaCitta, zoneDiLocalita } from "@/lib/zoneCitta";
import { zonePrefix, type CensusUnit } from "./censusZones";

export const mobilityKeys = ["piste", "incidenti", "fermate", "notte"] as const;
export type MobilityKey = (typeof mobilityKeys)[number];

export type AtlasCamera = [number, number, number];
export type AtlasView = {
  /** Le zone del catalogo sono l’unità principale, le sezioni il dettaglio. */
  unit: CensusUnit;
  layers: string[];
  mobility: MobilityKey[];
  indicator: string | null;
  section: string | null;
  detailOpen: boolean;
  symbols: boolean;
  names: boolean;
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
  const mobility = new Set(params.get("mobilita")?.split(","));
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
  const pinned = [
    ...new Set((params.get("confronto") ?? "").split(",").filter(Boolean)),
  ].slice(0, 3);
  // I vecchi link per località ISTAT aprono la zona che la contiene.
  const place =
    zonaCitta(params.get("zona")) ??
    zoneDiLocalita(params.get("localita") ?? "")[0];
  const unit =
    params.get("unita") === "sezioni" ||
    params.get("sezione") ||
    pinned.some((id) => !id.startsWith(zonePrefix))
      ? "sezioni"
      : "zone";
  const section =
    params.get("sezione") ??
    (place && unit === "zone" ? zonePrefix + place.id : null);
  return {
    unit,
    layers,
    mobility: mobilityKeys.filter((key) => mobility.has(key)),
    symbols: params.get("simboli") === "1",
    names: params.get("nomi") !== "0",
    detailOpen: Boolean(section) && params.get("scheda") !== "chiusa",
    place: unit === "sezioni" ? (place?.id ?? null) : null,
    indicator: params.get("indicatore"),
    section,
    pinned,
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
  if (view.mobility.length) params.set("mobilita", view.mobility.join(","));
  if (view.symbols) params.set("simboli", "1");
  if (!view.names) params.set("nomi", "0");
  if (view.indicator) params.set("indicatore", view.indicator);
  const zone = view.section?.startsWith(zonePrefix)
    ? view.section.slice(zonePrefix.length)
    : view.place;
  if (view.unit === "sezioni") params.set("unita", "sezioni");
  if (zone) params.set("zona", zone);
  if (view.section && !view.section.startsWith(zonePrefix))
    params.set("sezione", view.section);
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

// Fixed HSL cartographic tokens keep the map and its standalone SVG identical
// in both themes. A downloaded SVG cannot reference the app's stylesheet.
export const atlasColors = {
  canvas: "hsl(210.00 25.00% 95.29%)",
  selected: "hsl(15.70 83.50% 40.39%)",
  sectionEdge: "hsl(0.00 0.00% 100.00%)",
  pin: "hsl(265.96 57.14% 35.69%)",
  missingEdge: "hsl(220.00 13.71% 38.63%)",
  missing: "hsl(225.00 9.76% 67.84%)",
  symbolArea: "hsl(201.00 43.48% 90.98%)",
  symbol: "hsl(200.95 90.00% 27.45%)",
  ink: "hsl(215.56 35.06% 15.10%)",
} as const;

// Display thresholds are actual observations. Count ties once, and never
// split identical values across two colour classes.
export function atlasScale(values: Array<number | null>, change = false) {
  const sorted = values
    .filter((x): x is number => x !== null && Number.isFinite(x))
    .sort((a, b) => a - b);
  const palette = [
    "hsl(161.54 52.00% 90.20%)",
    "hsl(168.86 48.61% 71.76%)",
    "hsl(176.64 44.03% 47.65%)",
    "hsl(193.06 75.61% 32.16%)",
    "hsl(216.75 64.52% 24.31%)",
  ];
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
      { max: -mid - 1, color: "hsl(20.00 76.83% 32.16%)" },
      { max: -1, color: "hsl(30.74 87.10% 63.53%)" },
      { max: 0, color: "hsl(53.33 57.45% 90.78%)" },
      { max: mid, color: "hsl(189.23 47.64% 62.55%)" },
      {
        max: Math.max(mid + 1, sorted.at(-1)!),
        color: "hsl(205.57 73.25% 30.78%)",
      },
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
    ? atlasColors.missing
    : (scale.find((bin) => value <= bin.max)?.color ?? atlasColors.missing);
}

// Keep the measure fixed when switching between dates. The first path is
// the guided entry point for indicators without a comparable baseline.
const timelines = [
  {
    title: "Residenti",
    measures: [
      "popolazione-residente",
      "residenti-2021",
      "variazione-residenti",
    ],
  },
  {
    title: "Famiglie",
    measures: ["famiglie", "famiglie-2021", "variazione-famiglie"],
  },
  {
    title: "Abitazioni",
    measures: ["abitazioni", "abitazioni-2021", "variazione-abitazioni"],
  },
];

export function atlasTimeline(indicatorId: string) {
  return (
    timelines.find((item) => item.measures.includes(indicatorId)) ??
    timelines[0]
  );
}
