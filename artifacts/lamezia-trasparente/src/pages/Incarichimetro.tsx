import { useMemo, useRef, useState } from "react";
import {
  useListContracts,
  useListPublications,
  type Contract,
  type Publication,
} from "@workspace/api-client-react";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { Link, useSearch } from "wouter";
import { matchSupplierAwards } from "@/lib/incarichiRicorrenze";
import { useContractIndex } from "@/lib/useContractIndex";
import { IncarichiFornitori, Consulenze } from "./IncarichiFornitori";
import { CivicDateStamp, civilDayKey } from "@/components/civic/CivicDateStamp";
import { supplierKey } from "./contracts/contractCitizenSignals";
import "./civicWorkforce.css";
import "./incarichi.css";

import {
  buildContractRecord,
  buildOperatorAggregates,
  buildPublicationRecord,
  DEFAULT_INCARICHIMETRO_FILTERS,
  filterMonitoredRecords,
  type IncarichimetroFilters,
  type MonitoredRecord,
} from "@/lib/incarichimetroFilters";

import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { PageMeta } from "@/components/seo/PageMeta";
import { asApiList } from "@/lib/apiList";

const currency = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
});

function formatEuro(amount: number | null) {
  return amount != null && amount > 0 && Number.isFinite(amount)
    ? currency.format(amount)
    : "Non disponibile";
}

