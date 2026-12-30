import { etichetteZone } from "@/lib/zoneCitta";
import { contornoZona } from "@/lib/zonaInPunto";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Data } from "./load";
import {
  clock,
  limits,
  number,
  useStop,
  geo,
  type Query,
  type Times,
  type population,
} from "./routing";

// Colori cartografici condivisi con la legenda, indipendenti dal tema della pagina.
export const colors = [
  "rgb(0, 103, 85)",
  "rgb(34, 139, 183)",
  "rgb(76, 84, 185)",
  "rgb(146, 60, 156)",
  "rgb(196, 78, 35)",
];
type Props = {
  data: Data;
  q: Query;
  times: Times;
  band: number;
  target: string;
  keys: string[];
  census: boolean;
  section: number;
  /** La zona scelta, contornata intera. */
  zone: string;
  setSection: (index: number) => void;
  counts: ReturnType<typeof population>;
  pick: (node: number) => void;
  select: (key: string) => void;
};
/** I nomi delle zone, più il mare per orientarsi. */
const places: [string, number, number, boolean][] = [
  ...etichetteZone.map(({ name, lat, lon, tier }): [string, number, number, boolean] => [
    name,
    lat,
    lon,
    tier === 1,
  ]),
  ["Golfo di Sant’Eufemia", 38.905, 16.203, false],
];

