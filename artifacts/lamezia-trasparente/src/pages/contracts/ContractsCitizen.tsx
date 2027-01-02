import { PageJump } from "@/components/PageJump";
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
  ChartNoAxesGantt,
  ChevronDown,
  Download,
  List,
  MapPin,
  Scale,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { lotOf } from "@/lib/contractIndex";
import { configuredApiBaseUrl } from "@/lib/apiBaseUrl";
import {
  getJourney,
  hasEvidence,
  inPhase,
  isCancelled,
} from "@/lib/contractJourney";
import {
  contractProcess,
  procedureName,
  typeLabels,
} from "@/lib/contractProcess";
import { routeOf } from "@/lib/contractRoute";
import { spendingLabels } from "@/lib/contractSpending";
import { contractFlags, signalCounts } from "./contractFlags";
import { ContractPulse } from "./ContractPulse";
import { SignalPanel } from "./ContractSignals";
import { contractsCsv, downloadCsv } from "./contractsCsv";
import { isSignalFilter, matchesSignal } from "./signalGuide";
import { ContractRoutes } from "./ContractRoutes";
import {
  ContractObserver,
  ObservationSelection,
  SourceCredit,
} from "./ContractObserver";
import { useContractIndex } from "@/lib/useContractIndex";
import { formatDate, formatDateTime } from "./contractValues";
import { Link, useLocation, useSearch } from "wouter";
import { useContractFilters } from "./useContractFilters";
import { ContractsPublicSnapshot } from "./ContractsPublicSnapshot";

import { SectionCover } from "@/components/layout/SectionCover";
import { ListSkeleton, MapSkeleton } from "@/components/layout/LoadingSkeleton";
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
import { zonaCitta } from "@/lib/zoneCitta";
import { zonaInPunto } from "@/lib/zonaInPunto";
import { contaZone, useZoneDelleSchede } from "@/lib/zoneDelleSchede";
import { inZona } from "@/lib/zoneDiLuogo";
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

const views = [
  { key: "elenco", label: "Elenco", Icon: List },
  { key: "spese", label: "Spese e fasi", Icon: ChartNoAxesGantt },
  { key: "gara", label: "Con o senza gara", Icon: Scale },
] as const;
type RegisterView = (typeof views)[number]["key"];

function useRegisterView() {
  const params = new URLSearchParams(useSearch());
  const explicit = params.get("vista");
  // I collegamenti al vecchio grafico delle soglie aprono la vista che lo sostituisce.
  const view: RegisterView =
    explicit === "spese" || explicit === "gara"
      ? explicit
      : !explicit && params.has("grafico")
        ? "gara"
        : "elenco";

  function choose(next: RegisterView) {
    if (view === next) return;
    const url = new URL(window.location.href);
    if (explicit === "segnali" && !url.searchParams.has("segnale"))
      url.searchParams.set("segnale", "tutti");
    for (const key of ["grafico", "fascia", "soglia"])
      url.searchParams.delete(key);
    if (next === "elenco") url.searchParams.delete("vista");
    else url.searchParams.set("vista", next);
    window.history.replaceState(window.history.state, "", url);
  }
  return { view, choose };
}

