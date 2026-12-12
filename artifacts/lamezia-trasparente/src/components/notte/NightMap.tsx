import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus, Scan } from "lucide-react";
import "./nightMap.css";

// Coordinates are local metric pairs, with north up.
type Line = number[];
type Point = [number, number];
type Profile = { xy: Line; len: number; ranges: Point[] };
export interface NightGeometry {
  grid: [Line[][], number, number, number, number][];
  roads: Line[];
  context: Line[];
  flowMap: [Line, number | null][];
  boundary: Line[][];
  places: { n: string; xy: Point }[];
  profiles: Record<string, Profile>;
}
type Props = {
  data: NightGeometry;
  layer: number;
  selected: number | null;
  panel: boolean;
  select: (n: number) => void;
  names?: readonly string[];
};
export const lightColors = [
  "#1b2b46",
  "#2b3c67",
  "#484c81",
  "#655687",
  "#8d5f86",
  "#b86a80",
  "#e48967",
  "#f4ac56",
  "#ffd67a",
  "#fff2b0",
];
export const lightBreaks = [1, 2, 3, 5, 8, 12, 17, 23, 30];
export const trafficColors = [
  "#6791bc",
  "#64bcb7",
  "#dce68f",
  "#ffac58",
  "#ff7165",
];
export const trafficBreaks = [500, 1500, 3000, 6000];
const bin = (value: number, breaks: number[]) =>
  breaks.filter((b) => b <= value).length;

function extent(line: Line) {
  let left = Infinity,
    bottom = Infinity,
    right = -Infinity,
    top = -Infinity;
  for (let i = 0; i < line.length; i += 2) {
    left = Math.min(left, line[i]);
    right = Math.max(right, line[i]);
    bottom = Math.min(bottom, line[i + 1]);
    top = Math.max(top, line[i + 1]);
  }
  return { left, bottom, right, top };
}

// Match the linear reference of the source profile before clipping its 800 m window.
function segment({ xy, len, ranges }: Profile) {
  const arc = [0];
  for (let i = 2; i < xy.length; i += 2) {
    arc.push(
      arc[arc.length - 1] +
        Math.hypot(xy[i] - xy[i - 2], xy[i + 1] - xy[i - 1]),
    );
  }
  const m = arc.map((v) => (v * len) / arc[arc.length - 1]);
  function at(distance: number): Point {
    const end = xy.length - 2;
    const i = m.findIndex((v) => v >= distance);
    if (i < 0) return [xy[end], xy[end + 1]];
    if (i === 0) return [xy[0], xy[1]];
    const k = (distance - m[i - 1]) / (m[i] - m[i - 1] || 1);
    const coord = (j: number) => xy[j - 2] * (1 - k) + xy[j] * k;
    return [coord(2 * i), coord(2 * i + 1)];
  }
  const [a, b] = ranges[0];
  const line = [...at(a)];
  m.forEach((v, i) => {
    if (v > a && v < b) line.push(xy[i * 2], xy[i * 2 + 1]);
  });
  line.push(...at(b));
  return { line, center: at((a + b) / 2), full: xy, bounds: extent(line) };
}

type Box = {
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
};
type Camera = { x: number; y: number; scale: number };
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
function camera(box: Box, bounds: ReturnType<typeof extent>): Camera {
  const { top, bottom, right, left } = bounds;
  const scale = Math.min(
    (box.right - box.left - 36) / Math.max(1000, right - left),
    (box.bottom - box.top - 36) / Math.max(1000, top - bottom),
  );
  return {
    x: (box.left + box.right - (left + right) * scale) / 2,
    y: (box.top + box.bottom + (top + bottom) * scale) / 2,
    scale,
  };
}
function project(c: Camera, [x, y]: Point): Point {
  return [c.x + x * c.scale, c.y - y * c.scale];
}

