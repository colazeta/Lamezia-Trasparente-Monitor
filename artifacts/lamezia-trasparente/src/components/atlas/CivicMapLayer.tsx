import { useEffect, useMemo, useRef, useState } from "react";
import { divIcon } from "leaflet";
import { Marker, type MarkerProps, Tooltip, useMap } from "react-leaflet";
import { ArrowUpRight, MapPin, X } from "lucide-react";
import { Link } from "wouter";
import { placeHref, places, placesOnAtlas } from "@/data/tracceLuoghi";
import { zonaDiSezione } from "@/lib/zoneCitta";
import { territoryProfile } from "@/lib/territoryMemory";
import {
  comparisonUrl,
  dateLabel,
  euros,
  gapText,
  indicators,
} from "@/components/territory/display";
import {
  civicKinds,
  civicPhases,
  distribution,
  filterAtlas,
  geoMode,
  geoModes,
  placeIdsForRecord,
  useCivicAtlas,
  type CivicIndex,
  type CivicRecord,
  type GeoMatch,
} from "@/lib/civicAtlas";

const otherFilters = ["tipo", "fase", "mese", "rif", "q", "ambito"] as const;
type Filters = { argomento: string; anno: string } & Partial<
  Record<(typeof otherFilters)[number], string>
>;
const yearLabel = (year: string) => (year === "nd" ? "Senza data" : year);
type Point = [number, number];
type Location = {
  place: GeoMatch;
  point: Point | null;
  records: CivicRecord[];
};
type Model = ReturnType<typeof useCivicLayer>;
const integer = (n: number) => n.toLocaleString("it-IT", { useGrouping: "always" });

function centre(place: GeoMatch): Point | null {
  if (place.lat != null && place.lon != null) return [place.lat, place.lon];
  if (!place.bounds) return null;
  const [[south, west], [north, east]] = place.bounds;
  return [(south + north) / 2, (west + east) / 2];
}

export function civicBounds(place: GeoMatch): [Point, Point] | null {
  if (place.bounds) return place.bounds;
  const point = centre(place);
  if (!point) return null;
  const [lat, lon] = point;
  return [
    [lat - 0.003, lon - 0.003],
    [lat + 0.003, lon + 0.003],
  ];
}

// Search results carry a name and a frame, but no ANNCSU identifier.
// Check the full register before applying any document filters: two streets
// may share a name even if only one of them has references.
export function uniqueCivicStreet(data: CivicIndex | undefined, name: string) {
  if (!data) return;
  const matches = Object.values(data.places).filter(
    (place) =>
      place.id.startsWith("anncsu:") &&
      (place.sourceLabel === name || place.label === name),
  );
  return matches.length === 1 ? matches[0] : undefined;
}

function parameters(filters: Filters, id = "") {
  const params = new URLSearchParams();
  if (id) params.set("luogo", id);
  if (filters.argomento) params.set("argomento", filters.argomento);
  if (filters.anno) params.set("anno", filters.anno);
  for (const key of otherFilters)
    if (filters[key]) params.set(key, filters[key]);
  return params;
}

export function themesHref(filters: Filters, id = "", phase = "") {
  const params = parameters(filters, id);
  if (phase) params.set("fase", phase);
  return params.size ? "/temi?" + params.toString() : "/temi";
}

// Use the shared query and include the parents of a named site.
// Do not spread an area-wide mention over all its census sections.
export function groupCivicPlaces(data: CivicIndex, filters: Filters) {
  const groups = new Map<string, Location>();
  const themes = new Map<string, string>();
  const years = new Set<string>();
  for (const record of data.records) {
    if (!record.placeIds.length) continue;
    years.add(record.date?.slice(0, 4) || "nd");
    for (const theme of record.themes) themes.set(theme.id, theme.label);
  }
  for (const record of filterAtlas(data, parameters(filters))) {
    for (const id of placeIdsForRecord(data, record)) {
      const place = data.places[id];
      if (!place) continue;
      if (!groups.has(id))
        groups.set(id, { place, point: centre(place), records: [] });
      groups.get(id)!.records.push(record);
    }
  }
  return {
    groups,
    ranked: [...groups.values()].sort(
      (a, b) =>
        b.records.length - a.records.length ||
        a.place.label.localeCompare(b.place.label, "it"),
    ),
    themes: [...themes].sort((a, b) => a[1].localeCompare(b[1], "it")),
    years: [...years].sort().reverse(),
  };
}