function paint(map: L.Map, canvas: HTMLCanvasElement, p: Props) {
  const {
    data: {
      graph: { network: n },
      sections,
    },
    times,
    q,
    band,
    counts,
  } = p;
  const { x: w, y: h } = map.getSize();
  const scale = Math.min(1.5, window.devicePixelRatio || 1);
  canvas.width = w * scale;
  canvas.height = h * scale;
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
  const top = map.containerPointToLayerPoint([0, 0]);
  L.DomUtil.setPosition(canvas, top);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  const zoom = map.getZoom();
  const px = map.options.crs!.scale(zoom);
  const offset = map.getPixelOrigin().add(top);
  const X = (x: number) => px * ((16 + x / 1e5) / 360 + 0.5) - offset.x;
  const Y = (y: number) =>
    px *
      (0.5 -
        Math.asinh(Math.tan(((38 + y / 1e5) * Math.PI) / 180)) /
          (2 * Math.PI)) -
    offset.y;
  const x = new Float64Array(n.points.length / 2),
    y = new Float64Array(x.length);
  for (let i = 0; i < x.length; i++) {
    x[i] = X(n.points[2 * i]);
    y[i] = Y(n.points[2 * i + 1]);
  }
  const visible = (a: number, b: number) =>
    !(
      Math.max(x[a], x[b]) < -20 ||
      Math.min(x[a], x[b]) > w + 20 ||
      Math.max(y[a], y[b]) < -20 ||
      Math.min(y[a], y[b]) > h + 20
    );
  function trace(path: number[]) {
    ctx.moveTo(X(path[0]), Y(path[1]));
    for (let i = 2; i < path.length; i += 2)
      ctx.lineTo(X(path[i]), Y(path[i + 1]));
  }
  function stroke(color: string, width: number, path?: Path2D) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    if (path) ctx.stroke(path);
    else ctx.stroke();
  }
  ctx.fillStyle = "rgb(238, 234, 225)";
  ctx.fillRect(0, 0, w, h);
  ctx.beginPath();
  n.border.forEach(trace);
  ctx.fillStyle = "rgb(250, 249, 241)";
  ctx.fill();
  for (const [type, path] of n.context) {
    ctx.beginPath();
    trace(path);
    if (type === "sea") {
      ctx.lineTo(Math.min(-2, X(path[0]), X(path.at(-2)!)), Y(path.at(-1)!));
      ctx.lineTo(Math.min(-2, X(path[0]), X(path.at(-2)!)), Y(path[1]));
      ctx.closePath();
      ctx.fillStyle = "rgb(185, 224, 233)";
      ctx.fill();
      ctx.beginPath();
      trace(path);
      stroke("rgb(144, 200, 215)", 1);
    } else if (type === "green") {
      ctx.fillStyle = "rgb(220, 232, 214)";
      ctx.fill();
    } else if (type === "river")
      stroke("rgb(153, 205, 216)", zoom > 14 ? 2 : 1.1);
    else if (type === "rail") {
      ctx.setLineDash([4, 3]);
      stroke("rgb(172, 164, 156)", 1);
      ctx.setLineDash([]);
    } else if (type === "runway") stroke("rgb(187, 195, 191)", 6);
    else stroke("rgb(227, 211, 189)", zoom > 14 ? 4 : 2.4);
  }
  if (p.census)
    sections.forEach(([, pop, path], i) => {
      ctx.beginPath();
      trace(path);
      const value = counts.results[i]?.[band];
      ctx.fillStyle =
        pop === null
          ? "rgba(102, 118, 134, 0.251)"
          : !pop
            ? "rgba(255, 255, 255, 0.4)"
            : value === undefined
              ? "rgba(194, 121, 40, 0.22)"
              : "rgba(55,74,153," + (0.03 + (0.32 * value) / pop) + ")";
      ctx.fill();
      stroke("rgba(99, 113, 139, 0.569)", 0.7);
    });
  if (p.census && p.zone) {
    ctx.beginPath();
    for (const poligoni of contornoZona(p.zone))
      for (const anello of poligoni) {
        anello.forEach(([lat, lon], i) =>
          ctx[i ? "lineTo" : "moveTo"](
            X((lon - 16) * 1e5),
            Y((lat - 38) * 1e5),
          ),
        );
        ctx.closePath();
      }
    stroke("rgb(10, 35, 65)", 2.5);
  }
  if (p.census && p.section >= 0) {
    ctx.beginPath();
    trace(sections[p.section][2]);
    stroke("rgb(10, 35, 65)", 1.4);
  }
  ctx.beginPath();
  n.border.forEach(trace);
  ctx.setLineDash([6, 4]);
  stroke("rgb(145, 141, 126)", 1);
  ctx.setLineDash([]);
  // Gruppi piccoli limitano il costo della rasterizzazione su dispositivi mobili.
  const paths: Path2D[][] = limits.map(() => []);
  const roads: Path2D[] = [];
  let base = new Path2D();
  const e = n.edges;
  const t = times.time;
  // Interpola dai due estremi senza colmare vuoti o barriere.
  for (let j = 0; j < e.length; j += 4) {
    if (j % 256 === 0) {
      base = new Path2D();
      roads.push(base);
      for (let k = 0; k <= band; k++) paths[k].push(new Path2D());
    }
    const a = e[j],
      b = e[j + 1];
    if (a >= n.walking || b >= n.walking || !visible(a, b)) continue;
    base.moveTo(x[a], y[a]);
    base.lineTo(x[b], y[b]);
    const cost = e[j + 2] / 10 / ((q.speed * 1000) / 60);
    for (let k = band; k >= 0; k--) {
      const end = q.start + limits[k];
      if (t[a] > end && t[b] > end) break;
      const left =
        e[j + 3] & 1 ? Math.max(0, Math.min(1, (end - t[a]) / cost)) : 0;
      const right =
        e[j + 3] & 2 ? Math.max(0, Math.min(1, (end - t[b]) / cost)) : 0;
      const path = paths[k].at(-1)!;
      if (left + right >= 1) {
        path.moveTo(x[a], y[a]);
        path.lineTo(x[b], y[b]);
        continue;
      }
      if (left) {
        path.moveTo(x[a], y[a]);
        path.lineTo(x[a] + left * (x[b] - x[a]), y[a] + left * (y[b] - y[a]));
      }
      if (right) {
        path.moveTo(x[b], y[b]);
        path.lineTo(x[b] + right * (x[a] - x[b]), y[b] + right * (y[a] - y[b]));
      }
    }
  }
  ctx.lineJoin = "round";
  ctx.lineCap = "butt";
  for (const road of roads)
    stroke(
      zoom > 14 ? "rgb(184, 194, 195)" : "rgb(195, 201, 199)",
      zoom > 14 ? 1.7 : 0.85,
      road,
    );
  ctx.lineCap = "round";
  ctx.save();
  ctx.globalAlpha = 32 / 255;
  for (let k = band; k >= 0; k--)
    for (const path of paths[k])
      stroke(colors[k], Math.max(6, Math.min(18, 7 * 2 ** (zoom - 13))), path);
  ctx.restore();
  for (let k = band; k >= 0; k--)
    for (const path of paths[k]) stroke(colors[k], zoom > 14 ? 3.5 : 2, path);
  const boxes: number[][] = [];
  function label(
    text: string,
    u: number,
    v: number,
    important: boolean,
    large = false,
  ) {
    const size = important ? 13 : large ? 12 : 11;
    ctx.font =
      (important ? "bold " : large ? "800 " : "600 ") + size + "px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const half = ctx.measureText(text).width / 2 + 6;
    if (important) {
      u = Math.min(w - half - 3, Math.max(half + 3, u));
      if (v < 20) v += 48;
    }
    if (
      u < half ||
      u > w - half ||
      v < 12 ||
      v > h - 15 ||
      boxes.some(
        ([l, r, top, b]) =>
          l < u + half && r > u - half && top < v + 11 && b > v - 11,
      )
    )
      return;
    boxes.push([u - half, u + half, v - 12, v + 12]);
    if (important) {
      ctx.beginPath();
      ctx.roundRect(u - half, v - 11, half * 2, 22, 5);
      ctx.fillStyle = "rgb(16, 42, 64)";
      ctx.fill();
      ctx.fillStyle = "white";
    } else {
      ctx.strokeStyle = "rgb(255, 254, 246)";
      ctx.lineWidth = 3.5;
      ctx.strokeText(text, u, v);
      ctx.fillStyle = large ? "rgb(40, 63, 78)" : "rgb(68, 88, 100)";
    }
    ctx.fillText(text, u, v);
  }
  const stops = p.keys.filter((k) => useStop(n.stops[k], q.strict));
  function dot(i: number, r: number, color: string, ring: string, width = 2) {
    ctx.beginPath();
    ctx.arc(x[i], y[i], r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    stroke(ring, width);
  }
  for (const key of stops) {
    const s = n.stops[key];
    const i = s.node!;
    if (!visible(i, i)) continue;
    const k = limits.findIndex((limit) => t[i] - q.start <= limit);
    const color = k < 0 || k > band ? "rgb(114, 130, 144)" : colors[k];
    if (key === p.target) dot(i, 8, "white", "rgb(18, 40, 65)", 2.5);
    dot(
      i,
      zoom >= 14 ? 4.6 : 3.5,
      s.quality === "fermata" ? color : "white",
      s.quality === "fermata" ? "white" : color,
      1.6,
    );
  }
  const a = q.origin;
  if (visible(a, a)) {
    dot(a, 10, "rgb(255, 185, 55)", "white", 3);
    dot(a, 4, "rgb(16, 42, 64)", "rgb(16, 42, 64)", 1);
    const name =
      Object.values(n.stops).find((s) => s.node === a)?.name || "Partenza";
    label(name, x[a], y[a] - 25, true);
  }
  const d = n.stops[p.target];
  if (d && d.node != null && d.node !== a && visible(d.node, d.node))
    label(
      d.name + (Number.isFinite(t[d.node]) ? " · " + clock(t[d.node]) : ""),
      x[d.node],
      y[d.node] - 24,
      true,
    );
  for (const [text, lat, lon, large] of places)
    label(
      text,
      X((lon - 16) * 1e5),
      Y((lat - 38) * 1e5),
      false,
      large,
    );
  if (zoom >= 13)
    for (const key of stops) {
      const s = n.stops[key];
      const i = s.node!;
      if (
        zoom < 14 &&
        !["osp", "fs", "air", "piazza", "terminal", "terme", "comune"].includes(
          key,
        )
      )
        continue;
      if (i !== a && key !== p.target) label(s.name, x[i], y[i] - 15, false);
    }
}
export function IsoMap(props: Props) {
  const host = useRef<HTMLDivElement>(null),
    controller = useRef<L.Map | null>(null),
    current = useRef(props),
    repaint = useRef(() => {});
  const [message, setMessage] = useState("");
  current.current = props;
  const n = props.data.graph.network;
  function frame() {
    const map = controller.current;
    if (!map) return;
    const b = L.latLngBounds([geo(n, current.current.q.origin)]);
    const { times, q, band } = current.current;
    for (let i = 0; i < times.time.length; i++)
      if (times.time[i] <= q.start + limits[band]) b.extend(geo(n, i));
    map.fitBounds(b, { padding: [40, 45], maxZoom: 15, animate: false });
  }
  useEffect(() => {
    const root = host.current!;
    const map = L.map(root, {
      zoomAnimation: false,
      zoomSnap: 0.25,
      zoomDelta: 0.75,
      minZoom: 11,
      maxZoom: 18,
      attributionControl: false,
      maxBounds: [
        [38.78, 16.08],
        [39.09, 16.48],
      ],
      scrollWheelZoom: false,
      keyboard: true,
    });
    controller.current = map;
    const canvas = L.DomUtil.create(
      "canvas",
      "lt-iso-canvas",
      map.getPanes().overlayPane,
    );
    L.control.scale({ imperial: false, maxWidth: 86 }).addTo(map);
    let request = 0;
    repaint.current = () => {
      cancelAnimationFrame(request);
      request = requestAnimationFrame(() =>
        paint(map, canvas, current.current),
      );
    };
    map.on("moveend resize", repaint.current);
    map.on("click", (e: L.LeafletMouseEvent) => {
      const p = current.current;
      const { lat, lng } = e.latlng;
      if (p.census) {
        const index = p.data.sections.findIndex(([, , ring]) => {
          const x = (lng - 16) * 1e5,
            y = (lat - 38) * 1e5;
          let inside = false;
          for (let a = 0, b = ring.length - 2; a < ring.length; b = a, a += 2) {
            const ay = ring[a + 1],
              by = ring[b + 1];
            if (
              ay > y !== by > y &&
              x < ((ring[b] - ring[a]) * (y - ay)) / (by - ay) + ring[a]
            )
              inside = !inside;
          }
          return inside;
        });
        p.setSection(index);
        setMessage(
          index < 0 ? "Tocca una sezione entro il confine comunale." : "",
        );
        return;
      }
      let key = "",
        near = 18;
      for (const k of p.keys) {
        const stop = n.stops[k];
        if (!useStop(stop, p.q.strict)) continue;
        const dist = e.containerPoint.distanceTo(
          map.latLngToContainerPoint(geo(n, stop.node!)),
        );
        if (dist < near) {
          near = dist;
          key = k;
        }
      }
      if (key) {
        p.select(key);
        setMessage(n.stops[key].name + " scelta come destinazione.");
        return;
      }
      let hit = -1,
        dist = 100;
      for (let i = 0; i < n.walking; i++) {
        const [v, u] = geo(n, i);
        const metres = Math.hypot((lat - v) * 111000, (lng - u) * 86600);
        if (metres < dist) {
          dist = metres;
          hit = i;
        }
      }
      if (hit === -1) {
        setMessage(
          "Nessun nodo pedonale entro 100 m. Scegli una strada più vicina.",
        );
        return;
      }
      p.pick(hit);
      setMessage(
        "Partenza sul nodo più vicino, a " + number(dist) + " m dal tocco.",
      );
    });
    frame();
    const observer = new ResizeObserver(() =>
      map.invalidateSize({ pan: false }),
    );
    observer.observe(root);
    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      map.remove();
      controller.current = null;
    };
  }, [n]);
  useEffect(() => {
    setMessage("");
  }, [props.census, props.q.start]);
  useEffect(() => {
    repaint.current();
  }, [
    props.times,
    props.band,
    props.q,
    props.census,
    props.section,
    props.zone,
    props.target,
    props.keys,
  ]);
  useEffect(() => {
    const map = controller.current;
    if (map && !map.getBounds().pad(-0.08).contains(geo(n, props.q.origin)))
      frame();
  }, [props.q.origin, n]);
  return (
    <div className="iso-mapbox">
      <div
        ref={host}
        className="iso-map"
        aria-label="Mappa delle percorrenze. I risultati e le fermate sono disponibili anche negli elenchi."
      />
      <button type="button" className="iso-fit" onClick={frame}>
        Inquadra area
      </button>
      <span className="iso-credit">
        © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>{" "}
        contributors · ISTAT
      </span>
      {message && (
        <button
          type="button"
          className="iso-note"
          onClick={() => setMessage("")}
          aria-live="polite"
        >
          {message} ×
        </button>
      )}
    </div>
  );
}
