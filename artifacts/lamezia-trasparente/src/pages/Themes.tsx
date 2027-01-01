import { readJourney, territoryHref } from "@/lib/spatial/atlasJourney";
import { useListThemes } from "@workspace/api-client-react";
import { ThemeCard } from "@/components/theme/ThemeCard";
import { ArrowRight } from "lucide-react";
import "./servicePaths.css";
import { useMemo, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  MapPinned,
  Search,
  X,
} from "lucide-react";
import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import {
  atlasUrl,
  civicKinds,
  civicPhases,
  distribution,
  filterAtlas,
  geoModes,
  geoFilters,
  geoMode,
  identity,
  linkedRecords,
  recordLinks,
  placeIdsForRecord,
  useCivicAtlas,
  type CivicIndex,
  type CivicRecord,
} from "@/lib/civicAtlas";
import { evidenceForTopic } from "@/lib/civicEvidence";
import "./themes.css";
import { MemoryPanel, RecordContext } from "@/components/territory/MemoryPanel";
import { TerritoryBoard } from "@/components/territory/TerritoryBoard";
import { comparisonUrl, profileUrl } from "@/components/territory/display";
import { memoryGroups, inGroup, type MemoryGroup } from "@/lib/territoryMemory";
import "@/components/territory/territoryMemory.css";

const format = (n: number) => n.toLocaleString("it-IT", { useGrouping: "always" });
const day = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const months = [
  "gen",
  "feb",
  "mar",
  "apr",
  "mag",
  "giu",
  "lug",
  "ago",
  "set",
  "ott",
  "nov",
  "dic",
];
const confidence = { high: "alta", medium: "media", low: "bassa" };
const size = 10;
const label = (n: number) =>
  n === 1 ? "1 riferimento" : format(n) + " riferimenti";
type Change = (key: string, value: string) => void;

const placeSearchText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const placeKinds = {
  comune: "Comune",
  zona: "Zona",
  quartiere: "Quartiere",
  frazione: "Frazione",
  localita: "Località",
  strada: "Strada",
  edificio: "Edificio",
  microarea: "Area statistica o catastale",
} as const;

