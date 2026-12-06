import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import {
  useGetOpendataFeedStatus,
  useListOpendataDatasets,
  type OpendataDataset,
} from "@workspace/api-client-react";
import {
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
  Search,
} from "lucide-react";

import { GenericDatasetDetail } from "@/components/opendata/GenericDatasetDetail";
import { OpenDataThemeLibrary } from "@/components/opendata/OpenDataThemeLibrary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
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
const LEGACY_AIR_TRAFFIC_HASH = "#trasporto-aereo-lamezia";
const DATASET_DETAIL_FOCUS_ID = "opendata-dataset-navigation";
const WASTE_ISPRA_SOURCE =
  "https://www.catasto-rifiuti.isprambiente.it/index.php?aa=2024&nomecom=Lamezia+Terme&nomeprov=Catanzaro&nomereg=Calabria&pg=detComune&providb=079&regid=18079160&regidb=18";
const WASTE_OPERATOR_REPORT =
  "https://www.lameziamultiservizi.it/wp-content/uploads/Relazione-sulla-gestione-2025-.pdf#page=12";
const datasetButtonId = (id: string) => `opendata-open-${id}`;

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

function readOpenDataArchiveSelection(): OpenDataArchiveSelection {
  if (typeof window === "undefined") {
    return { themeId: null, datasetId: null };
  }

  const params = new URLSearchParams(window.location.search);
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
  if (url.hash === LEGACY_AIR_TRAFFIC_HASH) url.hash = "";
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
  const [initialSelection] = useState(readOpenDataArchiveSelection);
  const [selectedThemeId, setSelectedThemeId] = useState<string | null>(
    initialSelection.themeId,
  );
  const [selectedDatasetId, setSelectedDatasetId] = useState<string | null>(
    initialSelection.datasetId,
  );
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
    const target = nextFocus.current;
    if (!target) return;
    nextFocus.current = null;
    document.getElementById(target)?.focus();
  }, [selectedDatasetId]);

  const selectTheme = (themeId: string | null) => {
    setSelectedThemeId(themeId);
    setSelectedDatasetId(null);
    writeOpenDataArchiveSelection(themeId, null);
  };

  const selectDataset = (datasetId: string) => {
    const item = archiveItems.find((entry) => entry.dataset.id === datasetId);
    if (!item) return;
    nextFocus.current = DATASET_DETAIL_FOCUS_ID;
    setSelectedThemeId(item.theme.id);
    setSelectedDatasetId(item.dataset.id);
    writeOpenDataArchiveSelection(item.theme.id, item.dataset.id);
  };

  const closeDataset = () => {
    if (selectedDatasetId) nextFocus.current = datasetButtonId(selectedDatasetId);
    setSelectedDatasetId(null);
    writeOpenDataArchiveSelection(selectedThemeId, null);
  };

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
      </header>

      {selectedArchiveItem ? (
        <DatasetDetailView item={selectedArchiveItem} onBack={closeDataset} />
      ) : (
        <>
          <OpenDataThemeLibrary
            onSelectTheme={selectTheme}
            selectedThemeId={selectedThemeId}
          />

          {selectedTheme?.id === "mobility-connections" && (
            <section
              aria-labelledby="opendata-travel-information"
              className="mb-6 rounded-xl border border-card-border bg-card p-4 sm:p-5"
            >
              <h2
                id="opendata-travel-information"
                className="font-display text-lg font-bold text-foreground"
              >
                Orari e avvisi di viaggio
              </h2>
              <h3 className="mt-3 text-sm font-bold text-foreground">
                Autobus urbani e navetta aeroportuale
              </h3>
              <p className="mt-1 max-w-prose text-sm text-muted-foreground">
                Per la navetta aeroporto–stazione e le coincidenze con gli autobus
                urbani, verifica gli orari e gli avvisi di Lamezia Multiservizi,
                soprattutto nei festivi. I dati regionali consultati non coprono
                tutte le linee urbane e non bastano per calcolare le coincidenze.
              </p>
              <a
                className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                href="https://www.lameziamultiservizi.it/trasporti/orari-e-linee/"
              >
                Consulta gli orari del gestore
                <ExternalLink aria-hidden="true" className="h-4 w-4" />
              </a>
              <div className="mt-3 border-t border-card-border pt-3">
                <h3 className="text-sm font-bold text-foreground">
                  Treni e bus sostitutivi
                </h3>
                <p className="mt-1 max-w-prose text-sm text-muted-foreground">
                  Per le variazioni programmate dei treni e gli eventuali bus
                  sostitutivi, consulta gli avvisi ufficiali prima di partire.
                </p>
                <a
                  className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  href="https://www.trenitalia.com/it/informazioni/lavori-programmati.html?region-lp=calabria"
                >
                  Avvisi Trenitalia per la Calabria
                  <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                </a>
              </div>
            </section>
          )}

          <CuratedDatasetList
            items={visibleArchiveItems}
            onOpenDataset={selectDataset}
            onResetTheme={() => selectTheme(null)}
            selectedTheme={selectedTheme}
          />

          {selectedTheme?.id === "mobility-connections" && (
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

          {selectedTheme?.id === "climate-territory" && (
            <section
              aria-labelledby="opendata-waste-sources"
              className="mb-8 rounded-xl border border-card-border bg-card p-4 sm:p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Fonti esterne
              </p>
              <h2
                id="opendata-waste-sources"
                className="mt-1 font-display text-lg font-bold text-foreground"
              >
                Rifiuti e raccolta differenziata
              </h2>
              <p className="mt-1 max-w-prose text-sm text-muted-foreground">
                ISPRA pubblica la serie comunale. Lamezia Multiservizi riporta
                separatamente i dati del gestore per il 2025. Non usare il dato
                del gestore per prolungare la serie ISPRA: i criteri di calcolo
                non sono documentati come equivalenti.
              </p>
              <ul className="mt-2">
                <li>
                  <a
                    className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    href={WASTE_ISPRA_SOURCE}
                  >
                    Serie comunale nel Catasto ISPRA
                    <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                  </a>
                </li>
                <li>
                  <a
                    className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    href={WASTE_OPERATOR_REPORT}
                  >
                    Relazione Multiservizi 2025 (PDF)
                    <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                  </a>
                </li>
              </ul>
            </section>
          )}

          <MunicipalCatalog
            debouncedSearch={debouncedCatalogSearch}
            onSearch={setCatalogSearch}
            search={catalogSearch}
          />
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
        <h2 className="font-display text-lg font-bold text-foreground">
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
    <section aria-labelledby="opendata-datasets-title" className="mb-8">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2
            className="font-display text-xl font-bold text-foreground"
            id="opendata-datasets-title"
          >
            Famiglie di dataset
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Una famiglia raccoglie dataset collegati senza confondere fonte,
            perimetro o periodo di riferimento.
          </p>
        </div>
        <span className="shrink-0 text-sm text-muted-foreground">
          {selectedTheme?.shortLabel ?? "Tutti"} · {families.length} famiglie ·{" "}
          {items.length} dataset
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
      <Button onClick={onBack} type="button" variant="ghost">
        <ArrowLeft className="h-4 w-4" />
        Torna ai dataset
      </Button>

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
  const { data: catalogResponse, isLoading } = useListOpendataDatasets(filters);
  const datasets = Array.isArray(catalogResponse) ? catalogResponse : [];
  const { data: feedStatus } = useGetOpendataFeedStatus();
  return (
    <details className="rounded-xl border border-border bg-muted/15">
      <summary className="cursor-pointer list-none px-4 py-3 font-semibold text-foreground marker:hidden">
        Catalogo completo del Comune
      </summary>
      <div className="border-t border-border p-4">
        <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>
            Ultima sincronizzazione:{" "}
            <strong className="font-semibold text-foreground">
              {formatPublicTimeField(
                feedStatus?.lastUpdatedAt,
                "dd MMM yyyy, HH:mm",
              )}
            </strong>
            {feedStatus?.itemsTotal ? ` · ${feedStatus.itemsTotal} dataset` : ""}
          </span>
          <a
            className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
            href={feedStatus?.url || PORTAL_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Landmark className="h-4 w-4" />
            Portale comunale
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <label className="relative mt-4 block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <span className="sr-only">Cerca nel catalogo comunale</span>
          <Input
            className="h-10 bg-background pl-9"
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Cerca nel catalogo"
            type="search"
            value={search}
          />
        </label>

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
        ) : (
          <p className="mt-4 rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
            Nessun dataset corrisponde alla ricerca.
          </p>
        )}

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
