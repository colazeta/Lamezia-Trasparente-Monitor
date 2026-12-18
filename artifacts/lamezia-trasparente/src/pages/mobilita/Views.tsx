import { lazy, Suspense } from "react";
import { Link, useSearch } from "wouter";
import "./views.css";

const Schema = lazy(() =>
  import("../AtlanteMobilita").then((m) => ({ default: m.AtlanteMobilita })),
);
const Isocrone = lazy(() => import("./Isocrone"));

export function AtlanteMobilita() {
  const schema = new URLSearchParams(useSearch()).get("vista") === "schema";
  return (
    <div className="lt-mobility">
      <nav aria-label="Viste della mobilità">
        <Link
          href="/atlante-mobilita?vista=isocrone"
          aria-current={!schema ? "page" : undefined}
        >
          Mappa delle isocrone
        </Link>
        <Link
          href="/atlante-mobilita?vista=schema"
          aria-current={schema ? "page" : undefined}
        >
          Schema delle 18 linee
        </Link>
      </nav>
      <Suspense fallback={<p role="status">Caricamento della mappa…</p>}>
        {schema ? <Schema /> : <Isocrone />}
      </Suspense>
    </div>
  );
}
