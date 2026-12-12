import { FlaskConical, Map } from "lucide-react";
import { useState, type ReactNode } from "react";

import { GeoLibreAtlasPilot } from "@/components/atlas/GeoLibreAtlasPilot";
import { isGeoLibrePilotEnabled } from "@/lib/spatial/geoLibrePilot";
import { AtlanteTerritoriale as LeafletAtlanteTerritoriale } from "./AtlanteTerritorialeExplorer";

type AtlasViewer = "leaflet" | "geolibre";

const geoLibrePilotEnabled = isGeoLibrePilotEnabled(
  import.meta.env.VITE_ATLAS_GEOLIBRE_ENABLED,
);

export function AtlanteTerritoriale() {
  const [viewer, setViewer] = useState<AtlasViewer>(() => {
    if (!geoLibrePilotEnabled || typeof window === "undefined")
      return "leaflet";
    return new URLSearchParams(window.location.search).get("viewer") ===
      "geolibre"
      ? "geolibre"
      : "leaflet";
  });

  if (!geoLibrePilotEnabled) {
    return <LeafletAtlanteTerritoriale />;
  }

  return (
    <>
      <div className="flex items-center justify-between gap-2 border-b border-border bg-background px-3 py-1 text-xs sm:px-5">
        <span className="text-muted-foreground">
          Lamezia Terme
          <span className="hidden sm:inline"> · GeoLibre sperimentale</span>
        </span>
        <div
          role="group"
          aria-label="Seleziona il viewer cartografico"
          className="inline-flex gap-1"
        >
          <ViewerButton
            active={viewer === "leaflet"}
            label="Leaflet"
            onClick={() => setViewer("leaflet")}
          >
            <Map className="h-3.5 w-3.5" aria-hidden="true" />
          </ViewerButton>
          <ViewerButton
            active={viewer === "geolibre"}
            label="GeoLibre · test"
            onClick={() => setViewer("geolibre")}
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
          </ViewerButton>
        </div>
      </div>

      {viewer === "geolibre" ? (
        <GeoLibreAtlasPilot />
      ) : (
        <LeafletAtlanteTerritoriale />
      )}
    </>
  );
}

function ViewerButton({
  active,
  children,
  label,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
      onClick={onClick}
      type="button"
    >
      {children}
      {label}
    </button>
  );
}
