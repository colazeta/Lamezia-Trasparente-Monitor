import { useEffect, useState } from "react";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { fmt, type Point } from "./series";

type Ring = [number, number][];
type Shape = { properties: { sezione_censimento_id: string };
  geometry: { type: "Polygon"; coordinates: Ring[] } | { type: "MultiPolygon"; coordinates: Ring[][] } };

function paths(features: Shape[]) {
  const rings = features.map(({geometry: g}) => g.type === "Polygon" ? g.coordinates : g.coordinates.flat());
  let left = Infinity, top = -Infinity, right = -Infinity, bottom = Infinity;
  for (const group of rings) for (const ring of group) for (const [x,y] of ring) {
    left = Math.min(left,x); right = Math.max(right,x);
    top = Math.max(top,y); bottom = Math.min(bottom,y);
  }
  const scale = Math.min(496 / ((right-left)*0.777), 296 / (top-bottom));
  return rings.map((group,i) => ({
    id: features[i]!.properties.sezione_censimento_id,
    d: group.map(ring => "M" + ring.map(([x,y]) =>
      [(250+(x-(left+right)/2)*scale*0.777).toFixed(2), (150+((top+bottom)/2-y)*scale).toFixed(2)].join(",")
    ).join("L") + "Z").join(" "),
  }));
}

export function SectionMap({rows, field, index, pick}: {
  rows: Point[]; field: number; index: number; pick: (i: number) => void;
}) {
  const [shapes, set] = useState<ReturnType<typeof paths>>();
  useEffect(() => {
    const controller = new AbortController();
    fetch(withPublicBasePath("/data/processed/territorio/istat_sezioni_censimento_lamezia.geojson"), {signal: controller.signal})
      .then(res => res.json()).then(data => set(paths(data.features)))
      .catch(() => { if (!controller.signal.aborted) set([]); });
    return () => controller.abort();
  }, []);
  const ids = new Map(rows.map((r,i) => [r.label,i]));
  const peak = Math.max(0,...rows.map(r => r.values[field] ?? 0));
  if (!shapes) return <p role="status">Caricamento mappa…</p>;
  if (!shapes.some(s => ids.has(s.id))) return <p>Mappa non disponibile</p>;
  return <figure style={{margin:0}}>
    <svg viewBox="0 0 500 300" width="100%" role="img" aria-label="Sezioni ISTAT 2023">
      {shapes.map(({id,d}) => {
        const i = ids.get(id);
        const value = i == null ? null : rows[i]?.values[field];
        return <path key={id} d={d} fillRule="evenodd" fill={i === index ? "var(--sun)" : "currentColor"}
          fillOpacity={i === index ? 1 : value == null ? 0 : .12 + .88 * value / (peak || 1)}
          stroke="currentColor" strokeOpacity=".35" strokeWidth=".45"
          style={{cursor:i == null ? "default" : "pointer"}}
          onClick={() => { if (i != null) pick(i); }}>
          <title>{id} · {fmt(value)}</title>
        </path>;
      })}
    </svg>
    <figcaption>2023 · da 0 a {fmt(peak)} · in giallo la selezione</figcaption>
  </figure>;
}