const emptyFilters = { argomento: "", anno: "" };

export function useCivicLayer(official: boolean, showSection: boolean) {
  const [params] = useState(
    () =>
      new URLSearchParams(
        typeof window === "undefined" ? "" : window.location.search,
      ),
  );
  const [enabled, setEnabled] = useState(
    official && (params.get("menzioni") === "1" || !!params.get("luogo")),
  );
  const [selectedId, select] = useState(
    official ? params.get("luogo") || "" : "",
  );
  const [filters, setFilters] = useState<Filters>({
    argomento: params.get("argomento") ?? "",
    anno: params.get("anno") ?? "",
    ...Object.fromEntries(otherFilters.map((k) => [k, params.get(k) || ""])),
  });
  const result = useCivicAtlas(official && (enabled || showSection));
  const data = official && (enabled || showSection) ? result.data : undefined;
  const activeFilters: Filters = enabled ? filters : emptyFilters;
  const index = useMemo(
    () => data && groupCivicPlaces(data, activeFilters),
    [data, activeFilters],
  );
  const selected =
    data && Object.hasOwn(data.places, selectedId)
      ? data.places[selectedId]
      : undefined;
  const extras = otherFilters.flatMap((k) => {
    const value = activeFilters[k];
    if (!value) return [];
    if (k === "ambito" && Object.hasOwn(geoModes, value))
      return [geoModes[value as keyof typeof geoModes]];
    if (k === "tipo" && Object.hasOwn(civicKinds, value))
      return [civicKinds[value as keyof typeof civicKinds]];
    if (k === "fase" && Object.hasOwn(civicPhases, value))
      return [civicPhases[value as keyof typeof civicPhases]];
    return k === "rif" ? ["Documenti collegati"] : [value];
  });
  const interpretation = [
    index?.themes.find(([id]) => id === activeFilters.argomento)?.[1],
    yearLabel(activeFilters.anno),
    ...extras,
  ]
    .filter(Boolean)
    .join(" · ");
  return {
    extras,
    interpretation,
    enabled,
    selectedId,
    selected,
    select,
    index,
    data,
    filters: activeFilters,
    setFilters,
    status: result.isError
      ? "Riferimenti temporaneamente non disponibili."
      : !data
        ? "Caricamento dei riferimenti…"
        : "",
    toggle(value: boolean) {
      setEnabled(value);
      if (!value) {
        select("");
        setFilters(emptyFilters);
      }
    },
    query() {
      if (!enabled) return "";
      const p = parameters(activeFilters, selectedId);
      p.set("menzioni", "1");
      return "&" + p.toString();
    },
  };
}

type Controls = { model: Model; choose: (id: string) => void };
const field =
  "h-11 w-full min-w-0 rounded-lg border border-border bg-background px-2 text-sm text-foreground";
const link =
  "flex min-h-10 items-center justify-between gap-2 font-semibold text-primary hover:underline";

