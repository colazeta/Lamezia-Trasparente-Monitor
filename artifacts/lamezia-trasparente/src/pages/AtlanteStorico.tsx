import { buildHistoryGraph } from "@/lib/historyGraph";
import { useState } from "react";
import { Link, useSearch } from "wouter";
import { CircleMarker, MapContainer, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { BaseMap } from "@/components/territory/BaseMap";
import {
  periods,
  plainThemes,
  traceHref,
  type PlainTheme,
} from "@/data/tracce";
import {
  places,
  placeIds,
  placeHref,
  type HistoricPlace,
} from "@/data/tracceLuoghi";

import {
  historyCsv,
  comparisons,
  medievalPeriods,
  historyGeoJson,
  selectHistory,
  type HistoryRow,
} from "@/lib/historyInventory";

const chronology = [...periods].reverse();
const ancient = chronology.filter((p) => p.sights.some((s) => s.plain));
const leads: Record<PlainTheme | "Tutti", string> = {
  Tutti:
    "Dalle case di Terina alle ville romane. Scegli un tema e confronta le epoche.",
  Città:
    "A Iardini di Renda, segui la pioggia dai tetti alle canalette. Poi cerca il nome di un cittadino.",
  "Sepolture e scambi":
    "La pietra di Lipari, un vaso campano e le monete di cinque città raccontano scambi diversi.",
  "Vie e approdi":
    "Dove si fermavano i viaggiatori? Strade, stazioni e approdi ipotetici restano fuori dalla mappa.",
  Campagne:
    "Cerca Palazzo o Zuppello per confrontare le fattorie ellenistiche con le tracce di età romana.",
};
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

function Trace({ row, inline }: { row: HistoryRow; inline: boolean }) {
  const { sight, period, href } = row;
  const heading = (
    <>
      <span className="block text-sm text-muted-foreground">
        {sight.site
          ? [sight.site.dating, sight.site.kind, sight.site.confidence].join(
              " · ",
            )
          : period.name}
      </span>
      <span className="underline underline-offset-4">{sight.title}</span>
    </>
  );
  if (!inline)
    return (
      <Link href={href} className="block py-3 hover:underline">
        {heading}
      </Link>
    );
  return (
    <details className="ml-3 border-l pl-3">
      <summary className="cursor-pointer py-3">{heading}</summary>
      <p className="max-w-prose leading-7">{sight.text}</p>
      <div className="flex flex-wrap gap-x-4 text-sm">
        {sight.sources.map((source) => (
          <a key={source.url} className="py-3 underline" href={source.url}>
            {source.label} ↗
          </a>
        ))}
        {row.place?.atlas && (
          <Link
            className="py-3 underline"
            href={"/temi/?luogo=" + encodeURIComponent(row.place.atlas)}
          >
            Atlante territoriale →
          </Link>
        )}
        <Link href={href} className="py-3 underline">
          Scheda completa →
        </Link>
      </div>
      {comparisons(sight.id).map((other) => (
        <Link
          className="block border-t py-3 text-sm underline"
          key={other.sight.id}
          href={other.href}
        >
          Confronta · {other.period.name} · {other.sight.title} →
        </Link>
      ))}
    </details>
  );
}

export function AtlanteStorico() {
  const route = new URLSearchParams(useSearch()).get("percorso");
  return (
    <Inventory
      key={route}
      plain={route === "piana"}
      medieval={route === "medioevo"}
    />
  );
}

function Inventory({ plain, medieval }: { plain: boolean; medieval: boolean }) {
  const inline = plain || medieval;
  const [theme, setTheme] = useState<PlainTheme | "Tutti">("Tutti");
  const phases = plain
    ? ancient
    : medieval
      ? chronology.filter((p) => medievalPeriods.includes(p.id))
      : chronology;
  const [index, setIndex] = useState(0);
  const [only, setOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState(false);
  const phase = phases[index - 1];
  const selected = selectHistory(
    phase?.id ?? "",
    only,
    query,
    plain ? theme : medieval ? "medioevo" : undefined,
  );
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
  const selection = [theme, index, only, query].join("-");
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
      {medieval ? (
        <div className="mb-5">
          <Link
            className="inline-block py-3 text-sm underline"
            href="/tracce/?vista=tempo"
          >
            ← Tutto l’atlante
          </Link>
          <h2 className="font-serif text-3xl">
            Dalla piana alla rupe di Nicastro
          </h2>
          <p className="my-3 max-w-prose">
            Tra Bizantini e Normanni, segui le terre dei monasteri, le prime
            case di Sambiase e le difese di Nicastro.
          </p>
          <div
            role="group"
            aria-label="Esplora il Medioevo"
            className="flex flex-wrap gap-2"
          >
            {[
              "Nicastro",
              "Sambiase",
              "Sant’Eufemia",
              "San Costantino",
              "Quaranta",
            ].map((term) => (
              <button
                type="button"
                key={term}
                aria-pressed={query === term}
                className="min-h-11 rounded-full border px-3 text-sm aria-pressed:bg-foreground aria-pressed:text-background"
                onClick={() => setQuery(query === term ? "" : term)}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : plain ? (
        <div className="mb-5">
          <Link
            className="inline-block py-3 text-sm underline"
            href="/tracce/?vista=tempo"
          >
            ← Tutto l’atlante
          </Link>
          <h2 className="font-serif text-3xl">La piana greca e romana</h2>
          <div
            role="group"
            aria-label="Temi della piana"
            className="my-3 flex flex-wrap gap-2"
          >
            {(["Tutti", ...plainThemes] as const).map((item) => (
              <button
                type="button"
                key={item}
                aria-pressed={theme === item}
                className="min-h-11 rounded-full border px-3 text-sm aria-pressed:bg-foreground aria-pressed:text-background"
                onClick={() => setTheme(item)}
              >
                {item} ·{" "}
                {selectHistory(phase?.id ?? "", only, query, item).length}
              </button>
            ))}
          </div>
          <p className="max-w-prose text-sm">{leads[theme]}</p>
        </div>
      ) : (
        <>
          <Link
            className="mb-4 flex min-h-11 items-center justify-between gap-2 rounded-lg border p-3 font-semibold hover:underline"
            href="/tracce/?vista=tempo&percorso=piana"
          >
            La piana greca e romana <span aria-hidden="true">→</span>
          </Link>
          <Link
            className="mb-4 flex min-h-11 items-center justify-between gap-2 rounded-lg border p-3 font-semibold hover:underline"
            href="/tracce/?vista=tempo&percorso=medioevo"
          >
            Da Bisanzio ai Normanni <span aria-hidden="true">→</span>
          </Link>
        </>
      )}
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
          placeholder={
            medieval
              ? "Cerca nelle schede medievali"
              : plain
                ? "Cerca nelle schede della piana"
                : "Luogo, titolo o tipo di traccia"
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border bg-background p-3"
        />
        {(index > 0 || query || only || theme !== "Tutti") && (
          <button
            className="min-h-11 underline"
            onClick={() => {
              setIndex(0);
              setTheme("Tutti");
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
      {inline && !selected.length && (
        <p className="my-3">
          Nessuna scheda per questi filtri. Prova un’altra epoca o azzera la
          selezione.
        </p>
      )}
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
                open={inline && (rows.length === 1 || !!query)}
                data-atlas-id={place.atlas}
              >
                <summary id={"tempo-" + id} className="cursor-pointer py-3">
                  {place.name} {kind && "· " + kind}{" "}
                  {place.approximate && "· zona indicativa"}
                </summary>
                {evidence.map((e) => (
                  <Trace key={e.sight.id} row={e} inline={inline} />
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
          open={inline || !rows.length || !!query || only}
          className="border-t"
        >
          <summary className="cursor-pointer py-3">
            Testimonianze senza punto in mappa ({unplaced.length})
          </summary>
          {unplaced.map((e) => (
            <Trace key={e.sight.id} row={e} inline={inline} />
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
          className="min-h-11 underline disabled:opacity-50"
          disabled={!selected.length}
          onClick={() =>
            save(
              "tracce-selezione.geojson",
              "application/geo+json",
              JSON.stringify(historyGeoJson(selected)),
            )
          }
        >
          Scarica la selezione (GeoJSON)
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
