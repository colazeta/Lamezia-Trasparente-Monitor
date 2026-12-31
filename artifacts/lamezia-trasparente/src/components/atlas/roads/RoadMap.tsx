import { etichetteZone } from "@/lib/zoneCitta";
import { journeyCamera } from "@/lib/spatial/atlasJourney";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  Pane,
  Polyline,
  SVGOverlay,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import context from "./context.json";
import { latLngBounds, type LatLngTuple } from "leaflet";
import { MapPinOff, Maximize } from "lucide-react";
import { type Area, locations } from "./model";

const tones = [
  "var(--rs-zero)",
  "var(--rs-low)",
  "var(--rs-medium)",
  "var(--rs-high)",
];
function tone(n: number) {
  return tones[n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3];
}

// Label anchors are only for orientation, never for geocoding reports.
const labels: Array<[string, number, number]> = [
  ["Mar Tirreno", 38.895, 16.195],
  ...etichetteZone.map(({ name, lat, lon }): [string, number, number] => [name, lat, lon]),
];
/** Un nome compare se non ne copre un altro già scritto. */
function visibili(posto: (lat: number, lon: number) => { x: number; y: number }, corpo: number) {
  const presi: { x: number; y: number; m: number }[] = [];
  return labels.flatMap(([name, lat, lon]) => {
    const { x, y } = posto(lat, lon), m = name.length * corpo * 0.29 + 4;
    if (presi.some((p) => Math.abs(p.x - x) < p.m + m && Math.abs(p.y - y) < corpo * 1.7)) return [];
    presi.push({ x, y, m });
    return [{ name, x, y }];
  });
}
function Background() {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  const [sw, ne] = context.bounds as LatLngTuple[];
  const corner = map.project([ne[0], sw[1]], zoom);
  const size = map.project(ne, zoom).x - corner.x;
  const [detail, setDetail] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    const update = () => setZoom(map.getZoom());
    map.on("zoomend", update);
    return () => {
      map.off("zoomend", update);
    };
  }, [map]);
  return (
    <>
      <Pane name="rs-context" style={{ zIndex: 150, pointerEvents: "none" }}>
        <SVGOverlay
          bounds={context.bounds as LatLngTuple[]}
          attributes={{
            viewBox: "-5000 -5000 10000 10000",
            preserveAspectRatio: "none",
          }}
          attribution='<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>'
        >
          <rect
            x={-5000}
            y={-5000}
            width={10000}
            height={10000}
            fill="var(--rs-paper)"
          />
          <path d={context.sea} fill="var(--rs-sea)" />
          <path d={context.green} fill="var(--rs-green)" />
          <path d={context.urban} fill="var(--rs-urban)" />
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path
              d={context.water}
              stroke="var(--rs-stream)"
              strokeWidth={1.3}
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={context.rail}
              stroke="var(--rs-rail)"
              strokeWidth={1.2}
              strokeDasharray="5 3"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={context.runway}
              stroke="var(--rs-runway)"
              strokeWidth={14}
            />
            <path
              d={context.streets}
              stroke="var(--rs-road)"
              strokeWidth={zoom >= 14 ? 2 : 0.9}
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={context.main}
              stroke="var(--rs-road-edge)"
              strokeWidth={zoom >= 14 ? 5 : 3}
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={context.main}
              stroke="var(--rs-road)"
              strokeWidth={zoom >= 14 ? 3.5 : 1.75}
              vectorEffect="non-scaling-stroke"
            />
          </g>
        </SVGOverlay>
      </Pane>
      {!detail && (
        <Pane name="rs-names" style={{ zIndex: 425, pointerEvents: "none" }}>
          <SVGOverlay
            bounds={context.bounds as LatLngTuple[]}
            attributes={{
              viewBox: "0 0 " + size + " " + size,
              preserveAspectRatio: "none",
            }}
          >
            {visibili((lat, lon) => map.project([lat, lon], zoom).subtract(corner), zoom < 12 ? 10 : 12).map(({ name, x, y }) => {
              return (
                <text
                  key={name}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  paintOrder="stroke"
                  stroke="var(--rs-road)"
                  strokeWidth="3"
                  strokeLinejoin="round"
                  fontSize={zoom < 12 ? 10 : 12}
                  fontWeight="600"
                  fill="var(--rs-map-label)"
                >
                  {name}
                </text>
              );
            })}
          </SVGOverlay>
        </Pane>
      )}
      {detail && (
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{
            tileerror: () => {
              setDetail(false);
              setError(true);
            },
          }}
        />
      )}
      <button
        className="rs-layer"
        type="button"
        aria-pressed={detail}
        onClick={() => {
          setError(false);
          setDetail(!detail);
        }}
      >
        {detail ? "Base locale" : "Dettaglio OSM"}
      </button>
      {error && (
        <span role="status" className="rs-basemap">
          Sfondo online non disponibile. Resta la base locale.
        </span>
      )}
    </>
  );
}

