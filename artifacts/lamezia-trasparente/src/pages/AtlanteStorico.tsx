import { buildHistoryGraph } from "@/lib/historyGraph";
import { useState } from "react";
import { Link } from "wouter";
import { CircleMarker, MapContainer, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { BaseMap } from "@/components/territory/BaseMap";
import { periods, traceHref } from "@/data/tracce";
import {
  places,
  placeIds,
  placeHref,
  type HistoricPlace,
} from "@/data/tracceLuoghi";

import {
  historyCsv,
  selectHistory,
  type HistoryRow,
} from "@/lib/historyInventory";

const phases = [...periods].reverse();
const focus: Record<string, string> = {
  origini: "san-pietro-neolitico",
  greci: "terina-greca",
  brettii: "terina-brettii",
  romani: "villa-palazzo",
  bizantini: "san-costantino",
  normanni: "porto-san-senatore",
  svevi: "mastio",
  angioini: "torri-castello",
  spagnoli: "bastione-malta",
  francesi: "sambiase-comune",
  borbone: "pignatari-nicastro",
  novecento: "otto-strade",
};

function save(name: string, mediaType: string, body: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: mediaType }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function Trace({ row }: { row: HistoryRow }) {
  const { sight, period, href } = row;
  return (
    <Link href={href} className="block py-3 hover:underline">
      <span className="block text-sm text-muted-foreground">
        {sight.site
          ? [sight.site.dating, sight.site.kind, sight.site.confidence].join(
              " · ",
            )
          : period.name}
      </span>
      <span className="underline underline-offset-4">{sight.title}</span>
    </Link>
  );
}

export function AtlanteStorico() {
  const [index, setIndex] = useState(0);
  const [only, setOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState(false);
  const phase = phases[index - 1];
  const selected = selectHistory(phase?.id ?? "", only, query);
  const featured =
    phase && selected.find((r) => r.sight.id === focus[phase.id]);
  const rows = placeIds.flatMap((id) => {
    const evidence = selected.filter((row) => row.sight.place === id);
    const kind = evidence.find((row) => row.sight.site?.settlement)?.sight.site
      ?.kind;
    return evidence.length
      ? [{ id, place: places[id] as HistoricPlace, evidence, kind }]
      : [];
  });
  const unplaced = selected.filter((row) => !row.place);
  const selection = [index, only, query].join("-");
  function downloadGraph() {
    const result = buildHistoryGraph();
    setError(!result.ok);
    if (result.ok)
      save(
        "tracce-lametino.json",
        "application/json",
        JSON.stringify(result.graph),
      );
  }
  return (
    <section aria-label="Atlante storico" className="my-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          aria-label="Epoca"
          className="max-w-full rounded-lg border bg-background p-3"
          value={index}
          onChange={(e) => setIndex(Number(e.target.value))}
        >
          <option value={0}>Tutte le epoche</option>
          {phases.map((p, i) => (
            <option key={p.id} value={i + 1}>
              {p.name}
            </option>
          ))}
        </select>
        <label>
          <input
            type="checkbox"
            checked={only}
            onChange={(e) => setOnly(e.target.checked)}
          />{" "}
          Solo insediamenti
        </label>
      </div>
      <input
        className="my-2 h-9 w-full"
        aria-label="Scorri le epoche"
        type="range"
        min={0}
        max={phases.length}
        value={index}
        aria-valuetext={phase?.name ?? "Tutte le epoche"}
        onChange={(e) => setIndex(Number(e.target.value))}
      />
      {phase && (
        <p className="mb-3">
          <Link className="underline" href={traceHref(phase.id)}>
            {phase.name} · {phase.years} ↗
          </Link>{" "}
          {phase.note}
        </p>
      )}
      {featured && (
        <p className="mb-4">
          {featured.sight.text}{" "}
          <Link className="underline" href={featured.href}>
            Fonti
          </Link>
        </p>
      )}
      {phase?.id === "borbone" && (
        <button
          className="mb-4 underline"
          onClick={() =>
            setIndex(phases.findIndex((p) => p.id === "francesi") + 1)
          }
        >
          Vedi le interruzioni del 1799 e del 1806–1815
        </button>
      )}
      <div className="flex items-center gap-3">
        <input
          type="search"
          aria-label="Cerca luoghi, titoli o tipi"
          placeholder="Luogo, titolo o tipo di traccia"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border bg-background p-3"
        />
        {(index > 0 || query || only) && (
          <button
            className="min-h-11 underline"
            onClick={() => {
              setIndex(0);
              setOnly(false);
              setQuery("");
            }}
          >
            Azzera
          </button>
        )}
      </div>
      <p role="status" className="my-3 text-sm">
        {selected.length}{" "}
        {selected.length === 1 ? "testimonianza" : "testimonianze"} ·{" "}
        {rows.length} {rows.length === 1 ? "luogo" : "luoghi"} in mappa ·{" "}
        {unplaced.length} senza punto
      </p>
      {rows.length > 0 && (
        <>
          <MapContainer
            key={rows.map((r) => r.id).join("|")}
            style={{ height: "clamp(280px, 42vh, 480px)", zIndex: 0 }}
            bounds={rows.map((r) => r.place.at)}
            boundsOptions={{ padding: [32, 32], maxZoom: 14 }}
            scrollWheelZoom={false}
          >
            <BaseMap />
            {rows.map(({ id, place, kind }) => (
              <CircleMarker
                key={id}
                center={place.at}
                radius={9}
                pathOptions={{
                  color: "hsl(var(--background))",
                  weight: 2,
                  fillColor: kind
                    ? "hsl(var(--chart-2))"
                    : "hsl(var(--primary))",
                  fillOpacity: 1,
                }}
                eventHandlers={{
                  click: () => {
                    const item = document.getElementById("tempo-" + id);
                    item?.parentElement?.setAttribute("open", "");
                    item?.focus();
                  },
                }}
              >
                <Tooltip>
                  {place.name}
                  {place.approximate && " · zona indicativa"}
                </Tooltip>
              </CircleMarker>
            ))}
          </MapContainer>
          <p className="my-3 text-sm">
            Arancio per gli insediamenti, blu per le altre tracce. Riferimenti
            moderni da OpenStreetMap, ISTAT e Catalogo dei beni culturali.
          </p>
          <div
            key={selection}
            className="max-h-96 overflow-auto"
            role="region"
            aria-label="Luoghi e testimonianze"
            tabIndex={0}
          >
            {rows.map(({ id, place, kind, evidence }) => (
              <details
                key={id}
                className="border-t"
                data-atlas-id={place.atlas}
              >
                <summary id={"tempo-" + id} className="cursor-pointer py-3">
                  {place.name} {kind && "· " + kind}{" "}
                  {place.approximate && "· zona indicativa"}
                </summary>
                {evidence.map((e) => (
                  <Trace key={e.sight.id} row={e} />
                ))}
                <Link className="block py-3 font-semibold" href={placeHref(id)}>
                  Tutte le epoche del luogo →
                </Link>
              </details>
            ))}
          </div>
        </>
      )}
      {unplaced.length > 0 && (
        <details
          key={"unplaced-" + selection}
          open={!rows.length || !!query || only}
          className="border-t"
        >
          <summary className="cursor-pointer py-3">
            Testimonianze senza punto in mappa ({unplaced.length})
          </summary>
          {unplaced.map((e) => (
            <Trace key={e.sight.id} row={e} />
          ))}
        </details>
      )}
      <p className="my-3 text-sm">
        Le epoche indicano testimonianze, non confini politici o durata degli
        abitati. Sono inclusi i dintorni.
      </p>
      <div className="flex flex-wrap gap-x-6">
        <button
          type="button"
          className="min-h-11 underline disabled:opacity-50"
          disabled={!selected.length}
          onClick={() =>
            save(
              "tracce-selezione.csv",
              "text/csv;charset=utf-8",
              historyCsv(selected),
            )
          }
        >
          Scarica la selezione (CSV)
        </button>
        <button
          type="button"
          className="min-h-11 underline"
          onClick={downloadGraph}
        >
          Scarica il grafo completo di Tracce (JSON)
        </button>
      </div>
      {error && (
        <p role="alert">
          Il grafo non ha superato la verifica. Puoi scaricare la selezione in
          CSV.
        </p>
      )}
    </section>
  );
}
