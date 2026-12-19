import { returnCache } from "@/lib/spatial/atlasJourney";
import { memo, useEffect, useState } from "react";
import { CircleMarker, Pane, Polyline, Popup } from "react-leaflet";
import type { AtlasPoint, PointKey } from "@/lib/spatial/atlasPoints";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { mobilityKeys, type MobilityKey } from "@/lib/spatial/atlasView";
import {
  loadMobilityLines,
  loadMobilityPoints,
  mobilitySources,
  type Lines,
} from "./mobilityLines";

const styles = {
  piste: { color: "hsl(var(--chart-4))", weight: 4, className: "lt-bike-line" },
  incidenti: {
    color: "hsl(var(--brand))",
    weight: 4,
    dashArray: "7 6",
    className: "lt-crash-line",
  },
};

const pointColors = { fermate: "hsl(215 90% 30%)", notte: "hsl(46 100% 58%)" };
const labels = {
  piste: "Piste OSM · continuità da verificare",
  incidenti: "Tratti ACI 2023–25 · copertura parziale",
  fermate: "Fermate OSM · copertura parziale",
  notte: "Centro dei tratti da verificare · non indica guasti",
};
const sources = {
  piste: "https://www.openstreetmap.org/copyright",
  incidenti: "https://lis.aci.it/",
  fermate: "https://www.openstreetmap.org/copyright",
  notte: withPublicBasePath("/atlante-notturno"),
};

const bikeCache = returnCache<Lines>();
const roadCache = returnCache<Lines>();
const stopCache = returnCache<AtlasPoint[]>();
const nightCache = returnCache<AtlasPoint[]>();

function useLayer<K extends MobilityKey, T>(
  key: K,
  initial: boolean,
  load: (key: K, signal: AbortSignal) => Promise<T>,
  cache: ReturnType<typeof returnCache<T>>,
) {
  const [enabled, setEnabled] = useState(initial);
  const [data, setData] = useState<T | null>(() =>
    initial ? cache.read() : null,
  );
  const [request, setRequest] = useState(initial && !data ? 1 : 0);
  const [failed, setFailed] = useState(false);

  // The cache lives with the map, not the collapsible tools panel.
  // Turning a layer off mid-request hides it but a quick return reuses the work.
  useEffect(() => {
    if (!request) return;
    cache.clear();
    const controller = new AbortController();
    const { signal } = controller;
    load(key, signal).then(
      (result) => {
        if (signal.aborted) return;
        cache.save(result);
        setData(result);
      },
      () => {
        if (!signal.aborted) setFailed(true);
      },
    );
    return () => controller.abort();
  }, [key, request, load, cache]);

  function toggle(value: boolean) {
    setEnabled(value);
    if (value && !data && (!request || failed)) {
      setFailed(false);
      setRequest((n) => n + 1);
    }
  }
  return { enabled, toggle, failed, data: enabled ? data : null };
}

export function useMobilityLayers(initial: MobilityKey[]) {
  const piste = useLayer(
    "piste",
    initial.includes("piste"),
    loadMobilityLines,
    bikeCache,
  );
  const incidenti = useLayer(
    "incidenti",
    initial.includes("incidenti"),
    loadMobilityLines,
    roadCache,
  );
  const fermate = useLayer(
    "fermate",
    initial.includes("fermate"),
    loadMobilityPoints,
    stopCache,
  );
  const notte = useLayer(
    "notte",
    initial.includes("notte"),
    loadMobilityPoints,
    nightCache,
  );
  const layers = { piste, incidenti, fermate, notte };
  return {
    ...layers,
    active: mobilityKeys.filter((key) => layers[key].enabled),
  };
}

type Model = ReturnType<typeof useMobilityLayers>;

function Sample({ id }: { id: MobilityKey }) {
  if (id === "fermate" || id === "notte")
    return (
      <span
        aria-hidden="true"
        className="mr-2 inline-block size-3 rounded-full border align-middle"
        style={{
          background: pointColors[id],
          borderColor: id === "notte" ? "hsl(219 60% 19%)" : "white",
        }}
      />
    );
  return (
    <span
      aria-hidden="true"
      className="mr-2 inline-block w-5 align-middle"
      style={{
        borderTop:
          "3px " +
          (id === "piste" ? "solid" : "dashed") +
          " " +
          styles[id].color,
      }}
    />
  );
}

