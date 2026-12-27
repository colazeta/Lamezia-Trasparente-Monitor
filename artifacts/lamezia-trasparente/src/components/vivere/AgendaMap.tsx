import { useEffect, useMemo, useState } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
  type MarkerProps,
} from "react-leaflet";
import { divIcon, latLngBounds } from "leaflet";
import "leaflet/dist/leaflet.css";
import { approximate, joinNear, places, type Appointment } from "@/lib/vivere";

interface Spot {
  id: string;
  point: [number, number];
  venues: string[];
  count: number;
  vague: boolean;
}

function spotsOf(items: Appointment[]) {
  const spots = new Map<string, Spot>();
  for (const e of items) {
    const { point } = places[e.place];
    if (!point) continue;
    const id = point.join(",");
    const spot = spots.get(id) ?? {
      id,
      point,
      venues: [],
      count: 0,
      vague: approximate(places[e.place]),
    };
    if (!spot.venues.includes(e.place)) spot.venues.push(e.place);
    spot.count++;
    spots.set(id, spot);
  }
  return [...spots.values()];
}

const names = (venues: string[]) =>
  [...new Set(venues.map((v) => places[v].name))].join(", ");

const escapeHtml = (s: string) =>
  s.replace(/[&<>"]/g, (c) => "&#" + c.charCodeAt(0) + ";");

function Pins({
  spots,
  venue,
  choose,
}: {
  spots: Spot[];
  venue: string;
  choose: (venue: string) => void;
}) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  const key = spots.map((s) => s.id).join(" ");
  const selected = spots.find((s) => s.venues.includes(venue));
  useEffect(() => {
    if (selected)
      map.setView(
        selected.point,
        selected.vague ? 15 : Math.max(map.getZoom(), 17),
      );
    else if (spots.length)
      map.fitBounds(latLngBounds(spots.map((s) => s.point)), {
        padding: [36, 36],
        maxZoom: 16,
      });
    // Only a new selection or a new set of places moves the map.
  }, [map, key, selected?.id]);
  const groups = joinNear(
    spots.map((spot) => ({ ...map.project(spot.point, zoom), spot })),
    34,
  );
  return (
    <>
      {spots
        .filter((s) => s.vague)
        .map((s) => (
          <Circle
            key={"zona-" + s.id}
            center={s.point}
            radius={places[s.venues[0]].precision === "zona" ? 260 : 110}
            className="vl-zone"
            interactive={false}
          />
        ))}
      {groups.map(({ members }) => {
        const all = members.map((m) => m.spot);
        const count = all.reduce((sum, s) => sum + s.count, 0);
        const venues = all.flatMap((s) => s.venues);
        const active = venues.includes(venue);
        const label =
          names(venues) + " · " + count + (count === 1 ? " data" : " date");
        return (
          <Marker
            key={all.map((s) => s.id).join(" ") + active + count}
            position={all[0].point}
            title={label}
            zIndexOffset={active ? 1000 : 0}
            icon={
              divIcon({
                className:
                  "vl-pin" +
                  (active ? " is-active" : "") +
                  (all.every((s) => s.vague) ? " is-vague" : ""),
                html:
                  '<b aria-hidden="true">' +
                  count +
                  '</b><span class="sr-only">' +
                  escapeHtml(label) +
                  "</span>",
                iconSize: [36, 36],
                iconAnchor: [18, 18],
              }) as unknown as MarkerProps["icon"]
            }
            eventHandlers={{
              click: () => {
                if (all.length > 1 && map.getZoom() < 18)
                  map.fitBounds(latLngBounds(all.map((s) => s.point)), {
                    padding: [60, 60],
                    maxZoom: 18,
                  });
                else choose(active ? "" : venues[0]);
              },
            }}
          />
        );
      })}
    </>
  );
}

export default function AgendaMap({
  items,
  venue,
  choose,
}: {
  items: Appointment[];
  venue: string;
  choose: (venue: string) => void;
}) {
  const [tileError, setTileError] = useState(false);
  const spots = useMemo(() => spotsOf(items), [items]);
  const unplaced = [
    ...new Set(items.filter((e) => !places[e.place].point).map((e) => e.place)),
  ];
  return (
    <section className="vl-map" aria-label="Mappa degli appuntamenti">
      {spots.length > 0 && (
        <MapContainer
          bounds={latLngBounds(spots.map((s) => s.point))}
          boundsOptions={{ padding: [36, 36], maxZoom: 16 }}
          scrollWheelZoom={false}
          className="vl-map-canvas"
        >
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            eventHandlers={{ tileerror: () => setTileError(true) }}
          />
          <Pins spots={spots} venue={venue} choose={choose} />
        </MapContainer>
      )}
      <p>
        {spots.some((s) => s.vague) &&
          "Il cerchio tratteggiato indica una via o una zona, non un indirizzo. "}
        {unplaced.length > 0 && "Fuori mappa: " + names(unplaced) + "."}
      </p>
      {tileError && (
        <p>La mappa non si è caricata del tutto. L’elenco resta completo.</p>
      )}
    </section>
  );
}
