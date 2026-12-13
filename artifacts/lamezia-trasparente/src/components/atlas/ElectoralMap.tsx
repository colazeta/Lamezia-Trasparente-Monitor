import { useEffect, useMemo, useRef, type ComponentRef } from "react";
import {
  LatLngBounds,
  type LatLngTuple,
  type Map as LeafletMap,
} from "leaflet";
import {
  MapContainer,
  Pane,
  Polygon,
  Tooltip,
  ZoomControl,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { AtlasContext, atlasPadding } from "./AtlasContext";

type Area = GeoJSON.MultiPolygon | GeoJSON.Polygon;

// Navigation anchors only. They are neither polling stations nor boundaries.
const centres = {
  Nicastro: [38.97023, 16.31925],
  Sambiase: [38.96284, 16.28442],
  "Sant’Eufemia": [38.92013, 16.25221],
} satisfies Record<string, LatLngTuple>;
const places = Object.entries(centres).map(([name, [lat, lon]]) => ({
  name,
  lat,
  lon,
  tier: 1,
  side: name === "Sambiase" ? ("left" as const) : ("right" as const),
}));

export type ElectoralFocus = {
  target: "all" | "selected" | keyof typeof centres;
  seq: number;
};

type ElectoralMapProps = {
  geo: GeoJSON.FeatureCollection<Area, { sezione: number; supporto: string }>;
  far?: GeoJSON.Feature<Area> | null;
  selected: number;
  select: (n: number) => void;
  colour: (n: number) => string;
  caption: (n: number) => string;
  names: boolean;
  opacity: number;
  panel: boolean;
  detail: boolean;
  focus: ElectoralFocus | null;
};

function coordinates(geometry: Area): LatLngTuple[][][] {
  const parts =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return parts.map((rings) =>
    rings.map((ring) => ring.map(([lng, lat]): LatLngTuple => [lat, lng])),
  );
}

function ElectoralViewport({
  bounds,
  selectedBounds,
  panel,
  detail,
  focus,
}: Pick<ElectoralMapProps, "panel" | "detail" | "focus"> & {
  bounds: LatLngBounds;
  selectedBounds?: LatLngBounds;
}) {
  const map = useMap() as unknown as LeafletMap;
  const previous = useRef<{
    seq?: number;
    target: ElectoralFocus["target"];
    padding: ReturnType<typeof atlasPadding>;
    width: number;
    height: number;
  } | null>(null);
  useEffect(() => {
    const node = map.getContainer();
    node.setAttribute("role", "region");
    node.setAttribute(
      "aria-label",
      "Sezioni elettorali stimate di Lamezia Terme. Usa le frecce per spostarti, più e meno per lo zoom e Invio per aprire una sezione.",
    );

    const position = () => {
      const size = map.getSize();
      if (!size.x || !size.y) return;
      const before = previous.current;
      const requested = !before || before.seq !== focus?.seq;
      const target = requested
        ? (focus?.target ?? (selectedBounds ? "selected" : "all"))
        : before.target;
      const area = target === "selected" ? selectedBounds : undefined;
      const town =
        target === "selected" || target === "all" ? undefined : centres[target];
      const padding = atlasPadding(
        size,
        panel,
        detail,
        !!(area || town),
        size.x <= 760
          ? 32
          : size.y <= 470
            ? 36
            : size.x <= 980 && panel
              ? 72
              : 0,
      );
      previous.current = {
        seq: focus?.seq,
        target,
        padding,
        width: size.x,
        height: size.y,
      };
      if (requested || before.width !== size.x || before.height !== size.y) {
        map.fitBounds(town ? new LatLngBounds(town, town) : (area ?? bounds), {
          ...padding,
          animate: false,
          maxZoom: town ? 14.5 : 17,
        });
      } else {
        // Keep a manually panned view when the user collapses a panel.
        const shift = (axis: 0 | 1) =>
          (before.padding.paddingTopLeft[axis] -
            padding.paddingTopLeft[axis] +
            padding.paddingBottomRight[axis] -
            before.padding.paddingBottomRight[axis]) /
          2;
        const dx = shift(0);
        const dy = shift(1);
        if (dx || dy) map.panBy([dx, dy], { animate: false });
      }
    };
    position();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
      position();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [map, bounds, selectedBounds, panel, detail, focus]);
  return null;
}

function ElectoralSection({
  id,
  positions,
  label,
  fillColor,
  opacity,
  select,
  active,
}: Pick<ElectoralMapProps, "select" | "opacity"> & {
  id: number;
  positions: LatLngTuple[][][];
  label: string;
  fillColor: string;
  active: boolean;
}) {
  const polygon = useRef<ComponentRef<typeof Polygon>>(null);
  useEffect(() => {
    const path = polygon.current?.getElement();
    if (!path) return;
    path.setAttribute("role", "button");
    path.setAttribute("tabindex", "0");
    path.setAttribute("data-section", String(id));
    path.setAttribute("aria-label", label);
    path.setAttribute("aria-pressed", String(active));
    const keydown = (event: Event) => {
      if (!(event instanceof KeyboardEvent)) return;
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      event.stopPropagation();
      select(id);
    };
    path.addEventListener("keydown", keydown);
    return () => path.removeEventListener("keydown", keydown);
  }, [id, label, active, select]);
  const style = useMemo(
    () => ({
      fillColor,
      fillOpacity: opacity / 100,
      color: "var(--vote-mask)",
      weight: 1,
    }),
    [fillColor, opacity],
  );
  const handlers = useMemo(() => ({ click: () => select(id) }), [id, select]);
  return (
    <Polygon
      ref={polygon}
      positions={positions}
      smoothFactor={0.2}
      pathOptions={style}
      eventHandlers={handlers}
    >
      <Tooltip sticky direction="auto" opacity={1}>
        <span className="block w-[min(11rem,43vw)] whitespace-pre-line break-words">
          {label}
        </span>
      </Tooltip>
    </Polygon>
  );
}

export function ElectoralMap({
  geo,
  far,
  selected,
  select,
  colour,
  caption,
  panel,
  detail,
  focus,
  names,
  opacity,
}: ElectoralMapProps) {
  const { sections, bounds } = useMemo(() => {
    const bounds = new LatLngBounds([]);
    const sections = geo.features.flatMap(({ geometry, properties }) => {
      const id = properties.sezione;
      if (!Number.isInteger(id) || id < 1 || id > 77 || !geometry) return [];
      const positions = coordinates(geometry);
      const extent = new LatLngBounds(positions.flat(2));
      if (!extent.isValid()) return [];
      bounds.extend(extent);
      return [{ id, positions, extent }];
    });
    return { sections, bounds };
  }, [geo]);
  const mask = useMemo(
    () => (far?.geometry ? coordinates(far.geometry) : null),
    [far],
  );
  const current = sections.find(({ id }) => id === selected);

  if (!bounds.isValid()) {
    return <p role="status">Le geometrie stimate non sono disponibili.</p>;
  }

  return (
    <div className="atlas-canvas">
      <MapContainer
        bounds={bounds}
        maxBounds={bounds.pad(1.5)}
        maxBoundsViscosity={1}
        minZoom={9}
        maxZoom={19}
        zoomSnap={0.25}
        zoomControl={false}
        scrollWheelZoom
        className="h-full w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        <ElectoralViewport
          bounds={bounds}
          selectedBounds={current?.extent}
          panel={panel}
          detail={detail}
          focus={focus}
        />
        <AtlasContext places={places} base names={names} />
        <ZoomControl zoomInTitle="Ingrandisci" zoomOutTitle="Riduci" />
        {sections.map(({ id, positions }) => (
          <ElectoralSection
            key={id}
            id={id}
            positions={positions}
            fillColor={colour(id)}
            opacity={opacity}
            active={selected === id}
            select={select}
            label={caption(id)}
          />
        ))}
        <Pane
          name="electoral-distance"
          style={{ zIndex: 410, pointerEvents: "none" }}
        >
          {mask && (
            <Polygon
              positions={mask}
              interactive={false}
              smoothFactor={0.2}
              pathOptions={{
                stroke: false,
                fillColor: "var(--vote-mask)",
                fillOpacity: 0.55,
              }}
            />
          )}
        </Pane>
        <Pane
          name="electoral-selection"
          style={{ zIndex: 420, pointerEvents: "none" }}
        >
          {current && (
            <Polygon
              positions={current.positions}
              interactive={false}
              smoothFactor={0.2}
              pathOptions={{
                fill: false,
                color: "var(--vote-selection)",
                weight: 2.8,
              }}
            />
          )}
        </Pane>
      </MapContainer>
    </div>
  );
}
