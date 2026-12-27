import { useEffect, useMemo } from "react";
import { useMap } from "react-leaflet";
import { control, DomUtil, geoJSON, type Map as LeafletMap } from "leaflet";
import { type AtlanteFeature } from "@/data/atlanteTerritoriale";
import { symbolPosition } from "@/lib/spatial/atlasSymbols";
import context from "@/data/atlas-context.json";
import { locality } from "./AtlasSearch";

type Label = {
  name: string;
  lat: number;
  lon: number;
  tier: number;
  side?: "left" | "right";
};

// Keep the subject inside the visible part of the shared canvas. On short
// screens leave enough room for a useful map even with the detail sheet open.
export function atlasPadding(
  size: { x: number; y: number } | undefined,
  panel: boolean,
  detail: boolean,
  focus: boolean,
  extraTop = 0,
) {
  const { x, y } = size ?? { x: 1280, y: 800 };
  const mobile = x <= 760;
  const left = mobile ? 12 : panel ? (x <= 1070 ? 344 : 384) : 24;
  const top = (mobile ? (focus ? 108 : 68) : focus ? 94 : 35) + extraTop;
  const right = mobile ? 12 : detail && focus ? 390 : 48;
  const bottom = mobile
    ? detail
      ? Math.min(y * 0.58, 480) + 18
      : 170
    : focus
      ? 110
      : x < 1240 && panel
        ? 120
        : 48;
  return {
    paddingTopLeft: [left, top] as [number, number],
    paddingBottomRight: [
      Math.min(right, Math.max(0, x - left - 100)),
      Math.min(bottom, Math.max(0, y - top - 80)),
    ] as [number, number],
  };
}

// Use an interior point of a real named section near the middle of the
// locality. Labels provide orientation only and do not define new areas.
export function atlasNames(features: AtlanteFeature[]): Label[] {
  const groups = new Map<string, [number, number][]>();
  for (const f of features) {
    const name = locality(f);
    if (!name) continue;
    const point = symbolPosition(f.geometry);
    if (!point) continue;
    const group = groups.get(name) ?? [];
    group.push(point);
    groups.set(name, group);
  }
  return Array.from(groups, ([name, points]) => {
    const x = points.reduce((s, p) => s + p[0], 0) / points.length;
    const y = points.reduce((s, p) => s + p[1], 0) / points.length;
    const dist = (p: number[]) => ((p[0] - x) * 0.78) ** 2 + (p[1] - y) ** 2;
    const [lon, lat] = points.reduce((a, b) => (dist(a) <= dist(b) ? a : b));
    const tier = points.length > 4 ? 1 : points.length > 1 ? 2 : 3;
    return { name, lat, lon, tier };
  }).sort((a, b) => a.tier - b.tier);
}

export function AtlasContext({
  features,
  places,
  base,
  names,
}: {
  features?: AtlanteFeature[];
  places?: Label[];
  base: boolean;
  names: boolean;
}) {
  // React Leaflet and the app resolve two declaration versions for the same Leaflet 1.9.4 runtime.
  const map = useMap() as unknown as LeafletMap;
  const labels = useMemo<Label[]>(
    () => [
      ...(places ?? (features ? atlasNames(features) : [])),
      ...context.labels.map(({ name, lat, lon }) => ({
        name,
        lat,
        lon,
        tier: 4,
      })),
    ],
    [features, places],
  );
  useEffect(() => {
    if (!map.getPane) return;
    const bar = control.scale({ imperial: false, maxWidth: 88 }).addTo(map);
    return () => {
      bar.remove();
    };
  }, [map]);
  useEffect(() => {
    if (!base || !map.getPane) return;
    const pane = "atlasBase";
    const host = map.getPane(pane) ?? map.createPane(pane);
    host.style.zIndex = "210";
    host.style.pointerEvents = "none";
    const land = geoJSON(context.land as GeoJSON.MultiPolygon, {
      pane,
      interactive: false,
      style: { className: "atlas-land", weight: 1.2, fillOpacity: 1 },
    }).addTo(map);
    const lines = geoJSON(context.borders as GeoJSON.MultiLineString, {
      pane,
      interactive: false,
      style: { className: "atlas-borders", weight: 1, dashArray: "4 4" },
    }).addTo(map);
    return () => {
      land.remove();
      lines.remove();
    };
  }, [base, map]);
  useEffect(() => {
    if (!map.getPane || !base || !names) return;
    const host = DomUtil.create(
      "div",
      "atlas-names leaflet-zoom-hide",
      map.getPane("markerPane"),
    );
    host.setAttribute("aria-hidden", "true");
    const draw = () => {
      const size = map.getSize();
      const zoom = map.getZoom();
      const boxes: { x: number; y: number; w: number }[] = [];
      const next = document.createDocumentFragment();
      for (const { name, lat, lon, tier, side } of labels) {
        if (tier === 3 && zoom < 13.25) continue;
        const pos = map.latLngToContainerPoint([lat, lon]);
        const w = name.length * (tier === 1 ? 4.7 : 3.85) + 10;
        // Anchor neighbouring town names on opposite sides at overview zoom.
        if (side && zoom < 12.5) pos.x += (side === "left" ? -1 : 1) * (w - 5);
        const { x, y } = pos;
        if (x - w < 0 || x + w > size.x || y < 10 || y > size.y - 20) continue;
        if (
          boxes.some(
            (b) =>
              Math.abs(b.x - x) < w + b.w &&
              Math.abs(b.y - y) < (zoom < 12 ? 43 : 32),
          )
        )
          continue;
        boxes.push({ x, y, w });
        const point = map.containerPointToLayerPoint(pos);
        const el = document.createElement("span");
        el.className = "atlas-place atlas-tier-" + tier;
        el.textContent = name;
        el.style.left = point.x + "px";
        el.style.top = point.y + "px";
        next.append(el);
      }
      host.replaceChildren(next);
    };
    draw();
    map.on("moveend resize", draw);
    return () => {
      map.off("moveend resize", draw);
      host.remove();
    };
  }, [base, map, names, labels]);
  return null;
}
