import { returnCache } from "@/lib/spatial/atlasJourney";
import { useEffect, useState } from "react";
import { GeoJSON } from "react-leaflet";

import {
  loadMunicipalBoundarySpatialLayer,
  type MunicipalBoundarySpatialCollection,
} from "@/data/spatialLayers";

export type MunicipalBoundaryAtlasLayerState =
  | { status: "idle"; collection: null; message: null }
  | { status: "loading"; collection: null; message: null }
  | {
      status: "ready";
      collection: MunicipalBoundarySpatialCollection;
      message: null;
    }
  | { status: "error"; collection: null; message: string };

const boundaryCache = returnCache<MunicipalBoundarySpatialCollection>();

export function useMunicipalBoundaryAtlasLayer(
  enabled: boolean,
): MunicipalBoundaryAtlasLayerState {
  const [state, setState] = useState<MunicipalBoundaryAtlasLayerState>({
    status: "idle",
    collection: null,
    message: null,
  });

  useEffect(() => {
    if (!enabled) {
      setState({ status: "idle", collection: null, message: null });
      return;
    }

    const saved = boundaryCache.read();
    if (saved) {
      setState({ status: "ready", collection: saved, message: null });
      return;
    }
    boundaryCache.clear();
    let cancelled = false;
    setState({ status: "loading", collection: null, message: null });

    loadMunicipalBoundarySpatialLayer()
      .then((collection) => {
        if (!cancelled) {
          boundaryCache.save(collection);
          setState({ status: "ready", collection, message: null });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({
            status: "error",
            collection: null,
            message: "Il confine comunale non è disponibile.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return state;
}

export function MunicipalBoundaryAtlasLayer({
  state,
}: {
  state: MunicipalBoundaryAtlasLayerState;
}) {
  if (state.status !== "ready") return null;

  return (
    <GeoJSON
      data={state.collection as unknown as GeoJSON.GeoJsonObject}
      interactive={false}
      style={{
        color: "hsl(213 43% 27%)",
        fill: false,
        opacity: 0.9,
        weight: 1.65,
      }}
    />
  );
}
