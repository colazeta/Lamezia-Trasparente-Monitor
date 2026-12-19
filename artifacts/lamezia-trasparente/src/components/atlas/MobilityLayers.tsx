import { memo, useEffect, useState } from "react";
import { Pane, Polyline } from "react-leaflet";
import { mobilityKeys, type MobilityKey } from "@/lib/spatial/atlasView";
import {
  loadMobilityLines,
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

function useLines(key: MobilityKey, initial: boolean) {
  const [enabled, setEnabled] = useState(initial);
  const [request, setRequest] = useState(initial ? 1 : 0);
  const [lines, setLines] = useState<Lines | null>(null);
  const [failed, setFailed] = useState(false);

  // The cache lives with the map, not the collapsible tools panel.
  // Turning a layer off mid-request hides it but a quick return reuses the work.
  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const { signal } = controller;
    loadMobilityLines(key, signal).then(
      (result) => {
        if (!signal.aborted) setLines(result);
      },
      () => {
        if (!signal.aborted) setFailed(true);
      },
    );
    return () => controller.abort();
  }, [key, request]);

  function toggle(value: boolean) {
    setEnabled(value);
    if (value && (!request || failed)) {
      setFailed(false);
      setRequest((n) => n + 1);
    }
  }
  return { enabled, toggle, failed, lines: enabled ? lines : null };
}

export function useMobilityLayers(initial: MobilityKey[]) {
  const piste = useLines("piste", initial.includes("piste"));
  const incidenti = useLines("incidenti", initial.includes("incidenti"));
  const layers = { piste, incidenti };
  return {
    ...layers,
    active: mobilityKeys.filter((key) => layers[key].enabled),
  };
}

type Model = ReturnType<typeof useMobilityLayers>;

function Sample({ id }: { id: MobilityKey }) {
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
              href={
                key === "piste"
                  ? "https://www.openstreetmap.org/copyright"
                  : "https://lis.aci.it/"
              }
            >
              {source.sourceLabel}
            </a>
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
            {key === "piste"
              ? "Piste OSM · continuità da verificare"
              : "Tratti ACI 2023–25 · copertura parziale"}
            {layer.failed
              ? " · non disponibile"
              : !layer.lines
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
