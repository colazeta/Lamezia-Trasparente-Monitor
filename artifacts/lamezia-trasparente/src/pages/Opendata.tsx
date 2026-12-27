
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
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
  Link2,
  Search,
  X,
} from "lucide-react";

import {
  OpenDataCatalogOverview,
  OpenDataThemeLibrary,
  ThemeFilters,
  OpenDataTopicMark,
  statusDatasetButtonId,
} from "@/components/opendata/OpenDataThemeLibrary";
import { DatasetVisual } from "@/components/opendata/DatasetVisual";
import "./opendata.css";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import airportTourismDesk from "@/data/lameziaAirportTourismDesk.json";
import { LAMEZIA_OPEN_DATA_SERIES_BY_ID } from "@/data/lameziaOpenDataSeriesStatus";
import {
  getOpenDataDownloads,
  getOpenDataPrimaryDownload,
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

const research = () => import("@/components/opendata/ResearchDownloads");
const ResearchDownloads = lazy(async () => ({ default: (await research()).ResearchDownloads }));
const ResearchPreview = lazy(async () => ({ default: (await research()).ResearchPreview }));

const GenericDatasetDetail = lazy(async () => ({
  default: (await import("@/components/opendata/GenericDatasetDetail")).GenericDatasetDetail,
}));

const TouristStaysDatasetCard = lazy(async () => ({
  default: (await import("@/components/opendata/TouristStaysDatasetCard")).TouristStaysDatasetCard,
}));

const MobilityTravelInformation = lazy(async () => ({
  default: (await import("@/components/opendata/MobilityTravelInformation")).MobilityTravelInformation,
}));

const AirportTerminalWorks = lazy(async () => ({
  default: (await import("@/components/opendata/AirportTerminalWorks")).AirportTerminalWorks,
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

const AirTrafficDatasetCard = lazy(async () => ({
  default: (await import("@/components/opendata/AirTrafficDatasetCard"))
    .AirTrafficDatasetCard,
}));
const BoneMarrowDonationDatasetCard = lazy(async () => ({
  default: (await import("@/components/opendata/BoneMarrowDonationDatasetCard")).BoneMarrowDonationDatasetCard,
}));
const ClimateTerritoryDatasetCard = lazy(async () => ({
  default: (await import("@/components/opendata/ClimateTerritoryDatasetCard"))
    .ClimateTerritoryDatasetCard,
}));
const DemographicTrendDatasetCard = lazy(async () => ({
  default: (await import("@/components/opendata/DemographicTrendDatasetCard"))
    .DemographicTrendDatasetCard,
}));
const FamiliesChildrenDatasetCard = lazy(async () => ({
  default: (await import("@/components/opendata/FamiliesChildrenDatasetCard"))
    .FamiliesChildrenDatasetCard,
}));
// Source metadata and limitations are rendered by the dedicated dataset card.
const HouseholdCompositionDatasetCard = lazy(async () => ({
  default: (
    await import("@/components/opendata/HouseholdCompositionDatasetCard")
  ).HouseholdCompositionDatasetCard,
}));
const ForeignResidentsDatasetCard = lazy(async () => ({
  default: (await import("@/components/opendata/ForeignResidentsDatasetCard"))
    .ForeignResidentsDatasetCard,
}));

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
const atlasCatalog = archiveItems.map(({dataset}) => ({id: dataset.id, label: dataset.label.replace(/ [·-] Lamezia Terme$/, "")}));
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
  if (["#ricerca", LEGACY_AIR_TRAFFIC_HASH, "#ricarica-domestica", "#opendata-travel-information", "#opendata-airport-terminal-works", `#${DATASET_LIST_HEADING_ID}`, `#${WASTE_CALENDARS_ID}`, `#${MAGGIORE_PERRI_ID}`].includes(url.hash)) {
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
    <section id={MAGGIORE_PERRI_ID} aria-labelledby="maggiore-perri-title" className="mb-8 scroll-mt-24 rounded-xl border border-card-border bg-card p-4 sm:p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">Edilizia scolastica · Albo del Comune</p>
      <h2 id="maggiore-perri-title" className="mt-1 font-display text-lg font-bold text-foreground">Maggiore Perri: due acconti per incentivi tecnici</h2>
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
    <div className="civic-wrap od-page">

      {selectedArchiveItem ? <h1 className="sr-only">Open Data</h1> : (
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
          <Suspense fallback={<h1>Open Data</h1>}>
            <StatisticalAtlas catalog={atlasCatalog} open={(id) => selectDataset(id, false, true)} />
          </Suspense>
        </div>
      )}
      {selectedArchiveItem ? (
        <DatasetDetailView
          item={selectedArchiveItem}
          fileFormat={fileFormat}
          onBack={closeDataset}
        />
      ) : (
        <>
          <div className="od-tools" role="search" aria-label="Dataset del portale">
            <div className="od-lookup">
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
            <div className="od-formats" role="group" aria-label="Formato di download">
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


          <div className="od-browser">
            {resultsFirst && (
              <div className="od-list">
                {datasetList}
                {isMobilityTheme && (
                  <nav aria-label="Scorciatoie Mobilità" className="od-links">
                    {[
                      ["#opendata-travel-information", "Vai agli orari e avvisi di viaggio"],
                      ["#opendata-airport-terminal-works", "Vai alla scheda del nuovo terminal"],
                    ].map(([href, label]) => (
                      <a key={href} className="min-h-11" href={href}>
                        <ArrowDown aria-hidden="true" size={16} />
                        {label}
                      </a>
                    ))}
                  </nav>
                )}
              </div>
            )}

            <OpenDataThemeLibrary
              filtersAbove={!selectedTheme}
              onOpenStatusDataset={(datasetId) => selectDataset(datasetId, true)}
              onSelectTheme={selectTheme}
              onStatusToggle={setStatusOpen}
              statusOpen={statusOpen}
              selectedThemeId={selectedThemeId}
            />

            {!resultsFirst && <div className="od-list">{datasetList}</div>}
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
            </Suspense>
          )}

          {isMobilityTheme && (
            <section
              aria-labelledby="opendata-airport-tourism-project"
              className="mb-6 rounded-xl border border-card-border bg-card p-4 sm:p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Progetto regionale · schema approvato
              </p>
              <h2 id="opendata-airport-tourism-project" className="mt-1 font-display text-lg font-bold text-foreground">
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
              className="mb-8 rounded-xl border border-card-border bg-card p-4 sm:p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Fonte esterna
              </p>
              <h2
                id="opendata-rail-reference"
                className="mt-1 font-display text-lg font-bold text-foreground"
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
            <Link href="/opendata/carburanti" className="my-4 flex min-h-14 items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 text-foreground hover:border-primary">
              <span>
                <strong className="block font-display text-xl">Carburanti</strong>
                <span className="text-sm text-muted-foreground">Prezzi per distributore · Serie storiche e mappa</span>
              </span>
              <span aria-hidden="true" className="text-xl text-primary">→</span>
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
  const title = dataset.label.replace(/ [·-] Lamezia Terme$/, "").replace(/ ed eta$/, " ed età");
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
        <OpenDataTopicMark themeId={theme.id} />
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

function DatasetDetailView({
  item,
  fileFormat,
  onBack,
}: {
  item: OpenDataArchiveItem;
  fileFormat: string;
  onBack: () => void;
}) {
  const isAirport = item.dataset.detailKind === "air-traffic-monthly";
  const ownDownload =
    isAirport ||
    item.dataset.detailKind === "families-children" ||
    (item.dataset.detailKind === "household-composition-2023" && (!fileFormat || fileFormat === "JSON")) ||
    item.dataset.detailKind === "foreign-residents-age-sex";
  const primaryDownload = ownDownload
    ? null
    : item.files.find((file) => file.format === fileFormat) ??
      getOpenDataPrimaryDownload(item.dataset);

  return (
    <section
      aria-label={`Scheda dataset: ${item.dataset.label}`}
      className="od-detail scroll-mt-24 space-y-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      id={DATASET_DETAIL_FOCUS_ID}
      tabIndex={-1}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Button className="min-h-11" onClick={onBack} type="button" variant="ghost">
          <ArrowLeft className="h-4 w-4" />
          Torna ai dataset
        </Button>
        {item.files.filter((file) => file !== primaryDownload && file.url !== primaryDownload?.url
          && ["XLSX", "ZIP"].includes(file.format)).map((file) => (
          <a key={file.format} className="od-inline-link" href={file.url} download={file.downloadName}>
            <Download size={16} aria-hidden="true" />{file.format === "ZIP" ? "ZIP ricerca" : "Excel"}
          </a>
        ))}
        <DatasetShareLink item={item} key={item.dataset.id} />
      </div>

      {!isAirport ? (
        <header className="border-b border-border pb-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              {!item.dataset.detailKind && (
                <h2
                  className="font-display text-2xl font-bold text-foreground"
                  id="opendata-dataset-detail-title"
                >
                  {item.dataset.label}
                </h2>
              )}
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span>{item.dataset.sourceLabel}</span>
                <span>{datasetPeriod(item.dataset)}</span>
                {primaryDownload?.scope && <span>{primaryDownload.scope}</span>}
              </div>
              {item.dataset.id === "lamezia-pnrr-projects" && (
                <Link href="/pnrr" className="od-inline-link">
                  Esplora i progetti e le spese PNRR <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              )}
            </div>

            {primaryDownload ? (
              <Button asChild className="min-h-11 w-full shrink-0 md:w-auto" size="lg">
                <a
                  download={primaryDownload.downloadName}
                  href={primaryDownload.url}
                >
                  <Download className="h-4 w-4" />
                  Scarica dati <span aria-hidden="true">· {primaryDownload.format}</span>
                </a>
              </Button>
            ) : null}
          </div>
        </header>
      ) : null}

      {item.files.some(({ format }) => format === "ZIP") && (
        <Suspense fallback={null}>
          <ResearchPreview key={item.dataset.id} id={item.dataset.id} />
        </Suspense>
      )}
      <Suspense
        fallback={
          <ListSkeleton label="Caricamento dataset…" />
        }
      >
        {item.dataset.detailKind === "climate-daily" ? (
          <ClimateTerritoryDatasetCard />
        ) : item.dataset.detailKind === "tourist-stays-2025" ? (
          <TouristStaysDatasetCard />
        ) : isAirport ? (
          <AirTrafficDatasetCard />
        ) : item.dataset.detailKind === "demographic-trend" ? (
          <DemographicTrendDatasetCard />
        ) : item.dataset.detailKind === "foreign-residents-age-sex" ? (
          <ForeignResidentsDatasetCard />
        ) : item.dataset.detailKind === "families-children" ? (
          <FamiliesChildrenDatasetCard />
        ) : item.dataset.detailKind === "bone-marrow-donation" ? (
          <BoneMarrowDonationDatasetCard />
        ) : item.dataset.detailKind === "household-composition-2023" ? (
          <HouseholdCompositionDatasetCard title={item.dataset.label} />
        ) : (
          <GenericDatasetDetail dataset={item.dataset} />
        )}
      </Suspense>
      {!isAirport && item.dataset.detailKind && (
        <details className="border-t border-border text-sm text-muted-foreground">
          <summary className="cursor-pointer py-3 font-semibold text-foreground">Descrizione del dataset</summary>
          <p className="max-w-prose leading-6">{item.dataset.description}</p>
        </details>
      )}
    </section>
  );
}

function DatasetShareLink({ item }: { item: OpenDataArchiveItem }) {
  const [copied, setCopied] = useState(false);
  const [manualLink, setManualLink] = useState<string | null>(null);

  async function copyLink() {
    const appBase = new URL(import.meta.env.BASE_URL, window.location.origin);
    const url = new URL("opendata/", appBase);
    url.searchParams.set("tema", item.theme.id);
    url.searchParams.set("dataset", item.dataset.id);
    const shareUrl = url.href;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setManualLink(null);
      setCopied(true);
    } catch {
      setCopied(false);
      setManualLink(shareUrl);
    }
  }

  return (
    <>
      <Button
        className="min-h-11"
        id="opendata-copy-dataset-link"
        onClick={copyLink}
        type="button"
        variant="outline"
      >
        <Link2 aria-hidden="true" className="h-4 w-4" />
        Copia link
      </Button>
      <div className={copied || manualLink ? "w-full" : "sr-only"}>
        <p className="text-sm text-muted-foreground" role="status">
          {copied ? "Link copiato." : manualLink ? "Copia il link dalla casella qui sotto." : ""}
        </p>
        {manualLink ? (
          <Input
            aria-label="Link alla scheda Open Data"
            className="mt-1 h-11 max-w-lg"
            onFocus={(event) => event.currentTarget.select()}
            readOnly
            value={manualLink}
          />
        ) : null}
      </div>
    </>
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
          <label className="relative mt-4 block">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <span className="sr-only">Cerca nel catalogo comunale</span>
            <Input
              className="h-11 bg-background pl-9"
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Cerca nel catalogo"
              type="search"
              value={search}
            />
          </label>
        )}

        {catalogUnavailable && (
          <p role="status" className="mt-4 rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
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
          <p className="mt-4 rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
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