export function CivicControls({ model, choose }: Controls) {
  const { index, filters, setFilters } = model;
  return (
    <div className="mb-3 rounded-xl border border-border bg-muted/40 px-2.5 text-xs">
      <label className="atlas-setting">
        <input
          type="checkbox"
          checked={model.enabled}
          onChange={(e) => model.toggle(e.target.checked)}
        />
        Menzioni nei documenti
      </label>
      {model.enabled &&
        (model.status || !index ? (
          <p role="status" className="pb-3">
            {model.status}
          </p>
        ) : (
          <>
            <div className="grid grid-cols-[minmax(0,1fr)_5.4rem] gap-1">
              <select
                className={field}
                aria-label="Tema delle menzioni"
                value={filters.argomento}
                onChange={(e) =>
                  setFilters({ ...filters, argomento: e.target.value })
                }
              >
                <option value="">Tutti i temi</option>
                {index.themes.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
                {filters.argomento &&
                  !index.themes.some(([id]) => id === filters.argomento) && (
                    <option value={filters.argomento}>Tema assente</option>
                  )}
              </select>
              <select
                className={field}
                aria-label="Anno delle menzioni"
                value={filters.anno}
                onChange={(e) =>
                  setFilters({ ...filters, anno: e.target.value, mese: "" })
                }
              >
                <option value="">Anni</option>
                {index.years.map((y) => (
                  <option key={y} value={y}>
                    {yearLabel(y)}
                  </option>
                ))}
                {filters.anno && !index.years.includes(filters.anno) && (
                  <option value={filters.anno}>Assente</option>
                )}
              </select>
            </div>
            {model.extras.length > 0 && (
              <button
                type="button"
                className={link + " w-full break-all text-left"}
                onClick={() =>
                  setFilters({
                    argomento: filters.argomento,
                    anno: filters.anno,
                  })
                }
              >
                <span>{model.extras.join(" · ")}</span>
                <span className="shrink-0 underline">Rimuovi filtri</span>
              </button>
            )}
            <select
              className={field + " mt-1"}
              aria-label="Luoghi citati nei documenti"
              value={model.selectedId}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">
                {index.ranked.length
                  ? "Scegli un luogo · " + index.ranked.length
                  : "Nessun luogo per questi filtri"}
              </option>
              {(["Zone", "Altri luoghi"] as const).map((group) => (
                <optgroup key={group} label={group}>
                  {index.ranked
                    .filter(
                      ({ place }) =>
                        place.id.startsWith("zona:") === (group === "Zone"),
                    )
                    .map(({ place, records, point }) => (
                      <option key={place.id} value={place.id}>
                        {place.label} · {integer(records.length)}
                        {point ? "" : " · senza punto"}
                      </option>
                    ))}
                </optgroup>
              ))}
              {model.selected && !index.groups.has(model.selectedId) && (
                <option value={model.selectedId}>
                  {model.selected.label} · 0
                </option>
              )}
            </select>
            <p className="mt-2 leading-5 text-muted-foreground">
              I numeri contano i documenti per zona. Ingrandisci la mappa per
              vedere i singoli luoghi. Le posizioni sono indicative.
            </p>
            <Link className={link} href={themesHref(filters, model.selectedId)}>
              Atlante dei temi <ArrowUpRight aria-hidden size={16} />
            </Link>
          </>
        ))}
      {!model.selected && (
        <Link className={link} href={comparisonUrl(parameters(filters))}>
          Confronta i territori <ArrowUpRight aria-hidden size={16} />
        </Link>
      )}
    </div>
  );
}

// Nearby places are not interchangeable. Prioritise the selected place, then
// the most cited one at the current zoom, keeping every place in the selector.
export function CivicMarkers({ model, choose }: Controls) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  useEffect(() => {
    const update = () => setZoom(map.getZoom());
    map.on("zoomend", update);
    return () => {
      map.off("zoomend", update);
    };
  }, [map]);
  const { index, selectedId, selected: place } = model;
  const markers = useMemo(() => {
    if (!index) return [];
    const selected =
      index.groups.get(selectedId) ??
      (place && { place, point: centre(place), records: [] });
    // Da lontano un numero per zona, da vicino i singoli luoghi citati.
    const near = zoom >= 15;
    const visible = index.ranked.filter(
      (item) => item.place.id.startsWith("zona:") !== near,
    );
    const pool = visible.length ? visible : index.ranked;
    const ranked = selected
      ? [selected, ...pool.filter((item) => item !== selected)]
      : pool;
    const positions: { x: number; y: number }[] = [];
    return ranked.flatMap(({ point, place, records }) => {
      if (!point) return [];
      const pos = map.project(point, zoom);
      if (
        positions.some(
          (p) => Math.abs(p.x - pos.x) < 48 && Math.abs(p.y - pos.y) < 37,
        )
      )
        return [];
      positions.push(pos);
      const n = integer(records.length);
      const title =
        place.label +
        " · " +
        n +
        (records.length === 1 ? " riferimento" : " riferimenti");
      // React Leaflet and the app resolve different declarations for the same Leaflet 1.9.4 runtime.
      const icon = divIcon({
        className: "atlas-civic-count",
        iconSize: [44, 34],
        html:
          '<span class="grid h-full place-items-center rounded-full border-2 border-[hsl(var(--atlas-panel-foreground))] text-[13px] font-bold shadow-md ' +
          (place.id === selectedId
            ? "bg-brand text-brand-foreground"
            : "bg-[hsl(var(--atlas-panel))] text-[hsl(var(--atlas-panel-foreground))]") +
          '">' +
          n +
          "</span>",
      }) as unknown as MarkerProps["icon"];
      return [{ point, id: place.id, title, icon }];
    });
  }, [index, map, zoom, selectedId, place]);
  return (
    <>
      {markers.map(({ point, id, title, icon }) => (
        <Marker
          key={id + title}
          position={point}
          title={title}
          alt={title}
          icon={icon}
          eventHandlers={{
            add: ({ target }) =>
              target.getElement()?.setAttribute("aria-label", title),
            click: () => choose(id),
            keydown: ({ originalEvent }) => {
              if (originalEvent.key === "Enter" || originalEvent.key === " ") {
                originalEvent.preventDefault();
                choose(id);
              }
            },
          }}
        >
          <Tooltip direction="top" offset={[0, -16]}>
            {title}
          </Tooltip>
        </Marker>
      ))}
    </>
  );
}

