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
  Braces,
  ChevronRight,
  Code2,
  Database,
  Download,
  ExternalLink,
  FileJson,
  FileSpreadsheet,
  Landmark,
  Link2,
  Search,
} from "lucide-react";

import {
  OpenDataCatalogOverview,
  OpenDataThemeLibrary,
  statusDatasetButtonId,
} from "@/components/opendata/OpenDataThemeLibrary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import airportTourismDesk from "@/data/lameziaAirportTourismDesk.json";
import { LAMEZIA_OPEN_DATA_SERIES_BY_ID } from "@/data/lameziaOpenDataSeriesStatus";
import { getOpenDataPrimaryDownload } from "@/data/openDataPrimaryDownload";
import {
  OPEN_DATA_THEME_LIBRARY,
  type OpenDataThemeCategory,
  type OpenDataThemeDataset,
} from "@/data/opendataThemeCategories";
import { apiUrl } from "@/lib/apiBaseUrl";
import { formatPublicTimeField } from "@/lib/time";

const PORTAL_URL = "https://opendata.comune.lamezia-terme.cz.it";
const AIR_TRAFFIC_DATASET_ID = "lamezia-air-traffic-monthly";
const REGIONAL_RAIL_SAMPLE_URL = "https://www.regione.calabria.it/wp-content/uploads/2025/10/Relazione-annuale-del-Trasporto-Pubblico-Locale-anno-2023.pdf#page=70";
// Three published station-level facts from table 11; this is not the RFI series.
const REGIONAL_RAIL_SAMPLE = [
  ["Lamezia Terme Centrale", "2.053"],
  ["Lamezia Terme Nicastro", "445"],
  ["Lamezia Terme Sambiase", "80,4"],
] as const;
const LEGACY_AIR_TRAFFIC_HASH = "#trasporto-aereo-lamezia";
const DATASET_DETAIL_FOCUS_ID = "opendata-dataset-navigation";
const DATASET_LIST_HEADING_ID = "opendata-datasets-title";
const THEME_LIBRARY_HEADING_ID = "opendata-theme-library-title";
const datasetButtonId = (id: string) => `opendata-open-${id}`;

const GenericDatasetDetail = lazy(async () => ({
  default: (await import("@/components/opendata/GenericDatasetDetail")).GenericDatasetDetail,
}));

const TouristStaysDatasetCard = lazy(async () => ({
  default: (await import("@/components/opendata/TouristStaysDatasetCard")).TouristStaysDatasetCard,
}));

