import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import {
  geoJSON,
  featureGroup,
  circleMarker,
  type Map as LeafletMap,
  type Path,
} from "leaflet";
import { LocateFixed, Scan } from "lucide-react";
import { AtlasContext } from "../AtlasContext";
import { atlasColors, atlasScale } from "@/lib/spatial/atlasView";
import { features } from "./Map";
import { last, defaults, quote, title, fmt } from "./model";
import {
  sections,
  sheets,
  display,
  details,
  vacancy,
  type Selection,
  type Colour,
} from "./microModel";
const palette = atlasScale([1, 2, 3, 4, 5]).map((x) => x.color);
const limits = {
  sale: [550, 700, 850, 1000],
  rent: [2.5, 3.5, 4.5, 5.5],
  homes: [10, 20, 30, 40],
};
const unit = {
  sale: "€/m²",
  rent: "€/m² al mese",
  homes: "% senza residenti abituali",
};
const fill = (colour: Colour, n: number | null) =>
  n == null
    ? atlasColors.missing
    : palette[limits[colour].filter((x) => n >= x).length];
type Props = {
  s: Selection;
  colour: Colour;
  select: (v: Selection) => void;
  tile: boolean;
};
const allZones = features(last, true);
function Shapes({ s, colour, tile, select, zoom }: { zoom: number } & Props) {
  const map = useMap() as unknown as LeafletMap;
  const click = useRef(select);
  click.current = select;
  const d = details(s);
  useEffect(() => {
    const watch = new ResizeObserver(() =>
      map.invalidateSize({ pan: false, animate: false }),
    );
    watch.observe(map.getContainer());
    return () => watch.disconnect();
  }, [map]);
  useEffect(() => {
    const layer = featureGroup().addTo(map);
    const local = colour === "homes";
    const drawZones = () =>
      geoJSON(allZones, {
        interactive: false,
        style: (f) => {
          const z = f?.properties.zona;
          const q = quote(z, last, {
            ...defaults,
            metric: colour === "rent" ? "rent" : "sale",
          });
          const active = d.parts.some((p) => p.zone === z);
          return {
            fillColor: fill(colour, q?.mid ?? null),
            fillOpacity: local ? 0 : tile ? 0.34 : active ? 0.72 : 0.31,
            weight: local ? 1.5 : 2,
            color: atlasColors.ink,
            opacity: 0.76,
            dashArray: "6 5",
            interactive: false,
          };
        },
        onEachFeature: (f, p) =>
          p.bindTooltip(
            "Zona OMI " + f.properties.zona + " · " + title(f.properties.zona),
          ),
      }).addTo(layer);
    if (!local) drawZones();
    const level = d.bySheet ? "fogli" : "sezioni";
    const set = d.bySheet ? sheets : sections;
    const keys = Object.keys(set).sort(
      (a, b) => +d.ids.includes(a) - +d.ids.includes(b),
    );
    for (const id of keys) {
      const selected = d.ids.includes(id);
      const name = display(level, id);
      const text =
        name +
        (local
          ? vacancy(id) == null
            ? " · dato assente o base ridotta"
            : " · " + fmt(vacancy(id), 1) + "% senza residenti abituali"
          : "");
      const style = {
        weight: selected ? 2.45 : 0.9,
        color: selected ? atlasColors.selected : atlasColors.missingEdge,
        opacity: selected ? 1 : 0.6,
        fillColor: local ? fill(colour, vacancy(id)) : atlasColors.sectionEdge,
        fillOpacity: local
          ? tile
            ? 0.43
            : selected
              ? 0.87
              : 0.66
          : selected
            ? 0.02
            : 0.29,
      };
      const toArea = () => click.current({ layer: level, id });
      const feature = geoJSON(set[id].geometry, {
        style,
        onEachFeature: (_, path) => {
          path.on("click", toArea).bindTooltip(text, { sticky: true });
          path.on("mouseover", () => {
            (path as Path).setStyle({ weight: 3, color: atlasColors.pin });
          });
          path.on("mouseout", () => {
            (path as Path).setStyle(style);
          });
        },
      }).addTo(layer);
      const path = feature.getLayers()[0] as Path;
      const node = path.getElement();
      if (node) {
        node.setAttribute("role", "button");
        node.setAttribute("aria-label", text);
        node.setAttribute("aria-pressed", String(selected));
        node.setAttribute("tabindex", selected ? "0" : "-1");
        node.addEventListener("keydown", (e) => {
          if (e instanceof KeyboardEvent && ["Enter", " "].includes(e.key)) {
            e.preventDefault();
            e.stopPropagation();
            toArea();
          }
        });
      }
      if (selected) {
        feature.bindTooltip(name.replace(/^.*sezione /, ""), {
          permanent: true,
          direction: "center",
          className: "md-number",
          interactive: false,
        });
      }
    }
    if (local) drawZones();
    d.markers.forEach(([lon, lat, n]) =>
      circleMarker([lat, lon], {
        radius: Math.min(7, 3 + Math.sqrt(n) / 1.6),
        weight: 1.55,
        color: atlasColors.sectionEdge,
        fillColor: atlasColors.ink,
        fillOpacity: 1,
        interactive: false,
      }).addTo(layer),
    );
    return () => {
      layer.remove();
    };
  }, [map, s.id, s.layer, colour, tile]);
  useEffect(() => {
    const objects =
      zoom < 0
        ? allZones.features
        : d.ids.map((id) => (d.bySheet ? sheets : sections)[id].geometry);
    const bounds = featureGroup(
      objects.map((item) => geoJSON(item)),
    ).getBounds();
    if (bounds.isValid())
      map.fitBounds(bounds, {
        animate: false,
        padding: [25, 30],
        maxZoom: 17.2,
      });
  }, [s.id, s.layer, map, zoom]);
  return null;
}
export function MicroMap(p: Props) {
  const [zoom, set] = useState(0);
  const grade = limits[p.colour];
  return (
    <>
      <div className="hm-canvas md-canvas">
        <div className="hm-map atlas-canvas">
          <MapContainer
            center={[38.95, 16.3]}
            zoom={13}
            minZoom={9}
            maxZoom={19}
            zoomSnap={0.1}
            zoomDelta={0.75}
            scrollWheelZoom={false}
            style={{ width: "100%", height: "100%" }}
          >
            {p.tile && (
              <TileLayer
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                maxZoom={19}
                attribution='<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'
              />
            )}
            <AtlasContext base={!p.tile} names={false} />
            <Shapes {...p} zoom={zoom} />
          </MapContainer>
          <div className="md-location">
            <button
              className="hm-icon"
              onClick={() => set((x) => Math.abs(x) + 1)}
              title="Inquadra la selezione"
            >
              <Scan size={16} />
              Selezione
            </button>
            <button
              className="hm-icon"
              title="Inquadra il comune"
              onClick={() => set((x) => -Math.abs(x) - 1)}
            >
              <LocateFixed size={16} />
              Città
            </button>
          </div>
        </div>
      </div>
      <div className="hm-legend md-legend">
        <b>{unit[p.colour]}</b>
        {palette.map((colour, i) => (
          <span key={colour}>
            <i style={{ background: colour }} />
            {i === 0
              ? "< " + fmt(grade[0], 1)
              : i === 4
                ? "≥ " + fmt(grade[3], 1)
                : fmt(grade[i - 1], 1) + "–<" + fmt(grade[i], 1)}
          </span>
        ))}
        <span>
          <i style={{ background: atlasColors.missing }} />
          N.d.
        </span>
      </div>
    </>
  );
}