const counts = ["attention", "requests", "delivered"] as const;

function MemorySnapshot({
  data,
  filters,
  place,
}: {
  data: CivicIndex;
  filters: Filters;
  place: GeoMatch;
}) {
  const memory = useMemo(
    () => territoryProfile(data, parameters(filters), place.id),
    [data, filters, place.id],
  );
  const gaps = [
    ["residenti", memory.populationGap],
    ["richieste", memory.demandGap],
  ] as const;
  const hasGap = gaps.some(([, value]) => value != null);
  if (
    memory.linked === memory.records.length &&
    !memory.delivered &&
    memory.funded == null
  )
    return null;
  return (
    <div className="my-2 rounded-xl bg-muted/50 p-2.5">
      <dl className="grid grid-cols-3 gap-x-1 text-center leading-4">
        {counts.map((key) => (
          <div
            key={key}
            className="flex min-w-0 flex-col-reverse justify-end gap-1"
          >
            <dt>{indicators[key]}</dt>
            <dd className="font-display text-lg font-bold leading-6">
              {integer(memory[key])}
            </dd>
          </div>
        ))}
      </dl>
      {memory.funded != null && (
        <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 border-t border-border pt-1.5">
          {indicators.funded} <strong>{euros(memory.funded)}</strong>
        </p>
      )}
      {hasGap && (
        <div className="mt-2 border-t border-border pt-1.5">
          <p className="font-semibold">Quota di attenzione</p>
          {gaps.map(([label, n]) =>
            n == null ? null : (
              <p className="flex flex-wrap justify-between gap-x-1" key={label}>
                Rispetto alla quota di {label}
                <strong className="whitespace-nowrap">{gapText(n)}</strong>
              </p>
            ),
          )}
        </div>
      )}
      <details className="mt-1 text-muted-foreground">
        <summary className="min-h-9 cursor-pointer py-2 underline">
          Come leggere i valori
        </summary>
        <p>
          Atti, sedute e richieste civiche (proposte e segnalazioni) contano una
          sola volta e solo con riferimenti diretti. L’ordine del giorno non
          prova la discussione. Per i lotti serve un riscontro di ultimazione.
        </p>
        {memory.funded != null && (
          <p className="mt-1">
            Importo PNRR complessivo dei progetti collegati
            {memory.asOf && " al " + dateLabel(memory.asOf)}. Può includere
            altre zone e non misura la spesa nel periodo.
          </p>
        )}
        {hasGap && (
          <p className="mt-1">
            Lo scarto in punti percentuali (p.p.) è la quota di atti e sedute
            meno quella dei residenti o delle richieste. Se un atto, una seduta
            o una richiesta riguarda più aree dello stesso livello, il suo peso
            si divide tra loro.
          </p>
        )}
      </details>
    </div>
  );
}

