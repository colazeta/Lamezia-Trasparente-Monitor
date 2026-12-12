import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  useGetContractsFeedStatus,
  useListContracts,
  useListThemes,
  type Contract,
  type Theme,
} from "@workspace/api-client-react";
import {
  ArrowUpRight,
  ChevronDown,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { lotOf, referenceDay } from "@/lib/contractIndex";
import { configuredApiBaseUrl } from "@/lib/apiBaseUrl";
import {
  getJourney,
  hasEvidence,
  inPhase,
  isCancelled,
  type Journey,
} from "@/lib/contractJourney";
import { ContractObserver } from "./ContractObserver";
import { useContractIndex } from "@/lib/useContractIndex";
import { formatDate, formatDateTime } from "./contractValues";
import { Link, useLocation } from "wouter";
import { useContractFilters } from "./useContractFilters";

import { Button } from "@/components/ui/button";
import "./contractRegister.css";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";

import { SourceAvailabilityNotice } from "@/components/SourceAvailabilityNotice";
import { asApiList } from "@/lib/apiList";
import { BDNCP_APPALTI_URL } from "@/lib/bdncp";
import { buildContractDossier } from "@/lib/contractDossier";
import { quartiereLabel } from "@/lib/gis";
import {
  attentionSignals,
  buildSignalContext,
  matchesDossierFilters,
} from "./contractCitizenSignals";
import {
  AttentionContracts,
  CitizenSummary,
  ContractsList,
  FilterGroup,
} from "./ContractsCitizenSections";

const InterventionsMap = lazy(() =>
  import("@/components/InterventionsMap").then(({ InterventionsMap }) => ({
    default: InterventionsMap,
  })),
);

const MISSING_EVALUATION_LABEL = "Verifica finale non riscontrata";

function procedureOf(contract: Contract, journey: Journey | null) {
  if (journey?.localMethod) return "Albo · " + journey.localMethod;
  return journey?.method ? `ANAC: ${journey.method}` : contract.procedureType;
}

export function Contracts() {
  const listStart = useRef<HTMLDivElement>(null);
  const index = useContractIndex("register");
  const searchInput = useRef<HTMLInputElement>(null);
  const {
    read,
    update: setFilter,
    source: requestedSource,
  } = useContractFilters();
  const search = read("q");
  const phase = read("fase");
  const year = read("anno");
  const procedureType = read("procedureType");
  const minAmount = read("minAmount");
  const maxAmount = read("maxAmount");
  const from = read("from");
  const to = read("to");
  const themeId = read("themeId");
  const quartiere = read("quartiere");
  const acquisitionTool = read("acquisitionTool");
  const lifecycleFilter = read("lifecycleFilter");
  const identifierFilter = read("identifierFilter");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [mapOpen, setMapOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [, navigate] = useLocation();
  function openContract(contract: Contract) {
    navigate(`/contratti/${contract.id}`, {
      state: { contractsSearch: window.location.search },
    });
  }

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(handler);
  }, [search]);

  const { data: themesData, isLoading: themesLoading } = useListThemes();
  const themes = asApiList<Theme>(themesData);

  const filters = useMemo(() => {
    const next: Record<string, string | number> = {};
    if (configuredApiBaseUrl && debouncedSearch) next.search = debouncedSearch;
    if (configuredApiBaseUrl && procedureType !== "all")
      next.procedureType = procedureType;
    if (themeId !== "all") next.themeId = Number(themeId);
    if (quartiere !== "all") next.quartiere = quartiere;
    if (acquisitionTool !== "all") next.acquisitionTool = acquisitionTool;
    return next;
  }, [acquisitionTool, debouncedSearch, procedureType, quartiere, themeId]);

  const {
    data: contractsData,
    isLoading,
    isError: contractsError,
  } = useListContracts(filters);
  const contractsUnavailable =
    contractsError || (!isLoading && !Array.isArray(contractsData));
  const { data: feedStatus } = useGetContractsFeedStatus();
  const register =
    index?.generatedAt === feedStatus?.lastUpdatedAt ? index : undefined;
  const refs = register?.refs;
  const observation = register?.observation;
  const journeys = observation?.journeys;
  const source = register?.albo ? requestedSource : "tutte";
  const municipal = source === "albo";
  const update = (name?: Parameters<typeof setFilter>[0], value?: string) =>
    setFilter(name, value, register?.albo ? source : undefined);
  // Static searches also cover verified short titles and CUPs added by the index.
  // An external API remains responsible for its own search and pagination.
  const localSearch = configuredApiBaseUrl
    ? ""
    : debouncedSearch.trim().toLocaleLowerCase("it");
  const contracts = useMemo(
    () =>
      asApiList<Contract>(contractsData).filter((contract) => {
        const journey = getJourney(contract, journeys);
        if (
          localSearch &&
          ![
            contract.title,
            contract.description,
            contract.supplier,
            contract.cig,
            contract.cup,
            journey?.headline,
            journey?.anacTitle,
            journey?.acts
              ?.map((a) => "Albo " + a.number + " " + a.label)
              .join(" "),
            journey?.events
              .filter((e) => e.source.startsWith("Albo "))
              .map((e) => e.note)
              .join(" "),
            journey?.cup,
          ]
            .join(" ")
            .toLocaleLowerCase("it")
            .includes(localSearch)
        )
          return false;
        const day = referenceDay(contract, refs);
        if (from && (!day || day < from)) return false;
        if (to && (!day || day > to)) return false;
        const value =
          journey?.awardAmount ??
          (contract.amount > 0 ? contract.amount : lotOf(contract, refs));
        if (minAmount && (value == null || value < Number(minAmount)))
          return false;
        if (maxAmount && (value == null || value > Number(maxAmount)))
          return false;
        return true;
      }),
    [
      contractsData,
      refs,
      journeys,
      localSearch,
      minAmount,
      maxAmount,
      from,
      to,
    ],
  );

  const hasAct = (c: Contract) => !!getJourney(c, journeys)?.acts?.length;
  const fromAlbo = contracts.filter(hasAct).length;
  const bySource =
    source === "tutte"
      ? contracts
      : contracts.filter((c) => hasAct(c) === municipal);
  const publicationYear = (contract: Contract) => {
    const reference = contract.cig ? refs?.[contract.cig] : null;
    return (
      (municipal ? reference?.day : reference?.publication)?.slice(0, 4) ||
      "senza-data"
    );
  };
  const years = Array.from(
    new Set([
      ...(year !== "all" ? [year] : []),
      ...bySource.map(publicationYear),
    ]),
  ).sort((a, b) =>
    a === "senza-data" ? 1 : b === "senza-data" ? -1 : b.localeCompare(a),
  );
  const cohort = bySource.filter((contract) => {
    if (year !== "all" && publicationYear(contract) !== year) return false;
    const journey = getJourney(contract, journeys);
    if (
      !configuredApiBaseUrl &&
      procedureType !== "all" &&
      procedureOf(contract, journey) !== procedureType
    )
      return false;
    if (lifecycleFilter !== "all" && journey) {
      if (isCancelled(journey)) return false;
      const both =
        inPhase(journey, "esecuzione") && inPhase(journey, "chiusura");
      if (lifecycleFilter === "complete" && !both) return false;
      if (lifecycleFilter === "needs-review" && both) return false;
      if (
        lifecycleFilter === "missing-execution" &&
        inPhase(journey, "esecuzione")
      )
        return false;
      if (
        lifecycleFilter === "missing-evaluation" &&
        hasEvidence(journey, "collaudo")
      )
        return false;
    }
    if (identifierFilter === "all" && (journey || lifecycleFilter === "all"))
      return true;
    const cup = contract.cup || journey?.cup;
    return matchesDossierFilters(
      buildContractDossier({ contract: cup ? { ...contract, cup } : contract }),
      {
        identifierFilter,
        lifecycleFilter: journey ? "all" : lifecycleFilter,
      },
    );
  });
  const selectedRows = cohort.flatMap((c) => getJourney(c, journeys) ?? []);
  const unavailableFilter =
    (!observation && (phase !== "all" || year !== "all")) ||
    (!register?.albo && (read("fonte") === "albo" || read("fonte") === "anac"));
  const visibleContracts =
    phase === "all"
      ? cohort
      : cohort.filter((c) => {
          const row = getJourney(c, journeys);
          return row && hasEvidence(row, phase);
        });
  const example =
    phase === "all" && !search && year === "all"
      ? visibleContracts.find(
          (c) => c.cig === "B43A3A975A" && !!getJourney(c, journeys),
        )
      : undefined;
  const sortableAmounts = visibleContracts.some((c) =>
    journeys ? !!getJourney(c, journeys)?.awardAmount : c.amount > 0,
  );
  const sortableLots = visibleContracts.some(
    (contract) => lotOf(contract, refs) != null,
  );
  const requestedOrder = read("ordine");
  const order =
    (requestedOrder === "importo" && !sortableAmounts) ||
    (requestedOrder === "lotto" && !sortableLots)
      ? "recenti"
      : requestedOrder;
  const orderedContracts = useMemo(() => {
    const rows = [...visibleContracts];
    if (order === "lotto") {
      return rows.sort(
        (a, b) => (lotOf(b, refs) ?? -1) - (lotOf(a, refs) ?? -1),
      );
    }
    if (order === "importo") {
      return rows.sort((a, b) =>
        journeys
          ? (getJourney(b, journeys)?.awardAmount ?? 0) -
            (getJourney(a, journeys)?.awardAmount ?? 0)
          : Math.max(0, b.amount) - Math.max(0, a.amount),
      );
    }
    const direction = order === "meno-recenti" ? 1 : -1;
    return rows.sort((a, b) => {
      const first = Date.parse(referenceDay(a, refs) ?? "");
      const second = Date.parse(referenceDay(b, refs) ?? "");
      if (!Number.isFinite(first) || !Number.isFinite(second))
        return Number(Number.isFinite(second)) - Number(Number.isFinite(first));
      if (first === second && municipal) {
        const firstAct = getJourney(a, journeys)?.acts?.[0]?.number ?? "";
        const secondAct = getJourney(b, journeys)?.acts?.[0]?.number ?? "";
        return (
          direction * firstAct.localeCompare(secondAct, "it", { numeric: true })
        );
      }
      return direction * (first - second);
    });
  }, [order, refs, journeys, visibleContracts, municipal]);

  const pageSize = 20;
  const pages = Math.ceil(orderedContracts.length / pageSize);
  const currentPage = Math.max(1, Math.min(Number(read("pagina")), pages));
  function goToPage(page: number) {
    update("pagina", String(page));
    listStart.current?.focus({ preventScroll: true });
    listStart.current?.scrollIntoView?.({ block: "start" });
  }

  const signalContext = useMemo(
    () => buildSignalContext(visibleContracts),
    [visibleContracts],
  );
  const signalsByContractId = useMemo(
    () =>
      new Map(
        visibleContracts.map((contract) => [
          contract.id,
          attentionSignals(contract, signalContext),
        ]),
      ),
    [visibleContracts, signalContext],
  );
  const attentionContracts = useMemo(
    () =>
      visibleContracts
        .map((contract) => ({
          contract,
          signals: signalsByContractId.get(contract.id) ?? [],
        }))
        .filter((item) => item.signals.length > 0)
        .sort(
          (a, b) =>
            b.signals.length - a.signals.length ||
            Math.max(0, b.contract.amount) - Math.max(0, a.contract.amount),
        )
        .slice(0, 4),
    [visibleContracts, signalsByContractId],
  );

  const { procedures, tools } = useMemo(() => {
    const procedureSet = new Set<string>();
    const toolSet = new Set<string>();
    for (const contract of contracts) {
      const method = procedureOf(contract, getJourney(contract, journeys));
      if (method) procedureSet.add(method);
      if (contract.acquisitionTool) toolSet.add(contract.acquisitionTool);
    }
    return {
      procedures: Array.from(procedureSet).sort(),
      tools: Array.from(toolSet).sort(),
    };
  }, [contracts, journeys]);

  const locatedContracts = useMemo(
    () =>
      visibleContracts.filter(
        (contract) =>
          typeof contract.latitude === "number" &&
          typeof contract.longitude === "number",
      ),
    [visibleContracts],
  );

  const advancedFilterCount = [
    procedureType,
    minAmount,
    maxAmount,
    from,
    to,
    themeId,
    quartiere,
    acquisitionTool,
    lifecycleFilter,
    identifierFilter,
  ].filter((value) => value && value !== "all").length;
  const hasActiveFilters = Boolean(
    search ||
    year !== "all" ||
    phase !== "all" ||
    advancedFilterCount ||
    requestedOrder !== "recenti" ||
    (register?.albo && !municipal),
  );

  const resetFilters = () => {
    update();
    setDebouncedSearch("");
    setFiltersOpen(false);
    searchInput.current?.focus();
  };

  return (
    <div className="civic-wrap contract-register">
      <header className="contract-heading">
        <div>
          <h1 className="civic-title">Contratti pubblici</h1>
          <h2 className="civic-intro-text">
            {register?.albo ? (
              "Segui le decisioni del Comune, dall’affidamento all’ultimo atto."
            ) : (
              <>
                Cosa affida il Comune, a chi e per quanto
                <span aria-hidden="true">?</span>
              </>
            )}
          </h2>
        </div>
        <Link href="/pnrr" className="contract-related">
          Progetti PNRR <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </header>

      <div className="contract-notes">
        {register?.albo ? (
          <details className="contract-sources">
            <summary>
              Albo pretorio · ultimo atto{" "}
              {formatDate(register.lastAct, "short")} · Copertura parziale
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <p>
              L’Albo corrente e lo storico documentano {register.local} CIG.
              Abbiamo riscontri ANAC per {register.overlap} di questi.
              L’estratto del nuovo Albo include {register.albo.currentItems}{" "}
              determine, con ultimo aggiornamento il{" "}
              {formatDateTime(register.albo.observedAt)}. Mostriamo solo
              riferimenti verificabili e oggetti sintetici. Le pubblicazioni
              scadute possono non essere più consultabili sul portale comunale.
            </p>
            <p>
              Per ogni CIG mostriamo la data dell’ultimo atto collegato. Per le
              procedure senza atti usiamo la pubblicazione ANAC o, se manca, la
              comunicazione dell’esito. I {register.archives} archivi dei CIG
              ANAC consultati riportano {register.anac} codici del Comune.
              Ultima pubblicazione del {formatDate(register.lastPublication)}.
              Il valore del lotto, l’importo aggiudicato e i pagamenti possono
              differire.
            </p>
            <a
              href={register.albo.officialUrl}
              className="font-semibold text-primary underline"
            >
              Apri l’Albo pretorio
            </a>
            {" · "}
            <a
              href={BDNCP_APPALTI_URL}
              className="font-semibold text-primary underline"
            >
              Consulta ANAC
            </a>
          </details>
        ) : register?.acquiredAt ? (
          <details className="contract-sources">
            <summary>
              ANAC · ultima pubblicazione{" "}
              {formatDate(register.lastPublication, "short")} · Copertura
              parziale
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <p>
              Acquisizione ANAC del {formatDateTime(register.acquiredAt)}. Nei{" "}
              {register.archives} archivi consultati abbiamo trovato{" "}
              {register.anac} CIG del Comune. L’Albo storico ne riporta{" "}
              {register.local}, con {register.overlap} in comune. Ultimo atto
              dell’Albo del {formatDate(register.lastAct)}.
            </p>
            <p>
              Il valore del lotto indicato da ANAC può differire dalla somma
              aggiudicata e da quella pagata. La data in elenco è quella
              dell’ultimo atto dell’Albo o della pubblicazione ANAC. Se la
              pubblicazione manca, usiamo la data di comunicazione dell’esito,
              dove disponibile.
            </p>
            <a
              href={BDNCP_APPALTI_URL}
              className="font-semibold text-primary underline"
            >
              Consulta ANAC
            </a>
          </details>
        ) : (
          <p>
            Ultimo aggiornamento: {formatDateTime(feedStatus?.lastUpdatedAt)}
          </p>
        )}
        <p>
          I dati mancanti non sono trattati come zero e non indicano
          irregolarità.
        </p>
      </div>
      {contractsUnavailable ? (
        <>
          <SourceAvailabilityNotice
            description="Al momento non possiamo verificare i dati dei contratti. La pagina non mostra valori sostitutivi. Puoi consultare la fonte ufficiale di ANAC."
            sourceHref={BDNCP_APPALTI_URL}
            sourceLabel="Verifica su BDNCP ANAC"
          />
          {hasActiveFilters && (
            <Button variant="outline" type="button" onClick={resetFilters}>
              Azzera filtri
            </Button>
          )}
        </>
      ) : (
        <section
          id="contratti-elenco"
          className="scroll-mt-24"
          aria-labelledby="contratti-titolo"
        >
          <h2 id="contratti-titolo" className="sr-only">
            Esplora tutti i contratti
          </h2>
          {register?.albo && !isLoading && (
            <div
              className="contract-source-picker"
              role="group"
              aria-label="Fonti dei contratti"
            >
              {(
                [
                  ["albo", "Albo pretorio", fromAlbo],
                  ["tutte", "Tutte le fonti", contracts.length],
                  ["anac", "Solo ANAC", contracts.length - fromAlbo],
                ] as const
              ).map(([key, title, count]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={source === key}
                  onClick={() => {
                    if (key !== source) update("fonte", key);
                  }}
                >
                  {title} <span>{count}</span>
                </button>
              ))}
            </div>
          )}
          <div
            data-tour="contracts-search"
            role="search"
            aria-label="Archivio dei contratti"
          >
            <div className="contract-query">
              <div className="relative min-w-0">
                <Search
                  className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary"
                  aria-hidden="true"
                />
                <Input
                  ref={searchInput}
                  type="search"
                  maxLength={250}
                  aria-label={
                    register?.albo
                      ? "Oggetto, operatore, CIG o numero Albo"
                      : "Oggetto, operatore o CIG"
                  }
                  value={search}
                  onChange={(event) => update("q", event.target.value)}
                  placeholder={
                    register?.albo
                      ? "Oggetto, CIG o numero Albo"
                      : "Oggetto, operatore o CIG"
                  }
                  className="h-12 bg-background pl-12"
                />
              </div>
              <button
                type="button"
                aria-expanded={filtersOpen}
                aria-label={
                  advancedFilterCount
                    ? `Filtri avanzati (${advancedFilterCount})`
                    : "Filtri avanzati"
                }
                aria-controls="contract-criteria"
                onClick={() => setFiltersOpen((open) => !open)}
              >
                <SlidersHorizontal size={17} aria-hidden="true" />
                <span>Filtri</span>
                {advancedFilterCount > 0 && (
                  <span>({advancedFilterCount})</span>
                )}
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="contract-clear"
                  onClick={resetFilters}
                >
                  <X size={15} aria-hidden="true" />
                  Azzera filtri
                </button>
              )}
            </div>

            <div hidden={!filtersOpen} id="contract-criteria">
              <h3 className="sr-only">Filtri avanzati</h3>
              <div className="grid gap-4 md:grid-cols-3">
                <FilterGroup label="Procedura">
                  <Select
                    value={procedureType}
                    onValueChange={(value) => update("procedureType", value)}
                  >
                    <SelectTrigger
                      className="h-11 bg-background"
                      aria-label="Filtra per procedura"
                    >
                      <span className="truncate">
                        {procedureType === "all"
                          ? "Tutte le procedure"
                          : procedureType}
                      </span>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tutte le procedure</SelectItem>
                      {procedures.map((procedure) => (
                        <SelectItem key={procedure} value={procedure}>
                          {procedure}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FilterGroup>

                <FilterGroup label="Periodo">
                  <div className="grid gap-2 min-[24.375rem]:grid-cols-2">
                    <Input
                      type="date"
                      aria-label="Data iniziale"
                      value={from}
                      onChange={(event) => update("from", event.target.value)}
                      className="h-11 bg-background px-2"
                    />
                    <Input
                      type="date"
                      aria-label="Data finale"
                      value={to}
                      onChange={(event) => update("to", event.target.value)}
                      className="h-11 bg-background px-2"
                    />
                  </div>
                </FilterGroup>

                <FilterGroup
                  label={
                    observation
                      ? "Importo aggiudicato, altrimenti valore indicato o del lotto"
                      : register
                        ? "Importo del contratto o, se assente, del lotto"
                        : "Importo"
                  }
                >
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      min="0"
                      step="any"
                      inputMode="decimal"
                      placeholder="Min €"
                      aria-label="Importo minimo"
                      value={minAmount}
                      onChange={(event) =>
                        update("minAmount", event.target.value)
                      }
                      className="h-11 bg-background"
                    />
                    <Input
                      type="number"
                      min="0"
                      step="any"
                      inputMode="decimal"
                      placeholder="Max €"
                      aria-label="Importo massimo"
                      value={maxAmount}
                      onChange={(event) =>
                        update("maxAmount", event.target.value)
                      }
                      className="h-11 bg-background"
                    />
                  </div>
                </FilterGroup>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <Select
                  value={themeId}
                  onValueChange={(value) => update("themeId", value)}
                >
                  <SelectTrigger
                    className="h-11 bg-background"
                    aria-label="Filtra per tema"
                  >
                    <span className="truncate">
                      {themeId === "all"
                        ? "Tutti i temi"
                        : (themes.find(
                            (theme) => theme.id.toString() === themeId,
                          )?.title ?? "Tema")}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tutti i temi</SelectItem>
                    {!themesLoading &&
                      themes.map((theme) => (
                        <SelectItem key={theme.id} value={theme.id.toString()}>
                          {theme.title}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>

                <Select
                  value={quartiere}
                  onValueChange={(value) => update("quartiere", value)}
                >
                  <SelectTrigger
                    className="h-11 bg-background"
                    aria-label="Filtra per quartiere"
                  >
                    <span className="truncate">
                      {quartiere === "all"
                        ? "Tutti i quartieri"
                        : quartiereLabel(quartiere)}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tutti i quartieri</SelectItem>
                    <SelectItem value="nicastro">Nicastro</SelectItem>
                    <SelectItem value="sambiase">Sambiase</SelectItem>
                    <SelectItem value="santeufemia">
                      Sant&apos;Eufemia
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={acquisitionTool}
                  onValueChange={(value) => update("acquisitionTool", value)}
                >
                  <SelectTrigger
                    className="h-11 bg-background"
                    aria-label="Filtra per strumento di acquisto"
                  >
                    <span className="truncate">
                      {acquisitionTool === "all"
                        ? "Tutti gli strumenti"
                        : acquisitionTool}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tutti gli strumenti</SelectItem>
                    {tools.map((tool) => (
                      <SelectItem key={tool} value={tool}>
                        {tool}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={lifecycleFilter}
                  onValueChange={(value) => update("lifecycleFilter", value)}
                >
                  <SelectTrigger
                    className="h-11 bg-background"
                    aria-label="Filtra per completezza della cronologia"
                    aria-describedby={
                      lifecycleFilter === "missing-evaluation"
                        ? "contract-final-verification-note"
                        : undefined
                    }
                  >
                    <span className="truncate">
                      {lifecycleFilter === "all"
                        ? "Qualsiasi cronologia"
                        : lifecycleFilter === "complete"
                          ? "Esecuzione e chiusura documentate"
                          : lifecycleFilter === "missing-execution"
                            ? "Esecuzione da integrare"
                            : lifecycleFilter === "missing-evaluation"
                              ? MISSING_EVALUATION_LABEL
                              : "Esecuzione o chiusura da integrare"}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Qualsiasi cronologia</SelectItem>
                    <SelectItem value="complete">
                      Esecuzione e chiusura documentate
                    </SelectItem>
                    <SelectItem value="needs-review">
                      Esecuzione o chiusura da integrare
                    </SelectItem>
                    <SelectItem value="missing-execution">
                      Esecuzione da integrare
                    </SelectItem>
                    <SelectItem value="missing-evaluation">
                      {MISSING_EVALUATION_LABEL}
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={identifierFilter}
                  onValueChange={(value) => update("identifierFilter", value)}
                >
                  <SelectTrigger
                    className="h-11 bg-background"
                    aria-label="Filtra per identificativo"
                  >
                    <span className="truncate">
                      {identifierFilter === "all"
                        ? "Qualsiasi identificativo"
                        : identifierFilter === "with-cig"
                          ? "Con CIG"
                          : identifierFilter === "without-cig"
                            ? "Senza CIG"
                            : identifierFilter === "with-cup"
                              ? "Con CUP"
                              : "Senza CUP"}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      Qualsiasi identificativo
                    </SelectItem>
                    <SelectItem value="with-cig">Con CIG</SelectItem>
                    <SelectItem value="without-cig">Senza CIG</SelectItem>
                    <SelectItem value="with-cup">Con CUP</SelectItem>
                    <SelectItem value="without-cup">Senza CUP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {lifecycleFilter === "missing-evaluation" && (
                <p
                  id="contract-final-verification-note"
                  className="mt-2 text-sm text-muted-foreground"
                >
                  Nelle fonti consultabili non risultano collaudo o regolare
                  esecuzione. Questo non dimostra un inadempimento.
                </p>
              )}
            </div>
          </div>

          {observation && !isLoading && (
            <ContractObserver
              municipal={municipal}
              onExample={example ? () => openContract(example) : undefined}
              rows={selectedRows}
              years={years}
              year={year}
              selected={phase}
              onYear={(y) => update("anno", y)}
              onSelect={(key) => update("fase", key)}
              awardsAt={observation.awardsAt}
              executionAt={observation.executionAt}
            />
          )}
          {unavailableFilter ? (
            <p className="py-5" role="status">
              I dati sulle fasi non sono ancora disponibili. Puoi{" "}
              <button
                type="button"
                className="underline text-primary"
                onClick={resetFilters}
              >
                azzera i filtri
              </button>{" "}
              per consultare il registro.
            </p>
          ) : (
            <>
              <div
                className="contract-toolbar scroll-mt-24"
                ref={listStart}
                tabIndex={-1}
              >
                <CitizenSummary
                  journeys={journeys}
                  contracts={visibleContracts}
                  loading={isLoading}
                  refs={refs}
                />
                <div
                  className={
                    visibleContracts.length === contracts.length &&
                    visibleContracts.length < 2
                      ? "sr-only"
                      : "contract-results"
                  }
                >
                  <p
                    role="status"
                    className={
                      visibleContracts.length === contracts.length
                        ? "sr-only"
                        : undefined
                    }
                  >
                    {isLoading
                      ? "Ricerca in corso…"
                      : `${visibleContracts.length} ${visibleContracts.length === 1 ? "risultato" : "risultati"}`}
                  </p>
                  {visibleContracts.length > 1 && (
                    <select
                      aria-label="Ordina i contratti"
                      value={order}
                      onChange={(event) => update("ordine", event.target.value)}
                    >
                      <option value="recenti">Più recenti</option>
                      <option value="meno-recenti">Meno recenti</option>
                      {sortableLots && (
                        <option value="lotto">Valore del lotto più alto</option>
                      )}
                      {sortableAmounts && (
                        <option value="importo">
                          {observation
                            ? "Aggiudicazione più alta"
                            : "Importo maggiore"}
                        </option>
                      )}
                    </select>
                  )}
                </div>
              </div>
              {!observation && attentionContracts.length > 0 && (
                <details id="lettura-contratti" className="contract-reading">
                  <summary>
                    <span>Da approfondire</span>
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      · Criteri di lettura, senza valutazioni di rischio
                    </span>
                  </summary>
                  <AttentionContracts
                    items={attentionContracts}
                    loading={isLoading}
                    onOpen={openContract}
                  />
                </details>
              )}
              {bySource.length === 0 &&
                contracts.length > 0 &&
                source !== "tutte" && (
                  <button
                    type="button"
                    className="contract-related"
                    onClick={() => update("fonte", "tutte")}
                  >
                    Cerca in tutte le fonti ({contracts.length})
                  </button>
                )}
              <ContractsList
                contracts={orderedContracts.slice(
                  (currentPage - 1) * pageSize,
                  currentPage * pageSize,
                )}
                refs={refs}
                showLots={order === "lotto"}
                journeys={journeys}
                signalsByContractId={signalsByContractId}
                loading={isLoading}
                onOpen={openContract}
              />

              {pages > 1 && (
                <nav
                  aria-label="Pagine dei contratti"
                  className="contract-paging"
                >
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => goToPage(currentPage - 1)}
                  >
                    Indietro
                  </button>
                  <span aria-live="polite">
                    Pagina {currentPage} di {pages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage === pages}
                    onClick={() => goToPage(currentPage + 1)}
                  >
                    Avanti
                  </button>
                </nav>
              )}

              {locatedContracts.length > 0 ? (
                <div className="mt-6 border-y border-border">
                  <button
                    type="button"
                    aria-expanded={mapOpen}
                    onClick={() => setMapOpen((open) => !open)}
                    className="flex w-full flex-wrap items-center justify-between gap-3 py-4 text-left font-semibold text-foreground"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      Vedi gli interventi localizzati sulla mappa
                    </span>
                    <span className="inline-flex items-center gap-2 text-xs font-normal text-muted-foreground">
                      {locatedContracts.length} localizzati
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${mapOpen ? "rotate-180" : ""}`}
                      />
                    </span>
                  </button>
                  {mapOpen ? (
                    <div className="border-t border-border p-4 sm:p-5">
                      <p className="mb-4 text-sm text-muted-foreground">
                        La mappa include soltanto i contratti per cui è
                        disponibile una localizzazione riconoscibile. Non è
                        quindi una vista completa dell’archivio.
                      </p>
                      <Suspense
                        fallback={<p role="status">Caricamento della mappa…</p>}
                      >
                        <InterventionsMap
                          contracts={locatedContracts}
                          onSelect={openContract}
                          className="h-[420px] w-full"
                        />
                      </Suspense>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </>
          )}
        </section>
      )}
    </div>
  );
}
