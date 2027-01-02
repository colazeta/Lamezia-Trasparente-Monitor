
import { lazy, Suspense, type ComponentType, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearch } from "wouter";
import {
  useGetOpendataFeedStatus,
  useListOpendataDatasets,
  type OpendataDataset,
} from "@workspace/api-client-react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  Braces,
  ChevronRight,
  CalendarDays,
  Code2,
  Download,
  ExternalLink,
  FileJson,
  Landmark,
  Search,
  X,
} from "lucide-react";

import {
  OpenDataCatalogOverview,
  OpenDataThemeLibrary,
  ThemeFilters,
  statusDatasetButtonId,
} from "@/components/opendata/OpenDataThemeLibrary";
import { DatasetVisual } from "@/components/opendata/DatasetVisual";
import { datasetTitle } from "@/components/opendata/sheet/datasetTitle";
import { Nearby, SheetBar, SheetCover, type NearbyDataset } from "@/components/opendata/sheet/SheetFrame";
import "./opendata.css";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import airportTourismDesk from "@/data/lameziaAirportTourismDesk.json";
import { LAMEZIA_OPEN_DATA_SERIES_BY_ID } from "@/data/lameziaOpenDataSeriesStatus";
import { d7bSnapshotPeriodLabel } from "@/data/monthlyD7bSnapshot";
import strEvidence from "@/data/generated/lameziaIstatStr2026.json";
import {
  getOpenDataDownloads,
  type OpenDataPrimaryDownload,
} from "@/data/openDataPrimaryDownload";
import { getOpenDataDatasetFormats, OPEN_DATA_SOURCE_REGISTRY } from "@/data/openDataDatasetRegistry";
import {
  OPEN_DATA_THEME_LIBRARY,
  type OpenDataThemeCategory,
  type OpenDataThemeDataset,
} from "@/data/opendataThemeCategories";
import { apiUrl } from "@/lib/apiBaseUrl";
import { isCurrent } from "@/lib/scadenze";
import { formatPublicTimeField } from "@/lib/time";

const PORTAL_URL = "https://opendata.comune.lamezia-terme.cz.it";
const AIR_TRAFFIC_DATASET_ID = "lamezia-air-traffic-monthly";
const LEGACY_AIR_TRAFFIC_HASH = "#trasporto-aereo-lamezia";
const DATASET_DETAIL_FOCUS_ID = "opendata-dataset-navigation";
const DATASET_LIST_HEADING_ID = "opendata-datasets-title";
const WASTE_CALENDARS_ID = "opendata-waste-calendars";
const MAGGIORE_PERRI_ID = "opendata-maggiore-perri";
// Pubblicazione all’Albo delle determine 2032 e 2033: poi non sono più leggibili.
const MAGGIORE_PERRI_VALIDITY = { from: "2026-12-12", until: "2026-12-27" };
const THEME_LIBRARY_HEADING_ID = "opendata-theme-library-title";
const datasetButtonId = (id: string) => `opendata-open-${id}`;

const ResearchDownloads = lazy(async () => ({
  default: (await import("@/components/opendata/ResearchDownloads")).ResearchDownloads,
}));

const MobilityTravelInformation = lazy(async () => ({
  default: (await import("@/components/opendata/MobilityTravelInformation")).MobilityTravelInformation,
}));

const AirportTerminalWorks = lazy(async () => ({
  default: (await import("@/components/opendata/AirportTerminalWorks")).AirportTerminalWorks,
}));

const RegionalTransportPlan = lazy(async () => ({
  default: (await import("@/components/opendata/RegionalTransportPlan")).RegionalTransportPlan,
}));

const RegionalRailSample = lazy(async () => ({
  default: (await import("@/components/opendata/RegionalRailSample")).RegionalRailSample,
}));

const DomesticChargingGrantNotice = lazy(async () => ({
  default: (await import("@/components/opendata/DomesticChargingGrantNotice")).DomesticChargingGrantNotice,
}));

const WasteSourceReferences = lazy(async () => ({
  default: (await import("@/components/opendata/WasteSourceReferences")).WasteSourceReferences,
}));

const NurserySourceReferences = lazy(async () => ({
  default: (await import("@/components/opendata/NurserySourceReferences")).NurserySourceReferences,
}));