function Summary({ model, place }: { model: Model; place: GeoMatch }) {
  const records = model.index?.groups.get(place.id)?.records ?? [];
  const [shown, setShown] = useState(4);
  const linked = records.filter((r) => geoMode(r) === "collegato").length;
  const phases = new Map(distribution(records, (r) => [r.phase]));
  const topics = distribution(records, (r) => r.themes.map((t) => t.id));
  const years = distribution(records, (r) => [
    r.date?.slice(0, 4) || "s.d.",
  ]).sort(([a], [b]) => a.localeCompare(b));
  const max = Math.max(...years.map(([, n]) => n));
  const { filters } = model;
  return (
    <div className="text-xs leading-5 tabular-nums">
      <div aria-live="polite">
        <h3 className="font-semibold">Memoria amministrativa</h3>
        <strong className="font-display text-xl">
          {integer(records.length)}{" "}
          {records.length === 1 ? "riferimento" : "riferimenti"}
        </strong>
        <p className="break-all">{model.interpretation}</p>
      </div>
      {place.id.startsWith("foglio:") && (
        <p>
          Foglio indicativo. I punti di osservazione o le sedi ricadenti
          nell’area possono essere associati senza una citazione esplicita del
          foglio.
        </p>
      )}
      {records.length > 0 && model.data && (
        <MemorySnapshot data={model.data} filters={filters} place={place} />
      )}
      <Link href={comparisonUrl(parameters(filters), place)} className={link}>
        Confronta i territori <ArrowUpRight size={16} aria-hidden />
      </Link>
      <p className="mt-1 text-muted-foreground">
        {records.length
          ? "Ogni riferimento conta una volta per luogo. Una citazione da sola non attesta un intervento."
          : "L’assenza di riferimenti nella selezione non esclude interventi sul territorio."}
      </p>
      {linked > 0 && (
        <div className="flex flex-wrap gap-x-3">
          {records.length > linked && (
            <Link
              className={link}
              href={themesHref({ ...filters, ambito: "diretto" }, place.id)}
            >
              {integer(records.length - linked)} da fonti dirette
            </Link>
          )}
          <Link
            className={link}
            href={themesHref({ ...filters, ambito: "collegato" }, place.id)}
          >
            {integer(linked)} tramite CUP o CIG
          </Link>
        </div>
      )}
      <Link href={themesHref(filters, place.id)} className={link}>
        Tutte le fonti nell’Atlante dei temi{" "}
        <ArrowUpRight size={16} aria-hidden />
      </Link>
      {years.length > 1 && (
        <div className="my-2">
          <h3 className="mb-1 font-semibold">Riferimenti per anno</h3>
          {years.map(([y, n]) => (
            <div
              key={y}
              className="grid grid-cols-[2.4rem_1fr_2.8rem] items-center gap-1"
            >
              <span>{y}</span>
              <span
                aria-hidden
                className="block h-2 rounded-full bg-primary/10"
              >
                <span
                  className="block h-full rounded-full bg-primary"
                  style={{ width: (100 * n) / max + "%" }}
                />
              </span>
              <b className="text-right">{integer(n)}</b>
            </div>
          ))}
        </div>
      )}
      {records.length > 0 && (
        <>
          <h3 className="mt-3 font-semibold">Fase documentata</h3>
          {Object.entries(civicPhases).map(([id, label]) => {
            const count = phases.get(id);
            return (
              count && (
                <Link
                  key={id}
                  className={link}
                  href={themesHref(filters, place.id, id)}
                >
                  {label}
                  <b>{integer(count)}</b>
                </Link>
              )
            );
          })}
          <details className="border-y border-border">
            <summary className="cursor-pointer py-3 font-semibold">
              Temi · {topics.length}
            </summary>
            {topics.map(([id, n]) => {
              const label = model.index?.themes.find(([k]) => k === id)?.[1];
              return filters.argomento ? (
                <div
                  key={id}
                  className="flex items-center justify-between py-1"
                >
                  {label}
                  <b>{integer(n)}</b>
                </div>
              ) : (
                <Link
                  className={link}
                  key={id}
                  href={themesHref({ ...filters, argomento: id }, place.id)}
                >
                  {label}
                  <b>{integer(n)}</b>
                </Link>
              );
            })}
          </details>
          <h3 className="mt-3 font-semibold">Riferimenti documentali</h3>
          {records.slice(0, shown).map((record) => (
            <Link
              key={record.id}
              href={record.href}
              className="block border-b border-border py-2 hover:underline"
            >
              <span className="block text-muted-foreground">
                {record.date ?? "Data assente"} · {civicKinds[record.kind]} ·{" "}
                {civicPhases[record.phase]}
              </span>
              <strong className="block break-words text-primary">
                {record.title}
              </strong>
              <span className="text-muted-foreground">
                {geoMode(record) === "collegato" &&
                  "Tramite " +
                    record.placeEvidence?.[record.placeIds[0]]?.method +
                    " · "}
                {record.placeConfidence[place.id]
                  ? "Confidenza geografica " + record.placeConfidence[place.id]
                  : place.id.startsWith("zona:")
                    ? record.placeIds
                        .flatMap((id) => model.data?.places[id] ?? [])
                        .filter((p) => p.zoneIds?.includes(place.id) || p.townZones?.[place.id])
                        .map((p) => p.label)
                        .join(", ")
                    : "Area collegata"}
              </span>
            </Link>
          ))}
          {records.length > shown && (
            <button
              className={link}
              type="button"
              onClick={() => setShown(shown + 8)}
            >
              Mostra altri riferimenti · {shown} di {integer(records.length)}
            </button>
          )}
        </>
      )}
    </div>
  );
}

