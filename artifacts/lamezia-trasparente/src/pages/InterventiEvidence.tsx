import { useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "wouter";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  EVIDENCE_AREA_LABELS,
  EVIDENCE_IMPLEMENTABILITY,
  EVIDENCE_IMPLEMENTABILITY_LABELS,
  EVIDENCE_INTERVENTIONS,
  EVIDENCE_INTERVENTION_TYPE_LABELS,
  EVIDENCE_STRENGTHS,
  EVIDENCE_STRENGTH_LABELS,
  getEvidenceAreas,
  getEvidenceCountries,
  getEvidenceInterventionTypes,
} from "@/lib/evidenceDirectory";
import "./evidence.css";

const PAGE_SIZE = 10;
const FILTERS = [
  {
    key: "area",
    label: "Area tematica",
    all: "Tutte le aree",
    options: getEvidenceAreas().map((value) => [
      value,
      EVIDENCE_AREA_LABELS[value],
    ]),
  },
  {
    key: "tipo",
    label: "Tipo di intervento",
    all: "Tutti i tipi",
    options: getEvidenceInterventionTypes().map((value) => [
      value,
      EVIDENCE_INTERVENTION_TYPE_LABELS[value],
    ]),
  },
  {
    key: "paese",
    label: "Paese",
    all: "Tutti i paesi",
    options: getEvidenceCountries().map((value) => [value, value]),
  },
  {
    key: "evidenza",
    label: "Forza dell’evidenza",
    all: "Tutti i livelli",
    options: EVIDENCE_STRENGTHS.filter(
      (value) => value !== "da_verificare",
    ).map((value) => [value, EVIDENCE_STRENGTH_LABELS[value]]),
  },
  {
    key: "applicazione",
    label: "Implementabilità",
    all: "Tutti i livelli",
    options: EVIDENCE_IMPLEMENTABILITY.map((value) => [
      value,
      EVIDENCE_IMPLEMENTABILITY_LABELS[value],
    ]),
  },
] as const;

const normalize = (text: string) =>
  text.toLocaleLowerCase("it").normalize("NFD").replace(/\p{M}/gu, "");
const publicItems = EVIDENCE_INTERVENTIONS.filter(
  (item) => item.evidenceStrength !== "da_verificare",
).map((item) => ({
  item,
  text: normalize(
    [
      item.title,
      item.authority,
      item.territory,
      item.country,
      item.problem,
      item.measure,
      item.results,
      item.effectSize,
      item.evaluationMethod,
      item.implementationYear,
      EVIDENCE_AREA_LABELS[item.primaryArea],
      ...item.interventionTypes.map(
        (type) => EVIDENCE_INTERVENTION_TYPE_LABELS[type],
      ),
      ...item.tags,
    ].join(" "),
  ),
}));

