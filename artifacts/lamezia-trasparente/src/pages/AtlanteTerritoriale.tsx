import { ArrowLeft } from "lucide-react";
import { GeoLibreAtlasPilot } from "@/components/atlas/GeoLibreAtlasPilot";
import { isGeoLibrePilotEnabled } from "@/lib/spatial/geoLibrePilot";
import { AtlanteTerritoriale as LeafletAtlanteTerritoriale } from "./AtlanteTerritorialeExplorer";

const pilot = isGeoLibrePilotEnabled(
  import.meta.env.VITE_ATLAS_GEOLIBRE_ENABLED,
);

export function AtlanteTerritoriale() {
  const params = new URLSearchParams(
    typeof window === "undefined" ? "" : window.location.search,
  );
  if (!pilot || params.get("viewer") !== "geolibre") {
    return <LeafletAtlanteTerritoriale pilot={pilot} />;
  }

  params.delete("viewer");
  return (
    <>
      <div className="flex items-center justify-between gap-2 border-b border-border bg-background px-4 py-2 text-sm">
        <a
          href={"?" + params.toString()}
          className="inline-flex items-center gap-2 py-2 font-semibold text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden /> Torna all’Atlante
        </a>
        <span className="text-muted-foreground">GeoLibre sperimentale</span>
      </div>
      <GeoLibreAtlasPilot />
    </>
  );
}