export function CivicProfile({
  children,
  model,
  close,
}: {
  children?: React.ReactNode;
  model: Model;
  close: () => void;
}) {
  const place = model.selected;
  const legendArea = new Map([
    ["quartiere:nicastro", "nicastro"], ["quartiere:sambiase", "sambiase"],
    ["loc:07916010004", "sambiase"], ["loc:07916010014", "zangarona"],
    ["loc:07916010011", "eufemia"], ["loc:07916010012", "eufemia"],
  ]).get(model.selectedId ?? "");
  const historicPlaces = placesOnAtlas(model.selectedId);
  const poetryArea = model.selectedId === "quartiere:nicastro"
    ? "nicastro"
    : model.selectedId === "quartiere:sambiase" ? "sambiase" : null;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [model.selectedId]);
  return (
    <aside
      aria-label="Riferimenti del luogo"
      className="atlas-detail flex flex-col overflow-hidden rounded-[var(--corner-sheet)] border border-border bg-card shadow-lg"
    >
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <MapPin className="size-5 shrink-0 text-primary" aria-hidden />
        <h2
          tabIndex={-1}
          ref={heading}
          className="min-w-0 flex-1 font-display text-[17px] font-bold leading-tight"
        >
          {place?.label ?? "Atlante dei temi"}
        </h2>
        <button
          type="button"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-muted"
          aria-label="Chiudi riferimenti"
          onClick={close}
        >
          <X size={18} aria-hidden />
        </button>
      </div>
      <div
        key={model.selectedId}
        className="min-h-0 overflow-y-auto overscroll-contain p-4 text-xs leading-5"
      >
        {place ? (
          <>
            <details className="mb-2 text-muted-foreground">
              <summary className="cursor-pointer py-1.5">
                {place.kind === "localita" ? "località" : place.kind} ·{" "}
                {centre(place)
                  ? place.precision === "punto"
                    ? "Punto di riferimento"
                    : place.precision === "inquadratura"
                      ? "Inquadratura indicativa"
                      : "Posizione indicativa"
                  : "Posizione non disponibile"}
              </summary>
              {place.sourceUrl ? (
                <a className="underline" href={place.sourceUrl}>
                  {place.source}
                </a>
              ) : (
                place.source
              )}
              {place.frameSource && place.frameSourceUrl && (
                <>
                  {" "}
                  ·{" "}
                  <a className="underline" href={place.frameSourceUrl}>
                    {place.frameSource}
                  </a>
                </>
              )}
            </details>
            {legendArea && (
              <Link href={"/leggende/?area=" + legendArea}
                className="mb-2 flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline">
                Miti e leggende della zona →
              </Link>
            )}
            {historicPlaces.map((id) => (
              <Link key={id} href={placeHref(id)}
                className="mb-2 flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline">
                Tracce storiche · {places[id].name} →
              </Link>
            ))}
            {poetryArea && (
              <Link
                href={"/poesie/?area=" + poetryArea}
                className="mb-2 inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline"
              >
                Poesie in dialetto · {place.label} →
              </Link>
            )}
            {children}
            <Summary
              key={JSON.stringify(model.filters)}
              model={model}
              place={place}
            />
          </>
        ) : (
          <p role="status">
            {model.status || "Luogo assente dall’indice."}{" "}
            <Link className="underline" href="/temi">
              Tutti i temi
            </Link>
          </p>
        )}
      </div>
    </aside>
  );
}