function Pager({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <div className="evidence-pager">
      <button
        type="button"
        aria-label="Pagina precedente"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <select
        aria-label="Pagina dei risultati"
        value={page}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {Array.from({ length: pages }, (_, i) => (
          <option key={i} value={i + 1}>
            {i + 1} di {pages}
          </option>
        ))}
      </select>
      <button
        type="button"
        aria-label="Pagina successiva"
        disabled={page === pages}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export function InterventiEvidence() {
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLParagraphElement>(null);

  const filters = useMemo(
    () =>
      FILTERS.map((filter) => ({
        ...filter,
        selected: filter.options.find(
          ([key]) => key === params.get(filter.key),
        ),
      })),
    [params],
  );
  const active = filters.filter((filter) => filter.selected);
  const query = params.get("q") || "";
  const matches = useMemo(() => {
    const terms = normalize(query.trim()).split(/\s+/);
    return publicItems.filter(({ item, text }) => {
      for (const { key, selected } of filters) {
        if (!selected) continue;
        const value = selected[0];
        if (key === "area" && item.primaryArea !== value) return false;
        if (
          key === "tipo" &&
          !item.interventionTypes.some((type) => type === value)
        )
          return false;
        if (key === "paese" && item.country !== value) return false;
        if (key === "evidenza" && item.evidenceStrength !== value) return false;
        if (key === "applicazione" && item.implementability !== value)
          return false;
      }
      return terms.every((term) => text.includes(term));
    });
  }, [filters, query]);

  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const requested = Number(params.get("pagina"));
  const page = Number.isSafeInteger(requested)
    ? Math.min(pages, Math.max(1, requested))
    : 1;
  const start = (page - 1) * PAGE_SIZE;
  const entries = matches.slice(start, start + PAGE_SIZE);
  const context = params.size ? "?" + params.toString() : "";

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete("pagina");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key !== "pagina" });
  }

  function changePage(target: number) {
    update("pagina", target > 1 ? String(target) : "");
    results.current?.focus({ preventScroll: true });
    results.current?.scrollIntoView?.({ block: "start" });
  }

  function reset() {
    const next = new URLSearchParams(params);
    for (const { key } of FILTERS) next.delete(key);
    next.delete("q");
    next.delete("pagina");
    setParams(next, { replace: true });
    input.current?.focus();
  }

  return (
    <div className="civic-wrap evidence-page">
      <header>
        <h1 className="civic-title">Interventi locali valutati</h1>
        <p className="civic-intro-text">
          Misure adottate da città e territori. Ogni scheda presenta i risultati
          osservati, i limiti dello studio e le condizioni per un eventuale uso
          a Lamezia.
        </p>
      </header>

      <section
        aria-labelledby="evidence-filters-title"
        className="evidence-search"
      >
        <h2 className="sr-only" id="evidence-filters-title">
          Filtra l’archivio
        </h2>
        <div className="evidence-toolbar">
          <div className="evidence-field">
            <Search size={19} aria-hidden="true" />
            <input
              ref={input}
              type="search"
              aria-label="Cerca nell’archivio"
              placeholder="Intervento, ente o luogo"
              value={query}
              onChange={(event) => update("q", event.target.value)}
            />
            {query && (
              <button
                type="button"
                aria-label="Cancella ricerca"
                onClick={() => {
                  update("q", "");
                  input.current?.focus();
                }}
              >
                <X size={17} aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="button"
            aria-expanded={showFilters}
            aria-controls="evidence-filters"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={17} aria-hidden="true" />
            Filtri{active.length > 0 && " (" + active.length + ")"}
          </button>
        </div>
        <div id="evidence-filters" hidden={!showFilters}>
          {filters.map(({ key, label, all, options, selected }) => (
            <label key={key}>
              {label}
              <select
                value={selected?.[0] ?? ""}
                onChange={(event) => update(key, event.target.value)}
              >
                <option value="">{all}</option>
                {options.map(([value, name]) => (
                  <option value={value} key={value}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        {(active.length > 0 || query) && (
          <div className="evidence-active">
            {active.map(({ key, label, selected }) => (
              <button
                type="button"
                key={key}
                aria-label={"Rimuovi " + label + ", " + selected?.[1]}
                onClick={() => update(key, "")}
              >
                {selected?.[1]}
                <X size={14} aria-hidden="true" />
              </button>
            ))}
            <button type="button" onClick={reset}>
              Azzera filtri
            </button>
          </div>
        )}
      </section>

      <section aria-label="Interventi locali valutati">
        <div className="evidence-controls">
          <p role="status" tabIndex={-1} ref={results} id="evidence-matches">
            {matches.length > 0 ? (
              <>
                {pages > 1 && `${start + 1}–${start + entries.length} di `}
                <strong>
                  {matches.length}{" "}
                  {matches.length === 1 ? "intervento" : "interventi"}
                </strong>
              </>
            ) : (
              "Nessun intervento corrisponde ai filtri selezionati."
            )}
          </p>
          <Pager page={page} pages={pages} onChange={changePage} />
        </div>
        {entries.map(({ item }) => (
          <article key={item.id}>
            <Link
              href={"/interventi-locali/" + item.id + context}
              className="evidence-row"
            >
              <div>
                <span className="evidence-area">
                  {EVIDENCE_AREA_LABELS[item.primaryArea]}
                </span>
                <h2>{item.title}</h2>
                <p>
                  {item.territory} · {item.country}
                </p>
              </div>
              <div className="evidence-ratings">
                <strong>
                  Evidenza{" "}
                  {EVIDENCE_STRENGTH_LABELS[
                    item.evidenceStrength
                  ].toLocaleLowerCase("it")}
                </strong>
                <span>
                  {EVIDENCE_IMPLEMENTABILITY_LABELS[item.implementability]}
                </span>
              </div>
              <ArrowUpRight size={19} aria-hidden="true" />
            </Link>
          </article>
        ))}
        <div className="evidence-controls">
          <p>
            Le schede da verificare sono escluse. Le valutazioni non
            costituiscono una graduatoria né una raccomandazione automatica per
            Lamezia Terme.
          </p>
          <Pager page={page} pages={pages} onChange={changePage} />
        </div>
      </section>
    </div>
  );
}