// Ogni dataset ha una vista propria dentro la stessa scheda.
const DATASET_VIEWS: Record<string, ComponentType> = {
  "lamezia-air-traffic-monthly": lazy(async () => ({
    default: (await import("@/components/opendata/AirTrafficDatasetCard")).AirTrafficDatasetCard,
  })),
  "ibmdr-donazione-midollo-2025": lazy(async () => ({
    default: (await import("@/components/opendata/BoneMarrowDonationDatasetCard")).BoneMarrowDonationDatasetCard,
  })),
  "lamezia-climate-daily": lazy(async () => ({
    default: (await import("@/components/opendata/ClimateTerritoryDatasetCard")).ClimateTerritoryDatasetCard,
  })),
  "lamezia-tourist-stays-2025": lazy(async () => ({
    default: (await import("@/components/opendata/TouristStaysDatasetCard")).TouristStaysDatasetCard,
  })),
  "lamezia-demographic-trend": lazy(async () => ({
    default: (await import("@/components/opendata/DemographicTrendDatasetCard")).DemographicTrendDatasetCard,
  })),
  "lamezia-household-composition-2023": lazy(async () => ({
    default: (await import("@/components/opendata/HouseholdCompositionDatasetCard")).HouseholdCompositionDatasetCard,
  })),
  "lamezia-foreign-residents-age-sex": lazy(async () => ({
    default: (await import("@/components/opendata/ForeignResidentsDatasetCard")).ForeignResidentsDatasetCard,
  })),
  "lamezia-families-children": lazy(async () => ({
    default: (await import("@/components/opendata/FamiliesChildrenDatasetCard")).FamiliesChildrenDatasetCard,
  })),
  "istat-census-sections-lamezia-2023": lazy(async () => ({
    default: (await import("@/components/opendata/CensusSectionsDatasetCard")).CensusSectionsDatasetCard,
  })),
  "beni-confiscati-lamezia-documentati": lazy(async () => ({
    default: (await import("@/components/opendata/ConfiscatedAssetsDatasetCard")).ConfiscatedAssetsDatasetCard,
  })),
  "lamezia-pnrr-projects": lazy(async () => ({
    default: (await import("@/components/opendata/PnrrProjectsDatasetCard")).PnrrProjectsDatasetCard,
  })),
};

type OpenDataArchiveItem = {
  theme: OpenDataThemeCategory;
  dataset: OpenDataThemeDataset;
  files: OpenDataPrimaryDownload[];
};

type OpenDataArchiveFamily = {
  id: string;
  label: string;
  theme: OpenDataThemeCategory;
  items: OpenDataArchiveItem[];
};

type OpenDataArchiveSelection = {
  themeId: string | null;
  datasetId: string | null;
};

function getArchiveItems(): OpenDataArchiveItem[] {
  return OPEN_DATA_THEME_LIBRARY.flatMap((theme) =>
    theme.datasets.map((dataset) => ({ theme, dataset, files: getOpenDataDownloads(dataset) })),
  );
}

const archiveItems = getArchiveItems();
const StatisticalAtlas = lazy(() => import("@/components/opendata/StatisticalAtlas"));
const atlasCatalog = archiveItems.map(({dataset}) => ({id: dataset.id, label: datasetTitle(dataset.label)}));
const downloadFormats = [...new Set(
  archiveItems.flatMap(({ files }) => files.map((file) => file.format)),
)].sort();

