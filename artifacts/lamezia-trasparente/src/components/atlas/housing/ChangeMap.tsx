import { journeyCamera } from "@/lib/spatial/atlasJourney";
import { useEffect, useRef, useState } from "react";
import { MapContainer, useMap } from "react-leaflet";
import {
  DomEvent,
  DomUtil,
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
import { atlasColors } from "@/lib/spatial/atlasView";
import { symbolPosition } from "@/lib/spatial/atlasSymbols";
import type { AtlanteGeometry } from "@/data/atlanteTerritoriale";
import { percent } from "./changeModel";
import { features } from "./Map";
import { last, fmt } from "./model";
import { sections, sheets, dots, roads } from "./microModel";
import "./changeMap.css";

type Row = {
  name: string;
  change: number | null;
  before: number | null;
  after: number | null;
  included?: number | null;
};
type Props = {
  layer: "sezioni" | "zone" | "fogli" | "vie";
  rows: Record<string, Row>;
  active: string;
  visible?: ReadonlySet<string>;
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
// Fixed across periods. Only colour saturates, never the number on a sheet.
const limit = 8;
function color(n: number | null) {
  if (n == null) return "hsl(215 13% 84%)";
  if (n === 0) return "hsl(47 64% 87%)";
  const t = Math.min(1, Math.abs(n) / limit);
  return n > 0
    ? "hsl(" + (193 + 25 * t) + " 75% " + (80 - 51 * t) + "%)"
    : "hsl(" + (34 - 21 * t) + " 89% " + (78 - 45 * t) + "%)";
}
function ramp(sign: number) {
  const tones = Array.from({ length: limit + 1 }, (_, i) =>
    color(sign > 0 ? i || 0.001 : i - limit || -0.001),
  );
  return "linear-gradient(to right, " + tones.join(",") + ")";
}
const cooling = ramp(-1),
  warming = ramp(1);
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
  const precision = unit.includes("mese") ? 3 : 2;
  return (
    percent(n) +
    "  ·  " +
    fmt(row.before, precision) +
    " → " +
    fmt(row.after, precision) +
    " " +
    unit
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
// Use the atlas' interior point algorithm, including for concave sheets and
// polygons with holes. Only screen positions change when the map moves.
const anchors = Object.entries(sheets).flatMap(([id, sheet]) => {
  const point = symbolPosition(sheet.geometry as AtlanteGeometry);
  return point ? [{ id, lon: point[0], lat: point[1] }] : [];
});
function SheetLabels({ p }: { p: Props }) {
  const map = useMap() as unknown as LeafletMap;
  const { active, rows, visible } = p;
  const pick = useRef(p.select);
  pick.current = p.select;
  useEffect(() => {
    const host = DomUtil.create(
      "div",
      "leaflet-zoom-hide vc-labels",
      map.getPane("markerPane"),
    );
    // The corresponding keyboard-accessible SVG paths carry the same data.
    host.setAttribute("aria-hidden", "true");
    const rank = (id: string) =>
      id === active ? Infinity : (rows[id]?.included ?? 0);
    const items = anchors.filter(({ id }) => !visible || visible.has(id));
    const hasData = items.some(({ id }) => rows[id]?.change != null);
    items.sort((a, b) => rank(b.id) - rank(a.id));
    const draw = () => {
      const area = map.getContainer();
      const bounds = area.getBoundingClientRect();
      // Reserve the actual rendered atlas names, zoom buttons and scale bar.
      const blocked = Array.from(
        area.parentElement!.querySelectorAll(
          ".atlas-place, .leaflet-control, .vc-fit",
        ),
        (node) => {
          const rect = node.getBoundingClientRect();
          return {
            x: rect.left - bounds.left + rect.width / 2,
            y: rect.top - bounds.top + rect.height / 2,
            w: rect.width / 2,
            h: rect.height / 2,
          };
        },
      );
      const next = document.createDocumentFragment();
      const narrow = bounds.width < 520;
      const overview = map.getZoom() < 12.5;
      const max = narrow ? (overview ? 4 : 7) : overview ? 9 : 16;
      for (const { id, lat, lon } of items) {
        if (next.childElementCount >= max) break;
        const n = rows[id]?.change ?? null;
        if (n == null && hasData && id !== active) continue;
        const point = map.latLngToContainerPoint([lat, lon]);
        const label = n == null ? "N.d." : percent(n);
        const w = Math.max(
          narrow ? 22 : 24,
          5 + 3.6 * Math.max(id.length, label.length),
        );
        const x = point.x;
        if (x < w + 5 || x > bounds.width - w - 5) continue;
        // A short pointer keeps the anchor unambiguous in the overview.
        const y = [point.y - 22, point.y + 22].find(
          (y) =>
            y >= 20 &&
            y <= bounds.height - 20 &&
            !blocked.some(
              (b) =>
                Math.abs(x - b.x) < w + b.w + 6 && Math.abs(y - b.y) < 22 + b.h,
            ),
        );
        if (y == null) continue;
        const pos = map.containerPointToLayerPoint([x, y]);
        const badge = document.createElement("span");
        badge.className =
          "vc-label" +
          (id === active ? " vc-selected" : "") +
          (y > point.y ? " vc-below" : "");
        badge.style.left = pos.x + "px";
        badge.style.top = pos.y + "px";
        badge.style.width = w * 2 + "px";
        badge.textContent = id;
        const value = DomUtil.create(
          "b",
          !n ? "flat" : n > 0 ? "up" : "down",
          badge,
        );
        value.textContent = label;
        DomEvent.disableClickPropagation(badge);
        badge.onclick = () => pick.current(id);
        next.append(badge);
        blocked.push({
          x,
          y,
          w: w + (overview ? 15 : 5),
          h: overview ? 32 : 23,
        });
      }
      host.replaceChildren(next);
    };
    draw();
    map.on("moveend resize", draw);
    return () => {
      map.off("moveend resize", draw);
      host.remove();
    };
  }, [active, rows, visible, map]);
  return null;
}
type Control = {
  jump: (spot: number) => void;
  mark: (spot: number | null) => void;
};
function Paint({ p, control }: { p: Props; control: Control }) {
  const map = useMap() as unknown as LeafletMap;
  const { layer, active, rows, unit } = p;
  const current = useRef(p);
  current.current = p;
  const draw = useRef<(() => void)[]>([]);
  const incoming = useRef(journeyCamera());
  useEffect(() => {
    const clear = () => control.mark(null);
    map.on("movestart", clear);
    let refit = () => {
      applyViewingBox(map, selectionBox(layer, active));
      control.mark(active ? -2 : -1);
    };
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
        control.mark(spot);
      };
      refit();
    };
    map.invalidateSize({ animate: false });
    const center = incoming.current;
    incoming.current = null;
    if (center && !active) {
      map.setView([center[0], center[1]], center[2], { animate: false });
      control.mark(null);
      refit = () => {};
    } else refit();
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
    return () => {
      map.off("movestart", clear);
      observer.disconnect();
    };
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
      const detail = (row: Row) => {
        const { visible, unit } = current.current;
        const muted = layer !== "vie" && visible && !visible.has(ids[0]);
        return message(row, unit) + (muted ? " · Fuori filtro" : "");
      };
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
            value.textContent = detail(row);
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
            .map((row) => row.name + " · " + detail(row))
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
        const filter = current.current.visible;
        const muted = !road && filter && !filter.has(id);
        path.setStyle({
          fillColor: road || muted ? atlasColors.canvas : color(n),
          fillOpacity: muted ? 0.45 : road ? 0.76 : 0.94,
          weight: selected ? 3 : road ? 0.65 : layer === "zone" ? 1.3 : 0.85,
          color: selected
            ? atlasColors.pin
            : road
              ? atlasColors.missing
              : atlasColors.sectionEdge,
          opacity: selected ? 1 : road || muted ? 0.5 : 0.88,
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
  }, [active, rows, layer, unit, map, p.visible]);
  return null;
}
export function ChangeMap(p: Props) {
  const [spot, mark] = useState<number | null>(p.active ? -2 : -1);
  const control = useRef<Control>({ jump: () => {}, mark }).current;
  const unmapped = p.layer === "vie" && p.active && !dots[p.active]?.length;
  return (
    <>
      <div className="vc-zoom" role="group" aria-label="Inquadra sulla mappa">
        <button
          type="button"
          aria-pressed={spot === -1}
          onClick={() => control.jump(-1)}
        >
          <LocateFixed size={15} />
          Tutta la città
        </button>
        {places.map((c, i) => (
          <button
            type="button"
            aria-pressed={spot === i}
            key={c.name}
            onClick={() => control.jump(i)}
          >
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
            {p.layer === "fogli" && <SheetLabels p={p} />}
          </MapContainer>
          {p.active && (
            <button
              type="button"
              className="hm-icon vc-fit"
              aria-pressed={spot === -2}
              title="Inquadra la selezione"
              aria-label="Inquadra la selezione"
              onClick={() => control.jump(-2)}
            >
              <Scan size={16} />
            </button>
          )}
        </div>
      </div>
      <div
        className="vc-legend"
        role="group"
        aria-label="Variazione percentuale"
      >
        <div className="vc-ramp">
          <div className="vc-steps" aria-hidden="true">
            <span style={{ background: cooling }} />
            <span style={{ background: color(0) }} />
            <span style={{ background: warming }} />
          </div>
          <div className="vc-ticks">
            <span>≤ −{limit}%</span>
            <span>−{limit / 2}%</span>
            <span>0%</span>
            <span>+{limit / 2}%</span>
            <span>≥ +{limit}%</span>
          </div>
        </div>
        <span className="vc-na">
          <i style={{ background: color(null) }} />
          N.d.
        </span>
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