function FilterSelect<TValue extends string>({
  id,
  label,
  value,
  onValueChange,
  options,
}: {
  id: string;
  label: string;
  value: TValue;
  onValueChange: (value: TValue) => void;
  options: { value: TValue; label: string }[];
}) {
  return (
    <label htmlFor={id}>
      {label}
      <select
        id={id}
        value={value}
        onChange={(event) => onValueChange(event.currentTarget.value as TValue)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function RecordEntry({ record }: { record: MonitoredRecord }) {
  return (
    <article className="work-entry">
      {civilDayKey(record.date) ? (
        <CivicDateStamp value={record.date} compact />
      ) : (
        <small>Senza data</small>
      )}
      <div>
        <div className="work-label">
          {record.source === "Contratti ANAC"
            ? "Registro contratti"
            : record.source}{" "}
          · Dato {record.sourceStatus}
        </div>
        <h3>
          <Link href={record.sourceHref}>
            {record.title}
            <ArrowUpRight aria-hidden="true" size={19} />
          </Link>
        </h3>
        <p>{record.operator}</p>
        <details className="work-fold">
          <summary>Procedura e codici</summary>
          <dl className="work-figures">
            <div>
              <dt>Importo</dt>
              <dd>{formatEuro(record.amount)}</dd>
            </div>
            <div>
              <dt>CIG</dt>
              <dd>{record.cig ?? "—"}</dd>
            </div>
            <div>
              <dt>CUP</dt>
              <dd>{record.cup ?? "—"}</dd>
            </div>
            <div>
              <dt>Procedura</dt>
              <dd>{record.procedure ?? "Non rilevata"}</dd>
            </div>
          </dl>
          {record.flags.length > 0 && <p>{record.flags.join(" · ")}</p>}
          <Link href={record.sourceHref}>
            Apri fonte <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </details>
      </div>
    </article>
  );
}

const PAGE_SIZE = 8;

export function Incarichimetro() {
  const {
    data: contractsData,
    isLoading: contractsLoading,
    isError: contractsFailure,
  } = useListContracts();
  const contracts = asApiList<Contract>(contractsFailure ? [] : contractsData);
  const refs = useContractIndex("register")?.refs;
  const awards = useMemo(() => {
    const cancelled = Object.entries(refs ?? {}).flatMap(([cig, ref]) =>
      ref.cancelled ? cig : [],
    );
    return matchSupplierAwards(contracts, undefined, new Set(cancelled));
  }, [contracts, refs]);
  const search = new URLSearchParams(useSearch());
  const param = search.get("vista");
  const isProfile = search.has("fornitore");
  const section = isProfile
    ? "fornitori"
    : param === "consulenze" || param === "atti" || param === "fornitori"
      ? param
      : awards.length || contractsLoading
        ? "fornitori"
        : "atti";

  return (
    <div className="civic-wrap civic-workforce">
      {!isProfile && (
        <>
          <PageMeta
            title="Incarichimetro"
            description="Trova i fornitori più ricorrenti del Comune, consulta le aggiudicazioni e verifica incarichi e consulenze."
            path="/incarichimetro"
          />
          <header className="work-top">
            <div>
              <h1 className="civic-title">Incarichi e consulenze</h1>
              <p className="civic-intro-text">
                {section === "fornitori"
                  ? "Confronta le gare e apri un fornitore per verificarne i dati."
                  : section === "consulenze"
                    ? "Cerca gli incarichi comunicati dal Comune."
                    : "Esplora incarichi e affidamenti negli atti del Comune."}
              </p>
            </div>
            <Link href="/contratti">
              Contratti pubblici <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </header>
          <nav className="inc-nav" aria-label="Incarichimetro">
            {Object.entries({
              fornitori: "Fornitori",
              consulenze: "Consulenze",
              atti: "Atti e affidamenti",
            }).map(([id, label]) => (
              <Link
                key={id}
                href={"/incarichimetro?vista=" + id}
                aria-current={section === id ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
        </>
      )}
      {section === "fornitori" ? (
        contractsLoading ? (
          <ListSkeleton label="Caricamento dei contratti…" />
        ) : (
          <IncarichiFornitori
            awards={awards}
            total={new Set(contracts.map((c) => c.cig).filter(Boolean)).size}
          />
        )
      ) : section === "consulenze" ? (
        <Consulenze />
      ) : (
        <ArchivioIncarichi
          contractsData={contractsData}
          contractsFailure={contractsFailure}
          contractsLoading={contractsLoading}
        />
      )}
    </div>
  );
}

function ArchivioIncarichi({
  contractsData,
  contractsLoading,
  contractsFailure,
}: {
  contractsData: unknown;
  contractsLoading: boolean;
  contractsFailure: boolean;
}) {
  const {
    data: publicationsData,
    isLoading: publicationsLoading,
    isError: publicationsFailure,
  } = useListPublications();
  const hasContracts = Array.isArray(contractsData) && !contractsFailure;
  const hasPublications =
    Array.isArray(publicationsData) && !publicationsFailure;
  const loading = contractsLoading || publicationsLoading;
  const unavailable = !hasContracts && !hasPublications;
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [operatorLimit, setOperatorLimit] = useState(PAGE_SIZE);
  const [filters, setFilters] = useState<IncarichimetroFilters>(
    DEFAULT_INCARICHIMETRO_FILTERS,
  );

  function resetLimits() {
    setLimit(PAGE_SIZE);
    setOperatorLimit(PAGE_SIZE);
  }

  const updateFilter = <TKey extends keyof IncarichimetroFilters>(
    key: TKey,
    value: IncarichimetroFilters[TKey],
  ) => {
    resetLimits();
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const records = useMemo(() => {
    const contracts = asApiList<Contract>(hasContracts ? contractsData : []);
    const publications = asApiList<Publication>(
      hasPublications ? publicationsData : [],
    );
    return [
      ...contracts.map(buildContractRecord),
      ...publications.map(buildPublicationRecord),
    ]
      .filter((record): record is MonitoredRecord => record !== null)
      .sort((a, b) =>
        (civilDayKey(b.date) ?? "").localeCompare(civilDayKey(a.date) ?? ""),
      );
  }, [contractsData, publicationsData, hasContracts, hasPublications]);

  const filteredRecords = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("it");
    const subset = filterMonitoredRecords(records, filters);
    return term
      ? subset.filter((record) =>
          [record.title, record.operator, record.cig, record.cup].some(
            (value) => value?.toLocaleLowerCase("it").includes(term),
          ),
        )
      : subset;
  }, [records, filters, query]);

  // A repeated placeholder in the public register is not a repeated supplier.
  const identified = useMemo(
    () =>
      filteredRecords.filter(
        (record) =>
          !record.signals.needsOperatorVerification &&
          record.operator !== "Operatore non indicato" &&
          supplierKey(record.operator) !== null,
      ),
    [filteredRecords],
  );
  const aggregates = useMemo(
    () => buildOperatorAggregates(identified),
    [identified],
  );
  const repeatedOperators = aggregates.filter((item) => item.records > 1);
  const amounts = filteredRecords.filter(
    (record) => record.amount != null && record.amount > 0,
  );
  const knownAmount = amounts.reduce(
    (sum, record) => sum + (record.amount ?? 0),
    0,
  );
  const missingCig = filteredRecords.filter(
    (record) => !record.signals.hasCig,
  ).length;
  const missingComparative = filteredRecords.filter(
    (record) => !record.signals.hasComparativeProcedureSignal,
  ).length;
  const activeFilters = Object.values(filters).filter(
    (value) => value !== "all",
  ).length;

  const selectedUnavailable =
    (filters.source === "Contratti ANAC" && !hasContracts) ||
    (filters.source === "Albo Pretorio" && !hasPublications);

  function resetFilters() {
    setQuery("");
    setFilters(DEFAULT_INCARICHIMETRO_FILTERS);
    resetLimits();
    inputRef.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <p className="inc-note">
        Ricerca per parole chiave negli atti dell’Albo e nei contratti. Più
        schede possono riguardare lo stesso incarico. Qui i nomi ripetuti sono
        coincidenze testuali, anche in caso di omonimia. Per le identità
        verificate consulta la sezione Fornitori.
      </p>
      <section aria-labelledby="filtri-incarichimetro">
        <h2 id="filtri-incarichimetro" className="sr-only">
          Filtri pubblici
        </h2>
        <div className="work-tools">
          <div className="work-search">
            <Search size={19} aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              aria-label="Cerca per oggetto, operatore, CIG o CUP"
              placeholder="Oggetto, operatore, CIG o CUP"
              value={query}
              onChange={(event) => {
                setQuery(event.currentTarget.value);
                resetLimits();
              }}
            />
          </div>
          <button
            type="button"
            aria-expanded={filtersVisible}
            aria-controls="incarichi-filtri"
            onClick={() => setFiltersVisible(!filtersVisible)}
          >
            <SlidersHorizontal size={17} aria-hidden="true" /> Filtri
            {activeFilters > 0 && " (" + activeFilters + ")"}
          </button>
          {(activeFilters > 0 || query.length > 0) && (
            <button type="button" onClick={resetFilters}>
              Reimposta filtri
            </button>
          )}
        </div>
        <div id="incarichi-filtri" hidden={!filtersVisible}>
          <div className="work-filters">
            <FilterSelect
              id="incarichimetro-source-filter"
              label="Fonte"
              value={filters.source}
              onValueChange={(value) => updateFilter("source", value)}
              options={[
                { value: "all", label: "Tutte le fonti" },
                { value: "Contratti ANAC", label: "Registro contratti" },
                { value: "Albo Pretorio", label: "Albo Pretorio" },
              ]}
            />
            <FilterSelect
              id="incarichimetro-cig-filter"
              label="Presenza CIG"
              value={filters.cig}
              onValueChange={(value) => updateFilter("cig", value)}
              options={[
                { value: "all", label: "Tutti" },
                { value: "present", label: "CIG presente" },
                { value: "missing", label: "CIG non presente/rilevato" },
              ]}
            />
            <FilterSelect
              id="incarichimetro-cup-filter"
              label="Presenza CUP"
              value={filters.cup}
              onValueChange={(value) => updateFilter("cup", value)}
              options={[
                { value: "all", label: "Tutti" },
                { value: "present", label: "CUP presente" },
                { value: "missing", label: "CUP non presente/rilevato" },
              ]}
            />
            <FilterSelect
              id="incarichimetro-direct-filter"
              label="Affidamento diretto rilevato"
              value={filters.directProcedure}
              onValueChange={(value) => updateFilter("directProcedure", value)}
              options={[
                { value: "all", label: "Tutti" },
                { value: "present", label: "Segnale presente" },
                { value: "missing", label: "Segnale non rilevato" },
              ]}
            />
            <FilterSelect
              id="incarichimetro-comparative-filter"
              label="Procedura comparativa"
              value={filters.comparativeMissing}
              onValueChange={(value) =>
                updateFilter("comparativeMissing", value)
              }
              options={[
                { value: "all", label: "Tutti" },
                { value: "present", label: "Comparativa non rilevata" },
                { value: "missing", label: "Elementi comparativi rilevati" },
              ]}
            />
            <FilterSelect
              id="incarichimetro-status-filter"
              label="Stato del dato"
              value={filters.sourceStatus}
              onValueChange={(value) => updateFilter("sourceStatus", value)}
              options={[
                { value: "all", label: "Tutti gli stati" },
                { value: "ufficiale", label: "Ufficiale" },
                { value: "estratto", label: "Estratto" },
                { value: "da verificare", label: "Da verificare" },
              ]}
            />
          </div>

          <p>
            Ogni filtro aggiorna l’elenco, la sintesi e le ricorrenze. I segnali
            documentali vanno verificati sulle fonti.
          </p>
        </div>
      </section>
      {loading && <p role="status">Caricamento delle fonti…</p>}
      {!loading && unavailable && (
        <p role="status">
          Le fonti non sono disponibili in questo momento. Riprova più tardi.
        </p>
      )}
      {!loading && !unavailable && !hasPublications && (
        <p className="work-missing">
          Qui la ricerca copre solo il registro dei contratti. Per gli atti
          consulta l’
          <Link href="/albo">
            Albo pretorio <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </p>
      )}
      {!loading && !unavailable && !hasContracts && (
        <p className="work-missing">
          Qui la ricerca copre solo l’Albo Pretorio. Consulta il{" "}
          <Link href="/contratti">
            registro dei contratti <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </p>
      )}
      {!loading && !unavailable && selectedUnavailable && (
        <p role="status">Seleziona un’altra fonte o reimposta i filtri.</p>
      )}
      {!loading && !unavailable && !selectedUnavailable && (
        <>
          <section aria-label="Indicatori sintetici">
            <p className="sr-only" role="status">
              {filteredRecords.length} di {records.length} schede
            </p>
            {filteredRecords.length > 0 && (
              <dl className="work-totals">
                <div>
                  <dt>Schede trovate</dt>
                  <dd>
                    {filteredRecords.length} su {records.length}
                  </dd>
                </div>
                <div>
                  <dt>
                    Operatori ricorrenti<small>Solo coincidenze testuali</small>
                  </dt>
                  <dd>{identified.length ? repeatedOperators.length : "—"}</dd>
                </div>
                <div>
                  <dt>Senza CIG rilevato</dt>
                  <dd>{missingCig}</dd>
                </div>
                <div>
                  <dt>Importo noto</dt>
                  <dd>
                    {formatEuro(knownAmount)}
                    {amounts.length > 0 && (
                      <small>
                        Su {amounts.length} di {filteredRecords.length} schede
                      </small>
                    )}
                  </dd>
                </div>
              </dl>
            )}
          </section>

          <details className="work-fold work-operators">
            <summary id="aggregazioni-operatori">
              Riepilogo per operatore
            </summary>
            <p>
              Nomi raggruppati per dicitura. Verifica eventuali omonimie sul
              documento originale.
            </p>
            <p>
              Schede con nominativo · {identified.length} su{" "}
              {filteredRecords.length}. Procedura comparativa non rilevata in{" "}
              {missingComparative}{" "}
              {missingComparative === 1 ? "scheda" : "schede"} della selezione.
            </p>
            {!aggregates.length && (
              <p>
                Non sono disponibili nomi di operatori per questa selezione.
              </p>
            )}
            {aggregates.slice(0, operatorLimit).map((item) => (
              <article key={item.operator} className="work-operator">
                <div>
                  <h3>{item.operator}</h3>
                  <p>
                    Stato dei dati ·{" "}
                    {Array.from(item.sourceStatuses).join(", ")}
                  </p>
                </div>
                <div>
                  <strong>
                    {item.records} {item.records === 1 ? "scheda" : "schede"}
                  </strong>
                  <p>Importo noto · {formatEuro(item.totalAmount)}</p>
                </div>
                <p>
                  {[
                    item.directCount > 0 &&
                      "Possibili affidamenti diretti · " + item.directCount,
                    item.missingComparativeCount > 0 &&
                      "Comparativa non rilevata · " +
                        item.missingComparativeCount,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </article>
            ))}
            {operatorLimit < aggregates.length && (
              <button
                type="button"
                onClick={() => setOperatorLimit(operatorLimit + PAGE_SIZE)}
              >
                Mostra altri operatori
              </button>
            )}
          </details>

          <section aria-labelledby="record-monitorati" className="work-records">
            <h2 id="record-monitorati">Atti e affidamenti</h2>
            <p>
              Apri il titolo per leggere la scheda e risalire alla fonte
              disponibile.
            </p>
            {filteredRecords.length === 0 && (
              <p>
                Nessun incarico o affidamento professionale rilevato con i
                criteri selezionati nei dati disponibili.
              </p>
            )}
            {filteredRecords.slice(0, limit).map((record) => (
              <RecordEntry key={record.id} record={record} />
            ))}
            {limit < filteredRecords.length && (
              <button type="button" onClick={() => setLimit(limit + PAGE_SIZE)}>
                {filteredRecords.length - limit === 1
                  ? "Mostra l’ultima scheda"
                  : "Mostra altre schede (" +
                    (filteredRecords.length - limit) +
                    " rimanenti)"}
              </button>
            )}
          </section>
        </>
      )}
      <section aria-labelledby="metodo-v0" className="work-block work-split">
        <details className="work-fold">
          <summary id="metodo-v0">Metodo e limiti noti</summary>
          <ul>
            <li>
              Include i contratti del registro locale e le pubblicazioni
              dell’Albo già esposte dalle API pubbliche del sito, quando
              disponibili.
            </li>
            <li>
              Filtra parole chiave legate a incarichi, consulenze, servizi
              professionali, incarichi legali e tecnici.
            </li>
            <li>
              Conta le diciture presenti in più schede. Le omonimie possono
              alterare il conteggio. La ricorrenza non dimostra irregolarità.
            </li>
            <li>
              Segnala l’assenza di CIG, CUP o procedura comparativa solo come
              dato non presente o non rilevato automaticamente.
            </li>
            <li>
              La somma considera solo gli importi positivi dei contratti, perché
              nel registro lo zero può indicare un importo mancante.
            </li>
          </ul>
          <p>
            L’estrazione dei beneficiari dagli atti testuali può essere
            incompleta. Prima di trarre conclusioni occorre leggere l’atto, gli
            allegati e il fascicolo amministrativo.
          </p>
        </details>
        <div>
          <Link href="/monitoraggio">
            Torna al Monitor civico <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <p>
            Gli indicatori su incarichi e affidamenti rientrano nel Monitor
            civico come segnali da collegare a fonti, atti e bisogni di
            verifica.
          </p>
        </div>
      </section>
    </>
  );
}
