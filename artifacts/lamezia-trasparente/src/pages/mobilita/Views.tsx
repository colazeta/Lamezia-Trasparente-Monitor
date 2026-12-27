import { readJourney } from "@/lib/spatial/atlasJourney";
import { lazy, Suspense } from "react";
import { Link, useSearch } from "wouter";
import { AtlasSwitcher } from "@/components/atlas/AtlasShell";
import { MapSkeleton } from "@/components/layout/LoadingSkeleton";
import "./views.css";

const Schema = lazy(() =>
  import("../AtlanteMobilita").then((m) => ({ default: m.AtlanteMobilita })),
);
const Isocrone = lazy(() => import("./Isocrone"));

export function AtlanteMobilita() {
  const state = { ltAtlas: readJourney() };
  const schema = new URLSearchParams(useSearch()).get("vista") === "schema";
  return (
    <div className="lt-mobility">
      <div className="atlas-explorer lt-modes">
        <AtlasSwitcher edition="mobility" />
        <nav aria-label="Viste della mobilità">
          <Link
            state={state}
            href="/atlante-mobilita?vista=isocrone"
            aria-current={!schema ? "page" : undefined}
          >
            Mappa delle isocrone
          </Link>
          <Link
            state={state}
            href="/atlante-mobilita?vista=schema"
            aria-current={schema ? "page" : undefined}
          >
            Schema delle 18 linee
          </Link>
          <Link state={state} href="/lamezia-ciclabile">Lamezia ciclabile</Link>
        </nav>
      </div>
      <Suspense fallback={<MapSkeleton className="mt-4 h-[70svh]" />}>
        {schema ? <Schema /> : <Isocrone />}
      </Suspense>
    </div>
  );
}