const MobilityTravelInformation = lazy(async () => ({
  default: (await import("@/components/opendata/MobilityTravelInformation")).MobilityTravelInformation,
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
    theme.datasets.map((dataset) => ({ theme, dataset })),
  );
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
  const archiveItems = getArchiveItems();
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
  if ([LEGACY_AIR_TRAFFIC_HASH, "#ricarica-domestica", "#opendata-travel-information"].includes(url.hash)) {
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

export function Opendata() {
  // Observe query-only navigation from the global search and browser history.
  const search = useSearch();
  const { themeId: selectedThemeId, datasetId: selectedDatasetId } =
    useMemo(() => readOpenDataArchiveSelection(search), [search]);
  const [statusOpen, setStatusOpen] = useState(false);
  const statusOrigin = useRef<{ themeId: string | null; datasetId: string } | null>(null);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [debouncedCatalogSearch, setDebouncedCatalogSearch] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setDebouncedCatalogSearch(catalogSearch.trim()),
      250,
    );
    return () => window.clearTimeout(timeout);
  }, [catalogSearch]);

  const archiveItems = useMemo(getArchiveItems, []);
  const selectedArchiveItem =
    archiveItems.find((item) => item.dataset.id === selectedDatasetId) ?? null;
  const selectedTheme = selectedThemeId
    ? OPEN_DATA_THEME_LIBRARY.find((theme) => theme.id === selectedThemeId) ??
      null
    : null;
  const visibleArchiveItems = selectedThemeId
    ? archiveItems.filter((item) => item.theme.id === selectedThemeId)
    : archiveItems;

  // A URL opened directly should not move focus. Only a user action sets a target.
  const nextFocus = useRef<string | null>(null);
  useEffect(() => {
    if (statusOrigin.current?.datasetId !== selectedDatasetId) statusOrigin.current = null;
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

  const selectDataset = (datasetId: string, fromStatus = false) => {
    const item = archiveItems.find((entry) => entry.dataset.id === datasetId);
    if (!item) return;
    statusOrigin.current = fromStatus ? { themeId: selectedThemeId, datasetId } : null;
    if (fromStatus) setStatusOpen(true);
    nextFocus.current = DATASET_DETAIL_FOCUS_ID;
    writeOpenDataArchiveSelection(item.theme.id, item.dataset.id);
  };

  const closeDataset = () => {
    const origin = statusOrigin.current;
    statusOrigin.current = null;
    const returnTheme = origin ? origin.themeId : selectedThemeId;
    if (selectedDatasetId) {
      nextFocus.current = origin
        ? statusDatasetButtonId(selectedDatasetId)
        : datasetButtonId(selectedDatasetId);
    }
    writeOpenDataArchiveSelection(returnTheme, null);
  };

  const isMobilityTheme = selectedTheme?.id === "mobility-connections";
  const datasetList = (
    <CuratedDatasetList
      items={visibleArchiveItems}
      onOpenDataset={selectDataset}
      onResetTheme={() => selectTheme(null)}
      selectedTheme={selectedTheme}
    />
  );

  return (
    <main className="container mx-auto max-w-6xl px-4 py-8 md:py-10">
      <header className="mb-6">
        <span className="eyebrow text-primary">
          <Database className="h-3.5 w-3.5" />
          Dati pubblici
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">
          Open Data
        </h1>
        <p className="mt-2 max-w-2xl text-base text-muted-foreground md:text-lg">
          Dataset riusabili organizzati per tema e famiglia, con fonti,
          aggiornamenti e copertura documentati.
        </p>
        {selectedTheme && !selectedArchiveItem && (
          <button
            id="opendata-back-to-topics"
            type="button"
            className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onClick={() => selectTheme(null)}
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
            Torna a tutti i temi
          </button>
        )}
        {!selectedThemeId && (
          <a
            id="opendata-official-catalog"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            href={PORTAL_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            Cerca sul portale Open Data del Comune
            <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          </a>
        )}
      </header>

      {selectedArchiveItem ? (
        <DatasetDetailView item={selectedArchiveItem} onBack={closeDataset} />
      ) : (
        <>
          {selectedTheme && datasetList}

          {isMobilityTheme && (
            <a
              className="mb-4 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              href="#opendata-travel-information"
            >
              <ArrowDown aria-hidden="true" className="h-4 w-4 shrink-0" />
              Vai agli orari e avvisi di viaggio
            </a>
          )}

          <OpenDataThemeLibrary
            onOpenStatusDataset={(datasetId) => selectDataset(datasetId, true)}
            onSelectTheme={selectTheme}
            onStatusToggle={setStatusOpen}
            statusOpen={statusOpen}
            selectedThemeId={selectedThemeId}
          />

          {!selectedTheme && datasetList}

          {isMobilityTheme && (
            <Suspense fallback={null}>
              <MobilityTravelInformation />
              <DomesticChargingGrantNotice />
            </Suspense>
          )}

          {isMobilityTheme && (
            <section
              aria-labelledby="opendata-airport-terminal-works"
              className="mb-6 rounded-xl border border-card-border bg-card p-4 sm:p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Lavori aeroportuali · contratto
              </p>
              <h2 id="opendata-airport-terminal-works" className="mt-1 font-display text-lg font-bold text-foreground">
                Aeroporto di Lamezia: aerostazione e impianti
              </h2>
              <p className="mt-2 max-w-prose text-sm leading-6 text-muted-foreground">
                Il <time dateTime="2026-12-03">3 dicembre 2026</time> SACAL ha pubblicato
                l’esito della procedura per aerostazione, sicurezza, digitalizzazione
                e impianti (CIS Volare L1, L2 e L6, CIG BA106C088B).
                L’importo del contratto è <strong className="text-foreground">60.878.340,87 €</strong>,
                esclusi IVA ed eventuali oneri di legge. Non è un importo già pagato.
              </p>
              <p className="mt-2 max-w-prose text-sm leading-6 text-muted-foreground">
                La consegna dei lavori non è verificata. Questi documenti non confermano
                l’avvio del cantiere né una data di apertura. Accessi e parcheggi sono un appalto separato.
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4">
                <a
                  className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  href="https://portaleappalti.sacal.it/PortaleAppalti/it/ppgare_esiti_lista.wp?actionPath=%2FExtStr2%2Fdo%2FFrontEnd%2FEsiti%2Fview.action&amp;codice=G02116&amp;currentFrame=7"
                >
                  Esito sul portale SACAL
                  <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                </a>
                <a
                  className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  href="https://sacal.it/wp-content/uploads/2026/11/Contratto_CISVOLARE_Interventi_L1_L2_L6_.pdf#page=7"
                >
                  Importo nel contratto (PDF)
                  <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                </a>
              </div>
            </section>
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
                Il <time dateTime={airportTourismDesk.decreeDate}>4 dicembre 2026</time> la Regione Calabria
                ha approvato un nuovo schema con SACAL: prevede l’uso gratuito di un locale
                negli arrivi per un punto turistico gestito dalla Regione. Il decreto non
                conferma l’apertura o gli orari. Non è l’ufficio informazioni passeggeri di SACAL.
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
                La mappa RFI permette di consultare le fasce di frequentazione
                del 2025 per Lamezia Terme Centrale, Nicastro e Sambiase.
                Sono stime dei viaggiatori medi al giorno, non conteggi puntuali.
                I dati sono consultabili alla fonte e non sono ripubblicati qui.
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
            <section
              aria-labelledby="opendata-regional-rail-sample"
              className="mb-8 rounded-xl border border-card-border bg-card p-4 sm:p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Dati storici · novembre 2023
              </p>
              <h2
                id="opendata-regional-rail-sample"
                className="mt-1 font-display text-lg font-bold text-foreground"
              >
                Salite e discese dai treni regionali
              </h2>
              <p className="mt-1 max-w-prose text-sm text-muted-foreground">
                Media giornaliera di salite e discese in cinque giorni feriali di una settimana
                di novembre 2023, sui soli treni regionali di competenza della Calabria.
              </p>
              <dl className="mt-3 grid gap-2 sm:grid-cols-3">
                {REGIONAL_RAIL_SAMPLE.map(([station, movements]) => (
                  <div key={station} className="flex items-baseline justify-between gap-3 rounded-lg bg-muted/50 px-3 py-2 sm:block">
                    <dt className="text-sm text-muted-foreground">{station}</dt>
                    <dd className="text-lg font-semibold tabular-nums text-foreground">{movements}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 max-w-prose text-sm text-muted-foreground">
                Sono movimenti, non persone distinte. Il campione non misura il traffico attuale
                e non è direttamente confrontabile con le fasce RFI 2025.
              </p>
              <a
                className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                href={REGIONAL_RAIL_SAMPLE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Regione Calabria: leggi la tabella 11
                <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
              </a>
            </section>
          )}

          {selectedTheme?.id === "climate-territory" && (
            <Suspense fallback={null}><WasteSourceReferences /></Suspense>
          )}

          {selectedTheme?.id === "population-society" && (
            <Suspense fallback={null}><NurserySourceReferences /></Suspense>
          )}

          <MunicipalCatalog
            debouncedSearch={debouncedCatalogSearch}
            onSearch={setCatalogSearch}
            search={catalogSearch}
          />

          <OpenDataCatalogOverview />
        </>
      )}
    </main>
  );
}

function CuratedDatasetList({
  items,
  onOpenDataset,
  onResetTheme,
  selectedTheme,
}: {
  items: OpenDataArchiveItem[];
  onOpenDataset: (datasetId: string) => void;
  onResetTheme: () => void;
  selectedTheme: OpenDataThemeCategory | null;
}) {
  if (items.length === 0) {
    return (
      <section className="mb-8 rounded-xl border border-dashed border-border bg-muted/20 p-5">
        <h2 className="font-display text-lg font-bold text-foreground" id={DATASET_LIST_HEADING_ID} tabIndex={-1}>
          Nessun dataset pubblicato in questo tema
        </h2>
        <Button className="mt-3" onClick={onResetTheme} variant="outline">
          Mostra i dataset disponibili
        </Button>
      </section>
    );
  }

  const families = groupArchiveItemsByFamily(items);

  return (
    <section aria-labelledby={DATASET_LIST_HEADING_ID} className="mb-8">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2
            className="font-display text-xl font-bold text-foreground"
            id={DATASET_LIST_HEADING_ID}
            tabIndex={-1}
          >
            {selectedTheme?.id === "mobility-connections"
              ? "Dati sulla mobilità"
              : "Famiglie di dataset"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {selectedTheme
              ? `Dataset disponibili: ${selectedTheme.shortLabel}.`
              : "Una famiglia raccoglie dataset collegati per tema."}
          </p>
        </div>
        <span className="shrink-0 text-sm text-muted-foreground">
          {selectedTheme ? `${items.length} dataset` : `${families.length} famiglie · ${items.length} dataset`}
        </span>
      </div>

      <div className="space-y-3">
        {families.map((family) => (
          <section
            aria-labelledby={`opendata-family-${family.id}`}
            className="overflow-hidden rounded-xl border border-card-border bg-card"
            key={family.id}
          >
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/20 px-4 py-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  {family.theme.shortLabel}
                </p>
                <h3
                  className="font-display text-base font-bold text-foreground sm:text-lg"
                  id={`opendata-family-${family.id}`}
                >
                  {family.label}
                </h3>
              </div>
              <Badge variant="outline" className="shadow-none">
                {family.items.length}{" "}
                {family.items.length === 1 ? "dataset" : "dataset"}
              </Badge>
            </header>

            <ul className="divide-y divide-border" role="list">
              {family.items.map((item) => {
                const status = LAMEZIA_OPEN_DATA_SERIES_BY_ID.get(
                  item.dataset.id,
                );
                return (
                  <li key={item.dataset.id}>
                    <button
                      aria-label={`Apri scheda dataset ${item.dataset.label}`}
                      id={datasetButtonId(item.dataset.id)}
                      className="group grid w-full gap-3 p-4 text-left transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset sm:grid-cols-[1fr_auto] sm:items-center"
                      onClick={() => onOpenDataset(item.dataset.id)}
                      type="button"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <FileSpreadsheet className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <h4 className="font-display text-base font-bold text-foreground sm:text-lg">
                            {item.dataset.label}
                          </h4>
                          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                            <span>{item.dataset.subtheme}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.dataset.sourceLabel}</span>
                            {status ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>
                                  Ultimo dato: {status.latest_observation_label}
                                </span>
                              </>
                            ) : null}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground sm:w-auto">
                        Apri
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

function DatasetDetailView({
  item,
  onBack,
}: {
  item: OpenDataArchiveItem;
  onBack: () => void;
}) {
  const status = LAMEZIA_OPEN_DATA_SERIES_BY_ID.get(item.dataset.id);
  const isAirport = item.dataset.detailKind === "air-traffic-monthly";
  const primaryDownload = isAirport
    ? null
    : getOpenDataPrimaryDownload(item.dataset);

  return (
    <section
      aria-label={`Scheda dataset: ${item.dataset.label}`}
      className="scroll-mt-24 space-y-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      id={DATASET_DETAIL_FOCUS_ID}
      tabIndex={-1}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Button className="min-h-11" onClick={onBack} type="button" variant="ghost">
          <ArrowLeft className="h-4 w-4" />
          Torna ai dataset
        </Button>
        <DatasetShareLink item={item} key={item.dataset.id} />
      </div>

      {!isAirport ? (
        <header className="border-b border-border pb-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                {item.theme.shortLabel} / {item.dataset.familyLabel}
              </p>
              <h2
                className="mt-1 font-display text-2xl font-bold text-foreground"
                id="opendata-dataset-detail-title"
              >
                {item.dataset.label}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                {item.dataset.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span>{item.dataset.sourceLabel}</span>
                {status ? (
                  <span>Ultimo dato: {status.latest_observation_label}</span>
                ) : null}
                <span>{item.dataset.updateCadence}</span>
              </div>
            </div>

            {primaryDownload ? (
              <Button asChild className="w-full shrink-0 md:w-auto" size="lg">
                <a
                  download={primaryDownload.downloadName}
                  href={primaryDownload.url}
                >
                  <Download className="h-4 w-4" />
                  Scarica dati
                </a>
              </Button>
            ) : null}
          </div>
        </header>
      ) : null}

      <Suspense
        fallback={
          <div
            className="flex min-h-64 items-center justify-center rounded-xl border border-border bg-card p-6 text-sm font-semibold text-muted-foreground"
            role="status"
          >
            Caricamento dataset…
          </div>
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
        ) : item.dataset.detailKind === "household-composition-2023" ? (
          <HouseholdCompositionDatasetCard />
        ) : (
          <GenericDatasetDetail dataset={item.dataset} />
        )}
      </Suspense>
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
    <details className="rounded-xl border border-border bg-muted/15">
      <summary className="cursor-pointer list-none px-4 py-3 font-semibold text-foreground marker:hidden">
        Catalogo completo del Comune
      </summary>
      <div className="border-t border-border p-4">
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
            className="mt-4 grid gap-2 sm:grid-cols-2"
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
            <summary className="cursor-pointer font-semibold text-foreground">
              API e riuso dei dati
            </summary>
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={apiUrl("/api/opendata/catalog.jsonld")}
                rel="noopener noreferrer"
                target="_blank"
              >
                <Button size="sm" variant="outline">
                  <FileJson className="h-4 w-4" />
                  DCAT-AP_IT
                </Button>
              </a>
              <a
                href={apiUrl("/api/3/action/package_search")}
                rel="noopener noreferrer"
                target="_blank"
              >
                <Button size="sm" variant="outline">
                  <Braces className="h-4 w-4" />
                  API CKAN
                </Button>
              </a>
              <Link href="/sviluppatori">
                <Button size="sm" variant="outline">
                  <Code2 className="h-4 w-4" />
                  Sviluppatori
                </Button>
              </Link>
            </div>
          </details>
        )}
      </div>
    </details>
  );
}

function CatalogDatasetLink({ dataset }: { dataset: OpendataDataset }) {
  return (
    <Link
      className="group rounded-lg border border-border bg-background p-3 transition-colors hover:border-primary/40 hover:bg-primary/5"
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
