import { lazy, Suspense, useEffect } from "react";
import { useSearch } from "wouter";
import { ArrowLeft } from "lucide-react";
import { MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { isGeoLibrePilotEnabled } from "@/lib/spatial/geoLibrePilot";
import { AtlanteTerritoriale as LeafletAtlanteTerritoriale } from "./AtlanteTerritorialeExplorer";

// The experimental viewer is not needed to use Leaflet or the thematic maps.
const GeoLibreAtlasPilot = lazy(async () => ({
  default: (await import("@/components/atlas/GeoLibreAtlasPilot")).GeoLibreAtlasPilot,
}));
const Environment = lazy(() => import("@/components/atlas/environment/Explorer"));
const Changes = lazy(() => import("@/components/atlas/changes/Explorer"));
const Roads = lazy(() => import("@/components/atlas/roads/Explorer"));
const Housing = lazy(() => import("@/components/atlas/housing/Explorer"));

const pilot = isGeoLibrePilotEnabled(
  import.meta.env.VITE_ATLAS_GEOLIBRE_ENABLED,
);

function Plastico() {
  const url = import.meta.env.BASE_URL + "plastico/index.html";
  useEffect(() => window.location.replace(url), [url]);
  return <a href={url}>Apri Lamezia in 3D</a>;
}

export function AtlanteTerritoriale() {
  const params = new URLSearchParams(useSearch());
  if (params.get("tema") === "plastico") return <Plastico />;
  if (params.get("tema") === "ambiente") {
    return (
      <Suspense fallback={<p role="status" className="p-6">Caricamento delle osservazioni ambientali…</p>}>
        <Environment />
      </Suspense>
    );
  }
  if (params.get("tema") === "territorio") {
    return (
      <Suspense fallback={<MapSkeleton className="h-[calc(100svh-4rem)] rounded-none" />}>
        <Changes />
      </Suspense>
    );
  }
  if (params.get("tema") === "incidenti") {
    return (
      <Suspense
        fallback={
          <MapSkeleton className="h-[calc(100svh-4rem)] rounded-none" />
        }
      >
        <Roads />
      </Suspense>
    );
  }
  if (params.get("tema") === "casa") {
    return (
      <Suspense
        fallback={
          <MapSkeleton className="h-[calc(100svh-4rem)] rounded-none" />
        }
      >
        {/* The map reads the initial market at mount. Search can switch
            from sales to rentals without changing the route. */}
        <Housing key={params.get("scala") ?? params.get("mercato")} />
      </Suspense>
    );
  }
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
      <Suspense fallback={<MapSkeleton className="h-[calc(100svh-4rem)] rounded-none" />}>
        <GeoLibreAtlasPilot />
      </Suspense>
    </>
  );
}
