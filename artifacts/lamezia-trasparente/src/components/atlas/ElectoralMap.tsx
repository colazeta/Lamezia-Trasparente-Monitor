import { useEffect, useMemo, useRef } from "react";
import { LatLngBounds, type LatLngTuple } from "leaflet";
import {
  CircleMarker,
  MapContainer,
  Pane,
  Polygon,
  ScaleControl,
  Tooltip,
  ZoomControl,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

type Area = GeoJSON.MultiPolygon | GeoJSON.Polygon;

type ElectoralMapProps = {
  geo: GeoJSON.FeatureCollection<Area, { sezione: number; supporto: string }>;
  far?: GeoJSON.Feature<Area> | null;
  selected: number;
  select: (n: number) => void;
  colour: (n: number) => string;
  caption: (n: number) => string;
};

// Inquadrature di navigazione. Non localizzano i seggi e non definiscono i confini.
const centres: [string, LatLngTuple][] = [
  ["Nicastro", [38.97023, 16.31925]],
  ["Sambiase", [38.96284, 16.28442]],
  ["Sant’Eufemia", [38.92013, 16.25221]],
];

function coordinates(geometry: Area): LatLngTuple[][][] {
  const parts =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return parts.map((rings) =>
    rings.map((ring) => ring.map(([lng, lat]): LatLngTuple => [lat, lng])),
  );
}

function MapAccessibility() {
  const map = useMap();
  useEffect(() => {
    const node = map.getContainer();
    node.setAttribute("role", "region");
    node.setAttribute(
      "aria-label",
      "Sezioni elettorali stimate di Lamezia Terme. Usa le frecce per spostarti e i tasti più e meno per lo zoom.",
    );
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() =>
      map.invalidateSize({ animate: false }),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [map]);
  return null;
}

const button =
  "min-h-10 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50";

export function ElectoralMap({
  geo,
  far,
  selected,
  select,
  colour,
  caption,
}: ElectoralMapProps) {
  const map = useRef<ReturnType<typeof useMap> | null>(null);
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
    <figure className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
      <div className="relative isolate">
        <MapContainer
          ref={map}
          bounds={bounds}
          boundsOptions={{ padding: [24, 24] }}
          maxBounds={bounds.pad(0.35)}
          minZoom={9}
          maxZoom={19}
          zoomSnap={0.1}
          zoomAnimation={false}
          zoomControl={false}
          scrollWheelZoom={false}
          attributionControl={false}
          className="h-[clamp(350px,53svh,620px)] w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          style={{ backgroundColor: "var(--vote-canvas)" }}
        >
          <MapAccessibility />
          <ZoomControl zoomInTitle="Ingrandisci" zoomOutTitle="Riduci" />
          <ScaleControl imperial={false} />
          {centres.map(([name, centre], i) => (
            <CircleMarker
              key={name}
              center={centre}
              radius={0}
              interactive={false}
              pathOptions={{ stroke: false, fill: false }}
            >
              <Tooltip
                permanent
                interactive={false}
                direction={i === 1 ? "left" : "right"}
                offset={[0, i === 0 ? -8 : 0]}
                opacity={0.92}
                className="!px-1 !py-0 !text-[11px] !font-semibold !text-slate-800"
              >
                {name}
              </Tooltip>
            </CircleMarker>
          ))}
          {sections.map(({ id, positions }) => (
            <Polygon
              key={id}
              positions={positions}
              smoothFactor={0.2}
              pathOptions={{
                fillColor: colour(id),
                fillOpacity: 0.96,
                color: "var(--vote-mask)",
                weight: 0.9,
              }}
              eventHandlers={{ click: () => select(id) }}
            >
              <Tooltip sticky direction="auto" opacity={1}>
                <span className="block w-[min(11rem,43vw)] whitespace-pre-line break-words text-sm text-slate-900">
                  {caption(id)}
                </span>
              </Tooltip>
            </Polygon>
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
                  fillOpacity: 0.73,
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
        <span className="pointer-events-none absolute right-3 top-3 z-[500] rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-950 shadow-sm">
          Confini stimati
        </span>
      </div>
      <div
        className="flex flex-wrap gap-2 p-3"
        role="group"
        aria-label="Inquadrature della mappa"
      >
        <button
          type="button"
          className={button}
          onClick={() =>
            map.current?.fitBounds(bounds, {
              padding: [24, 24],
              animate: false,
            })
          }
        >
          Comune
        </button>
        {centres.map(([name, centre]) => (
          <button
            key={name}
            type="button"
            className={button}
            onClick={() =>
              map.current?.setView(centre, 14.5, { animate: false })
            }
          >
            {name}
          </button>
        ))}
        <button
          type="button"
          className={button}
          disabled={!current}
          onClick={() =>
            current &&
            map.current?.fitBounds(current.extent, {
              padding: [30, 30],
              maxZoom: 18,
              animate: false,
            })
          }
        >
          Inquadra selezione
        </button>
      </div>
      <figcaption
        className="px-3 pb-3 text-sm text-muted-foreground"
        aria-live="polite"
      >
        {selected === 78
          ? "La sezione 78 è ospedaliera e non ha un territorio di riferimento."
          : current
            ? caption(current.id)
            : "Seleziona un’area per leggere i dati della sezione."}
        {mask &&
          " Le aree più tenui distano oltre 150 m dai punti usati per la stima."}
      </figcaption>
    </figure>
  );
}
