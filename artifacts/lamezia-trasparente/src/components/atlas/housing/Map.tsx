import { useEffect, useRef } from "react";
import { MapContainer, useMap, TileLayer } from "react-leaflet";
import {
  geoJSON,
  type Map as LeafletMap,
  type LatLngBoundsExpression,
  type Path,
} from "leaflet";
import { AtlasContext } from "../AtlasContext";
import {
  geometry,
  G,
  last,
  times,
  title,
  label,
  fmt,
  pct,
  unit,
  basis,
  type Settings,
} from "./model";
import { atlasColors } from "@/lib/spatial/atlasView";
import { LocateFixed } from "lucide-react";

const places = [
  {
    name: "Nicastro",
    lat: 38.97006,
    lon: 16.31684,
    tier: 1,
    side: "right" as const,
  },
  {
    name: "Sambiase",
    lat: 38.96542,
    lon: 16.28359,
    tier: 1,
    side: "left" as const,
  },
  { name: "Sant’Eufemia", lat: 38.92712, lon: 16.24582, tier: 1 },
  { name: "Fronti", lat: 38.97968, lon: 16.34798, tier: 3 },
  { name: "San Pietro Lametino", lat: 38.8694, lon: 16.27946, tier: 3 },
];
export type ViewMap = { id: number; focus: string };
export type LayerProps = {
  i: number;
  s: Settings;
  values: Record<string, number | null>;
  bases: Record<string, string>;
  palette: string[];
  limits: number[];
  delta: boolean;
  picked: string[];
  select: (id: string) => void;
  camera: ViewMap;
  maps: Set<LeafletMap>;
  roads: boolean;
  compare: boolean;
};
export function features(i: number, fixed: boolean): GeoJSON.FeatureCollection {
  const shapes = G.shapes[G.index[times[fixed ? last : i]]] ?? {};
  return {
    type: "FeatureCollection",
    features: Object.entries(shapes).map(([z, id]) => ({
      type: "Feature" as const,
      geometry: geometry(id),
      properties: { zona: z },
    })),
  };
}
function LeafLayer(p: LayerProps) {
  const map = useMap() as unknown as LeafletMap;
  const { maps, camera } = p;
  const current = useRef(p);
  current.current = p;
  const key = G.index[times[p.s.fixed ? last : p.i]];
  const paths = useRef<Record<string, Path>>({});
  useEffect(() => {
    let updating = false;
    const sync = () => {
      if (updating) return;
      for (const other of maps) {
        if (
          other === map ||
          (map.getZoom() === other.getZoom() &&
            map.getCenter().equals(other.getCenter(), 0.00001))
        )
          continue;
        updating = true;
        other.setView(map.getCenter(), map.getZoom(), { animate: false });
        updating = false;
      }
    };
    maps.add(map);
    map.on("moveend", sync);
    const watcher = new ResizeObserver(() =>
      map.invalidateSize({ animate: false, pan: false }),
    );
    watcher.observe(map.getContainer());
    return () => {
      maps.delete(map);
      map.off("moveend", sync);
      watcher.disconnect();
    };
  }, [map, maps]);
  useEffect(() => {
    const layer = geoJSON(features(p.i, p.s.fixed), {
      onEachFeature(f, path) {
        const z = f.properties.zona;
        paths.current[z] = path as Path;
        path.on("click", () => current.current.select(z));
        path.bindTooltip(
          () => {
            const t = current.current,
              v = t.values[z];
            const el = document.createElement("span");
            el.textContent =
              z +
              " · " +
              title(z, t.s.fixed ? last : t.i) +
              " · " +
              (v == null
                ? "Dato assente"
                : t.delta
                  ? pct(v)
                  : fmt(v, 2) +
                    " " +
                    unit(t.s.metric) +
                    " · sup. " +
                    basis(t.bases[z]));
            return el;
          },
          { sticky: true, direction: "auto" },
        );
      },
    }).addTo(map);
    Object.keys(paths.current)
      .sort((a, b) => (a.startsWith("R") ? -1 : b.startsWith("R") ? 1 : 0))
      .forEach((z) => {
        const path = paths.current[z];
        path.bringToFront();
        const el = path.getElement();
        el?.setAttribute("role", "button");
        el?.setAttribute("tabindex", "0");
        el?.addEventListener("keydown", (e) => {
          if (e instanceof KeyboardEvent && ["Enter", " "].includes(e.key)) {
            e.preventDefault();
            e.stopPropagation();
            current.current.select(z);
          }
        });
      });
    return () => {
      layer.remove();
      paths.current = {};
    };
  }, [map, key]);
  useEffect(() => {
    for (const [z, path] of Object.entries(paths.current)) {
      const v = p.values[z],
        n = p.picked.indexOf(z);
      const fillColor =
        v == null
          ? atlasColors.missing
          : p.palette[p.limits.filter((t) => v >= t).length];
      path.setStyle({
        fillColor,
        fillOpacity: p.roads ? 0.55 : 0.94,
        weight: n === 0 ? 3.5 : n > 0 ? 3 : 1.15,
        color:
          n === 0
            ? atlasColors.selected
            : n > 0
              ? atlasColors.pin
              : atlasColors.sectionEdge,
        opacity: 1,
        dashArray: v == null ? "4 3" : undefined,
      });
      const el = path.getElement();
      el?.setAttribute(
        "aria-label",
        z +
          " · " +
          title(z, p.s.fixed ? last : p.i) +
          " · " +
          (v == null
            ? "dato assente"
            : p.delta
              ? pct(v)
              : fmt(v, 2) + " " + unit(p.s.metric)),
      );
      el?.setAttribute("aria-pressed", String(n >= 0));
    }
  });
  useEffect(() => {
    map.invalidateSize();
    const part = paths.current[camera.focus] as
      | (Path & { getBounds: () => LatLngBoundsExpression })
      | undefined;
    const box = part?.getBounds() ?? geoJSON(features(last, true)).getBounds();
    map.fitBounds(box, { padding: [22, 24], maxZoom: 15, animate: false });
  }, [camera, map, p.compare]);
  return null;
}
export function HousingMap(p: LayerProps & { reset: () => void }) {
  const noMap = !G.index[times[p.s.fixed ? last : p.i]];
  return (
    <div className="hm-map atlas-canvas">
      {noMap ? (
        <div className="hm-empty">
          <b>{label(p.i)}</b>Le quotazioni di questo semestre si possono
          consultare in tabella. Non abbiamo un perimetro verificato.
        </div>
      ) : (
        <MapContainer
          center={[38.95, 16.3]}
          zoom={11}
          minZoom={9}
          maxZoom={18}
          zoomSnap={0.1}
          zoomDelta={0.75}
          scrollWheelZoom={false}
          style={{ width: "100%", height: "100%" }}
        >
          {p.roads && (
            <TileLayer
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'
            />
          )}
          <AtlasContext places={places} names base={!p.roads} />
          <LeafLayer {...p} />
        </MapContainer>
      )}
      {!noMap && (
        <>
          <b className="hm-date">{label(p.i)}</b>
          <button
            type="button"
            className="hm-locate"
            title="Inquadra tutto il comune"
            aria-label="Inquadra tutto il comune"
            onClick={p.reset}
          >
            <LocateFixed size={18} />
          </button>
        </>
      )}
    </div>
  );
}