// Search the published directory, not the set of places with references.
// A match opens the existing profile; it is not an additional civic record.
function PlaceSuggestions({
  index,
  query,
}: {
  index: CivicIndex;
  query: string;
}) {
  const matches = useMemo(() => {
    const term = placeSearchText(query);
    if (term.length < 3) return [];
    const words = term.split(" ");
    return Object.values(index.places)
      .flatMap((place) => {
        const name = placeSearchText(place.label);
        const alias = placeSearchText(place.sourceLabel ?? "");
        if (!words.every((word) => name.includes(word) || alias.includes(word)))
          return [];
        const rank =
          name === term
            ? 0
            : name.startsWith(term)
              ? 1
              : name.includes(term)
                ? 2
                : 3;
        return [{ place, rank }];
      })
      .sort(
        (a, b) =>
          a.rank - b.rank ||
          a.place.label.localeCompare(b.place.label, "it", { numeric: true }) ||
          a.place.id.localeCompare(b.place.id),
      );
  }, [index.places, query]);
  if (!matches.length) return null;
  return (
    <section className="ct-place-suggestions" aria-label="Luoghi trovati">
      <div className="ct-head">
        <h2>Luoghi trovati</h2>
        <span>
          {matches.length > 6
            ? `${format(matches.length)} luoghi · precisa la ricerca`
            : "Apri la scheda completa"}
        </span>
      </div>
      <ul>
        {matches.slice(0, 6).map(({ place }) => {
          const duplicate = matches.some(
            ({ place: other }) =>
              other.id !== place.id &&
              other.label === place.label &&
              other.kind === place.kind,
          );
          return (
            <li key={place.id}>
              <Link
                href={profileUrl(new URLSearchParams(), place.id)}
                state={{ ltAtlas: readJourney() }}
              >
                <span>
                  {place.label}
                  <small>
                    {placeKinds[place.kind]}
                    {duplicate ? ` · ${place.id}` : ""}
                  </small>
                </span>
                <ArrowRight size={17} aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Ranking({
  title,
  items,
  names,
  active,
  select,
}: {
  title: string;
  items: [string, number][];
  names: Map<string, string>;
  active: string;
  select: (id: string) => void;
}) {
  const [more, setMore] = useState(false);
  return (
    <section>
      <div className="ct-head">
        <h2>{title}</h2>
        {items.length > 5 && (
          <button
            type="button"
            aria-expanded={more}
            onClick={() => setMore(!more)}
          >
            {more ? "Mostra meno" : "Mostra tutti (" + items.length + ")"}
          </button>
        )}
      </div>
      <div className="ct-rank">
        {items.slice(0, more ? items.length : 5).map(([id, count]) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === active}
            onClick={() => select(id === active ? "" : id)}
          >
            <span>{names.get(id)}</span>
            <strong>{format(count)}</strong>
            <i
              aria-hidden
              style={{ width: (100 * count) / items[0][1] + "%" }}
            />
          </button>
        ))}
        {!items.length && <p>Nessun dato con questi filtri.</p>}
      </div>
    </section>
  );
}

function Timeline({
  rows,
  year,
  month,
  change,
}: {
  rows: CivicRecord[];
  year: string;
  month: string;
  change: Change;
}) {
  const dated = rows.filter((r) => r.date);
  const monthly = !!year && year !== "nd";
  const values = new Map(
    distribution(dated, (r) => [r.date!.slice(0, monthly ? 7 : 4)]),
  );
  const ticks = monthly
    ? months.map((_, i) => year + "-" + String(i + 1).padStart(2, "0"))
    : [...values.keys()].sort();
  const max = Math.max(1, ...values.values());
  return (
    <section className="ct-time">
      <div className="ct-head">
        <h2>{monthly ? "Mesi del " + year : "Andamento per anno"}</h2>
        {year && (
          <button type="button" onClick={() => change("anno", "")}>
            Tutti gli anni
          </button>
        )}
      </div>
      <div className="ct-bars">
        {ticks.map((tick, i) => {
          const value = values.get(tick) ?? 0;
          const active = month === tick;
          return (
            <button
              type="button"
              key={tick}
              disabled={!value}
              aria-pressed={active}
              aria-label={
                (monthly ? months[i] + " " + year : tick) + ", " + label(value)
              }
              onClick={() =>
                change(monthly ? "mese" : "anno", active ? "" : tick)
              }
            >
              <strong>{format(value)}</strong>
              <span>
                <i style={{ height: (100 * value) / max + "%" }} />
              </span>
              {monthly ? months[i] : tick}
            </button>
          );
        })}
        {!ticks.length && <p>Nessuna data disponibile.</p>}
      </div>
      {rows.length > dated.length && (
        <button
          type="button"
          className="ct-undated"
          aria-pressed={year === "nd"}
          onClick={() => change("anno", year === "nd" ? "" : "nd")}
        >
          {label(rows.length - dated.length)} senza data
        </button>
      )}
    </section>
  );
}

function Entry({
  index,
  row,
  change,
  focus,
  connection,
}: {
  index: CivicIndex;
  row: CivicRecord;
  change: Change;
  focus: boolean;
  connection?: string;
}) {
  const connected = linkedRecords(index.records, row.id).length - 1;
  return (
    <article className="ct-entry" data-focused={focus}>
      <div className="ct-meta">
        <span>
          {row.date ? (
            <time dateTime={row.date}>{day.format(new Date(row.date))}</time>
          ) : (
            "Senza data"
          )}
        </span>
        <span>{civicKinds[row.kind]}</span>
        {connection && <strong>{connection}</strong>}
        <span className="ct-phase" data-phase={row.phase}>
          {civicPhases[row.phase]}
        </span>
      </div>
      <div>
        <h3>
          <Link href={row.href}>
            {row.title} <ArrowUpRight size={16} aria-hidden />
          </Link>
        </h3>
        {row.body && <p>{row.body}</p>}
        <RecordContext row={row} />
        <div className="ct-tags">
          {row.themes.map((t) => (
            <button
              type="button"
              key={t.id}
              onClick={() => change("argomento", t.id)}
            >
              {t.label}
            </button>
          ))}
          {row.placeIds.map((id) => (
            <button type="button" key={id} onClick={() => change("luogo", id)}>
              <MapPinned size={14} aria-hidden />
              {index.places[id].label}
              {row.placeEvidence?.[id]?.via &&
                " · " + row.placeEvidence[id].method}
            </button>
          ))}
          {!row.placeIds.length && (
            <span className="text-muted-foreground">
              {geoModes[geoMode(row)]}
            </span>
          )}
        </div>
        <div className="ct-actions">
          <details open={focus || undefined}>
            <summary>Fonti e criteri ({row.sources.length})</summary>
            <p>
              <b>{civicPhases[row.phase]}</b> · {row.phaseEvidence}
            </p>
            {row.themes.map((t) => (
              <p key={t.id}>
                {t.label} · confidenza {confidence[t.confidence]} · {t.evidence}
              </p>
            ))}
            {row.placeIds.map((id) => {
              const p = index.places[id];
              const evidence = row.placeEvidence?.[id];
              return (
                <p key={id}>
                  {p.label} · {p.kind === "localita" ? "località" : p.kind} ·
                  confidenza {row.placeConfidence[id]} ·{" "}
                  {p.sourceUrl ? (
                    <a href={p.sourceUrl}>{p.source}</a>
                  ) : (
                    p.source
                  )}
                  {evidence && (
                    <>
                      {" "}
                      ·{" "}
                      {evidence.via
                        ? evidence.method + " " + evidence.via.split(":")[1]
                        : evidence.method === "testo"
                          ? "Nel testo"
                          : evidence.method === "documento"
                            ? "Documento"
                            : evidence.method === "intersezione"
                              ? "Incrocio cartografico"
                              : "Repertorio"}{" "}
                      ·{" "}
                      {row.sources.some(
                        (s) =>
                          s.url === evidence.source.url &&
                          s.label === evidence.source.label,
                      ) ? (
                        evidence.source.label
                      ) : (
                        <a href={evidence.source.url}>
                          {evidence.source.label}
                        </a>
                      )}
                    </>
                  )}
                  {p.street && (
                    <>
                      {" "}
                      ·{" "}
                      <button
                        type="button"
                        className="underline"
                        onClick={() => change("luogo", p.street!.id)}
                      >
                        {index.places[p.street.id].label}
                      </button>{" "}
                      · <a href={p.street.url}>{p.street.source}</a>
                    </>
                  )}
                  {p.frameSource && p.frameSourceUrl && (
                    <>
                      {" "}
                      ·{" "}
                      <a href={p.frameSourceUrl}>
                        Inquadratura indicativa · {p.frameSource}
                      </a>
                    </>
                  )}
                  {!p.bounds && p.lat == null && " · Solo nome"}
                  {p.kind === "edificio" &&
                    p.precision === "punto" &&
                    p.sheetId &&
                    !evidence?.via && (
                      <>
                        {" "}
                        ·{" "}
                        <button
                          type="button"
                          className="underline"
                          onClick={() => change("luogo", "foglio:" + p.sheetId)}
                        >
                          Foglio {p.sheetId}
                        </button>{" "}
                        · incrocio cartografico, confidenza media
                      </>
                    )}
                  {p.kind === "edificio" &&
                    p.precision === "punto" &&
                    p.sectionId &&
                    !evidence?.via && (
                      <>
                        {" "}
                        ·{" "}
                        <button
                          type="button"
                          className="underline"
                          onClick={() => change("luogo", "sez:" + p.sectionId)}
                        >
                          Sezione ISTAT {Number(p.sectionId.slice(6))}
                        </button>
                      </>
                    )}
                </p>
              );
            })}
            {row.scopeEvidence && <p>{row.scopeEvidence}</p>}
            <ul>
              {row.sources.map((s) => (
                <li key={JSON.stringify([s.url, s.label])}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
            <small>{row.id}</small>
          </details>
          {connected > 0 && !focus && (
            <Link href={"/temi?rif=" + encodeURIComponent(row.id)}>
              {connected} {connected === 1 ? "collegamento" : "collegamenti"}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

function Explorer({
  index,
  query,
  refreshing,
}: {
  index: CivicIndex;
  query: URLSearchParams;
  refreshing: boolean;
}) {
  const [, navigate] = useLocation();
  const ref = query.get("rif") ?? "";
  const year = query.get("anno") ?? "";
  const month = query.get("mese") ?? "";
  const area = query.get("luogo") ?? "";
  const topic = query.get("argomento") ?? "";
  const phase = query.get("fase") ?? "";
  const type = query.get("tipo") ?? "";
  const q = query.get("q") ?? "";
  const selected = index.records.find((r) => identity(r).includes(ref));
  const links = useMemo(
    () => (ref ? recordLinks(index.records, ref) : null),
    [index.records, ref],
  );
  const change: Change = (key, value) => {
    const params = new URLSearchParams(query);
    params.delete("pagina");
    if (key !== "registro" && key !== "pagina") params.delete("registro");
    if (key === "anno") params.delete("mese");
    if (value) params.set(key, value);
    else params.delete(key);
    navigate("/temi" + (params.size ? "?" + params : ""), {
      replace: key === "q",
      state: { ltAtlas: readJourney() },
    });
  };
  function except(...keys: string[]) {
    const params = new URLSearchParams(query);
    for (const key of keys) params.delete(key);
    return filterAtlas(index, params);
  }
  const rows = filterAtlas(index, query);
  if (selected && rows.includes(selected)) {
    rows.splice(rows.indexOf(selected), 1);
    rows.unshift(selected);
  }
  const place = Object.hasOwn(index.places, area) ? index.places[area] : null;
  const group = query.get("registro") ?? "";
  const selectedGroup =
    place && Object.hasOwn(memoryGroups, group) ? (group as MemoryGroup) : null;
  const shown = selectedGroup
    ? rows.filter((row) => inGroup(row, selectedGroup))
    : rows;
  function openGroup(key: MemoryGroup) {
    change("registro", key);
    requestAnimationFrame(() => {
      const target = document.getElementById("riferimenti");
      target?.focus({ preventScroll: true });
      target?.scrollIntoView?.({ block: "start" });
    });
  }
  const pages = Math.ceil(shown.length / size);
  const page = Math.max(
    1,
    Math.min(pages, Math.trunc(Number(query.get("pagina"))) || 1),
  );
  const coverage = new Map(
    distribution(except("ambito"), (r) => geoFilters(index, r)),
  );
  const mapped = rows.filter((r) =>
    geoFilters(index, r).includes("mappa"),
  ).length;
  const phases = new Map(distribution(except("fase"), (r) => [r.phase]));
  const kinds = new Map(distribution(except("tipo"), (r) => [r.kind]));
  const topics = distribution(rows, (r) => r.themes.map((t) => t.id));
  const places = distribution(rows, (r) => placeIdsForRecord(index, r));
  const zones = places.filter(([id]) => id.startsWith("zona:"));
  const geocoded = rows.filter((r) => r.placeIds.length).length;
  const catalogue = useMemo(() => {
    const themes = new Map(
      index.records.flatMap((r) =>
        r.themes.map((t) => [t.id, t.label] as const),
      ),
    );
    const locations = new Map(
      [
        ...new Set(index.records.flatMap((r) => placeIdsForRecord(index, r))),
      ].map((id) => [id, index.places[id].label]),
    );
    const alphabetical = (entries: Map<string, string>) =>
      [...entries].sort((a, b) =>
        a[1].localeCompare(b[1], "it", { numeric: true }),
      );
    return {
      themes,
      locations,
      topicChoices: alphabetical(themes),
      areaChoices: alphabetical(locations),
    };
  }, [index]);
  const map = new URLSearchParams(query);
  map.delete("pagina");
  map.delete("registro");
  map.set("menzioni", "1");
  const studies = evidenceForTopic(topic);
  const heading =
    place?.label ||
    (area === "nd" ? "Senza luogo" : catalogue.themes.get(topic)) ||
    (ref ? "Riferimenti collegati" : "Lamezia Terme");
  return (
    <div className="ct">
      <div className="ct-filters">
        <label>
          <span>Cerca riferimenti o luoghi</span>
          <span className="civic-search">
            <Search size={17} aria-hidden />
            <input
              type="search"
              value={q}
              placeholder="Titolo, luogo, CUP o CIG"
              onChange={(e) => change("q", e.target.value)}
            />
          </span>
        </label>
        <label>
          Tema
          <select
            value={topic}
            onChange={(e) => change("argomento", e.target.value)}
          >
            <option value="">Tutti i temi</option>
            {catalogue.topicChoices.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Luogo
          <select
            value={area}
            onChange={(e) => change("luogo", e.target.value)}
          >
            <option value="">Tutti i luoghi</option>
            <option value="nd">Senza luogo</option>
            {place && !catalogue.locations.has(area) && (
              <option value={area}>{place.label}</option>
            )}
            {(["Zone", "Altri luoghi"] as const).map((group) => (
              <optgroup key={group} label={group}>
                {catalogue.areaChoices
                  .filter(
                    ([id]) => id.startsWith("zona:") === (group === "Zone"),
                  )
                  .map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label>
          Tipo di riferimento
          <select value={type} onChange={(e) => change("tipo", e.target.value)}>
            <option value="">Tutti i tipi</option>
            {Object.entries(civicKinds).map(([id, name]) => (
              <option key={id} value={id}>
                {name} ({kinds.get(id) ?? 0})
              </option>
            ))}
          </select>
        </label>
        <label>
          Localizzazione
          <select
            value={query.get("ambito") ?? ""}
            onChange={(e) => change("ambito", e.target.value)}
          >
            <option value="">Tutti gli ambiti</option>
            {["Origine e ambito", "Cartografia"].map((name, i) => (
              <optgroup key={name} label={name}>
                {Object.entries(geoModes)
                  .filter(
                    ([id]) =>
                      ["mappa", "senza_mappa"].includes(id) === Boolean(i),
                  )
                  .map(([id, label]) => (
                    <option key={id} value={id}>
                      {label} ({format(coverage.get(id) ?? 0)})
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
      </div>
      <PlaceSuggestions index={index} query={q} />
      {query.size > 0 && (
        <div className="ct-chips">
          {ref && (
            <button type="button" onClick={() => change("rif", "")}>
              {selected?.title || "Documenti collegati"}{" "}
              <X size={15} aria-label="Rimuovi riferimento" />
            </button>
          )}
          {year && (
            <button type="button" onClick={() => change("anno", "")}>
              {month || (year === "nd" ? "Senza data" : year)}{" "}
              <X size={15} aria-label="Rimuovi periodo" />
            </button>
          )}
          <Link href="/temi" state={{ ltAtlas: readJourney() }}>
            Azzera filtri
          </Link>
        </div>
      )}
      <div className="ct-summary">
        <div>
          <h2>{heading}</h2>
          <p role="status">
            {label(rows.length)} · {format(geocoded)} con un luogo associato ·{" "}
            {format(mapped)} in mappa
          </p>
          {place && (
            <p>
              {place.kind === "localita" ? "località" : place.kind} ·{" "}
              {place.id.startsWith("zona:") ? (
                <Link href={place.sourceUrl!}>{place.source}</Link>
              ) : (
                place.source
              )}
              {place.zoneIds?.map((id) => (
                <span key={id}>
                  {" "}
                  ·{" "}
                  <Link href={profileUrl(query, id)}>
                    {index.places[id].label}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </div>
        {(geocoded > 0 || place) && (
          <Link href={"/atlante-territoriale?" + map}>
            <MapPinned size={18} aria-hidden />{" "}
            {mapped ? "Vedi sulla mappa" : "Apri l’Atlante territoriale"}
          </Link>
        )}
      </div>
      {place && (
        <MemoryPanel
          index={index}
          place={place}
          query={query}
          open={openGroup}
        />
      )}
      <div className="ct-phases" role="group" aria-label="Fase documentata">
        {Object.entries(civicPhases).map(([id, name]) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === phase}
            onClick={() => change("fase", phase === id ? "" : id)}
          >
            <span>{name}</span>
            <strong>{format(phases.get(id) ?? 0)}</strong>
          </button>
        ))}
      </div>
      <p className="ct-note">
        Ogni riferimento conta una volta. La fase riguarda il singolo atto o
        lotto.
      </p>
      <div className="ct-overview">
        <Ranking
          title="Temi"
          items={topics}
          names={catalogue.themes}
          active={topic}
          select={(id) => change("argomento", id)}
        />
        <Ranking
          title={zones.length ? "Zone" : "Luoghi"}
          items={zones.length ? zones : places}
          names={catalogue.locations}
          active={area}
          select={(id) => change("luogo", id)}
        />
        <Timeline
          rows={except("anno", "mese")}
          year={year}
          month={month}
          change={change}
        />
      </div>
      {studies.length > 0 && (
        <details className="ct-method">
          <summary>Interventi valutati in altre città</summary>
          <p>
            Gli studi collegati al tema sono esclusi dai conteggi di Lamezia
            Terme.
          </p>
          <ul>
            {studies.map(({ href, label }) => (
              <li key={href}>
                <Link href={href}>
                  {label} <ArrowUpRight size={14} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
      <details className="ct-method">
        <summary>Come leggere i dati e scaricare l’indice</summary>
        <p>
          Un riferimento è un atto, un punto all’ordine del giorno, una
          discussione documentata o una scheda. I duplicati riconosciuti hanno
          un’unica identità. Un documento associato a più temi o luoghi compare
          in ciascun gruppo. Il totale dei gruppi può superare quello dei
          riferimenti.
        </p>
        <p>
          Il filtro Localizzazione distingue le fonti che indicano il luogo dai
          rimandi a un progetto (CUP) o contratto (CIG). Un rimando descrive il
          perimetro del progetto, che può includere più siti. Le inquadrature
          servono a orientarsi sulla mappa. Il nome di un quartiere da solo non
          identifica una sezione censuaria. I casi incerti restano senza luogo o
          con tema da verificare. La confidenza misura la corrispondenza con il
          repertorio.
        </p>
        <p>
          Il grafico usa la data dell’atto, della seduta o della scheda
          disponibile. Per i contratti può essere la data dell’ultimo riscontro.
          Una convocazione non dimostra lo svolgimento della discussione. I
          periodi possono avere copertura diversa e l’assenza di riferimenti non
          dimostra l’assenza di attività.
        </p>
        <p>
          {refreshing
            ? "Verifica delle fonti in corso."
            : index.live?.reports
              ? "Registro delle segnalazioni collegato."
              : "Registro delle segnalazioni non disponibile. Restano consultabili i dossier territoriali."}{" "}
          {!refreshing &&
            !index.live?.themes &&
            "Schede redazionali in linea non disponibili."}{" "}
          {!refreshing &&
            !index.live?.monitoring &&
            "Monitoraggi civici in linea non disponibili."}{" "}
          {!refreshing &&
            !index.live?.fundamental &&
            "Atti fondamentali in linea non disponibili."}{" "}
          {!refreshing &&
            !index.live?.canonical &&
            "Per Albo e PNRR è disponibile l’edizione statica."}
        </p>
        <p>Edizione statica, senza gli aggiornamenti in linea</p>
        <a href={atlasUrl} download>
          <Download size={15} aria-hidden /> Indice JSON
        </a>
        <a href={atlasUrl + "ld"} download>
          <Download size={15} aria-hidden /> Grafo JSON-LD
        </a>
        <a href="/semantic/#relazioni">Esplora i collegamenti</a>
        <a href={atlasUrl.replace(/\.json$/, ".relazioni.json")} download>
          <Download size={15} aria-hidden /> Copertura dei collegamenti
        </a>
      </details>
      <div id="riferimenti" tabIndex={-1} className="ct-head">
        <h2>{selectedGroup ? memoryGroups[selectedGroup] : "Riferimenti"}</h2>
        {selectedGroup && (
          <button type="button" onClick={() => change("registro", "")}>
            Tutti i riferimenti <X size={15} aria-hidden />
          </button>
        )}
        <span>
          {shown.length ? (page - 1) * size + 1 : 0}–
          {Math.min(page * size, shown.length)} di {format(shown.length)}
        </span>
      </div>
      {selectedGroup === "attenzione" &&
        shown.some((r) => r.sessionEvidence) && (
          <p className="ct-note">
            I singoli punti sono elencati separatamente. La stessa seduta conta
            una volta nell’indicatore.
          </p>
        )}
      {!shown.length && (
        <div className="ct-empty">
          <p>
            {refreshing
              ? "Verifica delle schede in linea…"
              : "Nessun riferimento disponibile per questa selezione."}
          </p>
          <Link href="/temi">Mostra tutti i riferimenti</Link>
        </div>
      )}
      {shown.slice((page - 1) * size, page * size).map((r) => (
        <Entry
          key={r.id}
          index={index}
          row={r}
          change={change}
          focus={r === selected}
          connection={links?.get(r)}
        />
      ))}
      {pages > 1 && (
        <nav className="ct-pagination" aria-label="Pagine dei riferimenti">
          {[-1, 1].map((n) => (
            <button
              key={n}
              type="button"
              disabled={n === -1 ? page === 1 : page === pages}
              onClick={() => {
                change("pagina", String(page + n));
                requestAnimationFrame(() =>
                  document.getElementById("riferimenti")?.scrollIntoView(),
                );
              }}
            >
              {n === -1 ? (
                <>
                  <ChevronLeft size={17} aria-hidden /> Precedente
                </>
              ) : (
                <>
                  Successiva <ChevronRight size={17} aria-hidden />
                </>
              )}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

const paths = [
  ["/proposte-civiche", "Cosa propongono i cittadini?", "Proposte civiche"],
  [
    "/promessometro",
    "Che cosa proponeva il sindaco nel 2025?",
    "Programma del sindaco",
  ],
  ["/delibere", "Quali decisioni hanno preso Giunta e Consiglio?", "Delibere"],
  ["/albo/", "Quali atti ha pubblicato il Comune?", "Albo pretorio"],
];

function EditorialFallback() {
  const {
    data: themes,
    isLoading,
    isError,
  } = useListThemes(undefined, {
    query: { queryKey: ["/api/themes"], retry: false },
  });
  const available =
    !isError &&
    Array.isArray(themes) &&
    themes.every(
      (theme) =>
        theme &&
        typeof theme.title === "string" &&
        Number.isFinite(Date.parse(theme.updatedAt)),
    );

  return (
    <div data-tour="themes-filter">
      <p className="mb-4">
        Indice territoriale temporaneamente non disponibile.{" "}
        <Link className="underline" href="/guida">
          Mappa del sito
        </Link>
      </p>
      {isLoading ? (
        <ListSkeleton label="Caricamento dei temi…" />
      ) : available && themes.length ? (
        <div
          data-tour="themes-list"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
        >
          {themes.map((theme) => (
            <ThemeCard key={theme.id} theme={theme} />
          ))}
        </div>
      ) : (
        <>
          <p role="status" className="mb-4 text-muted-foreground">
            {available
              ? "Nessun tema pubblicato."
              : "L’elenco dei temi monitorati non è disponibile."}{" "}
            Puoi consultare direttamente queste sezioni.
          </p>
          <nav
            aria-label="Percorsi per argomento"
            className="service-paths"
            data-tour="themes-list"
          >
            {paths.map(([href, question, label]) => (
              <Link key={href} href={href}>
                <strong>{question}</strong>
                <span>{label}</span>
                <ArrowRight size={19} aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}

export function Themes() {
  const search = useSearch();
  const query = new URLSearchParams(search);
  const journey = readJourney();
  const board = query.get("vista") === "territori";
  const id = query.get("luogo") || "";
  const { data, isError, refreshing } = useCivicAtlas();
  return (
    <CivicDirectory
      section="Territorio"
      title={board ? "Confronto territoriale" : "Atlante dei temi"}
      description={
        board
          ? "Confronta l’attenzione amministrativa con le richieste civiche e con i residenti."
          : "Esplora i luoghi citati negli atti, nelle proposte e nelle sedute del Comune."
      }
      related={{
        label: "Atlante territoriale",
        href: "/atlante-territoriale?menzioni=1",
      }}
    >
      {data ? (
        <>
          <nav className="civic-views tm-nav" aria-label="Viste dell’atlante">
            {journey && (
              <Link href={territoryHref(journey)} state={{ ltAtlas: journey }}>
                Riprendi la mappa
              </Link>
            )}
            <Link
              state={{ ltAtlas: journey }}
              href={profileUrl(query, id)}
              aria-current={!board ? "page" : undefined}
            >
              Temi e documenti
            </Link>
            <Link
              state={{ ltAtlas: journey }}
              href={
                board
                  ? "/temi?" + query
                  : comparisonUrl(
                      query,
                      Object.hasOwn(data.places, id)
                        ? data.places[id]
                        : undefined,
                    )
              }
              aria-current={board ? "page" : undefined}
            >
              Confronta territori
            </Link>
          </nav>
          {board ? (
            <TerritoryBoard
              index={data}
              query={query}
              refreshing={refreshing}
            />
          ) : (
            <Explorer index={data} query={query} refreshing={refreshing} />
          )}
        </>
      ) : isError ? (
        <EditorialFallback />
      ) : (
        <ListSkeleton label="Caricamento dei riferimenti…" />
      )}
    </CivicDirectory>
  );
}