export function MobilityControls({ model }: { model: Model }) {
  return (
    <fieldset className="atlas-layer-list">
      <legend className="atlas-kicker">Mobilità sulla mappa</legend>
      {mobilityKeys.map((key) => {
        const layer = model[key];
        const source = mobilitySources[key];
        return (
          <label key={key} className="atlas-setting">
            <input
              type="checkbox"
              checked={layer.enabled}
              onChange={(event) => layer.toggle(event.target.checked)}
            />
            <span>
              <Sample id={key} />
              {source.title}
            </span>
          </label>
        );
      })}
      {model.active.map((key) => {
        const layer = model[key];
        const source = mobilitySources[key];
        return (
          <div key={key} className="atlas-fine">
            {layer.failed && (
              <p role="alert">{source.title} · dati non disponibili</p>
            )}
            <p>
              {source.description} {source.caveats[0]}
            </p>
            <a
              className="underline"
              href={sources[key]}
              target="_blank"
              rel="noopener noreferrer"
            >
              {source.sourceLabel}
            </a>
            {(key === "fermate" || key === "notte") && model[key].data && (
              <details>
                <summary className="cursor-pointer py-2">
                  Apri elenco ({model[key].data.length})
                </summary>
                <ul>
                  {model[key].data.map((point) => (
                    <li key={point.id}>
                      <PointLink kind={key} point={point} />
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {layer.failed && (
              <button
                aria-label={"Riprova · " + source.title}
                className="ml-2 min-h-11 underline"
                type="button"
                onClick={() => layer.toggle(true)}
              >
                Riprova
              </button>
            )}
          </div>
        );
      })}
    </fieldset>
  );
}

export function MobilityKeyNote({ model }: { model: Model }) {
  return (
    <div role="status">
      {model.active.map((key) => {
        const layer = model[key];
        return (
          <p key={key}>
            <Sample id={key} />
            {labels[key]}
            {layer.failed
              ? " · non disponibile"
              : !layer.data
                ? " · caricamento…"
                : ""}
          </p>
        );
      })}
    </div>
  );
}

export const MobilityLines = memo(function MobilityLines({
  piste,
  incidenti,
}: {
  piste: Lines | null;
  incidenti: Lines | null;
}) {
  if (!piste && !incidenti) return null;
  return (
    <Pane name="lt-mobility" style={{ zIndex: 430, pointerEvents: "none" }}>
      {piste && (
        <Polyline
          positions={piste}
          interactive={false}
          className={styles.piste.className}
          pathOptions={styles.piste}
          attribution='<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>'
        />
      )}
      {incidenti && (
        <Polyline
          positions={incidenti}
          interactive={false}
          className={styles.incidenti.className}
          pathOptions={styles.incidenti}
          attribution='<a href="https://lis.aci.it/">ACI–ISTAT 2023–2025</a>'
        />
      )}
    </Pane>
  );
});

function PointLink({ kind, point }: { kind: PointKey; point: AtlasPoint }) {
  const bus = kind === "fermate";
  const href = bus
    ? withPublicBasePath(
        `/atlante-mobilita?fermata=${encodeURIComponent(point.id)}`,
      )
    : withPublicBasePath(`/atlante-notturno#dossier-${point.id}`);
  return (
    <a
      className="inline-block py-2 underline"
      target="_blank"
      rel="noopener noreferrer"
      href={href}
    >
      {bus
        ? "Parti da " + point.name
        : "Dossier " + point.id + " · " + point.name}{" "}
      ↗
    </a>
  );
}

export const MobilityPoints = memo(function MobilityPoints({
  kind,
  points,
}: {
  kind: PointKey;
  points: AtlasPoint[] | null;
}) {
  if (!points) return null;
  const bus = kind === "fermate";
  return (
    <Pane name={"lt-" + kind} style={{ zIndex: 440 }}>
      {points.map((point) => (
        <CircleMarker
          key={point.id}
          center={point.center}
          radius={bus ? 6 : 7}
          bubblingMouseEvents={false}
          className={"lt-" + kind + "-point"}
          pathOptions={{
            fillOpacity: 1,
            fillColor: pointColors[kind],
            color: bus ? "white" : "hsl(219 60% 19%)",
            weight: 2,
          }}
          attribution={
            bus
              ? '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>'
              : '<a href="' +
                sources.notte +
                '">EOG · VIIRS, Markelj et al. · CC BY 4.0, © OSM</a>'
          }
        >
          <Popup>
            <strong>{bus ? "Fermata OSM" : "Tratto da verificare"}</strong>
            <br />
            <PointLink kind={kind} point={point} />
          </Popup>
        </CircleMarker>
      ))}
    </Pane>
  );
});
