import { journeyCamera } from "@/lib/spatial/atlasJourney";
import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import * as L from "leaflet";
import { Scan } from "lucide-react";
import { AtlasContext } from "../atlas/AtlasContext";
import {
  type Data,
  type Mode,
  type Service,
  type Feature,
  type XY,
  availability,
  decimal,
  geometry,
  gradeColor,
  ink,
  mapInk,
  incidentColors,
  segmentName,
  sumCounts,
  timeLabel,
} from "./model";

type Props = {
  data: Data;
  mode: Mode;
  onlyTracks: boolean;
  service: Service;
  minutes: number;
  section: string;
  selected?: Feature;
  street: string;
  segment: number;
  year: string;
  choose: (id: string) => void;
  setStreet: (value: string) => void;
  setSection: (id: string) => void;
  setSegment: (index: number) => void;
};
const places = [
  { name: "Nicastro", lat: 38.97006, lon: 16.31684, tier: 1 },
  { name: "Sambiase", lat: 38.96542, lon: 16.28359, tier: 1 },
  { name: "Sant’Eufemia", lat: 38.92712, lon: 16.24582, tier: 1 },
  { name: "Marinella", lat: 38.92032, lon: 16.215, tier: 2 },
  { name: "Ginepri", lat: 38.9008, lon: 16.222, tier: 2 },
  { name: "Zangarona", lat: 38.9878, lon: 16.338, tier: 2 },
  { name: "Caronte", lat: 38.9761, lon: 16.25, tier: 2 },
  { name: "San Pietro Lametino", lat: 38.8694, lon: 16.27946, tier: 3 },
];
function textNode(label: string) {
  const el = document.createElement("span");
  el.textContent = label;
  return el;
}
function Layers({
  reset,
  tiles,
  ...p
}: Props & { reset: number; tiles: boolean }) {
  const map = useMap() as unknown as L.Map;
  const {
    mode,
    onlyTracks,
    selected,
    section,
    street,
    segment,
    minutes,
    service,
    data,
    year,
    choose,
    setSegment,
    setStreet,
    setSection,
  } = p;
  const { network, comparison, grades, access } = data;
  const camera = useRef("");
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  useEffect(() => {
    const renderer = L.canvas({ padding: 0.25, tolerance: 4 }).addTo(map);
    const layers = L.layerGroup().addTo(map);
    const framing = L.latLngBounds([]);
    function plot(layer: L.Path, label: string, action?: () => void) {
      layer
        .addTo(layers)
        .bindTooltip(textNode(label), { sticky: true, direction: "top" });
      if (action) layer.on("click", action);
      else layer.bindPopup(textNode(label));
    }
    function dot(
      point: XY,
      color: string,
      radius: number,
      label: string,
      action?: () => void,
    ) {
      plot(
        L.circleMarker(point, {
          renderer,
          color: mapInk.outline,
          weight: 2,
          radius,
          fillOpacity: 1,
          fillColor: color,
        }),
        label,
        action,
      );
    }
    if (!tiles && mode !== "pendenze") {
      const roads = grades.flatMap(([, segments]) =>
        segments.map(([, line]) => line),
      );
      L.polyline(roads, {
        renderer,
        interactive: false,
        weight: 1.35,
        opacity: 0.48,
        color: mapInk.street,
      }).addTo(layers);
    }
    const route =
      mode === "rete" || mode === "incidenti" ? selected : undefined;
    const near = route ? comparison.routes[route.id]?.near : [];
    if (mode === "accesso") {
      for (const s of access.sections) {
        const seconds = s.times[service];
        const active = section === s.id;
        const shape = L.polygon(s.polygons, {
          renderer,
          weight: active ? 3 : 0.75,
          color: active ? mapInk.focus : mapInk.outline,
          fillColor: availability(seconds, minutes),
          fillOpacity: active ? 0.98 : 0.77,
        });
        plot(
          shape,
          "Sezione " + Number(s.id.slice(6)) + " · " + timeLabel(seconds),
          () => setSection(s.id),
        );
        if (
          active ||
          (!section &&
            s.population !== null &&
            seconds !== null &&
            seconds <= minutes * 60)
        )
          framing.extend(shape.getBounds());
        if (active) dot(s.point, mapInk.origin, 5, "Origine della stima");
      }
      for (const s of access.stops.filter((s) => s.kind === service)) {
        dot(s.point, mapInk.service, 6, s.name);
        if (!section) framing.extend(s.point);
      }
    }
    if (mode === "pendenze") {
      for (const [name, parts] of grades) {
        if (street && name !== street) continue;
        for (const [grade, points] of parts) {
          const line = L.polyline(points, {
            renderer,
            color: gradeColor(grade),
            weight: street ? 7 : 3.6,
            opacity: 0.95,
          });
          plot(
            line,
            name + " · " + decimal(grade) + "%",
            street ? undefined : () => setStreet(name),
          );
          framing.extend(line.getBounds());
        }
      }
    }
    if (mode === "incidenti") {
      comparison.segments.forEach((s, i) => {
        const n = sumCounts([s], year)[0];
        const highlight = i === segment || near?.includes(i);
        if (highlight)
          L.polyline(s.lines, {
            renderer,
            weight: 13,
            color: mapInk.outline,
            interactive: false,
          }).addTo(layers);
        const line = L.polyline(s.lines, {
          renderer,
          color: incidentColors[n === 0 ? 0 : n <= 2 ? 1 : 2],
          weight: highlight ? 9 : 6,
          opacity: segment < 0 || highlight ? 1 : 0.4,
        });
        plot(line, segmentName(s) + " · " + n + " con lesioni", () =>
          setSegment(i),
        );
        if (i === segment || (!route && segment < 0))
          framing.extend(line.getBounds());
      });
    }
    function draw(f: Feature, active: boolean) {
      const pts = geometry(f);
      const cat = f.properties.categoria;
      const color = ink[cat];
      const label =
        (f.properties.conteggio_piste ? "Pista" : f.id) +
        " · " +
        f.properties.nome;
      if (pts.length === 1)
        dot(pts[0], color, active ? 10 : 7, label, () => choose(f.id));
      else {
        const dashArray =
          cat === "ipotesi_di_studio"
            ? "9 7"
            : cat === "progetto_ricostruito_indicativo"
              ? "3 6"
              : undefined;
        const weight = active ? 6 : cat === "pista_mappata_osm" ? 5 : 3.5;
        if (active)
          L.polyline(pts, {
            renderer,
            interactive: false,
            color: mapInk.outline,
            weight: weight + 3,
            opacity: 0.92,
          }).addTo(layers);
        plot(
          L.polyline(pts, {
            renderer,
            weight,
            color,
            dashArray,
            opacity: !active && route ? 0.48 : 1,
          }),
          label,
          () => choose(f.id),
        );
        if (active) {
          dot(pts[0], color, 6, f.properties.da || "Estremo");
          dot(pts[pts.length - 1], color, 6, f.properties.a || "Estremo");
        }
      }
      if (!route || active) pts.forEach((x) => framing.extend(x));
    }
    if (mode === "rete") {
      for (const cat of [
        "ipotesi_di_studio",
        "progetto_ricostruito_indicativo",
        "pista_mappata_osm",
        "area_da_verificare",
      ]) {
        if (onlyTracks && cat !== "pista_mappata_osm") continue;
        for (const f of network.features) {
          if (f.properties.categoria === cat && f !== route) draw(f, false);
        }
      }
    }
    if (route) draw(route, true);
    const key = [
      mode,
      onlyTracks,
      route?.id,
      mode === "pendenze" ? street : "",
      mode === "accesso" ? section : "",
      mode === "incidenti" ? segment : "",
      reset,
    ].join("/");
    if (camera.current !== key && framing.isValid()) {
      map.invalidateSize();
      const center = !camera.current && !section && !route && journeyCamera();
      if (center) map.setView([center[0], center[1]], center[2], { animate: false });
      else map.fitBounds(framing, {
        padding: [30, 30],
        maxZoom: mode === "accesso" ? 15 : 16,
        animate: false,
      });
      camera.current = key;
    }
    return () => {
      layers.remove();
      renderer.remove();
    };
  }, [
    map,
    network,
    comparison,
    grades,
    access,
    mode,
    onlyTracks,
    selected,
    section,
    street,
    segment,
    service,
    minutes,
    year,
    reset,
    tiles,
    choose,
    setSegment,
    setStreet,
    setSection,
  ]);
  return null;
}
export function BikeMap(props: Props) {
  const [tiles, setTiles] = useState(false);
  const [reset, setReset] = useState(0);
  return (
    <div
      className="bike-map atlas-canvas"
      role="region"
      aria-label="Mappa di Lamezia Terme"
    >
      <MapContainer
        center={[38.95, 16.3]}
        zoom={12}
        minZoom={10}
        maxZoom={18}
        zoomSnap={0.1}
        scrollWheelZoom={false}
        style={{ width: "100%", height: "100%" }}
      >
        {tiles && (
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'
          />
        )}
        <AtlasContext places={places} names base={!tiles} />
        <Layers {...props} reset={reset} tiles={tiles} />
      </MapContainer>
      <div className="bike-map-tools">
        <button
          type="button"
          onClick={() => setReset((r) => r + 1)}
          title="Inquadra la selezione"
          aria-label="Inquadra la selezione"
        >
          <Scan size={18} />
        </button>
        <button
          type="button"
          aria-pressed={tiles}
          onClick={() => setTiles((t) => !t)}
        >
          {tiles ? "Sfondo semplice" : "Mostra stradario"}
        </button>
      </div>
      <a className="bike-credit" href="https://www.openstreetmap.org/copyright">
        © OpenStreetMap contributors
      </a>
    </div>
  );
}
