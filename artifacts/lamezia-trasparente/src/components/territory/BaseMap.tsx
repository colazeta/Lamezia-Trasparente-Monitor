import { useEffect, useState } from "react";
import { GeoJSON as Geometry, Pane, TileLayer } from "react-leaflet";

/** OpenStreetMap, or the ISTAT sections when its tiles do not load. */
export function BaseMap() {
  const [missing, setMissing] = useState(false);
  const [sections, setSections] = useState<GeoJSON.FeatureCollection>();
  useEffect(() => {
    if (!missing) return;
    const controller = new AbortController();
    fetch(
      "/data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
      { signal: controller.signal },
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.type === "FeatureCollection" && Array.isArray(data.features))
          setSections(data);
      })
      .catch(() => {
        /* Links and markers still work without either layer. */
      });
    return () => controller.abort();
  }, [missing]);
  return (
    <>
      <TileLayer
        eventHandlers={{ tileerror: () => setMissing(true) }}
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      {sections && (
        <Pane
          name="sezioni-istat"
          style={{ zIndex: 190, pointerEvents: "none" }}
        >
          <Geometry
            data={sections}
            interactive={false}
            attribution='Sezioni ISTAT 2021 · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>'
            style={{
              color: "hsl(var(--foreground))",
              opacity: 0.36,
              weight: 1,
              fillColor: "hsl(var(--card))",
              fillOpacity: 0.73,
            }}
          />
        </Pane>
      )}
    </>
  );
}
