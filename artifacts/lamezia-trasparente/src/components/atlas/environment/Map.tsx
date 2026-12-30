import { contornoZona } from "@/lib/zonaInPunto";
import { useEffect, useState } from "react";
import {
  Circle,
  CircleMarker,
  ImageOverlay,
  MapContainer,
  Polygon,
  ScaleControl,
  SVGOverlay,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import { latLngBounds, type LatLngTuple } from "leaflet";
import context from "../roads/context.json";
import {
  border,
  hour,
  places,
  label,
  names,
  shortDate,
  trusted,
  visibleReadings,
  type Episode,
  type recurrence,
  type XY,
} from "./model";

const town = border.map(([x, y]): LatLngTuple => [y, x]);
const centre = (p: XY): LatLngTuple => [p.y, p.x];
type Cell = ReturnType<typeof recurrence>[number];
type Props = {
  items: Episode[];
  selected?: Episode;
  cells?: Cell[];
  cell?: Cell;
  cycle: string;
  select: (id: string) => void;
  selectCell: (id: string) => void;
};
const localCredit =
  '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>';
const sirBounds: [LatLngTuple, LatLngTuple] = [
  [38.846, 16.207],
  [38.894, 16.286],
];

function Fit({ selected, cell }: { selected?: Episode; cell?: Cell }) {
  const map = useMap();
  useEffect(() => {
    const o = selected?.origin;
    const target = o
      ? latLngBounds([centre(o)]).pad(0)
      : latLngBounds(cell ? contornoZona(cell.id).flat(2) : town);
    if (o) {
      target.extend([o.y - o.radius / 111100, o.x - o.radius / 86700]);
      target.extend([o.y + o.radius / 111100, o.x + o.radius / 86700]);
      for (const p of selected!.points) target.extend(centre(p));
    }
    function fit() {
      map.invalidateSize();
      map.fitBounds(target, {
        animate: false,
        padding: [26, 26],
        maxZoom: o ? 16 : 14,
      });
    }
    fit();
    if (!window.ResizeObserver) return;
    const observer = new ResizeObserver(fit);
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map, selected?.id, selected?.points.length, cell?.id]);
  return null;
}
function Local() {
  return (
    <SVGOverlay
      pane="tilePane"
      bounds={context.bounds as LatLngTuple[]}
      attribution={localCredit}
      attributes={{
        viewBox: "-5000 -5000 10000 10000",
        preserveAspectRatio: "none",
      }}
    >
      <rect
        x={-5000}
        y={-5000}
        width={10000}
        height={10000}
        fill="var(--oa-paper)"
      />
      <path d={context.sea} fill="var(--oa-sea)" />
      <path d={context.green} fill="var(--oa-green)" />
      <path d={context.urban} fill="var(--oa-urban)" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d={context.water}
          stroke="var(--oa-stream)"
          strokeWidth={1.3}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={context.rail}
          stroke="var(--oa-rail)"
          strokeWidth={1.1}
          strokeDasharray="5 3"
          vectorEffect="non-scaling-stroke"
        />
        <path d={context.runway} stroke="var(--oa-runway)" strokeWidth={14} />
        <path
          d={context.streets}
          stroke="var(--oa-road)"
          strokeWidth={0.9}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={context.main}
          stroke="var(--oa-road-edge)"
          strokeWidth={4}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={context.main}
          stroke="var(--oa-road)"
          strokeWidth={2.5}
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </SVGOverlay>
  );
}
function Layers({
  items,
  selected,
  cells,
  cell,
  cycle,
  select,
  selectCell,
}: Props) {
  const o = selected?.origin;
  const sir = selected?.id === "ex-sir-20260628";
  const [mode, setMode] = useState<"local" | "osm" | "sat">(
    sir ? "sat" : "local",
  );
  const [failed, setFailed] = useState(false);
  const sat = mode === "sat" && sir;
  const map = useMap();
  useEffect(() => {
    setMode(sir ? "sat" : "local");
    setFailed(false);
  }, [sir]);
  const error = () => {
    setFailed(true);
    setMode("local");
  };
  return (
    <>
      <Fit selected={selected} cell={cell} />
      {mode === "osm" ? (
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution={localCredit}
          eventHandlers={{ tileerror: error }}
        />
      ) : (
        <Local />
      )}
      {sat && (
        <ImageOverlay
          bounds={sirBounds}
          url="/data/ambiente/ex-sir-20260627.webp"
          attribution="Copernicus Sentinel-2 mod. (2026)"
          eventHandlers={{ error }}
        />
      )}
      <Polygon
        positions={town}
        interactive={false}
        pathOptions={{
          color: "var(--oa-border)",
          weight: 1.6,
          dashArray: "5 3",
          fill: false,
        }}
      />
      {mode === "local" &&
        !selected &&
        places.map(([name, lat, lon]) => (
          <CircleMarker
            key={name}
            center={[lat, lon]}
            radius={1}
            interactive={false}
            opacity={0}
            fillOpacity={0}
          >
            <Tooltip className="oa-name" permanent direction="center">
              {name}
            </Tooltip>
          </CircleMarker>
        ))}
      {!selected &&
        cells?.map((c) => (
          <Polygon
            key={c.id}
            positions={contornoZona(c.id)}
            pathOptions={{
              weight: cell === c ? 3 : 1,
              color: "var(--oa-grid-border)",
              fillColor:
                c.days >= 6
                  ? "var(--oa-high)"
                  : c.days >= 4
                    ? "var(--oa-middle)"
                    : "var(--oa-low)",
              fillOpacity: 0.77,
            }}
            eventHandlers={{ click: () => selectCell(c.id) }}
          >
            <Tooltip>
              {c.name} · {c.days} giorni
            </Tooltip>
          </Polygon>
        ))}
      {!cells &&
        !selected &&
        items.map(
          (e) =>
            e.origin && (
              <CircleMarker
                key={e.id}
                center={centre(e.origin)}
                radius={e.record ? 9 : e.points.length > 1 ? 6 : 4.5}
                pathOptions={{
                  fillOpacity: 0.84,
                  weight: 1.1,
                  color: "var(--oa-road)",
                  fillColor: e.record
                    ? "var(--oa-observed)"
                    : e.points.length > 1
                      ? "var(--oa-high)"
                      : "var(--oa-low)",
                }}
                eventHandlers={{ click: () => select(e.id) }}
              >
                <Tooltip>
                  {label(e)} · {shortDate(e.date)}
                </Tooltip>
              </CircleMarker>
            ),
        )}
      {o && (
        <Circle
          center={centre(o)}
          radius={o.radius}
          pathOptions={{
            color: sat ? "var(--oa-ring)" : "var(--oa-high)",
            fillColor: "var(--oa-low)",
            fillOpacity: 0.12,
            dashArray: "7 5",
            weight: 2.5,
          }}
        >
          <Tooltip>
            {o.method === "documentato"
              ? "Precisione riportata"
              : "Area di ricerca indicativa"}{" "}
            · {o.radius} m
          </Tooltip>
        </Circle>
      )}
      {selected &&
        visibleReadings(selected, cycle).map((p, i) => (
          <CircleMarker
            key={[p.t, p.s, i].join("-")}
            center={centre(p)}
            radius={p.s === "FCI" ? 8 : 6}
            pathOptions={{
              fillColor: !trusted(p)
                ? "var(--oa-unverified)"
                : p.s === "FCI"
                  ? "var(--oa-middle)"
                  : "var(--oa-observed)",
              color: "var(--oa-road)",
              weight: 2,
              fillOpacity: 1,
            }}
          >
            <Tooltip>
              {names[p.s]} · {hour(p.t)} · {p.mw.toLocaleString("it-IT")} MW
            </Tooltip>
          </CircleMarker>
        ))}
      {o?.method === "documentato" && (
        <CircleMarker
          center={centre(o)}
          radius={7}
          color="var(--oa-road)"
          fillColor="var(--oa-point)"
          fillOpacity={1}
        >
          <Tooltip>Innesco documentato</Tooltip>
        </CircleMarker>
      )}
      <div
        className="oa-maptools"
        onDoubleClick={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-pressed={mode === "local"}
          onClick={() => setMode("local")}
        >
          Base
        </button>
        <button
          type="button"
          aria-pressed={mode === "osm"}
          onClick={() => {
            setFailed(false);
            setMode("osm");
          }}
        >
          Strade
        </button>
        {sir && (
          <button
            type="button"
            aria-pressed={sat}
            onClick={() => setMode("sat")}
          >
            27 giu · S2
          </button>
        )}
        <button
          type="button"
          aria-label="Ripristina l’inquadratura"
          title="Ripristina l’inquadratura"
          onClick={() =>
            map.fitBounds(latLngBounds(town), { padding: [24, 24] })
          }
        >
          Città
        </button>
      </div>
      {failed && (
        <span role="status" className="oa-map-error">
          Sfondo non disponibile. Resta la base locale.
        </span>
      )}
    </>
  );
}
export default function ObservationMap(props: Props) {
  return (
    <section
      className="oa-map"
      aria-label="Mappa delle osservazioni. Tutti gli episodi sono consultabili anche dall’elenco."
    >
      <MapContainer
        center={[38.93, 16.28]}
        zoom={12}
        minZoom={10}
        maxZoom={18}
        zoomSnap={0.25}
        scrollWheelZoom={false}
      >
        <ScaleControl imperial={false} maxWidth={78} />
        <Layers {...props} />
      </MapContainer>
    </section>
  );
}