type Marker = { x: number; y: number; n: number };
function renderMap(
  ctx: CanvasRenderingContext2D,
  data: NightGeometry,
  segments: ReturnType<typeof segment>[],
  layer: number,
  selected: number | null,
  box: Box,
  c: Camera,
  homeScale: number,
) {
  const { width, height, left, right, top, bottom } = box;
  const { scale, x, y } = c;
  const night = layer !== 4;
  const sw = Math.min(2.5, 0.51 * (scale / homeScale) ** 0.53);
  ctx.fillStyle = "#0b1628";
  ctx.fillRect(0, 0, width, height);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  function trace(line: Line) {
    ctx.moveTo(x + scale * line[0], y - scale * line[1]);
    for (let i = 2; i < line.length; i += 2) {
      ctx.lineTo(x + scale * line[i], y - scale * line[i + 1]);
    }
  }
  function stroke(lines: Line[], color: string, w: number) {
    ctx.beginPath();
    lines.forEach(trace);
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  for (const [parts, ...values] of data.grid) {
    const value = values[layer];
    const color = !night
      ? "#152b42"
      : value <= 0
        ? "#344256"
        : lightColors[bin(value, lightBreaks)];
    for (const rings of parts) {
      const px = x + scale * rings[0][0],
        py = y - scale * rings[0][1],
        pad = scale * 700;
      if (px < -pad || px > width + pad || py < -pad || py > height + pad)
        continue;
      ctx.beginPath();
      rings.forEach(trace);
      ctx.fillStyle = color;
      ctx.fill("evenodd");
      ctx.lineWidth = 0.85;
      ctx.strokeStyle = night && scale > 0.12 ? "#13283a33" : color;
      ctx.stroke();
    }
  }
  stroke(data.boundary.flat(), "#8a9db7a1", 1);
  stroke(data.context, night ? "#111f3d54" : "#3e5b72", sw);
  stroke(data.roads, night ? "#101e377a" : "#3c6280", sw * 2.7);
  stroke(data.roads, night ? "#fff5cd9f" : "#b0c1ce", sw * 1.35);
  if (!night) {
    for (const [path, flow] of data.flowMap) {
      stroke(
        [path],
        flow == null ? "#38536a" : trafficColors[bin(flow, trafficBreaks)],
        Math.max(2.2, sw * 2.35),
      );
    }
  }
  const markers: Marker[] = [];
  const occupied: number[][] = [];
  function free(a: number, b: number, w: number, h: number) {
    if (a < left || a + w > right || b < top || b + h > bottom) return false;
    if (
      occupied.some(([l, t, r, d]) => a < r && a + w > l && b < d && b + h > t)
    )
      return false;
    occupied.push([a, b, a + w, b + h]);
    return true;
  }
  function dot(cx: number, cy: number, radius: number, color: string) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (selected) {
    const { line, full } = segments[selected - 1];
    if (night) {
      stroke([full], "#081725cd", 6);
      stroke([full], "#f4ffff", 2);
    }
    stroke([line], "#0b2138", 11);
    stroke([line], "#ffd35c", 7);
    stroke([line], "#fff6cf", 2);
    for (let i = 0; i < line.length; i += 2) {
      const [a, b] = project(c, [line[i], line[i + 1]]);
      occupied.push([a - 16, b - 16, a + 16, b + 16]);
      if (i !== 0 && i < line.length - 2) continue;
      dot(a, b, 13, "white");
      dot(a, b, 11, "#0b2138");
      ctx.fillStyle = "white";
      ctx.font = "700 12px system-ui";
      ctx.fillText(i === 0 ? "A" : "B", a, b);
    }
  }
  function placePin(i: number) {
    const [a, b] = project(c, segments[i].center);
    if (a < left || b < top || a > right || b > bottom) return;
    // Keep an anchor on the road whenever a number has to move.
    for (let j = 0; j < 125; j++) {
      const radius = j === 0 ? 0 : 17 + 7 * Math.sqrt(j);
      const px = a + radius * Math.cos(2.4 * j),
        py = b + radius * Math.sin(2.4 * j);
      if (!free(px - 15, py - 15, 30, 30)) continue;
      if (radius) {
        ctx.beginPath();
        ctx.moveTo(a, b);
        ctx.lineTo(px, py);
        ctx.strokeStyle = "#162d49";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1;
        ctx.stroke();
        dot(a, b, 2.3, "#fff");
      }
      markers.push({ x: px, y: py, n: i + 1 });
      return;
    }
  }
  function placeLabel(
    { xy, n }: NightGeometry["places"][number],
    major: boolean,
  ) {
    const [a, b] = project(c, xy);
    ctx.font = major ? "700 13px system-ui" : "550 11px system-ui";
    const w = ctx.measureText(n).width + 8;
    for (const offset of [0, -21, 21, -37, 37]) {
      if (!free(a - w / 2, b + offset - 10, w, 20)) continue;
      ctx.fillStyle = major ? "#fff" : "#e5e9f1";
      ctx.strokeStyle = "#0b172b";
      ctx.lineWidth = 3.8;
      ctx.strokeText(n, a, b + offset);
      ctx.fillText(n, a, b + offset);
      return;
    }
  }
  if (!selected) segments.slice(0, 6).forEach((_, i) => placePin(i));
  data.places.slice(0, 3).forEach((p) => placeLabel(p, true));
  if (!selected)
    segments.forEach((_, i) => {
      if (i >= 6) placePin(i);
    });
  data.places.slice(3).forEach((p) => placeLabel(p, false));
  return markers;
}

export default function NightMap({
  data,
  layer,
  selected,
  panel,
  select,
  names,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const [box, setBox] = useState<Box>();
  const [manual, setManual] = useState<Camera>();
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [blocked, setBlocked] = useState(false);
  const pointers = useRef(new Map<number, Point>());
  const segments = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) =>
        segment(data.profiles["p" + (i + 1)]),
      ),
    [data],
  );
  const boundary = useMemo(() => extent(data.boundary.flat(2)), [data]);

  useLayoutEffect(() => {
    const host = panelRef.current;
    const frame = host?.parentElement;
    if (!host || !frame) return;
    const sheet = frame.querySelector<HTMLElement>(
      ".atlas-detail,[data-night-overlay]",
    );
    const panelEl = frame.querySelector<HTMLElement>(".atlas-panel");
    function resize() {
      if (!host) return;
      const { width, height, top } = host.getBoundingClientRect();
      if (!width || !height) return;
      const phone = window.matchMedia("(max-width: 760px)").matches;
      const left = panel && !phone ? (panelEl?.offsetWidth ?? 350) + 32 : 10;
      const bottom =
        selected && sheet?.offsetHeight
          ? sheet.getBoundingClientRect().top - top - 12
          : height -
            (selected ? Math.min(220, height * 0.46) : phone ? 152 : 98);
      setBlocked(phone && panel);
      setBox({
        width,
        height,
        top: 72,
        left,
        right: Math.max(left + 85, width - 58),
        bottom: Math.max(164, bottom),
      });
      setManual(undefined);
    }
    resize();
    const observer = new ResizeObserver(resize);
    for (const element of [host, panelEl, sheet])
      if (element) observer.observe(element);
    return () => observer.disconnect();
  }, [panel, selected]);

  const home = box && camera(box, boundary);
  const c =
    manual ??
    (box && selected ? camera(box, segments[selected - 1].bounds) : home);
  useLayoutEffect(() => {
    const el = surface.current;
    if (!el || !box || !home || !c) return;
    if (typeof CanvasRenderingContext2D === "undefined") return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(box.width * ratio),
      h = Math.round(box.height * ratio);
    if (el.width !== w || el.height !== h) {
      el.width = w;
      el.height = h;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    setMarkers(
      renderMap(ctx, data, segments, layer, selected, box, c, home.scale),
    );
  }, [box, data, segments, layer, selected, c?.scale, c?.x, c?.y, home?.scale]);

  function zoom(factor: number, anchor?: Point) {
    if (!home || !box || !c) return;
    const [a, b] = anchor ?? [
      (box.left + box.right) / 2,
      (box.top + box.bottom) / 2,
    ];
    setManual((prev) => {
      const v = prev ?? c;
      const scale = clamp(v.scale * factor, home.scale * 0.75, 2.1);
      return {
        x: a + ((v.x - a) * scale) / v.scale,
        y: b + ((v.y - b) * scale) / v.scale,
        scale,
      };
    });
  }
  function pan(dx: number, dy: number) {
    if (!c) return;
    setManual((prev) => {
      const v = prev ?? c;
      return { ...v, x: v.x + dx, y: v.y + dy };
    });
  }
  useLayoutEffect(() => {
    const el = surface.current;
    if (!el) return;
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || !event.deltaY) return;
      event.preventDefault();
      zoom(Math.exp(-Math.sign(event.deltaY) * 0.23), [
        event.offsetX,
        event.offsetY,
      ]);
    }
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  });
  const length =
    c &&
    ([5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000]
      .filter((v) => v * c.scale < 80)
      .pop() ||
      5);
  const layerName = [
    "Luce notturna 2023–25",
    "Luce nel 2023",
    "Luce nel 2024",
    "Luce nel 2025",
    "Traffico stimato",
  ][layer];
  return (
    <div className="atlas-canvas night-map" ref={panelRef} inert={blocked}>
      <canvas
        ref={surface}
        tabIndex={0}
        role="img"
        aria-label={
          layerName +
          ". Usa le frecce per scorrere e i tasti più e meno per lo zoom. Scegli un tratto dall’elenco in Esplora."
        }
        onKeyDown={(event) => {
          if (event.ctrlKey || event.altKey || event.metaKey) return;
          const dirs: Record<string, Point> = {
            ArrowLeft: [50, 0],
            ArrowRight: [-50, 0],
            ArrowDown: [0, -50],
            ArrowUp: [0, 50],
          };
          if (event.key === "+" || event.key === "=") zoom(1.5);
          else if (event.key === "-") zoom(1 / 1.5);
          else if (event.key === "Home") setManual(undefined);
          else if (dirs[event.key]) pan(...dirs[event.key]);
          else return;
          event.preventDefault();
        }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pointers.current.set(e.pointerId, [e.clientX, e.clientY]);
        }}
        onPointerUp={(e) => pointers.current.delete(e.pointerId)}
        onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
        onLostPointerCapture={(e) => pointers.current.delete(e.pointerId)}
        onPointerMove={(e) => {
          const points = pointers.current;
          const old = points.get(e.pointerId);
          if (!old) return;
          const other = Array.from(points.entries()).find(
            ([id]) => id !== e.pointerId,
          )?.[1];
          const { clientX: x, clientY: y } = e;
          points.set(e.pointerId, [x, y]);
          if (!other) return pan(x - old[0], y - old[1]);
          const distance = Math.hypot(old[0] - other[0], old[1] - other[1]);
          const b = e.currentTarget.getBoundingClientRect();
          if (distance > 1)
            zoom(Math.hypot(x - other[0], y - other[1]) / distance, [
              (old[0] + other[0]) / 2 - b.left,
              (old[1] + other[1]) / 2 - b.top,
            ]);
          pan((x - old[0]) / 2, (y - old[1]) / 2);
        }}
      />
      {markers.map(({ x, y, n }) => {
        const name =
          "Priorità " + n + (names?.[n - 1] ? " · " + names[n - 1] : "");
        return (
          <button
            type="button"
            className="night-pin"
            key={n}
            style={{ left: x, top: y }}
            aria-label={name}
            title={name}
            onClick={() => select(n)}
          >
            {n}
          </button>
        );
      })}
      {box && c && length && (
        <>
          <div
            className="night-zoom"
            style={{ top: (box.top + box.bottom) / 2 }}
          >
            <button
              type="button"
              aria-label="Ingrandisci mappa"
              onClick={() => zoom(1.5)}
            >
              <Plus size={18} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Riduci mappa"
              onClick={() => zoom(1 / 1.5)}
            >
              <Minus size={18} aria-hidden />
            </button>
            <button
              type="button"
              aria-label={
                selected ? "Ricentra sul tratto" : "Ricentra sul comune"
              }
              onClick={() => setManual(undefined)}
            >
              <Scan size={18} aria-hidden />
            </button>
          </div>
          <div
            className="night-scale"
            style={{ width: length * c.scale, top: box.bottom - 5 }}
          >
            {length >= 1000 ? length / 1000 + " km" : length + " m"}
          </div>
        </>
      )}
    </div>
  );
}
