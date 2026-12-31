import { lazy, Suspense, useEffect, useRef } from "react";
import { ArrowRight, ChevronDown, Download, MapPin, X } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { traceHref } from "@/data/tracce";
import { chronology, dates, kindOf, kinds, type Kind } from "@/data/tracceTempo";
import { isPlace, placeIds, places, type HistoricPlace, type PlaceId } from "@/data/tracceLuoghi";
import { historyCsv, historyGeoJson, historyRows, type HistoryRow } from "@/lib/historyInventory";
import { MoreLinks } from "./MoreLinks";
import type { Segno } from "./MappaTracce";

const MappaTracce = lazy(() => import("./MappaTracce"));

const orderOf = new Map(chronology.map((period, i) => [period.id, i]));
const whenOf = ({ sight, period }: HistoryRow) =>
  dates[sight.id]?.[1] ?? "Nome · " + period.name;
/** Le stesse righe scaricabili, dalla più antica. */
const rows = [...historyRows].sort(
  (a, b) =>
    orderOf.get(a.period.id)! - orderOf.get(b.period.id)! ||
    (dates[a.sight.id]?.[0] ?? 9999) - (dates[b.sight.id]?.[0] ?? 9999),
);
const kindNames = Object.keys(kinds) as Kind[];
/** Il segno prende il tipo più concreto fra le tracce del luogo. */
const kindOfPlace = (found: HistoryRow[]) =>
  kindNames.find((kind) => found.some((row) => kindOf(row.sight) === kind))!;