function normaliseSearch(value: string) {
  return value.toLocaleLowerCase("it-IT").normalize("NFD")
    .replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// Match the local catalogue, including the source and available formats.
// Never send these queries to the separate municipal catalogue.
function searchArchive(items: OpenDataArchiveItem[], query: string) {
  const text = normaliseSearch(query);
  if (!text) return items;
  const terms = text.split(" ");
  return items.filter(({ theme, dataset, files }) => {
    const index = normaliseSearch([
      theme.label, dataset.label, dataset.sourceLabel, dataset.familyLabel,
      dataset.subtheme, dataset.description, dataset.geographicCoverage,
      dataset.temporalCoverage?.label,
      LAMEZIA_OPEN_DATA_SERIES_BY_ID.get(dataset.id)?.latest_observation_label,
      dataset.id === "lamezia-demographic-trend" ? d7bSnapshotPeriodLabel : "",
      dataset.id === "lamezia-foreign-residents-age-sex" ? `residenti stranieri ISTAT ${strEvidence.source.referenceDate}` : "",
      dataset.id === "istat-census-sections-lamezia-2023" ? "IDISE ADU disagio socio-economico aree urbane 2023" : "",
      ...files.map((file) => file.scope),
      files.some((file) => file.format === "ZIP") ? "ricerca pacchetto excel" : "",
    ].join(" "));
    return terms.every((term) =>
      downloadFormats.some((format) => format.toLowerCase() === term) || term === "api"
        ? getOpenDataDatasetFormats(dataset).some((format) => format.toLowerCase() === term)
        : index.includes(term),
    );
  });
}

function groupArchiveItemsByFamily(
  items: OpenDataArchiveItem[],
): OpenDataArchiveFamily[] {
  const groups = new Map<string, OpenDataArchiveFamily>();

  for (const item of items) {
    const existing = groups.get(item.dataset.familyId);
    if (existing) {
      existing.items.push(item);
      continue;
    }

    groups.set(item.dataset.familyId, {
      id: item.dataset.familyId,
      label: item.dataset.familyLabel,
      theme: item.theme,
      items: [item],
    });
  }

  return Array.from(groups.values());
}

function readOpenDataArchiveSelection(search: string): OpenDataArchiveSelection {
  if (typeof window === "undefined") {
    return { themeId: null, datasetId: null };
  }

  const params = new URLSearchParams(search);
  const requestedDatasetId =
    params.get("dataset") ??
    (window.location.hash === LEGACY_AIR_TRAFFIC_HASH
      ? AIR_TRAFFIC_DATASET_ID
      : null);
  const requestedThemeId = params.get("tema");
  const datasetMatch = archiveItems.find(
    (item) => item.dataset.id === requestedDatasetId,
  );

  if (datasetMatch) {
    return {
      themeId: datasetMatch.theme.id,
      datasetId: datasetMatch.dataset.id,
    };
  }

  const themeMatch = OPEN_DATA_THEME_LIBRARY.find(
    (theme) => theme.id === requestedThemeId,
  );
  return {
    themeId: themeMatch?.id ?? null,
    datasetId: null,
  };
}

function writeOpenDataArchiveSelection(
  themeId: string | null,
  datasetId: string | null,
) {
  if (typeof window === "undefined") return;

  const url = new URL(window.location.href);
  if (["#ricerca", LEGACY_AIR_TRAFFIC_HASH, "#ricarica-domestica", "#opendata-travel-information", "#opendata-airport-terminal-works", "#opendata-regional-transport-plan", "#municipal-traffic-plan", `#${DATASET_LIST_HEADING_ID}`, `#${WASTE_CALENDARS_ID}`, "#waste-collection-data", "#waste-territorial-comparison", "#waste-recycling-centre", `#${MAGGIORE_PERRI_ID}`].includes(url.hash)) {
    url.hash = "";
  }
  if (themeId) url.searchParams.set("tema", themeId);
  else url.searchParams.delete("tema");
  if (datasetId) url.searchParams.set("dataset", datasetId);
  else url.searchParams.delete("dataset");

  window.history.replaceState(
    window.history.state,
    "",
    `${url.pathname}${url.search}${url.hash}`,
  );
}

function MaggiorePerriEvidenceNotice() {
  useEffect(() => {
    const hash = `#${MAGGIORE_PERRI_ID}`;
    if (window.location.hash !== hash) return;
    // The lazy Open Data route can mount after native fragment navigation.
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash === hash) {
        document.getElementById(MAGGIORE_PERRI_ID)?.scrollIntoView?.({ block: "start" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const decisions = [
    { title: "Intervento principale", amount: "2.277,13 €", cup: "C89H17000060002", act: 2033, url: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292582?p_p_state=pop_up" },
    { title: "Lavori supplementari", amount: "4.402,07 €", cup: "C85E25000000004", act: 2032, url: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292580?p_p_state=pop_up" },
  ] as const;

  return (
    <section id={MAGGIORE_PERRI_ID} aria-labelledby="maggiore-perri-title" className="mb-8 border-t border-border scroll-mt-24 py-4 sm:py-5">
      <p className="text-xs font-semibold text-primary">Edilizia scolastica · Albo del Comune</p>
      <h2 id="maggiore-perri-title" className="title-block mt-1 text-foreground">Maggiore Perri: due acconti per incentivi tecnici</h2>
      <p className="mt-2 max-w-prose text-sm text-muted-foreground">
        Le determine dell’11 dicembre riguardano il personale tecnico. Non sono nuovi stati
        d’avanzamento dei lavori e non attestano una data di riapertura.
      </p>
      <details className="mt-2">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-primary">Importi e atti del Comune</summary>
        <dl className="mt-2 grid gap-3 text-sm sm:grid-cols-2">
          {decisions.map(({ title, amount, cup, act, url }) => (
            <div key={cup}>
              <dt className="font-semibold text-foreground">{title}</dt>
              <dd className="text-muted-foreground">
                <strong className="text-foreground">{amount}</strong> da liquidare · CUP {cup}
              </dd>
              <dd>
                <a className="inline-flex min-h-11 items-center gap-2 rounded-md font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary" href={url}>
                  Determina n. {act} <ExternalLink aria-hidden="true" size={16} />
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}

export function Opendata() {
  // Observe query-only navigation from the global search and browser history.
  const search = useSearch();
  const { themeId: selectedThemeId, datasetId: selectedDatasetId } =
    useMemo(() => readOpenDataArchiveSelection(search), [search]);
  const [statusOpen, setStatusOpen] = useState(false);
  const [keepAtlas, setKeepAtlas] = useState(false);
  const datasetOrigin = useRef<{
    themeId: string | null;
    datasetId: string;
    fromStatus: boolean;
    fromAtlas: boolean;
  } | null>(null);
  const [query, setQuery] = useState("");
  const [fileFormat, setFileFormat] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [debouncedCatalogSearch, setDebouncedCatalogSearch] = useState("");

  // The global shortcut is an explicit request for the complete research
  // catalogue. A local dataset filter may otherwise keep the target unmounted.
  useEffect(() => {
    function revealResearch() {
      if (window.location.hash === "#ricerca" && !window.location.search) {
        setQuery("");
        setFileFormat("");
      }
    }
    revealResearch();
    window.addEventListener("pushState", revealResearch);
    window.addEventListener("popstate", revealResearch);
    return () => {
      window.removeEventListener("pushState", revealResearch);
      window.removeEventListener("popstate", revealResearch);
    };
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setDebouncedCatalogSearch(catalogSearch.trim()),
      250,
    );
    return () => window.clearTimeout(timeout);
  }, [catalogSearch]);

  const selectedArchiveItem =
    archiveItems.find((item) => item.dataset.id === selectedDatasetId) ?? null;
  const selectedTheme = selectedThemeId
    ? OPEN_DATA_THEME_LIBRARY.find((theme) => theme.id === selectedThemeId) ??
      null
    : null;
  const themeItems = useMemo(
    () => selectedThemeId
      ? archiveItems.filter((item) => item.theme.id === selectedThemeId)
      : archiveItems,
    [selectedThemeId],
  );
  const visibleArchiveItems = useMemo(
    () => searchArchive(themeItems, query).filter(({ files }) =>
      !fileFormat || files.some((file) => file.format === fileFormat),
    ),
    [themeItems, query, fileFormat],
  );
  const searching = Boolean(normaliseSearch(query) || fileFormat);
  const resultsFirst = Boolean(selectedTheme) || searching;

  function clearSearch() {
    setQuery("");
    inputRef.current?.focus();
  }

  // A URL opened directly should not move focus. Only a user action sets a target.
  const nextFocus = useRef<string | null>(null);
  useEffect(() => {
    if (datasetOrigin.current?.datasetId !== selectedDatasetId) datasetOrigin.current = null;
    const target = nextFocus.current;
    if (!target) return;
    nextFocus.current = null;
    document.getElementById(target)?.focus();
  }, [selectedDatasetId, selectedThemeId]);

  const selectTheme = (themeId: string | null) => {
    if (themeId === selectedThemeId) return;
    nextFocus.current = themeId ? DATASET_LIST_HEADING_ID : THEME_LIBRARY_HEADING_ID;
    writeOpenDataArchiveSelection(themeId, null);
  };

  const selectDataset = (datasetId: string, fromStatus = false, fromAtlas = false) => {
    setKeepAtlas(fromAtlas);
    const item = archiveItems.find((entry) => entry.dataset.id === datasetId);
    if (!item) return;
    // Returning after a filtered lookup must restore its original scope,
    // including the cross-theme list. Shared links remain canonical.
    datasetOrigin.current = fromStatus || searching || fromAtlas
      ? { themeId: selectedThemeId, datasetId, fromStatus, fromAtlas }
      : null;
    if (fromStatus) setStatusOpen(true);
    nextFocus.current = DATASET_DETAIL_FOCUS_ID;
    writeOpenDataArchiveSelection(item.theme.id, item.dataset.id);
  };

  const closeDataset = () => {
    const origin = datasetOrigin.current;
    datasetOrigin.current = null;
    const returnTheme = origin ? origin.themeId : selectedThemeId;
    // A detail opened by global search can be outside the local result set.
    if (!origin) {
      setQuery("");
      setFileFormat("");
    }
    if (selectedDatasetId) {
      nextFocus.current = origin?.fromAtlas ? "atlas-more" : origin?.fromStatus
        ? statusDatasetButtonId(selectedDatasetId)
        : datasetButtonId(selectedDatasetId);
    }
    writeOpenDataArchiveSelection(returnTheme, null);
  };

  const isMobilityTheme = selectedTheme?.id === "mobility-connections";
  const isClimateTheme = selectedTheme?.id === "climate-territory";
  const showFuel = (!selectedTheme || isMobilityTheme) &&
    ["", "csv", "geojson"].includes(fileFormat.toLowerCase()) &&
    normaliseSearch(query).split(" ").every(word =>
      word !== "json" && "prezzi carburanti benzina gasolio diesel gpl distributori impianti lamezia terme mimit mobilita serie storiche csv geojson".includes(word)
    );

  const datasetList = (
    <CuratedDatasetList
      items={visibleArchiveItems}
      onOpenDataset={selectDataset}
      onResetTheme={() => selectTheme(null)}
      onClear={() => {
        setFileFormat("");
        clearSearch();
      }}
      fileFormat={fileFormat}
      searching={searching}
      showFuel={showFuel}
      total={themeItems.length + Number(!selectedTheme || isMobilityTheme)}
      selectedTheme={selectedTheme}
    />
  );

  return (
    <div className={selectedArchiveItem ? undefined : "civic-wrap od-page"}>

      {!selectedArchiveItem && (
      <>
        {selectedTheme && <h1>Open Data</h1>}
        {selectedTheme && !selectedArchiveItem && (
          <div className="od-links">
            <button
              id="opendata-back-to-topics"
              type="button"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              onClick={() => selectTheme(null)}
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
              Torna a tutti i temi
            </button>
            {isClimateTheme && (
              <a
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                href={`#${WASTE_CALENDARS_ID}`}
              >
                <ArrowDown aria-hidden="true" className="h-4 w-4 shrink-0" />
                Vai ai calendari rifiuti
              </a>
            )}
          </div>
        )}
        {!selectedThemeId && (
          <nav aria-label="Accesso ai dataset" className="od-links">
            <a
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              href={`#${DATASET_LIST_HEADING_ID}`}
            >
              <ArrowDown aria-hidden="true" className="h-4 w-4 shrink-0" />
              Vai ai dataset<span className="sr-only"> raccolti qui</span>
            </a>
            {!searching && <a href="#ricerca"><Download size={16} aria-hidden="true" />Pacchetti di ricerca</a>}
            <a
              id="opendata-official-catalog"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              href={PORTAL_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="sr-only">Cerca sul portale </span>Open Data del Comune
              <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            </a>
          </nav>
        )}
      </>
      )}

      {!selectedArchiveItem && !selectedTheme && (
        <ThemeFilters selectedThemeId={selectedThemeId} onSelectTheme={selectTheme} />
      )}
      {(!selectedArchiveItem && !selectedTheme || keepAtlas) && (
        <div hidden={!!selectedArchiveItem || !!selectedTheme}>
          <Suspense fallback={<div className="od-wait"><h1>Open Data</h1></div>}>
            <StatisticalAtlas catalog={atlasCatalog} open={(id) => selectDataset(id, false, true)} />
          </Suspense>
        </div>
      )}
      {selectedArchiveItem ? (
        <DatasetDetailView
          item={selectedArchiveItem}
          fileFormat={fileFormat}
          onBack={closeDataset}
          onOpenDataset={(id) => selectDataset(id)}
        />
      ) : (
        <>
          <div className="od-tools" role="search" aria-label="Dataset del portale">
            <div className="od-lookup civic-search">
              <Search size={21} aria-hidden="true" />
              <label htmlFor="od-query" className="sr-only">Cerca tra i dataset del portale</label>
              <input
                ref={inputRef}
                type="search"
                id="od-query"
                placeholder="Cerca un tema, un dato o una fonte"
                value={query}
                maxLength={140}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing) return;
                  if (event.key === "Escape" && query) {
                    event.preventDefault();
                    clearSearch();
                  }
                  if (event.key === "Enter") {
                    document.getElementById(DATASET_LIST_HEADING_ID)?.focus();
                  }
                }}
              />
              {query && (
                <button type="button" aria-label="Cancella ricerca" onClick={clearSearch}>
                  <X size={18} aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="od-formats civic-switch" role="group" aria-label="Formato di download">
              {["", ...downloadFormats].map((format) => (
                <button
                  key={format}
                  type="button"
                  aria-pressed={fileFormat === format}
                  onClick={() => setFileFormat(format)}
                >
                  {format || <>Tutti<span className="od-long"> i formati</span></>}
                </button>
              ))}
            </div>
          </div>


          <div className="od-browser" data-overview={!selectedTheme || undefined}>
            <div className="od-list">
              {datasetList}
              {isMobilityTheme && (
                <nav aria-label="Scorciatoie Mobilità" className="od-links">
                  {[
                    ["#opendata-travel-information", "Vai agli orari e avvisi di viaggio"],
                    ["#opendata-airport-terminal-works", "Vai alla scheda del nuovo terminal"],
                    ["#opendata-regional-transport-plan", "Vai al Piano regionale dei trasporti"],
                    ["#municipal-traffic-plan", "Vai al Piano urbano del traffico"],
                  ].map(([href, label]) => (
                    <a key={href} className="min-h-11" href={href}>
                      <ArrowDown aria-hidden="true" size={16} />
                      {label}
                    </a>
                  ))}
                </nav>
              )}
            </div>

            <OpenDataThemeLibrary
              filtersAbove={!selectedTheme}
              onOpenStatusDataset={(datasetId) => selectDataset(datasetId, true)}
              onSelectTheme={selectTheme}
              onStatusToggle={setStatusOpen}
              statusOpen={statusOpen}
              selectedThemeId={selectedThemeId}
            />
          </div>

          {!resultsFirst && (
            <Suspense fallback={<ListSkeleton label="Caricamento dei pacchetti di ricerca…" />}>
              <ResearchDownloads />
            </Suspense>
          )}

          {isMobilityTheme && (
            <Suspense fallback={null}>
              <MobilityTravelInformation />
              <DomesticChargingGrantNotice />
              <AirportTerminalWorks />
              <RegionalTransportPlan />
            </Suspense>
          )}

          {isMobilityTheme && (
            <section
              aria-labelledby="opendata-airport-tourism-project"
              className="mb-6 border-t border-border py-4 sm:py-5"
            >
              <p className="text-xs font-semibold text-primary">
                Progetto regionale · schema approvato
              </p>
              <h2 id="opendata-airport-tourism-project" className="title-block mt-1 text-foreground">
                Punto informazioni turistiche negli arrivi
              </h2>
              <p className="mt-2 max-w-prose text-sm leading-6 text-muted-foreground">
                Schema approvato dalla Regione Calabria con SACAL il{" "}
                <time dateTime={airportTourismDesk.decreeDate}>4 dicembre 2026</time>. Il
                decreto non conferma l’apertura o gli orari. Non è l’ufficio informazioni
                passeggeri di SACAL.
              </p>
              <a
                className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                href={airportTourismDesk.sourceUrl}
              >
                Leggi il decreto regionale n. {airportTourismDesk.decreeNumber}
                <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
              </a>
            </section>
          )}

          {isMobilityTheme && (
            <section
              aria-labelledby="opendata-rail-reference"
              className="mb-8 border-t border-border py-4 sm:py-5"
            >
              <p className="text-xs font-semibold text-primary">
                Fonte esterna
              </p>
              <h2
                id="opendata-rail-reference"
                className="title-block mt-1 text-foreground"
              >
                Frequentazione delle stazioni ferroviarie
              </h2>
              <p className="mt-1 max-w-prose text-sm text-muted-foreground">
                Viaggiatori medi al giorno nel 2025 a Lamezia Terme Centrale, Nicastro e
                Sambiase. Stime per fasce, non conteggi puntuali.
              </p>
              <a
                className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                href="https://www.rfi.it/it/stazioni/pagine-stazioni/le-nostre-stazioni-classificazione-numeri-e-performance-che-le-identificano/i-dati-di-frequentazione-delle-stazioni.html"
                target="_blank"
                rel="noopener noreferrer"
              >
                Consulta fonte e mappa RFI
                <ExternalLink aria-hidden="true" className="h-4 w-4" />
              </a>
            </section>
          )}
          {isMobilityTheme && (
            <Suspense fallback={null}><RegionalRailSample /></Suspense>
          )}

          {isClimateTheme && (
            <div
              id={WASTE_CALENDARS_ID}
              tabIndex={-1}
              className="scroll-mt-24 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Suspense fallback={null}><WasteSourceReferences /></Suspense>
            </div>
          )}

          {selectedTheme?.id === "population-society" && (
            <>
              {isCurrent(MAGGIORE_PERRI_VALIDITY) && <MaggiorePerriEvidenceNotice />}
              <Suspense fallback={null}><NurserySourceReferences /></Suspense>
            </>
          )}

          <div className="od-related">
            <span>Altri dati sulla spesa del Comune</span>
            <Link className="od-inline-link" href="/contratti">
              Registro dei contratti <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <Link className="od-inline-link" href="/pnrr">
              Progetti PNRR <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <MunicipalCatalog
            debouncedSearch={debouncedCatalogSearch}
            onSearch={setCatalogSearch}
            search={catalogSearch}
          />

          <OpenDataCatalogOverview />
        </>
      )}
    </div>
  );
}

function CuratedDatasetList({
  showFuel,
  items,
  onOpenDataset,
  onResetTheme,
  selectedTheme,
  searching,
  fileFormat,
  onClear,
  total,
}: {
  items: OpenDataArchiveItem[];
  onOpenDataset: (datasetId: string) => void;
  onResetTheme: () => void;
  selectedTheme: OpenDataThemeCategory | null;
  searching: boolean;
  fileFormat: string;
  onClear: () => void;
  total: number;
  showFuel: boolean;
}) {
  const families = groupArchiveItemsByFamily(items);
  return (
    <section className="od-library" aria-labelledby={DATASET_LIST_HEADING_ID}>
      <div className="od-list-heading">
        <h2 id={DATASET_LIST_HEADING_ID} tabIndex={-1}>
          {selectedTheme?.id === "mobility-connections"
            ? "Dati sulla mobilità" : "Dati disponibili"}
        </h2>
        <span aria-live="polite" aria-atomic="true">
          {selectedTheme && selectedTheme.id !== "mobility-connections"
            ? `${selectedTheme.shortLabel} · `
            : ""}
          {searching ? `${items.length + Number(showFuel)} su ${total}` : `${total} dataset`}
        </span>
      </div>
          {showFuel && (
            <Link href="/opendata/carburanti" className="od-fuel">
              <strong>Carburanti</strong>
              <span>Prezzi per distributore · Serie storiche e mappa</span>
              <ChevronRight className="od-arrow" size={18} aria-hidden="true" />
            </Link>
          )}
      {items.length === 0 && !showFuel && (
        <div className="od-empty">
          <p>
            {searching
              ? "Nessun dataset trovato. Prova a cambiare tema, formato o termine di ricerca."
              : "Nessun dataset pubblicato in questo tema."}
          </p>
          {searching && <button type="button" onClick={onClear}>{fileFormat ? "Azzera ricerca e formato" : "Cancella il testo"}</button>}
          {selectedTheme && (
            <button type="button" onClick={onResetTheme}>
              {searching ? "Cerca in tutti i temi" : "Mostra i dataset disponibili"}
            </button>
          )}
        </div>
      )}
      {families.map((family) => (
        <section
          aria-labelledby={`opendata-family-${family.id}`}
          className="od-family"
          key={family.id}
        >
          <h3 id={`opendata-family-${family.id}`} className="sr-only">
            <span>{family.theme.shortLabel}</span> · {family.label}
          </h3>
          <ul role="list">
            {family.items.map((item) => (
              <DatasetRow
                key={item.dataset.id}
                item={item}
                fileFormat={fileFormat}
                onOpen={onOpenDataset}
              />
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}

function datasetPeriod(dataset: OpenDataThemeDataset) {
  if (dataset.id === "lamezia-demographic-trend") return d7bSnapshotPeriodLabel;
  if (dataset.id === "lamezia-foreign-residents-age-sex") {
    const date = formatPublicTimeField(strEvidence.source.referenceDate, "d MMM yyyy");
    const municipal = LAMEZIA_OPEN_DATA_SERIES_BY_ID.get(dataset.id)?.latest_observation_label;
    return `ISTAT ${date} · Comune ${municipal ?? "—"}`;
  }
  const status = LAMEZIA_OPEN_DATA_SERIES_BY_ID.get(dataset.id);
  if (status?.latest_observation) return `Ultimo dato: ${status.latest_observation_label}`;
  if (status) return "Anno non indicato dalla fonte";
  const coverage = dataset.temporalCoverage;
  if (coverage?.from && coverage.to) return `Periodo: ${coverage.label}`;
  if (coverage) return coverage.label;
  return dataset.geographicCoverage;
}

function DatasetRow({
  item: { dataset, theme, files },
  fileFormat,
  onOpen,
}: {
  item: OpenDataArchiveItem;
  fileFormat: string;
  onOpen: (datasetId: string) => void;
}) {
  const metadataId = `${datasetButtonId(dataset.id)}-metadata`;
  const source = OPEN_DATA_SOURCE_REGISTRY.find((entry) => entry.id === dataset.sourceId);
  const title = datasetTitle(dataset.label);
  const period = datasetPeriod(dataset);

  return (
    <li className="od-entry" data-theme-id={theme.id}>
      <button
        aria-describedby={`od-visual-${dataset.id} ${metadataId}`}
        aria-label={`Apri scheda dataset ${dataset.label}`}
        id={datasetButtonId(dataset.id)}
        className="od-row"
        onClick={() => onOpen(dataset.id)}
        type="button"
      >
        <span className="od-name">
          <strong>{title} <ChevronRight className="od-arrow" size={16} aria-hidden="true" /></strong>
        </span>
        <DatasetVisual id={dataset.id} />
        <span id={metadataId} className="od-meta">
          <span className="sr-only">{source?.label ?? dataset.sourceLabel}</span>
          <span className="od-period">
            {period !== dataset.geographicCoverage && <CalendarDays size={14} aria-hidden="true" />}
            {period}
          </span>
          {files[0]?.scope && <span>{files[0].scope}</span>}
        </span>
      </button>
      <div className="od-files">
        <span className="od-provider" aria-hidden="true">{source?.label ?? dataset.sourceLabel}</span>
        {files.filter((file) => !fileFormat || file.format === fileFormat).map((file) => (
          <a
            key={file.url}
            className="od-file"
            href={file.url}
            download={file.downloadName}
            aria-label={`Scarica ${file.format} · ${title}`}
            aria-describedby={metadataId}
          >
            <Download size={16} aria-hidden="true" />
            {file.format}
          </a>
        ))}
      </div>
    </li>
  );
}

// In copertina bastano luogo, periodo e fonte: per questi il catalogo è più lungo del necessario.
const COVERS: Record<string, { place?: string; when?: string; source?: string }> = {
  "ibmdr-donazione-midollo-2025": { place: "Calabria e Italia" },
  "istat-census-sections-lamezia-2023": { when: "2021 e 2023" },
  "beni-confiscati-lamezia-documentati": { when: "Registro in corso", source: "ANBSC e fonti pubbliche" },
  "lamezia-pnrr-projects": { when: "2021–2026", source: "Comune e OpenCUP" },
  "lamezia-foreign-residents-age-sex": { source: "Comune e ISTAT" },
  "lamezia-families-children": { source: "Comune, Open Data" },
};
const coverPeriod = (dataset: OpenDataThemeDataset) =>
  COVERS[dataset.id]?.when ?? datasetPeriod(dataset).replace(/^Periodo: /, "").replace(" (estratto ISTAT)", "");
const NEARBY = 4;

function nearbyDatasets({ dataset, theme }: OpenDataArchiveItem): NearbyDataset[] {
  const others = archiveItems.filter((item) => item.dataset.id !== dataset.id);
  const close = others.filter((item) => item.theme.id === theme.id);
  const rest = others.filter((item) => item.theme.id !== theme.id);
  const items = [...close, ...rest].map(({ dataset: next }) => ({
    id: next.id, title: datasetTitle(next.label), detail: coverPeriod(next),
  }));
  return theme.id === "mobility-connections"
    ? [{ id: "carburanti", title: "Carburanti", detail: "Prezzi per distributore", href: "/opendata/carburanti" }, ...items].slice(0, NEARBY)
    : items.slice(0, NEARBY);
}

function DatasetDetailView({
  item,
  fileFormat,
  onBack,
  onOpenDataset,
}: {
  item: OpenDataArchiveItem;
  fileFormat: string;
  onBack: () => void;
  onOpenDataset: (datasetId: string) => void;
}) {
  const { dataset, theme, files } = item;
  const source = OPEN_DATA_SOURCE_REGISTRY.find((entry) => entry.id === dataset.sourceId);
  const cover = COVERS[dataset.id];
  const View = DATASET_VIEWS[dataset.id];

  function shareUrl() {
    const url = new URL("opendata/", new URL(import.meta.env.BASE_URL, window.location.origin));
    url.searchParams.set("tema", theme.id);
    url.searchParams.set("dataset", dataset.id);
    return url.href;
  }

  return (
    <section
      aria-label={`Scheda dataset: ${dataset.label}`}
      className="ds"
      data-dataset={dataset.id}
      id={DATASET_DETAIL_FOCUS_ID}
      tabIndex={-1}
    >
      <SheetBar onBack={onBack} shareUrl={shareUrl} />
      <SheetCover
        id={dataset.id}
        title={datasetTitle(dataset.label)}
        place={cover?.place ?? "Lamezia Terme"}
        facts={[coverPeriod(dataset), dataset.id !== "lamezia-foreign-residents-age-sex" && (cover?.source ?? source?.label.replace(/^Fonte: /, "") ?? dataset.sourceLabel)]}
        files={files}
        format={fileFormat}
        scope={files[0]?.scope}
        showScope={dataset.id === "lamezia-demographic-trend" || dataset.id === "lamezia-foreign-residents-age-sex"}
      />
      <div className="civic-wrap ds-body">
        <Suspense fallback={<ListSkeleton label="Caricamento dataset…" />}>
          {View && <View />}
        </Suspense>
        <Nearby items={nearbyDatasets(item)} onOpen={onOpenDataset} />
      </div>
    </section>
  );
}

function MunicipalCatalog({
  debouncedSearch,
  onSearch,
  search,
}: {
  debouncedSearch: string;
  onSearch: (value: string) => void;
  search: string;
}) {
  const [activated, setActivated] = useState(false);
  return (
    <details className="od-municipal">
      <summary
        className="cursor-pointer py-4 font-semibold text-foreground"
        onClick={() => setActivated(true)}
      >
        Catalogo completo del Comune
      </summary>
      {activated && (
        <MunicipalCatalogResults
          debouncedSearch={debouncedSearch}
          onSearch={onSearch}
          search={search}
        />
      )}
    </details>
  );
}

function MunicipalCatalogResults({
  debouncedSearch,
  onSearch,
  search,
}: {
  debouncedSearch: string;
  onSearch: (value: string) => void;
  search: string;
}) {
  const filters = useMemo(
    () => (debouncedSearch ? { search: debouncedSearch } : {}),
    [debouncedSearch],
  );
  const { data: catalogResponse, isLoading, isError } = useListOpendataDatasets(filters);
  const datasets = Array.isArray(catalogResponse) ? catalogResponse : [];
  const catalogUnavailable = isError || (!isLoading && !Array.isArray(catalogResponse));
  const hasNoCatalog = catalogUnavailable && datasets.length === 0;
  // Do not remove the field mid-edit if a filtered request fails.
  const showSearch = !hasNoCatalog || search.length > 0 || debouncedSearch.length > 0;
  const { data: feedStatus } = useGetOpendataFeedStatus();
  const lastSync = formatPublicTimeField(feedStatus?.lastUpdatedAt, "dd MMM yyyy, HH:mm");
  return (
      <div className="pb-5">
        <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>
            {lastSync !== "—" ? (
              <>
                Ultima sincronizzazione nota:{" "}
                <strong className="font-semibold text-foreground">{lastSync}</strong>
                {feedStatus?.itemsTotal ? ` · ${feedStatus.itemsTotal} dataset` : ""}
              </>
            ) : "Data dell’ultima sincronizzazione non disponibile."}
          </span>
          <a
            className="inline-flex min-h-11 items-center gap-1.5 self-start rounded-md font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            href={feedStatus?.url || PORTAL_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Landmark className="h-4 w-4" />
            Portale comunale
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {showSearch && (
          <label className="civic-search mt-4">
            <Search aria-hidden="true" />
            <span className="sr-only">Cerca nel catalogo comunale</span>
            <Input
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Cerca nel catalogo"
              type="search"
              value={search}
            />
          </label>
        )}

        {catalogUnavailable && (
          <p role="status" className="mt-4 border-t border-border py-4 text-sm text-muted-foreground">
            {datasets.length > 0
              ? "Il catalogo non si è aggiornato. Vedi gli ultimi risultati disponibili."
              : "Il catalogo non è consultabile da questa pagina. Puoi cercare i dataset sul portale comunale."}
          </p>
        )}

        {isLoading ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton className="h-20 rounded-lg" key={index} />
            ))}
          </div>
        ) : datasets.length > 0 ? (
          <div
            className="mt-4 divide-y divide-border"
            data-tour="opendata-catalog"
          >
            {datasets.map((dataset) => (
              <CatalogDatasetLink dataset={dataset} key={dataset.id} />
            ))}
          </div>
        ) : !catalogUnavailable ? (
          <p className="mt-4 border-t border-border py-4 text-sm text-muted-foreground">
            {debouncedSearch ? "Nessun dataset corrisponde alla ricerca." : "Il catalogo non ha restituito dataset."}
          </p>
        ) : null}

        {!hasNoCatalog && (
          <details className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
            <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-foreground">
              API e riuso dei dati
            </summary>
            <div className="od-links">
              <a
                href={apiUrl("/api/opendata/catalog.jsonld")}
                rel="noopener noreferrer"
                target="_blank"
              >
                <FileJson className="h-4 w-4" />
                DCAT-AP_IT
              </a>
              <a
                href={apiUrl("/api/3/action/package_search")}
                rel="noopener noreferrer"
                target="_blank"
              >
                <Braces className="h-4 w-4" />
                API CKAN
              </a>
              <Link href="/sviluppatori">
                <Code2 className="h-4 w-4" />
                Sviluppatori
              </Link>
            </div>
          </details>
        )}
      </div>
  );
}

function CatalogDatasetLink({ dataset }: { dataset: OpendataDataset }) {
  return (
    <Link
      className="block min-h-11 py-3 transition-colors hover:bg-primary/5"
      data-tour="opendata-preview"
      href={`/opendata/${dataset.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-semibold text-foreground">
            {dataset.title}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {dataset.category || dataset.theme || "Dataset comunale"}
            {dataset.metadataModified
              ? ` · ${formatPublicTimeField(dataset.metadataModified)}`
              : ""}
          </p>
        </div>
        <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      </div>
    </Link>
  );
}