export function CivicSection({
  model,
  choose,
  section,
}: { section: string } & Controls) {
  const { data, index, status } = model;
  if (status || !data || !index)
    return (
      <p role="status" className="pt-3">
        {status}
      </p>
    );
  const isZone = section.startsWith("zona:");
  const id = isZone ? section : "sez:" + section;
  const place = data.places[id];
  const exact = index.groups.get(id);
  const zone = isZone ? undefined : zonaDiSezione(section);
  const broader = zone ? ["zona:" + zone.id].filter((k) => index.groups.has(k)) : [];
  return (
    <div className="mt-3 rounded-xl border border-border p-3 text-xs leading-5">
      <h3 className="font-semibold">Memoria amministrativa</h3>
      {exact ? (
        <button
          className={link + " w-full"}
          type="button"
          onClick={() => choose(id)}
        >
          {isZone ? "Zona" : "Sezione"} · {integer(exact.records.length)}{" "}
          {exact.records.length === 1 ? "riferimento" : "riferimenti"}{" "}
          <ArrowUpRight size={16} aria-hidden />
        </button>
      ) : (
        <p className="text-muted-foreground">
          Nessun riferimento specifico alla {isZone ? "zona" : "sezione"}
          {model.enabled ? " con questi filtri" : ""}.
        </p>
      )}
      {broader.map((key) => {
        const area = index.groups.get(key)!;
        return (
          <button
            className={link + " w-full text-left"}
            type="button"
            key={key}
            onClick={() => choose(key)}
          >
            Intera zona · {area.place.label}{" "}
            <b>{integer(area.records.length)}</b>
          </button>
        );
      })}
      <Link
        className={link}
        href={themesHref(model.filters, place?.id ?? broader[0])}
      >
        {place
          ? `Scheda della ${isZone ? "zona" : "sezione"} nell’Atlante dei temi`
          : "Atlante dei temi"}{" "}
        <ArrowUpRight size={16} aria-hidden />
      </Link>
      {place && (
        <Link
          className={link}
          href={comparisonUrl(parameters(model.filters), place)}
        >
          Confronta le {isZone ? "zone" : "sezioni"} <ArrowUpRight size={16} aria-hidden />
        </Link>
      )}
    </div>
  );
}
