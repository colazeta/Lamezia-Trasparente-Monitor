import { useEffect, useRef } from "react";
import { MapContainer, useMap } from "react-leaflet";
import {
  geoJSON,
  featureGroup,
  marker,
  divIcon,
  popup,
  latLngBounds,
  type Map as LeafletMap,
  type LatLngBounds,
  type Layer,
  type Path,
} from "leaflet";
import { LocateFixed, Scan } from "lucide-react";
import { AtlasContext } from "../AtlasContext";
import { atlasColors, atlasScale } from "@/lib/spatial/atlasView";
import { features } from "./Map";
import { last, fmt } from "./model";
import { sections, sheets, dots, roads } from "./microModel";
import "./changeMap.css";

type Row = {
  name: string;
  change: number | null;
  before: number | null;
  after: number | null;
};
type Props = {
  layer: "sezioni" | "zone" | "fogli" | "vie";
  rows: Record<string, Row>;
  active: string;
  select: (id: string) => void;
  unit: string;
};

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
  { name: "Sant’Eufemia", lat: 38.9202, lon: 16.2529, tier: 1 },
];
const palette = atlasScale([-10, -1, 0, 1, 10], true).map((b) => b.color);
const legend = ["≤ −5%", "−5% < Δ < 0", "0%", "0 < Δ < +5%", "≥ +5%", "N.d."];
function color(n: number | null) {
  if (n == null) return atlasColors.missing;
  return palette[n <= -5 ? 0 : n < 0 ? 1 : n === 0 ? 2 : n < 5 ? 3 : 4];
}
const zones = Object.fromEntries(
  features(last, true).features.map((f) => [
    String(f.properties?.zona),
    { geometry: f.geometry },
  ]),
);
const city = geoJSON(features(last, true)).getBounds();
type Cell = { lat: number; lon: number; ids: string[] };
// A single grid centre can represent several roads. Keep every odonym
// selectable without moving the cell away from its original location.
function roadCells() {
  const cells = new Map<string, Cell>();
  for (const [id, points] of Object.entries(dots)) {
    for (const [lon, lat] of points) {
      const key = lat + "," + lon;
      const cell = cells.get(key) ?? { lat, lon, ids: [] as string[] };
      cell.ids.push(id);
      cells.set(key, cell);
    }
  }
  return cells.values();
}
function message(row: Row, unit: string) {
  const n = row.change;
  if (n == null) return "Confronto non disponibile";
  const sign = n > 0 ? "+" : n < 0 ? "−" : "";
  const rate =
    sign +
    (Math.abs(n) > 0 && Math.abs(n) < 0.01 ? "<0,01" : fmt(Math.abs(n), 2)) +
    "%";
  return (
    rate + "  ·  " + fmt(row.before, 2) + " → " + fmt(row.after, 2) + " " + unit
  );
}
function applyViewingBox(map: LeafletMap, bounds: LatLngBounds, maxZoom = 17) {
  if (!bounds.isValid()) return;
  map.fitBounds(bounds, {
    animate: false,
    paddingTopLeft: [16, 18],
    paddingBottomRight: [35, 30],
    maxZoom,
  });
}
function selectionBox(layer: Props["layer"], id: string) {
  if (!id) return city;
  if (layer === "vie" && dots[id]?.length) {
    return latLngBounds(
      dots[id].map(([lon, lat]) => [lat, lon] as [number, number]),
    );
  }
  const ids =
    layer === "vie" ? [...new Set((roads[id] ?? []).map((r) => r[0]))] : [id];
  const shapes =
    layer === "zone" ? zones : layer === "fogli" ? sheets : sections;
  const bounds = latLngBounds([]);
  for (const k of ids)
    if (shapes[k]) bounds.extend(geoJSON(shapes[k].geometry).getBounds());
  return bounds.isValid() ? bounds : city;
}
type Control = { jump: (spot: number) => void };
function Paint({ p, control }: { p: Props; control: Control }) {
  const map = useMap() as unknown as LeafletMap;
  const { layer, active, rows, unit } = p;
  const current = useRef(p);
  current.current = p;
  const draw = useRef<(() => void)[]>([]);
  useEffect(() => {
    let refit = () => applyViewingBox(map, selectionBox(layer, active));
    control.jump = (spot) => {
      refit = () => {
        if (spot === -2) applyViewingBox(map, selectionBox(layer, active));
        else if (spot === -1) applyViewingBox(map, city);
        else {
          const c = places[spot];
          map.setView([c.lat, c.lon], map.getSize().x < 520 ? 14 : 14.5, {
            animate: false,
          });
        }
      };
      refit();
    };
    map.invalidateSize({ animate: false });
    refit();
    let w = map.getSize().x;
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
      // Resize the view after orientation changes, never after period switches.
      if (map.getSize().x !== w) {
        w = map.getSize().x;
        refit();
      }
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map, layer, active, control]);
  useEffect(() => {
    const group = featureGroup().addTo(map);
    const paint: (() => void)[] = [];
    const controls: { node: Element; cursor: () => void }[] = [];
    let firstSelected = false;
    function enable(
      item: Layer,
      node: Element,
      ids: string[],
      pick: () => void,
      centre: () => void,
    ) {
      const values = () =>
        ids.map((id) => current.current.rows[id]).filter(Boolean);
      const index = controls.length;
      controls.push({ node, cursor: centre });
      item.on("click", pick);
      item.bindTooltip(
        () => {
          const body = document.createElement("div");
          for (const row of values()) {
            const name = document.createElement("b"),
              value = document.createElement("span");
            name.textContent = row.name;
            value.textContent = message(row, current.current.unit);
            body.append(name, value);
          }
          return body;
        },
        { sticky: layer !== "vie", className: "vc-tip" },
      );
      node.setAttribute("role", "button");
      node.addEventListener("keydown", (event) => {
        if (!(event instanceof KeyboardEvent)) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          pick();
          return;
        }
        const step =
          event.key === "ArrowRight" || event.key === "ArrowDown"
            ? 1
            : event.key === "ArrowLeft" || event.key === "ArrowUp"
              ? -1
              : 0;
        if (!step) return;
        event.stopPropagation();
        event.preventDefault();
        const next =
          controls[(index + step + controls.length) % controls.length];
        node.setAttribute("tabindex", "-1");
        next.node.setAttribute("tabindex", "0");
        next.cursor();
        (next.node as HTMLElement).focus({ preventScroll: true });
      });
      node.addEventListener("focus", () => item.openTooltip());
      node.addEventListener("blur", () => item.closeTooltip());
      paint.push(() => {
        if (!index) firstSelected = false;
        if (item.isTooltipOpen()) item.closeTooltip();
        const chosen = ids.includes(current.current.active);
        const focusable = chosen
          ? !firstSelected
          : !index &&
            (!current.current.active ||
              (layer === "vie" && !dots[current.current.active]?.length));
        if (chosen) firstSelected = true;
        node.setAttribute("aria-pressed", String(chosen));
        node.setAttribute("tabindex", focusable ? "0" : "-1");
        node.setAttribute(
          "aria-label",
          values()
            .map((row) => row.name + " · " + message(row, current.current.unit))
            .join(" / "),
        );
      });
    }
    const shapes =
      layer === "zone" ? zones : layer === "fogli" ? sheets : sections;
    const order = Object.keys(shapes).sort(
      (a, b) => Number(b === "R2") - Number(a === "R2"),
    );
    for (const id of order) {
      const road = layer === "vie";
      const geo = geoJSON(shapes[id].geometry, {
        interactive: !road,
        style: { interactive: !road },
      }).addTo(group);
      const path = geo.getLayers()[0] as Path;
      const node = path.getElement();
      if (!node) continue;
      const update = () => {
        const { active, rows } = current.current;
        const selected = road
          ? !!active &&
            !dots[active]?.length &&
            roads[active]?.some((r) => r[0] === id)
          : id === active;
        const n = rows[id]?.change ?? null;
        path.setStyle({
          fillColor: road ? atlasColors.canvas : color(n),
          fillOpacity: road ? 0.76 : n == null ? 0.45 : 0.94,
          weight: selected ? 3 : road ? 0.65 : layer === "zone" ? 1.3 : 0.85,
          color: selected
            ? atlasColors.pin
            : road
              ? atlasColors.missing
              : atlasColors.sectionEdge,
          opacity: selected ? 1 : road ? 0.5 : 0.88,
        });
        if (selected) path.bringToFront();
      };
      paint.push(update);
      if (!road) {
        path
          .on("mouseover", () =>
            path.setStyle({ color: atlasColors.ink, weight: 2, opacity: 1 }),
          )
          .on("mouseout", update);
        enable(
          path,
          node,
          [id],
          () => current.current.select(id),
          () => map.panTo(geo.getBounds().getCenter(), { animate: false }),
        );
      }
    }
    if (layer === "vie") {
      for (const { lat, lon, ids } of roadCells()) {
        const point = marker([lat, lon], {
          icon: divIcon({ className: "vc-cell", iconSize: [12, 12] }),
          keyboard: false,
        }).addTo(group);
        const node = point.getElement();
        if (!node) continue;
        const choose = () => {
          if (ids.length === 1) {
            current.current.select(ids[0]);
            return;
          }
          point.closeTooltip();
          const choices = document.createElement("div");
          choices.className = "vc-choices";
          for (const id of ids) {
            const row = current.current.rows[id];
            if (!row) continue;
            const b = document.createElement("button");
            b.type = "button";
            b.textContent =
              row.name + " · " + message(row, current.current.unit);
            b.onclick = () => {
              map.closePopup();
              current.current.select(id);
            };
            choices.append(b);
          }
          popup({ maxWidth: 245, maxHeight: 205 })
            .setLatLng([lat, lon])
            .setContent(choices)
            .openOn(map);
          choices.querySelector("button")?.focus({ preventScroll: true });
        };
        enable(point, node, ids, choose, () =>
          map.panTo([lat, lon], { animate: false }),
        );
        paint.push(() => {
          const { active, rows } = current.current;
          const chosen = ids.includes(active);
          const hues = chosen
            ? [color(rows[active]?.change)]
            : [...new Set(ids.map((id) => color(rows[id]?.change)))];
          node.style.background =
            hues.length === 1
              ? hues[0]
              : "conic-gradient(" +
                hues
                  .map(
                    (hue, i) =>
                      hue +
                      " " +
                      (100 * i) / hues.length +
                      "% " +
                      (100 * (i + 1)) / hues.length +
                      "%",
                  )
                  .join(",") +
                ")";
          point.setZIndexOffset(chosen ? 3000 : 0);
          point.setOpacity(active && !chosen ? 0.34 : 1);
        });
      }
    }
    draw.current = paint;
    return () => {
      group.remove();
      draw.current = [];
    };
  }, [layer, map]);
  useEffect(() => {
    map.closePopup();
    for (const refresh of draw.current) refresh();
  }, [active, rows, layer, unit, map]);
  return null;
}
export function ChangeMap(p: Props) {
  const control = useRef<Control>({ jump: () => {} }).current;
  const unmapped = p.layer === "vie" && p.active && !dots[p.active]?.length;
  return (
    <>
      <div className="vc-zoom" role="group" aria-label="Inquadra sulla mappa">
        <button type="button" onClick={() => control.jump(-1)}>
          <LocateFixed size={15} />
          Tutta la città
        </button>
        {places.map((c, i) => (
          <button type="button" key={c.name} onClick={() => control.jump(i)}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="hm-canvas vc-canvas">
        <div className="hm-map atlas-canvas">
          <MapContainer
            center={[38.95, 16.3]}
            zoom={11}
            minZoom={9}
            maxZoom={19}
            zoomSnap={0.1}
            zoomDelta={0.75}
            scrollWheelZoom={false}
            style={{ width: "100%", height: "100%" }}
          >
            <AtlasContext base names places={places} />
            <Paint p={p} control={control} />
          </MapContainer>
          {p.active && (
            <button
              type="button"
              className="hm-icon vc-fit"
              title="Inquadra la selezione"
              aria-label="Inquadra la selezione"
              onClick={() => control.jump(-2)}
            >
              <Scan size={16} />
            </button>
          )}
        </div>
      </div>
      <div className="hm-legend vc-legend" aria-label="Variazione percentuale">
        {legend.map((name, i) => (
          <span key={name}>
            <i style={{ background: palette[i] ?? atlasColors.missing }} />
            {name}
          </span>
        ))}
      </div>
      {p.layer === "vie" && (
        <p className="hm-note vc-guide">
          {unmapped
            ? "Nessuna cella con almeno 3 civici di questa via. Il contorno indica le sezioni che la comprendono."
            : "Ogni punto indica una cella di 50 m con almeno 3 civici della stessa via. Il colore indica la variazione della via. Se più vie coincidono, scegli quella che ti interessa."}
        </p>
      )}
    </>
  );
}
