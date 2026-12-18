import { useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  type MarkerProps,
} from "react-leaflet";
import { divIcon, latLngBounds } from "leaflet";
import "leaflet/dist/leaflet.css";
import { type Appointment, places } from "@/lib/vivere";

export default function AgendaMap({
  items,
  choose,
}: {
  items: Appointment[];
  choose: (venue: string) => void;
}) {
  const [tileError, setTileError] = useState(false);
  const groups = new Map<
    string,
    { point: [number, number]; venues: Set<string>; count: number }
  >();
  const venues = new Map<string, number>();
  let count = 0;
  for (const e of items) {
    venues.set(e.place, (venues.get(e.place) ?? 0) + 1);
    const point = places[e.place].point;
    if (!point) continue;
    const id = point.join(",");
    const g = groups.get(id) ?? { point, venues: new Set<string>(), count: 0 };
    g.venues.add(e.place);
    g.count++;
    groups.set(id, g);
    count++;
  }
  const pins = [...groups.values()];
  function venueButton(v: string) {
    return (
      <button key={v} onClick={() => choose(v)}>
        {places[v].name} ({venues.get(v)})
      </button>
    );
  }
  return (
    <section className="vl-map" aria-label="Luoghi degli appuntamenti">
      <p>
        {count} su {items.length} appuntamenti localizzati. Le altre sedi
        restano nell’elenco. I punti indicano gli edifici o gli spazi, non gli
        ingressi.
      </p>
      {pins.length > 0 && (
        <MapContainer
          key={pins.map((p) => p.point.join(",")).join("-")}
          bounds={latLngBounds(pins.map((p) => p.point))}
          boundsOptions={{ padding: [30, 30], maxZoom: 17 }}
          scrollWheelZoom={false}
          style={{
            height: "min(52vh, 26rem)",
            width: "100%",
            isolation: "isolate",
            borderRadius: "1rem",
          }}
        >
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            eventHandlers={{ tileerror: () => setTileError(true) }}
          />
          {pins.map((g) => (
            <Marker
              key={g.point.join(",")}
              position={g.point}
              title={[...g.venues].map((v) => places[v].name).join(" · ")}
              icon={
                divIcon({
                  className: "vl-pin",
                  html: String(g.count),
                  iconSize: [34, 34],
                }) as unknown as MarkerProps["icon"]
              }
            >
              <Popup>
                <div className="vl-venues">
                  {[...g.venues].map(venueButton)}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      )}
      {tileError && (
        <p>
          Alcune parti della mappa non sono disponibili. Puoi scegliere una sede
          nell’elenco.
        </p>
      )}
      <details>
        <summary>Filtra per luogo ({venues.size})</summary>
        <div className="vl-venues">{[...venues.keys()].map(venueButton)}</div>
      </details>
    </section>
  );
}