function ZoomTo({ bounds }: { bounds: LatLngTuple[] }) {
  const map = useMap();
  const firstBounds = useRef(bounds);
  const [center] = useState(journeyCamera);
  useEffect(() => {
    const incoming = center && firstBounds.current === bounds;
    function fit() {
      map.invalidateSize();
      if (incoming) return;
      if (bounds.length)
        map.fitBounds(latLngBounds(bounds), {
          padding: [26, 26],
          maxZoom: 16,
          animate: false,
        });
    }
    fit();
    if (incoming) map.setView([center[0], center[1]], center[2], { animate: false });
    const observer = new ResizeObserver(fit);
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [bounds, map, center]);
  return (
    <button
      type="button"
      className="rs-fit"
      aria-label="Inquadra i risultati"
      onClick={() => {
        if (bounds.length)
          map.fitBounds(bounds, {
            padding: [26, 26],
            maxZoom: 16,
            animate: false,
          });
      }}
    >
      <Maximize size={17} aria-hidden />
    </button>
  );
}

type Props = {
  items: Area[];
  active: string;
  select: (place: string) => void;
  local: boolean;
};
export function RoadMap({ items, active, select, local }: Props) {
  const draw = useMemo(
    () =>
      items
        .filter((row) => locations.has(row.place))
        .reverse()
        .sort(
          (a, b) => Number(a.place === active) - Number(b.place === active),
        ),
    [items, active],
  );
  const bounds = useMemo(
    () =>
      draw.flatMap((item) => {
        if (active && active !== item.place) return [];
        const geo = locations.get(item.place)!;
        return (
          geo.point.length ? [geo.point] : geo.lines.flat()
        ) as LatLngTuple[];
      }),
    [draw, active],
  );
  if (!bounds.length)
    return (
      <div className="rs-blank">
        <MapPinOff aria-hidden />
        <b>{active || "Nessun tracciato per questi filtri"}</b>
        <p>
          La posizione non è verificabile sulla mappa. I dati restano
          nell’elenco.
        </p>
      </div>
    );
  return (
    <div
      className="rs-map"
      role="region"
      aria-label="Mappa interattiva. Gli stessi luoghi sono selezionabili dall’elenco."
    >
      <MapContainer
        center={[38.93, 16.28]}
        zoom={12}
        zoomSnap={0.25}
        minZoom={10}
        maxZoom={18}
        scrollWheelZoom={false}
      >
        <Background />
        <ZoomTo bounds={bounds} />
        {draw.map(({ place, count, fatal }) => {
          const geo = locations.get(place)!;
          const chosen = active === place;
          const color = tone(count);
          const opacity = active && !chosen ? 0.28 : 0.95;
          const weight = chosen
            ? 9
            : count >= 6
              ? 7
              : count >= 3
                ? 6
                : count
                  ? 5
                  : 3;
          const eventHandlers = { click: () => select(place) };
          const hint = (
            <Tooltip
              sticky={!geo.point.length}
              permanent={chosen}
              direction={chosen ? "top" : "auto"}
            >
              <strong>{place}</strong>
              <br />
              {count} {count === 1 ? "incidente" : "incidenti"} · {fatal}{" "}
              {fatal === 1 ? "mortale" : "mortali"}
            </Tooltip>
          );
          return geo.point.length ? (
            <CircleMarker
              key={place + chosen}
              center={geo.point as LatLngTuple}
              radius={chosen ? 11 : 8}
              pathOptions={{
                color: chosen ? "var(--rs-selected)" : "var(--rs-road)",
                fillColor: color,
                weight: 3,
                opacity,
                fillOpacity: opacity,
              }}
              eventHandlers={eventHandlers}
            >
              {hint}
            </CircleMarker>
          ) : (
            <Polyline
              key={place + chosen}
              positions={geo.lines as LatLngTuple[][]}
              pathOptions={{ color, opacity, weight, lineCap: "round" }}
              eventHandlers={eventHandlers}
            >
              {hint}
            </Polyline>
          );
        })}
      </MapContainer>

      <div className="rs-legend">
        <b>Incidenti</b>
        {["0", "1–2", "3–5", "6 e più"].map((label, i) =>
          i || !local ? (
            <span key={label}>
              <i style={{ background: tones[i] }} />
              {label}
            </span>
          ) : null,
        )}
        {local && <span>● Incrocio</span>}
      </div>
    </div>
  );
}