export function Contracts() {
  const listStart = useRef<HTMLDivElement>(null);
  const [indexSettled, setIndexSettled] = useState(false);
  const index = useContractIndex("register", () => setIndexSettled(true));
  const searchInput = useRef<HTMLInputElement>(null);
  const { read, update } = useContractFilters();
  const { view, choose } = useRegisterView();
  // Chi apre un collegamento a questa vista ci arriva direttamente.
  const arrived = useRef(view === "gara");
  const category = read("categoria");
  const stage = read("stato");
  const type = read("tipo");
  const search = read("q");
  const phase = read("fase");
  const signal = read("segnale");
  const route = read("modalita");
  const year = read("anno");
  const procedureType = configuredApiBaseUrl
    ? read("procedureType")
    : (procedureName(read("procedureType")) ?? "all");
  const minAmount = read("minAmount");
  const maxAmount = read("maxAmount");
  const from = read("from");
  const to = read("to");
  const themeId = read("themeId");
  const zona = read("zona");
  const schede = useZoneDelleSchede();
  const acquisitionTool = read("acquisitionTool");
  const lifecycleFilter = read("lifecycleFilter");
  const identifierFilter = read("identifierFilter");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [mapOpen, setMapOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterToggle = useRef<HTMLButtonElement>(null);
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
    if (acquisitionTool !== "all") next.acquisitionTool = acquisitionTool;
    return next;
  }, [acquisitionTool, debouncedSearch, procedureType, themeId]);

  const {
    data: contractsData,
    isLoading,
    isError: contractsError,
  } = useListContracts(filters);
  const contractsUnavailable =
    contractsError || (!isLoading && !Array.isArray(contractsData));
  const { data: feedStatus, isLoading: feedLoading } =
    useGetContractsFeedStatus();
  const register =
    index?.generatedAt === feedStatus?.lastUpdatedAt ? index : undefined;
  const refs = register?.refs;
  const observation = register?.observation;
  const journeys = observation?.journeys;
  const processes = useMemo(
    () =>
      new Map(
        asApiList<Contract>(contractsData).map((contract) => [
          contract.id,
          contractProcess(
            contract,
            getJourney(contract, journeys),
            contract.cig ? refs?.[contract.cig] : null,
          ),
        ]),
      ),
    [contractsData, journeys, refs],
  );
  const signals = useMemo(
    () => (journeys && refs ? contractFlags(journeys, refs) : undefined),
    [journeys, refs],
  );
  // Static searches also cover verified short titles and CUPs added by the index.
  // An external API remains responsible for its own search and pagination.
  const localSearch = configuredApiBaseUrl
    ? ""
    : debouncedSearch.trim().toLocaleLowerCase("it");
  const zones = useMemo(
    () =>
      contaZone(
        schede,
        asApiList<Contract>(contractsData).map(({ id }) => `/contratti/${id}`),
      ),
    [schede, contractsData],
  );
  const contracts = useMemo(
    () =>
      asApiList<Contract>(contractsData).filter((contract) => {
        if (
          zona !== "all" &&
          !inZona(schede?.get(`/contratti/${contract.id}`), zona) &&
          (contract.latitude == null ||
            contract.longitude == null ||
            zonaInPunto([contract.latitude, contract.longitude])?.id !== zona)
        )
          return false;
        const journey = getJourney(contract, journeys);
        const ref = contract.cig ? refs?.[contract.cig] : undefined;
        if (
          localSearch &&
          ![
            contract.title,
            contract.description,
            processes.get(contract.id)?.categoryLabel,
            processes.get(contract.id)?.typeLabel,
            processes.get(contract.id)?.title,
            contract.supplier,
            ref?.suppliers?.map(({ name }) => name).join(" "),
            contract.cig,
            contract.cup,
            ref?.cpvCode,
            ref?.cpvCode?.replace("-", ""),
            ref?.cpvDescription,
            ref?.secondaryCpvs
              ?.map((c) =>
                [c.code, c.code.replace("-", ""), c.description].join(" "),
              )
              .join(" "),
            ref?.tenderId,
            ref?.cui,
            ref?.frameworkCig,
            journey?.headline,
            journey?.anacTitle,
            journey?.acts
              ?.map((a) => "Albo " + a.number + " " + a.label)
              .join(" "),
            journey?.events
              .map((e) => [e.label, e.note, e.source].join(" "))
              .join(" "),
            journey?.cup,
          ]
            .join(" ")
            .toLocaleLowerCase("it")
            .includes(localSearch)
        )
          return false;
        const day = processes.get(contract.id)?.lastDay;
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
      processes,
      minAmount,
      maxAmount,
      from,
      to,
      zona,
      schede,
    ],
  );

  const eventYear = (contract: Contract) =>
    processes.get(contract.id)?.lastDay?.slice(0, 4) || "senza-data";
  const years = Array.from(
    new Set([...(year !== "all" ? [year] : []), ...contracts.map(eventYear)]),
  ).sort((a, b) =>
    a === "senza-data" ? 1 : b === "senza-data" ? -1 : b.localeCompare(a),
  );
  const beforeRoute = contracts.filter((contract) => {
    if (type !== "all" && processes.get(contract.id)?.type !== type)
      return false;
    if (year !== "all" && eventYear(contract) !== year) return false;
    const journey = getJourney(contract, journeys);
    if (
      !configuredApiBaseUrl &&
      procedureType !== "all" &&
      processes.get(contract.id)?.method !== procedureType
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
  const cohort =
    route === "all"
      ? beforeRoute
      : beforeRoute.filter((c) => routeOf(c, refs, journeys) === route);
  // Each explorer respects every other selection while keeping its own alternatives available.
  const matchesCategory = (c: Contract) =>
    category === "all" || processes.get(c.id)?.category === category;
  const matchesStage = (c: Contract) =>
    stage === "all" || processes.get(c.id)?.stage === stage;
  const selectedRows = cohort
    .filter((c) => matchesCategory(c) && matchesStage(c))
    .flatMap((c) => getJourney(c, journeys) ?? []);
  const unavailableFilter =
    !observation &&
    [phase, year, category, stage, type, signal, route].some(
      (v) => v !== "all",
    );
  const matchesPhase = (c: Contract) => {
    if (phase === "all") return true;
    const row = getJourney(c, journeys);
    return !!row && hasEvidence(row, phase);
  };
  const matchesFlag = (c: Contract) =>
    signal === "all" ||
    (isSignalFilter(signal) &&
      matchesSignal(
        signals?.flags.get(c.id)?.map(({ code }) => code),
        signal,
      ));
  const beforeSignals = cohort.filter(matchesPhase);
  const byEvent = beforeSignals.filter(matchesFlag);
  const routePool = beforeRoute.filter(
    (c) =>
      matchesPhase(c) &&
      matchesFlag(c) &&
      matchesCategory(c) &&
      matchesStage(c),
  );
  const forStages = byEvent.filter(matchesCategory);
  const forCategories = byEvent.filter(matchesStage);
  const visibleContracts = forStages.filter(matchesStage);
  const signalPool = beforeSignals.filter(
    (c) => matchesCategory(c) && matchesStage(c),
  );
  const counts =
    signals &&
    signalCounts(signals.rows, new Set(signalPool.map(({ id }) => id)));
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
    const weight = (c: Contract) => signals?.flags.get(c.id)?.length ?? 0;
    return rows.sort((a, b) => {
      if (order === "segnali" && weight(a) !== weight(b))
        return weight(b) - weight(a);
      const first = Date.parse(processes.get(a.id)?.lastDay ?? "");
      const second = Date.parse(processes.get(b.id)?.lastDay ?? "");
      if (!Number.isFinite(first) || !Number.isFinite(second))
        return Number(Number.isFinite(second)) - Number(Number.isFinite(first));
      if (first === second) {
        const firstAct = getJourney(a, journeys)?.acts?.[0]?.number ?? "";
        const secondAct = getJourney(b, journeys)?.acts?.[0]?.number ?? "";
        return (
          direction * firstAct.localeCompare(secondAct, "it", { numeric: true })
        );
      }
      return direction * (first - second);
    });
  }, [order, refs, journeys, visibleContracts, processes, signals]);

  const pageSize = 20;
  const pages = Math.ceil(orderedContracts.length / pageSize);
  const requestedPage = Number(read("pagina"));
  const currentPage = Number.isSafeInteger(requestedPage)
    ? Math.max(1, Math.min(requestedPage, pages))
    : 1;
  function goToPage(page: number) {
    update("pagina", String(page));
    focusList();
  }
  function focusList() {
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
      const method = configuredApiBaseUrl
        ? contract.procedureType
        : processes.get(contract.id)?.method;
      if (method) procedureSet.add(method);
      if (contract.acquisitionTool) toolSet.add(contract.acquisitionTool);
    }
    return {
      procedures: Array.from(procedureSet).sort(),
      tools: Array.from(toolSet).sort(),
    };
  }, [contracts, processes]);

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
    category,
    year,
    type,
    procedureType,
    minAmount,
    maxAmount,
    from,
    to,
    themeId,
    zona,
    acquisitionTool,
    lifecycleFilter,
    identifierFilter,
  ].filter((value) => value && value !== "all").length;
  const hasActiveFilters = Boolean(
    search ||
    route !== "all" ||
    phase !== "all" ||
    advancedFilterCount ||
    requestedOrder !== "recenti" ||
    stage !== "all" ||
    signal !== "all",
  );

  const resetFilters = () => {
    update();
    setDebouncedSearch("");
    setFiltersOpen(false);
    searchInput.current?.focus();
  };

  const unavailableNotice = (
    <>
      <SourceAvailabilityNotice
        description="Al momento non possiamo verificare i dati dei contratti. La pagina non mostra valori sostitutivi. Consulta la fonte ufficiale ANAC."
        sourceHref={BDNCP_APPALTI_URL}
        sourceLabel="Verifica su BDNCP ANAC"
      />
      {hasActiveFilters && (
        <Button variant="outline" type="button" className="min-h-11" onClick={resetFilters}>
          Azzera filtri
        </Button>
      )}
    </>
  );

  return (
    <div className="civic-wrap contract-register">
      <SectionCover section="contratti" title="Contratti pubblici">
        <h2 className="contract-question">
          Cosa affida il Comune, a chi e per quanto
          <span aria-hidden="true">?</span>
        </h2>
        <div className="contract-heading-links">
          <Link
            href="/incarichimetro?vista=fornitori"
            className="contract-related"
          >
            Fornitori <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link href="/pnrr" className="contract-related">
            Progetti PNRR <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </SectionCover>

      <div className="contract-notes">
        {register ? (
          <details className="contract-sources">
            <summary>
              <span className="contract-coverage">
                Parziale
                {register.albo && (
                  <> · Albo {formatDate(register.albo.observedAt, "short")}</>
                )}
                {observation && (
                  <> · ANAC {formatDate(observation.awardsAt, "short")}</>
                )}
              </span>{" "}
              Fonti e metodo <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <p>
              Ogni CIG compare una volta, nella fase più avanzata documentata.
              L’anno si riferisce all’ultimo passaggio noto. Lo stato attuale
              può variare. I dati mancanti non sono trattati come zero e non
              indicano irregolarità.
            </p>
            <p>
              La categoria, stimata da oggetto e CPV, può differire dal capitolo
              di bilancio. Per lavori, servizi e forniture usiamo il tipo
              dichiarato in gara o, se assente, una stima da CPV o oggetto.
            </p>
            <p>
              Sommiamo solo gli importi di aggiudicazione disponibili. Il valore
              del lotto può essere diverso. Aggiudicazioni e liquidazioni non
              dimostrano l’effettivo pagamento. I CIG annullati restano fuori
              dalle somme. Se ANAC ripete su ogni lotto il totale della gara,
              ogni lotto conta per il proprio valore.
            </p>
            {!!register.named && (
              <p>
                Il nome dell’impresa viene dagli archivi ANAC degli
                aggiudicatari e copre {register.named} contratti. Professionisti
                e ditte individuali non sono riportati.
              </p>
            )}
            <p>
              L’Albo pretorio documenta {register.local} CIG, di cui{" "}
              {register.overlap} con riscontri ANAC. Ultimo atto del{" "}
              {formatDate(register.lastAct)}.{" "}
              {register.albo && (
                <>
                  L’estratto dell’Albo corrente comprende{" "}
                  {register.albo.currentItems} determine, rilevate il{" "}
                  {formatDateTime(register.albo.observedAt)}. Le pubblicazioni
                  scadute possono non essere più consultabili.{" "}
                  <a href={register.albo.officialUrl}>Apri l’Albo pretorio</a>.
                </>
              )}
            </p>
            <p>
              I {register.archives} archivi ANAC consultati includono{" "}
              {register.anac} CIG del Comune. Ultima pubblicazione del{" "}
              {formatDate(register.lastPublication)}. Acquisizione del{" "}
              {formatDateTime(register.acquiredAt)}.{" "}
              <a href={BDNCP_APPALTI_URL}>Consulta ANAC</a>.
            </p>
            {register.cigProfiles != null && (
              <p>
                {register.cigProfiles} schede CIG verificate ·{" "}
                {register.declaredTypes} contratti con tipo dichiarato ·{" "}
                {register.cpvCount} con CPV principale. I lotti di una gara
                hanno ciascuno la propria cronologia.
              </p>
            )}
            {journeys && register.albo && (
              <ContractPulse
                journeys={journeys}
                observed={register.albo.observedAt}
              />
            )}
            {observation && (
              <SourceCredit
                awardsAt={observation.awardsAt}
                executionAt={observation.executionAt}
              />
            )}
          </details>
        ) : (
          <>
            {feedStatus?.lastUpdatedAt && (
              <p>
                Ultimo aggiornamento: {formatDateTime(feedStatus.lastUpdatedAt)}
              </p>
            )}
            <p>
              I dati mancanti non sono trattati come zero e non indicano
              irregolarità.
            </p>
          </>
        )}
      </div>
      {contractsUnavailable ? (
        configuredApiBaseUrl ? unavailableNotice : (
          <ContractsPublicSnapshot
            fallback={unavailableNotice}
            inputRef={searchInput}
            onReset={hasActiveFilters ? resetFilters : undefined}
          />
        )
      ) : (
        <section
          id="contratti-elenco"
          className="scroll-mt-24"
          aria-labelledby="contratti-titolo"
        >
          <h2 id="contratti-titolo" className="sr-only">
            Esplora tutti i contratti
          </h2>
          <div
            data-tour="contracts-search"
            role="search"
            aria-label="Archivio dei contratti"
          >
            <div className="contract-query">
              <div className="civic-search">
                <Search aria-hidden="true" />
                <Input
                  ref={searchInput}
                  type="search"
                  maxLength={250}
                  aria-label={
                    observation
                      ? "Oggetto, categoria, operatore, CIG, CUP, CPV, gara o numero di atto"
                      : "Oggetto, operatore o CIG"
                  }
                  value={search}
                  onChange={(event) => update("q", event.target.value)}
                  placeholder={
                    observation
                      ? "Oggetto, impresa, CIG o CUP"
                      : "Oggetto, operatore o CIG"
                  }
                />
              </div>
              <button
                type="button"
                ref={filterToggle}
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
              {observation && (
                <div className="mb-4 grid grid-cols-2 gap-3">
                  <select
                    aria-label="Settore di spesa"
                    value={category}
                    onChange={(e) => update("categoria", e.target.value)}
                  >
                    <option value="all">Tutti i settori</option>
                    {Object.entries(spendingLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Anno dell’ultimo passaggio"
                    value={year}
                    onChange={(e) => update("anno", e.target.value)}
                  >
                    <option value="all">Tutti gli anni</option>
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y === "senza-data" ? "Senza data" : y}
                      </option>
                    ))}
                  </select>
                </div>
              )}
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

                <FilterGroup
                  label={observation ? "Ultimo passaggio" : "Periodo"}
                >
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
                {observation && (
                  <select
                    aria-label="Tipo di acquisto"
                    value={type}
                    onChange={(e) => update("tipo", e.target.value)}
                  >
                    <option value="all">Lavori, servizi e forniture</option>
                    {Object.entries(typeLabels).map(([k, label]) => (
                      <option key={k} value={k}>
                        {k === "altro" ? "Da determinare" : label}
                      </option>
                    ))}
                  </select>
                )}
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
                  value={zona}
                  onValueChange={(value) => update("zona", value)}
                >
                  <SelectTrigger
                    className="h-11 bg-background"
                    aria-label="Filtra per zona"
                  >
                    <span className="truncate">
                      {zonaCitta(zona)?.nome ?? "Tutte le zone"}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tutte le zone</SelectItem>
                    {zones.map(([{ id, nome }, n]) => (
                      <SelectItem key={id} value={id}>
                        {nome} ({n})
                      </SelectItem>
                    ))}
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
              <button
                type="button"
                className="contract-close-filters"
                onClick={() => {
                  setFiltersOpen(false);
                  filterToggle.current?.focus({ preventScroll: true });
                  filterToggle.current?.scrollIntoView?.({ block: "center" });
                }}
              >
                Chiudi filtri <ChevronDown size={16} aria-hidden="true" />
              </button>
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

          {observation && !isLoading && (
            <>
              <div
                role="group"
                aria-label="Vista contratti"
                className="register-views civic-views"
              >
                {views.map(({ key, label, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={view === key}
                    onClick={() => choose(key)}
                  >
                    <Icon aria-hidden="true" size={18} />
                    {label}
                  </button>
                ))}
              </div>
              <ObservationSelection
                category={category}
                stage={stage}
                selected={phase}
                year={year}
                signal={signal}
                route={view === "gara" ? "all" : route}
                update={update}
              />
            </>
          )}
          {observation && !isLoading && view === "spese" && (
            <ContractObserver
              rows={selectedRows}
              categories={forCategories.map((c) => processes.get(c.id)!)}
              stages={forStages.map((c) => processes.get(c.id)!)}
              category={category}
              stage={stage}
              selected={phase}
              update={update}
            />
          )}
          {refs &&
            journeys &&
            !isLoading &&
            !unavailableFilter &&
            signals &&
            view === "gara" && (
              <ContractRoutes
                key={routePool.map(({ id }) => id).join()}
                contracts={routePool}
                refs={refs}
                journeys={journeys}
                rows={signals.rows}
                title={(id) => processes.get(id)?.title}
                selected={route}
                onSelect={(value) => update("modalita", value)}
                onJump={focusList}
                arrived={arrived}
              />
            )}
          {counts && !isLoading && !unavailableFilter && view === "elenco" && (
            <SignalPanel
              items={counts.items}
              flagged={counts.flagged}
              multiple={counts.multiple}
              total={signalPool.length}
              selected={signal}
              onSelect={(value) => update("segnale", value)}
              onJump={focusList}
            />
          )}
          {unavailableFilter && (!indexSettled || feedLoading) ? (
            <ListSkeleton label="Caricamento dei contratti…" />
          ) : unavailableFilter ? (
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
                className="contract-toolbar scroll-mt-36"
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
                  <p role="status" className="sr-only">
                    {isLoading
                      ? "Ricerca in corso…"
                      : `${visibleContracts.length} ${visibleContracts.length === 1 ? "risultato" : "risultati"}`}
                    {pages > 1 && ` · Pagina ${currentPage} di ${pages}`}
                  </p>
                  {visibleContracts.length > 0 && observation && (
                    <button
                      type="button"
                      className="contract-export"
                      onClick={() =>
                        downloadCsv(
                          `contratti-lamezia-${register?.generatedAt.slice(0, 10)}.csv`,
                          contractsCsv(orderedContracts, {
                            processes,
                            journeys,
                            refs,
                            flags: signals?.flags,
                            origin: window.location.origin,
                          }),
                        )
                      }
                    >
                      <Download size={17} aria-hidden="true" /> Scarica CSV
                    </button>
                  )}
                  {visibleContracts.length > 1 && (
                    <select
                      aria-label="Ordina i contratti"
                      value={order}
                      onChange={(event) => update("ordine", event.target.value)}
                    >
                      <option value="recenti">Più recenti</option>
                      <option value="meno-recenti">Meno recenti</option>
                      {signals && <option value="segnali">Più segnali</option>}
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
              <ContractsList
                contracts={orderedContracts.slice(
                  (currentPage - 1) * pageSize,
                  currentPage * pageSize,
                )}
                refs={refs}
                processes={processes}
                showLots={order === "lotto"}
                journeys={journeys}
                signalsByContractId={signalsByContractId}
                searchQuery={search === debouncedSearch ? debouncedSearch : undefined}
                flags={signals?.flags}
                signal={signal}
                loading={isLoading}
                onOpen={openContract}
              />

              {pages > 1 && (
                <nav
                  aria-label="Pagine dei contratti"
                  className="contract-paging flex-wrap gap-2"
                >
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => goToPage(currentPage - 1)}
                  >
                    Indietro
                  </button>
                  <label>
                    <span className="sr-only">Vai alla pagina</span>
                    <select
                      value={currentPage}
                      onChange={(event) => goToPage(Number(event.target.value))}
                    >
                      {Array.from({ length: pages }, (_, i) => (
                        <option key={i} value={i + 1}>
                          {i + 1} di {pages}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    disabled={currentPage === pages}
                    onClick={() => goToPage(currentPage + 1)}
                  >
                    Avanti
                  </button>
                </nav>
              )}
              <PageJump current={currentPage} total={pages} onPageChange={goToPage} />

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
                        fallback={<MapSkeleton className="h-[420px]" />}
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