function save(name: string, type: string, body: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function Card({ id, close }: { id: PlaceId; close: string }) {
  const place: HistoricPlace = places[id];
  const found = rows.filter((row) => row.sight.place === id);
  const more = [
    ...new Map(
      [...(place.related ?? []), ...found.flatMap((row) => row.sight.related ?? [])].map(
        (link) => [link.href, link],
      ),
    ).values(),
  ];
  return (
    <section className="tr-scheda" aria-labelledby="tr-scheda">
      <Link className="tr-chiudi" href={close} aria-label="Chiudi la scheda">
        <X size={20} aria-hidden />
      </Link>
      <h2 id="tr-scheda" tabIndex={-1}>
        {place.name}
      </h2>
      {place.approximate && (
        <p className="tr-poco">La posizione è indicativa: segna la zona, non il punto dello scavo.</p>
      )}
      <ol className="tr-righe">
        {found.map((row) => (
          <li key={row.sight.id}>
            <Link href={row.href}>
              <small>
                {whenOf(row)} <span>{row.period.name}</span>
              </small>
              <strong>{row.sight.title}</strong>
              <ArrowRight size={17} aria-hidden />
            </Link>
          </li>
        ))}
      </ol>
      <p className="tr-links">
        <MoreLinks items={more} />
        {place.atlas && (
          <Link
            className="tr-more"
            href={"/atlante-territoriale/?luogo=" + encodeURIComponent(place.atlas)}
          >
            <MapPin size={16} aria-hidden /> <span>Nell’Atlante</span>
          </Link>
        )}
      </p>
    </section>
  );
}

export function Luoghi() {
  const [, navigate] = useLocation();
  const params = new URLSearchParams(useSearch());
  const id = params.get("luogo");
  const selected = isPlace(id) ? id : null;
  const period = chronology.find((p) => p.id === params.get("epoca"));
  const kind = kindNames.find((k) => k === params.get("tipo"));
  const found = rows.filter(
    (row) => (!period || row.period.id === period.id) && (!kind || kindOf(row.sight) === kind),
  );
  const shown = placeIds
    .map((place) => ({ id: place, found: found.filter((row) => row.sight.place === place) }))
    .filter((entry) => entry.found.length > 0 || entry.id === selected)
    .sort((a, b) => places[a.id].name.localeCompare(places[b.id].name, "it"));
  const segni: Segno[] = shown.map((entry) => {
    const place: HistoricPlace = places[entry.id];
    const own = entry.found.length ? entry.found : rows.filter((r) => r.sight.place === entry.id);
    return {
      id: entry.id,
      name: place.name,
      at: place.at,
      approximate: place.approximate,
      atlas: place.atlas,
      kind: kindOfPlace(own),
      count: own.length,
    };
  });
  const loose = found.filter((row) => !row.sight.place);

  function href(changes: { luogo?: string; epoca?: string; tipo?: string }) {
    const next = new URLSearchParams({ vista: "luoghi" });
    const epoca = changes.epoca ?? period?.id;
    const tipo = changes.tipo ?? kind;
    if (epoca) next.set("epoca", epoca);
    if (tipo) next.set("tipo", tipo);
    if (changes.luogo) next.set("luogo", changes.luogo);
    return "/tracce/?" + next;
  }

  const root = useRef<HTMLDivElement>(null);
  const arrived = useRef(false);
  useEffect(() => {
    const first = !arrived.current;
    arrived.current = true;
    const card = document.getElementById("tr-scheda");
    if (!card) return;
    card.focus({ preventScroll: true });
    const { top } = card.getBoundingClientRect();
    if (first || top < 0 || top > window.innerHeight - 140)
      root.current?.scrollIntoView?.({ block: "start" });
  }, [selected]);

  const filters = (
    <div className="tr-filtri">
      <label>
        <span className="sr-only">Epoca</span>
        <select
          aria-label="Epoca"
          value={period?.id ?? ""}
          onChange={(e) => navigate(href({ epoca: e.target.value }))}
        >
          <option value="">Tutte le epoche</option>
          {chronology.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · {p.years}
            </option>
          ))}
        </select>
      </label>
      <div className="tr-tipi" role="group" aria-label="Che cosa mostrare">
        <button type="button" aria-pressed={!kind} onClick={() => navigate(href({ tipo: "" }))}>
          Tutto
        </button>
        {kindNames.map((k) => (
          <button
            key={k}
            type="button"
            data-tipo={k}
            aria-pressed={kind === k}
            onClick={() => navigate(href({ tipo: kind === k ? "" : k }))}
          >
            <i aria-hidden />
            {kinds[k]}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="tr-luoghi" ref={root}>
      {filters}
      <Suspense fallback={<MapSkeleton className="tr-attesa" />}>
        <MappaTracce
          segni={segni}
          scelto={selected}
          tutti={!!period || !!kind}
          testata={filters}
          onScelta={(luogo) => navigate(href({ luogo }))}
        />
      </Suspense>
      {selected && <Card id={selected} close={href({})} />}
      <p className="tr-poco" role="status">
        {shown.length} {shown.length === 1 ? "luogo" : "luoghi"}. Il numero in un cerchio scuro
        raccoglie più luoghi vicini: toccalo per ingrandire.
      </p>
      <section aria-labelledby="tr-elenco">
        <h2 id="tr-elenco">I luoghi</h2>
        <ul className="tr-elenco">
          {shown.map((entry) => (
            <li key={entry.id}>
              <Link
                href={href({ luogo: entry.id })}
                aria-current={entry.id === selected ? "true" : undefined}
              >
                <strong>{places[entry.id].name}</strong>
                <small>{[...new Set(entry.found.map((row) => row.period.name))].join(", ")}</small>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {loose.length > 0 && (
        <details className="tr-senza">
          <summary>
            <span>
              <strong>Senza un punto sicuro</strong>
              <small>
                {loose.length === 1 ? "Una traccia" : loose.length + " tracce"} di cui si conosce solo la contrada
              </small>
            </span>
            <ChevronDown size={20} aria-hidden />
          </summary>
          <ol className="tr-righe">
            {loose.map((row) => (
              <li key={row.sight.id}>
                <Link href={traceHref(row.sight.id)}>
                  <small>
                    {whenOf(row)} <span>{row.sight.site?.name ?? row.period.name}</span>
                  </small>
                  <strong>{row.sight.title}</strong>
                  <ArrowRight size={17} aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </details>
      )}
      <div className="tr-scarica">
        <button
          type="button"
          onClick={() => save("tracce.csv", "text/csv;charset=utf-8", historyCsv(found))}
        >
          <Download size={16} aria-hidden /> CSV
        </button>
        <button
          type="button"
          onClick={() =>
            save("tracce.geojson", "application/geo+json", JSON.stringify(historyGeoJson(found)))
          }
        >
          <Download size={16} aria-hidden /> GeoJSON
        </button>
      </div>
    </div>
  );
}
