import { returnCache, type AtlasJourney } from "@/lib/spatial/atlasJourney";
import { Link } from "wouter";
import { storiesInZone } from "@/lib/calendarZones";
import { calendarPath } from "@/lib/civicCalendar";
import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import { symbolPosition, symbolRadius } from "@/lib/spatial/atlasSymbols";
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  TileLayer,
  useMap,
} from "react-leaflet";
import { type LatLngBoundsExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  AlertTriangle,
  Download,
  ArrowLeft,
  ArrowUpRight,
  ChartColumn,
  ChevronDown,
  ChevronRight,
  FlaskConical,
  History,
  CarFront,
  House,
  MapPinned,
  Table2,
  Trees,
  Vote,
  Info,
  ExternalLink,
  Layers,
} from "lucide-react";
import { AtlasSearch, locality } from "@/components/atlas/AtlasSearch";
import {
  CensusUnitContext,
  useUnitWords,
} from "@/components/atlas/censusUnit";
import {
  censusZones,
  zoneOfFeature,
  zonePrefix,
  type CensusUnit,
} from "@/lib/spatial/censusZones";
import { etichetteZone, zonaCitta, zoneDiLocalita } from "@/lib/zoneCitta";
import {
  CivicControls,
  CivicMarkers,
  CivicProfile,
  CivicSection,
  civicBounds,
  uniqueCivicStreet,
  useCivicLayer,
} from "@/components/atlas/CivicMapLayer";
import {
  MobilityControls,
  MobilityKeyNote,
  MobilityLines,
  MobilityPoints,
  useMobilityLayers,
} from "@/components/atlas/MobilityLayers";
import { ZoneProfile, type Zone } from "@/components/atlas/ZoneProfile";
import { AreaDetail } from "@/components/atlas/AreaDetail";
import {
  AtlasHeading,
  AtlasNavigation,
  AtlasToolbar,
  AtlasReset,
  AtlasTableLink,
  useAtlasShell,
} from "@/components/atlas/AtlasShell";
import { AtlasContext, atlasPadding } from "@/components/atlas/AtlasContext";
import {
  AtlasIndicatorMenu,
  AtlasPicker,
} from "@/components/atlas/AtlasIndicatorMenu";
import { MunicipalSoil } from "@/components/atlas/MunicipalSoil";
import {
  atlasColors,
  atlasFill,
  atlasScale,
  readAtlasView,
  atlasViewHref,
  type AtlasCamera,
} from "@/lib/spatial/atlasView";
import { MunicipalHistory } from "@/components/atlas/MunicipalHistory";
import { CensusSectionsDataView } from "@/components/atlas/CensusSectionsDataView";
import {
  ConfiscatedAssetsAtlasLayer,
  getConfiscatedAssetsCoverageLabel,
  useConfiscatedAssetsAtlasLayer,
} from "@/components/atlas/ConfiscatedAssetsAtlasLayer";
import {
  MunicipalBoundaryAtlasLayer,
  useMunicipalBoundaryAtlasLayer,
} from "@/components/atlas/MunicipalBoundaryAtlasLayer";
import {
  atlasBasePath,
  ATLANTE_EXPECTED_GEOJSON_PATH,
  ATLANTE_EXPECTED_METADATA_PATH,
  ATLANTE_EXPECTED_INDICATOR_DICTIONARY_PATH,
  buildAtlanteCsv,
  buildAtlanteDistribution,
  type AtlanteFeature,
  type AtlanteFeatureCollection,
  type AtlanteGeometry,
  type AtlanteIndicatorDefinition,
  type AtlanteLayerMetadata,
  type AtlanteLoadedLayer,
  type AtlantePosition,
  formatAtlanteValue,
  getAvailableIndicators,
  getSectionId,
  getSectionPublicLabel,
  loadAtlanteLayer,
  readIndicatorValue,
} from "@/data/atlanteTerritoriale";
import {
  getActiveAtlasSpatialLayers,
  parseAtlasNavigation,
} from "@/lib/spatial";

const NO_BASEMAP_ID = "none";
const BASEMAP_PROVIDERS = [
  {
    id: "openstreetmap-standard",
    label: "Strade",
    description: "OpenStreetMap",
    urlTemplate: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>',
    opacity: 0.2,
    maxZoom: 18,
  },
  {
    id: "esri-world-imagery",
    label: "Aerea",
    description: "Immagini satellitari",
    urlTemplate:
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution:
      "Tiles © Esri - Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community",
    opacity: 0.28,
    maxZoom: 18,
  },
] as const;

const MAP_CANVAS_COLOR = atlasColors.canvas;
const MAP_SELECTED_STROKE = atlasColors.selected;
const MAP_SECTION_STROKE = atlasColors.sectionEdge;

type BasemapId =
  | (typeof BASEMAP_PROVIDERS)[number]["id"]
  | typeof NO_BASEMAP_ID;

type GeographicBounds = {
  minLng: number;
  minLat: number;
  maxLng: number;
  maxLat: number;
};

type SectionLayer = {
  feature?: AtlanteFeature;
  getTooltip?: () => unknown;
  setTooltipContent?: (content: string) => unknown;
  bindTooltip?: (
    content: string,
    options?: { direction?: "auto"; sticky?: boolean },
  ) => unknown;
  getElement?: () => Element | null;
  on: (...args: unknown[]) => unknown;
};

type LoadState =
  | { status: "loading"; layer: null; message: null }
  | { status: "ready"; layer: AtlanteLoadedLayer; message: null }
  | { status: "error"; layer: null; message: string };

function jumpToAtlasPart(id: string) {
  const part = document.getElementById(id);
  if (!part) return;
  if (part instanceof HTMLDetailsElement) part.open = true;
  const target = part.querySelector<HTMLElement>(":scope > summary") ?? part;
  if (target === part) target.tabIndex = -1;
  target.focus({ preventScroll: true });
  part.scrollIntoView?.({ block: "start" });
}

const censusCache = returnCache<AtlanteLoadedLayer>();
function returningLayer(): LoadState {
  const layer = censusCache.read();
  return layer
    ? { status: "ready", layer, message: null }
    : { status: "loading", layer: null, message: null };
}

export function AtlanteTerritoriale({
  pilot = false,
}: { pilot?: boolean } = {}) {
  const navigationState = useMemo(
    () =>
      parseAtlasNavigation(
        typeof window === "undefined" ? "" : window.location.search,
      ),
    [],
  );
  const [initial] = useState(() =>
    readAtlasView(typeof window === "undefined" ? "" : window.location.search),
  );
  const activeAtlasLayers = useMemo(() => getActiveAtlasSpatialLayers(), []);
  const [visibleLayerIds, setVisibleLayerIds] = useState<string[]>(
    () => initial.layers,
  );
  const [loadState, setLoadState] = useState<LoadState>(returningLayer);
  const [selectedIndicatorId, setSelectedIndicatorId] = useState<string | null>(
    initial.indicator,
  );
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    initial.section,
  );

  const [selectedBasemapId, setSelectedBasemapId] = useState<BasemapId>(
    BASEMAP_PROVIDERS.find((x) => x.id === initial.basemap)?.id ??
      NO_BASEMAP_ID,
  );
  const [isDetailOpen, setDetailOpen] = useState(initial.detailOpen);
  const showCensusSections = visibleLayerIds.includes("census-sections");
  const focusConfiscatedAssetId =
    navigationState.entity?.entityType === "confiscated_asset"
      ? navigationState.entity.entityId
      : null;

  useEffect(() => {
    if (loadState.status !== "loading") return;
    let cancelled = false;
    censusCache.clear();
    loadAtlanteLayer()
      .then((layer) => {
        if (!cancelled) {
          if (layer.dataStatus === "official") censusCache.save(layer);
          setLoadState({ status: "ready", layer, message: null });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadState({
            status: "error",
            layer: null,
            message:
              "Non è stato possibile caricare il livello territoriale. Riprovare più tardi.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [loadState.status]);

  const layer = loadState.status === "ready" ? loadState.layer : null;
  const collection = layer?.collection ?? null;
  const [unit, setUnit] = useState<CensusUnit>(initial.unit);
  const sections = collection?.features ?? [];
  const zones = useMemo(
    () =>
      collection && layer?.dataStatus === "official"
        ? censusZones(collection.features)
        : [],
    [collection, layer?.dataStatus],
  );
  const byZone = unit === "zone" && zones.length > 0;
  const features = byZone ? zones : sections;
  const metadata = layer?.metadata ?? null;
  const availableIndicators = useMemo(
    () => (collection ? getAvailableIndicators(collection) : []),
    [collection],
  );
  const activeIndicator =
    availableIndicators.find(
      (indicator) => indicator.id === selectedIndicatorId,
    ) ??
    availableIndicators[0] ??
    null;

  useEffect(() => {
    if (!selectedIndicatorId && activeIndicator) {
      setSelectedIndicatorId(activeIndicator.id);
    }
  }, [activeIndicator, selectedIndicatorId]);

  const values = useMemo(
    () =>
      activeIndicator
        ? features.map((feature) =>
            readIndicatorValue(feature, activeIndicator),
          )
        : [],
    [activeIndicator, features],
  );
  const summary = useMemo(() => buildAtlanteDistribution(values), [values]);
  const bounds = useMemo(
    () => (collection ? computeBounds(collection) : null),
    [collection],
  );
  const selectedFeature = selectedSectionId
    ? (features.find(
        (feature) => getSectionId(feature) === selectedSectionId,
      ) ?? null)
    : null;
  const [focusRequest, setFocusRequest] = useState<AtlanteFeature | null>(null);
  const chooseUnit = (next: CensusUnit) => {
    setUnit(next);
    setSelectedSectionId(null);
    setDetailOpen(false);
  };
  const selectSection = (sectionId: string) => {
    setSelectedSectionId(sectionId);
    setDetailOpen(true);
  };
  const setLayerVisibility = (layerId: string, visible: boolean) => {
    if (
      !activeAtlasLayers.some(
        (layerDefinition) => layerDefinition.id === layerId,
      )
    ) {
      return;
    }

    setVisibleLayerIds((currentLayerIds) => {
      if (visible) {
        return currentLayerIds.includes(layerId)
          ? currentLayerIds
          : [...currentLayerIds, layerId];
      }
      return currentLayerIds.filter(
        (currentLayerId) => currentLayerId !== layerId,
      );
    });
  };

  return (
    <CensusUnitContext.Provider value={byZone ? "zone" : "sezioni"}>
    <div className="atlas-explorer text-foreground">
      <h1 className="sr-only">Atlante territoriale</h1>
      <div>
        {loadState.status === "loading" ? (
          <LoadingState />
        ) : loadState.status === "error" ? (
          <ErrorState message={loadState.message} />
        ) : !layer || !metadata || features.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-3">
            {layer.dataStatus === "demo" ? <DemoNotice /> : null}

            <MapExplorer
              pilot={pilot}
              initial={initial}
              focusRequest={focusRequest}
              activeAtlasLayers={activeAtlasLayers}
              activeIndicator={activeIndicator}
              availableIndicators={availableIndicators}
              bounds={bounds}
              dataStatus={layer.dataStatus}
              features={features}
              sections={sections}
              unit={byZone ? "zone" : "sezioni"}
              onUnitChange={zones.length ? chooseUnit : undefined}
              focusConfiscatedAssetId={focusConfiscatedAssetId}
              isDetailOpen={isDetailOpen}
              metadata={metadata}
              onClearSection={() => setSelectedSectionId(null)}
              onCloseDetail={() => setDetailOpen(false)}
              onIndicatorSelect={setSelectedIndicatorId}
              onLayerVisibilityChange={setLayerVisibility}
              onOpenDetail={() => setDetailOpen(true)}
              onSectionSelect={selectSection}
              selectedBasemapId={selectedBasemapId}
              selectedFeature={selectedFeature}
              selectedSectionId={selectedSectionId}
              setSelectedBasemapId={setSelectedBasemapId}
              summary={summary}
              visibleLayerIds={visibleLayerIds}
            />

            {showCensusSections && activeIndicator ? (
              <div className="atlas-library mx-auto max-w-6xl space-y-4 px-3">
                <nav aria-label="Percorsi territoriali" className="atlas-jumps">
                  <button
                    type="button"
                    onClick={() => jumpToAtlasPart("atlante-mappa")}
                  >
                    <ArrowLeft size={17} /> Torna alla mappa
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToAtlasPart("atlante-dati-censuari")}
                  >
                    Tabella
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToAtlasPart("storia-comunale")}
                  >
                    Censimenti
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToAtlasPart("consumo-suolo")}
                  >
                    Consumo di suolo
                  </button>
                </nav>
                <CensusSectionsDataView
                  activeIndicator={activeIndicator}
                  availableIndicators={availableIndicators}
                  features={features}
                  onIndicatorSelect={setSelectedIndicatorId}
                  onSectionSelect={(id) => {
                    selectSection(id);
                    const requested = features.find(
                      (f) => getSectionId(f) === id,
                    );
                    setFocusRequest(requested ? { ...requested } : null);
                    jumpToAtlasPart("atlante-mappa");
                  }}
                />
                <CoverageStrip
                  dataStatus={layer.dataStatus}
                  metadata={metadata}
                  summary={summary}
                />
                {layer.dataStatus === "official" && (
                  <div id="atlante-download" className="atlas-downloads">
                    <button
                      className="underline underline-offset-4"
                      type="button"
                      onClick={() =>
                        saveAtlasFile(
                          buildAtlanteCsv(
                            sections,
                            availableIndicators,
                            metadata,
                          ),
                          "text/csv",
                          "indicatori-sezioni-lamezia.csv",
                        )
                      }
                    >
                      Scarica {availableIndicators.length} indicatori · CSV
                    </button>
                    <a
                      className="underline underline-offset-4"
                      download
                      href={ATLANTE_EXPECTED_GEOJSON_PATH}
                    >
                      Sezioni · GeoJSON
                    </a>
                    <a
                      className="underline underline-offset-4"
                      download
                      href={ATLANTE_EXPECTED_METADATA_PATH}
                    >
                      Metadati
                    </a>
                    <button
                      className="underline underline-offset-4"
                      type="button"
                      onClick={() =>
                        saveAtlasFile(
                          JSON.stringify(
                            {
                              source: metadata.sourceDataset,
                              licence: metadata.licence,
                              sourcePages: metadata.sourcePages,
                              notes: metadata.knownLimits,
                              indicators: availableIndicators.map((def) => {
                                const stats = buildAtlanteDistribution(
                                  sections.map((feature) =>
                                    readIndicatorValue(feature, def),
                                  ),
                                );
                                return {
                                  ...def,
                                  period: def.period ?? "2023",
                                  sourceKeys: def.sourceKeys.filter(
                                    (k) => k !== "popolazione_demo",
                                  ),
                                  available: stats.availableCount,
                                  zero: stats.zeroCount,
                                  missing: stats.missingCount,
                                };
                              }),
                            },
                            null,
                            2,
                          ),
                          "application/json",
                          "dizionario-atlante-lamezia.json",
                        )
                      }
                    >
                      Dizionario completo · JSON
                    </button>
                    <a
                      className="underline underline-offset-4"
                      download
                      href={ATLANTE_EXPECTED_INDICATOR_DICTIONARY_PATH}
                    >
                      Dizionario dei 15 indicatori di base
                    </a>
                  </div>
                )}
                <SourceAndLimits metadata={metadata} summary={summary} />
              </div>
            ) : null}
          </div>
        )}
        <div className="mx-auto my-4 max-w-6xl space-y-4 px-3">
          <Link className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-5 hover:bg-muted" href="/atlante-territoriale?tema=territorio">
            <span>
              <strong className="block font-display text-xl">Come cambia Lamezia</strong>
              <span className="text-sm text-muted-foreground">Dalla costa agli oliveti · Nove percorsi tra mappe e dati</span>
            </span>
            <ArrowUpRight aria-hidden className="shrink-0" />
          </Link>
          <MunicipalHistory />
          <MunicipalSoil />
          <button
            type="button"
            className="atlas-back"
            onClick={() => jumpToAtlasPart("atlante-mappa")}
          >
            <ArrowLeft size={16} />
            Torna alla mappa
          </button>
          <nav
            aria-label="Documenti e dati del territorio"
            className="flex flex-wrap items-center gap-x-4 py-2 text-sm font-medium text-primary [&_a]:inline-flex [&_a]:min-h-9 [&_a]:items-center"
          >
            <a href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/geo/atlante-territoriale.md">
              Metodo e prossimi interventi ↗
            </a>
            <Link href="/opendata#ricerca">Serie comunali · popolazione e turismo</Link>
            <Link href="/temi">Atlante dei temi</Link>
            <Link href="/contratti">Contratti pubblici</Link>
            <Link href="/pnrr">Progetti PNRR</Link>
            <Link href="/beni-confiscati">Beni confiscati</Link>
            <Link href="/delibere">Delibere</Link>
            <Link href="/convocazioni">Sedute</Link>
            <a href="https://www.comune.lamezia-terme.cz.it/it/page/piano-strutturale-comunale-2021">
              Piano strutturale comunale ↗
            </a>
          </nav>
        </div>
      </div>
    </div>
    </CensusUnitContext.Provider>
  );
}

// Keep pointer movement local to the hint. The map, tables and filters
// should not render again when crossing a section boundary.
type HintTarget = (feature: AtlanteFeature | null) => void;

function SectionHint({
  target,
  selected,
  indicator,
}: {
  target: React.RefObject<HintTarget | null>;
  selected: AtlanteFeature | null;
  indicator: AtlanteIndicatorDefinition;
}) {
  const [hovered, setHovered] = useState<AtlanteFeature | null>(null);
  useImperativeHandle(target, () => setHovered, []);
  return (
    <p className="atlas-fine">
      {hovered
        ? getSectionPublicLabel(hovered) +
          " · " +
          formatProfileValue(
            readIndicatorValue(hovered, indicator),
            indicator.unitLabel,
          )
        : selected
          ? getSectionPublicLabel(selected) + " selezionata"
          : "Tocca un’area oppure usa la tabella sotto la mappa."}
    </p>
  );
}

function MapExplorer({
  pilot,
  initial,
  focusRequest,
  activeAtlasLayers,
  activeIndicator,
  availableIndicators,
  bounds,
  dataStatus,
  features,
  sections,
  unit,
  onUnitChange,
  focusConfiscatedAssetId,
  isDetailOpen,
  metadata,
  onClearSection,
  onCloseDetail,
  onIndicatorSelect,
  onLayerVisibilityChange,
  onOpenDetail,
  onSectionSelect,
  selectedBasemapId,
  selectedFeature,
  selectedSectionId,
  setSelectedBasemapId,
  summary,
  visibleLayerIds,
}: {
  pilot: boolean;
  initial: ReturnType<typeof readAtlasView>;
  focusRequest: AtlanteFeature | null;
  activeAtlasLayers: ReturnType<typeof getActiveAtlasSpatialLayers>;
  activeIndicator: AtlanteIndicatorDefinition | null;
  availableIndicators: AtlanteIndicatorDefinition[];
  bounds: GeographicBounds | null;
  dataStatus: AtlanteLoadedLayer["dataStatus"];
  /** Le aree disegnate: zone o sezioni. */
  features: AtlanteFeature[];
  /** Le sezioni ISTAT, sempre: da qui vengono anche i dati delle zone. */
  sections: AtlanteFeature[];
  unit: CensusUnit;
  onUnitChange?: (unit: CensusUnit) => void;
  focusConfiscatedAssetId: string | null;
  isDetailOpen: boolean;
  metadata: AtlanteLayerMetadata;
  onClearSection: () => void;
  onCloseDetail: () => void;
  onIndicatorSelect: (indicatorId: string) => void;
  onLayerVisibilityChange: (layerId: string, visible: boolean) => void;
  onOpenDetail: () => void;
  onSectionSelect: (sectionId: string) => void;
  selectedBasemapId: BasemapId;
  selectedFeature: AtlanteFeature | null;
  selectedSectionId: string | null;
  setSelectedBasemapId: (basemapId: BasemapId) => void;
  summary: ReturnType<typeof buildAtlanteDistribution>;
  visibleLayerIds: string[];
}) {
  const words = useUnitWords();
  const mobility = useMobilityLayers(
    dataStatus === "official" ? initial.mobility : [],
  );
  const [resetSignal, setResetSignal] = useState(0);
  const visibleLayerIdSet = useMemo(
    () => new Set(visibleLayerIds),
    [visibleLayerIds],
  );
  const showMunicipalBoundary = visibleLayerIdSet.has("municipal-boundary");
  const showCensusSections = visibleLayerIdSet.has("census-sections");
  const showConfiscatedAssets = visibleLayerIdSet.has("confiscated-assets");
  const [zone, setZone] = useState<Zone | null>(() => {
    if (
      dataStatus !== "official" ||
      !showCensusSections ||
      typeof window === "undefined" ||
      new URLSearchParams(window.location.search).get("profilo") !== "zona"
    ) return null;
    const area = initial.section?.startsWith(zonePrefix)
      ? initial.section.slice(zonePrefix.length)
      : initial.section
        ? null
        : initial.place;
    const whole = !!area;
    const feature = sections.find((f) =>
      whole ? zoneOfFeature(f)?.id === area : getSectionId(f) === initial.section,
    );
    return feature ? { feature, whole } : null;
  });
  const civic = useCivicLayer(
    dataStatus === "official",
    Boolean(zone || (isDetailOpen && selectedFeature && showCensusSections)),
  );
  const hasDetail =
    !!civic.selectedId ||
    !!(isDetailOpen && selectedFeature && showCensusSections);
  function closeDetails() {
    civic.select("");
    onCloseDetail();
  }
  const shell = useAtlasShell({
    edition: "territory",
    departure: dataStatus === "official" ? (): AtlasJourney => ({
      search: new URL(shareUrl()).search,
      panel: shell.panel,
      focus: visibleCenter.current?.() ?? camera.current,
      carry: true,
    }) : undefined,
    detail: hasDetail,
    onCloseDetail: closeDetails,
    initialTab: initial.layers.includes("census-sections")
      ? "Esplora"
      : "Livelli",
  });
  const {
    panel,
    setPanel,
    tab,
    setTab,
    panelBody,
    frame,
    smallScreen,
    isFullPageMap,
    setFullPageMap,
    closeSmallPanel,
    closeProfile,
  } = shell;
  const [names, setNames] = useState(initial.names);
  const [opacity, setOpacity] = useState(initial.opacity);
  const [pins, setPins] = useState(() =>
    initial.pinned.filter((id) => features.some((f) => getSectionId(f) === id)),
  );
  const pinned = useMemo(
    () => pins.flatMap((id) => features.filter((f) => getSectionId(f) === id)),
    [pins, features],
  );
  const camera = useRef<AtlasCamera | null>(initial.camera);
  const visibleCenter = useRef<(() => AtlasCamera | null) | null>(null);
  // Un link diretto a una zona o a una sezione la inquadra subito.
  const [focusBounds, setFocusBounds] = useState<LatLngBoundsExpression | null>(
    () => {
      if (initial.camera || civic.selectedId || !selectedFeature) return null;
      const box = computeBounds({
        type: "FeatureCollection",
        features: [selectedFeature],
      });
      return box && toLeafletBounds(box);
    },
  );
  const [focusLabel, setFocusLabel] = useState("");
  const restoredPlace = useRef(initial.camera ? civic.selectedId : "");
  useEffect(() => {
    if (civic.selectedId !== restoredPlace.current) restoredPlace.current = "";
    if (civic.selected && !restoredPlace.current)
      setFocusBounds(civicBounds(civic.selected));
  }, [civic.selectedId, civic.selected]);
  const [place, setPlace] = useState<string | null>(
    initial.place &&
      sections.some((f) => zoneOfFeature(f)?.id === initial.place)
      ? initial.place
      : null,
  );
  const isChange = activeIndicator?.id.startsWith("variazione-") ?? false;
  const [useSymbols, setUseSymbols] = useState(initial.symbols);
  const allowSymbols =
    dataStatus === "official" &&
    activeIndicator?.valueKind === "conteggio" &&
    !isChange;
  const symbols = allowSymbols && useSymbols;
  const points = useMemo(
    () => (symbols ? features.map((f) => symbolPosition(f.geometry)) : []),
    [features, symbols],
  );
  const circles = useMemo(() => {
    if (!symbols || !activeIndicator) return [];
    return features
      .flatMap((f, i) => {
        const point = points[i];
        const radius = symbolRadius(
          readIndicatorValue(f, activeIndicator),
          summary.max ?? 0,
        );
        if (!point || !radius) return [];
        return [
          {
            point,
            radius,
            id: getSectionId(f),
            place: zoneOfFeature(f)?.id,
          },
        ];
      })
      .sort((a, b) => b.radius - a.radius);
  }, [symbols, points, features, activeIndicator, summary.max]);
  // Stable centres and path options keep unrelated panel updates out of Leaflet.
  const circleMarkers = useMemo(() => {
    if (!showCensusSections) return null;
    return circles.map(({ id, point, radius, place: area }) => (
      <CircleMarker
        key={id}
        center={[point[1], point[0]]}
        radius={radius}
        interactive={false}
        className="atlas-symbol"
        pathOptions={{
          stroke: true,
          color: atlasColors.sectionEdge,
          weight: 0.65,
          fillColor: atlasColors.symbol,
          fillOpacity:
            (opacity / 100) * (place && place !== area ? 0.18 : 0.84),
        }}
      />
    ));
  }, [showCensusSections, circles, opacity, place]);
  const scale = useMemo(
    () =>
      atlasScale(
        features.map((f) =>
          activeIndicator ? readIndicatorValue(f, activeIndicator) : null,
        ),
        isChange,
      ),
    [features, activeIndicator, isChange],
  );
  const placeSections = useMemo(
    () =>
      place
        ? sections.filter((f) => zoneOfFeature(f)?.id === place)
        : [],
    [sections, place],
  );
  const localityProfile = useMemo(
    () =>
      placeSections.length ? (
        <details className="mt-1">
          <summary className="cursor-pointer font-semibold text-primary">
            Profilo della zona per sezioni
          </summary>
          <p>
            Somma dei conteggi disponibili e mediana delle sezioni per gli altri
            indicatori. Una copertura parziale limita il confronto.
          </p>
          <dl>
            {availableIndicators.map((def) => {
              const stats = buildAtlanteDistribution(
                placeSections.map((f) => readIndicatorValue(f, def)),
              );
              return (
                <div key={def.id} className="border-t py-1">
                  <dt>
                    {def.label}
                    {def.period ? "" : " · 2023"}
                  </dt>
                  <dd className="font-semibold">
                    {formatAtlanteValue(
                      def.valueKind === "conteggio" ? stats.sum : stats.median,
                      def.unitLabel,
                    )}{" "}
                    · {stats.availableCount}/{stats.totalCount}
                  </dd>
                </div>
              );
            })}
          </dl>
        </details>
      ) : null,
    [placeSections, availableIndicators],
  );
  const focusOn = (areas: AtlanteFeature[]) => {
    const box = computeBounds({ type: "FeatureCollection", features: areas });
    if (box) setFocusBounds(toLeafletBounds(box));
  };
  useEffect(() => {
    if (focusRequest) {
      civic.select("");
      setFocusLabel("");
      setPlace(null);
      if (window.matchMedia?.("(max-width: 1070px)").matches) setPanel(false);
      focusOn([focusRequest]);
    }
  }, [focusRequest]);
  const municipalBoundaryState = useMunicipalBoundaryAtlasLayer(
    showMunicipalBoundary,
  );
  const confiscatedAssetsState = useConfiscatedAssetsAtlasLayer(
    showConfiscatedAssets,
  );
  const confiscatedAssetsCoverage = getConfiscatedAssetsCoverageLabel(
    confiscatedAssetsState,
  );
  const selectedBasemap =
    BASEMAP_PROVIDERS.find((provider) => provider.id === selectedBasemapId) ??
    null;
  const leafletBounds = useMemo(
    () => (bounds ? toLeafletBounds(bounds) : null),
    [bounds],
  );
  const mapData = useMemo<AtlanteFeatureCollection>(
    () => ({ type: "FeatureCollection", features }),
    [features],
  );

  const census = useRef<ComponentRef<typeof GeoJSON>>(null);
  const hint = useRef<HintTarget | null>(null);
  const style = useMemo(
    () =>
      activeIndicator
        ? (geoFeature?: GeoJSON.Feature) =>
            getFeatureStyle({
              activeIndicator,
              feature: geoFeature as unknown as AtlanteFeature,
              selectedSectionId,
              pins,
              opacity,
              scale,
              symbols,
              place,
            })
        : undefined,
    [activeIndicator, selectedSectionId, pins, opacity, scale, symbols, place],
  );

  // React Leaflet updates styles but only runs onEachFeature at creation.
  // Refresh both forms of the label without recreating any geometry or listener.
  useLayoutEffect(() => {
    if (!activeIndicator) return;
    census.current?.eachLayer((child) => {
      const layer = child as unknown as SectionLayer;
      if (!layer.feature) return;
      const label = sectionLabel(layer.feature, activeIndicator);
      const element = layer.getElement?.();
      if (element?.getAttribute("aria-label") === label) return;
      element?.setAttribute("aria-label", label);
      if (layer.getTooltip?.()) layer.setTooltipContent?.(escapeXml(label));
    });
  }, [activeIndicator]);

  if (!leafletBounds || !activeIndicator || !bounds) {
    return (
      <section className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        La mappa sarà disponibile quando almeno un indicatore territoriale sarà
        presente.
      </section>
    );
  }

  const chooseCivic = (id: string) => {
    if (id) onClearSection();
    setFocusLabel("");
    setPlace(null);
    onCloseDetail();
    civic.toggle(true);
    civic.select(id);
    if (id && window.matchMedia?.("(max-width: 1070px)").matches)
      setPanel(false);
  };
  const selectOnMap = (id: string) => {
    civic.select("");
    onSectionSelect(id);
    if (window.matchMedia?.("(max-width: 1070px)").matches) setPanel(false);
  };
  function go(id: string) {
    setFullPageMap(false);
    closeSmallPanel();
    requestAnimationFrame(() => jumpToAtlasPart(id));
  }
  const choose = (id: string) => {
    onIndicatorSelect(id);
    setTab("Esplora");
    closeSmallPanel();
    if (panelBody.current) panelBody.current.scrollTop = 0;
  };
  const reset = () => {
    setFocusBounds(null);
    setFocusLabel("");
    setPlace(null);
    onClearSection();
    setResetSignal((v) => v + 1);
    closeDetails();
  };
  const sectionsOn = () => {
    onLayerVisibilityChange("census-sections", true);
    setTab("Esplora");
  };
  const placeStats = buildAtlanteDistribution(
    placeSections.map((f) => readIndicatorValue(f, activeIndicator)),
  );
  function shareUrl() {
    return (
      window.location.origin +
      atlasBasePath +
      atlasViewHref(
        {
          unit,
          layers: visibleLayerIds,
          mobility: mobility.active,
          indicator: activeIndicator?.id ?? null,
          detailOpen: isDetailOpen,
          symbols: useSymbols,
          names,
          section: selectedFeature ? getSectionId(selectedFeature) : null,
          pinned: pins,
          place,
          basemap: selectedBasemapId,
          opacity,
          camera: camera.current,
        },
        focusConfiscatedAssetId,
      ) +
      civic.query()
    );
  }
  function zoneButton(feature: AtlanteFeature | undefined, whole = false) {
    if (!feature || dataStatus !== "official" || (whole && !locality(feature)))
      return null;
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        className="my-2 flex min-h-11 w-full items-center justify-between gap-2 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
        onClick={() => setZone({ feature, whole })}
      >
        Profilo della zona
        <ChartColumn aria-hidden size={17} />
      </button>
    );
  }
  const civicZone = civic.selectedId.startsWith(zonePrefix)
    ? civic.selectedId.slice(zonePrefix.length)
    : civic.selectedId.startsWith("loc:")
      ? zoneDiLocalita(civic.selectedId.slice(4))[0]?.id
      : undefined;
  const civicFeature = civicZone
    ? sections.find((f) => zoneOfFeature(f)?.id === civicZone)
    : civic.selectedId.startsWith("sez:")
      ? sections.find((f) => getSectionId(f) === civic.selectedId.slice(4))
      : undefined;
  const currentLabel =
    activeIndicator.label +
    (dataStatus === "official" && !activeIndicator.period ? " · 2023" : "");
  return (
    <section
      ref={frame}
      id="atlante-mappa"
      tabIndex={-1}
      data-profile={hasDetail}
      data-geography={!selectedBasemap}
      aria-labelledby="atlante-map-title"
      className={"atlas-frame " + (isFullPageMap ? "atlas-full" : "")}
      data-open={panel}
    >
      <h2 className="sr-only" id="atlante-map-title">
        Mappa interattiva dell’Atlante territoriale
      </h2>
      <AtlasToolbar
        shell={shell}
        search={showCensusSections && dataStatus === "official"}
        href={dataStatus === "official" ? shareUrl : undefined}
        downloadLabel="Scarica mappa censuaria in SVG"
        download={
          showCensusSections
            ? () =>
                downloadMapSvg({
                  activeIndicator,
                  bounds,
                  dataStatus,
                  features,
                  metadata,
                  summary,
                  scale,
                  symbols,
                  circles,
                  words,
                })
            : undefined
        }
        table={
          showCensusSections ? () => go("atlante-dati-censuari") : undefined
        }
      />
      {!panel && !hasDetail && <AtlasNavigation shell={shell} mobile />}
      {panel && (
        <div
          className="atlas-panel"
          role="region"
          aria-label="Esplora la città"
        >
          <AtlasHeading shell={shell} />
          {showCensusSections && dataStatus === "official" && (
            <AtlasSearch
              features={sections}
              indicators={availableIndicators}
              onSelect={(id) => {
                if (unit === "zone") onUnitChange?.("sezioni");
                selectOnMap(id);
                focusOn(sections.filter((f) => getSectionId(f) === id));
                setFocusLabel("");
                setPlace(null);
              }}
              onIndicator={choose}
              onLocality={(code) => {
                if (
                  civic.enabled &&
                  civic.data &&
                  Object.hasOwn(civic.data.places, zonePrefix + code)
                ) {
                  chooseCivic(zonePrefix + code);
                  return;
                }
                const areas = features.filter(
                  (f) => zoneOfFeature(f)?.id === code,
                );
                if (unit === "zone") {
                  selectOnMap(zonePrefix + code);
                  focusOn(areas);
                  setFocusLabel("");
                  setPlace(null);
                  return;
                }
                onClearSection();
                setPlace(code);
                setTab("Esplora");
                if (panelBody.current) panelBody.current.scrollTop = 0;
                setFocusLabel(zonaCitta(code)?.nome ?? "");
                focusOn(areas);
                closeDetails();
                closeSmallPanel();
              }}
              onStreet={(street) => {
                const road =
                  civic.enabled && uniqueCivicStreet(civic.data, street.name);
                if (road) {
                  chooseCivic(road.id);
                  return;
                }
                onClearSection();
                setPlace(null);
                setFocusLabel(
                  street.name + " · inquadratura indicativa ANNCSU",
                );
                setFocusBounds(street.bounds as [number, number][]);
                closeDetails();
                closeSmallPanel();
              }}
            />
          )}
          <AtlasNavigation shell={shell} />
          <div ref={panelBody} className="atlas-panel-body">
            {dataStatus === "official" && tab !== "Dati" && (
              <CivicControls model={civic} choose={chooseCivic} />
            )}
            {!showCensusSections && tab !== "Dati" && (
              <div className="atlas-restore">
                <p>
                  Attiva “Sezioni censuarie” per visualizzare gli indicatori
                  ISTAT.
                </p>
                <button type="button" onClick={sectionsOn}>
                  Attiva le sezioni
                </button>
              </div>
            )}
            {tab === "Esplora" && showCensusSections && (
              <>
                {onUnitChange && (
                  <div
                    className="civic-switch my-2"
                    role="group"
                    aria-label="Unità della mappa"
                  >
                    {(["zone", "sezioni"] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        aria-pressed={unit === u}
                        onClick={() => {
                          if (unit === u) return;
                          setPlace(null);
                          setPins([]);
                          setFocusLabel("");
                          onUnitChange(u);
                        }}
                      >
                        {u === "zone" ? "Zone" : "Sezioni"}
                      </button>
                    ))}
                  </div>
                )}
                {showCensusSections && placeSections.length > 0 && (
                  <div className="my-2 rounded-lg bg-muted p-3 text-xs leading-5">
                    <b>{locality(placeSections[0])}</b> ·{" "}
                    {placeStats.availableCount} di {placeSections.length}{" "}
                    sezioni con dato.
                    <p>
                      {activeIndicator.valueKind === "conteggio"
                        ? "Somma osservata"
                        : "Mediana delle sezioni"}{" "}
                      ·{" "}
                      {formatAtlanteValue(
                        activeIndicator.valueKind === "conteggio"
                          ? placeStats.sum
                          : placeStats.median,
                        activeIndicator.unitLabel,
                      )}
                    </p>
                    <Link
                      className="flex min-h-10 items-center text-primary underline"
                      href={"/zone/" + place}
                    >
                      Pagina della zona
                    </Link>
                    {zoneButton(placeSections[0], true)}
                    {place && storiesInZone(place).length > 0 && (
                      <Link
                        className="flex min-h-10 items-center text-primary underline"
                        href={calendarPath + "?zona=" + place}
                      >
                        Memorie della zona ({storiesInZone(place).length})
                      </Link>
                    )}
                    <button
                      className="min-h-10 font-semibold text-primary"
                      type="button"
                      onClick={() => chooseCivic(zonePrefix + place)}
                    >
                      Consulta le menzioni della zona
                    </button>
                    {localityProfile}
                  </div>
                )}

                <AtlasIndicatorMenu
                  official={dataStatus === "official"}
                  indicator={activeIndicator}
                  indicators={availableIndicators}
                  summary={summary}
                  choose={choose}
                  increases={
                    isChange
                      ? features.filter(
                          (f) =>
                            (readIndicatorValue(f, activeIndicator) ?? 0) > 0,
                        ).length
                      : 0
                  }
                />
                <SectionHint
                  target={hint}
                  selected={selectedFeature}
                  indicator={activeIndicator}
                />
              </>
            )}
            <div hidden={tab !== "Livelli"}>
              {dataStatus === "official" && (
                <MobilityControls model={mobility} />
              )}
              {showCensusSections && (
                <div className="atlas-visual">
                  <h3 className="atlas-kicker">Aspetto</h3>
                  {!selectedBasemap && dataStatus === "official" && (
                    <label className="atlas-setting">
                      <input
                        type="checkbox"
                        checked={names}
                        onChange={(e) => setNames(e.target.checked)}
                      />{" "}
                      Nomi delle zone
                    </label>
                  )}
                  {allowSymbols && (
                    <label className="atlas-setting">
                      <input
                        className="accent-primary"
                        type="checkbox"
                        checked={symbols}
                        onChange={(e) => setUseSymbols(e.target.checked)}
                      />
                      Cerchi proporzionali
                    </label>
                  )}
                  <label className="atlas-setting">
                    Opacità{" "}
                    <input
                      className="min-w-0 flex-1 accent-primary"
                      type="range"
                      min="15"
                      max="100"
                      step="1"
                      value={opacity}
                      onChange={(e) => setOpacity(Number(e.target.value))}
                    />
                    {opacity}%
                  </label>
                </div>
              )}
              <div className="atlas-layer-list">
                <h3 className="atlas-kicker">Livelli della mappa</h3>
                <div className="mt-1">
                  {activeAtlasLayers.map((layerDefinition) => (
                    <label
                      className="atlas-setting"
                      key={layerDefinition.id}
                      title={layerDefinition.description}
                    >
                      <input
                        aria-label={`Livello ${layerDefinition.title}`}
                        checked={visibleLayerIdSet.has(layerDefinition.id)}
                        className="h-3.5 w-3.5 accent-primary"
                        onChange={(event) =>
                          onLayerVisibilityChange(
                            layerDefinition.id,
                            event.target.checked,
                          )
                        }
                        type="checkbox"
                      />
                      {layerDefinition.title}
                    </label>
                  ))}
                </div>
              </div>

              {showMunicipalBoundary &&
              municipalBoundaryState.status === "error" ? (
                <p
                  aria-live="polite"
                  className="mt-2 text-xs font-medium leading-4 text-destructive"
                >
                  {municipalBoundaryState.message}
                </p>
              ) : null}
              {showConfiscatedAssets && confiscatedAssetsCoverage ? (
                <p
                  aria-live="polite"
                  className={`mt-2 text-xs leading-4 ${
                    confiscatedAssetsState.status === "error"
                      ? "font-medium text-destructive"
                      : confiscatedAssetsState.status === "ready" &&
                          confiscatedAssetsState.distribution ===
                            "continuity_fallback"
                        ? "font-medium text-warning"
                        : "text-muted-foreground"
                  }`}
                >
                  {confiscatedAssetsCoverage}
                </p>
              ) : null}

              <p className="atlas-fine">
                Sezioni e contesto ISTAT 2021 ·{" "}
                <a href="https://creativecommons.org/licenses/by/4.0/deed.it">
                  CC BY 4.0
                </a>
                . Confine di riferimento ©{" "}
                <a href="https://www.openstreetmap.org/copyright">
                  OpenStreetMap
                </a>
                . I due perimetri possono differire.
              </p>
              {pilot && (
                <a className="atlas-deep-link" href="?viewer=geolibre">
                  <FlaskConical size={17} /> GeoLibre sperimentale{" "}
                  <ArrowUpRight size={16} />
                </a>
              )}
            </div>
            {tab === "Dati" && (
              <div className="atlas-resources">
                <h3 className="atlas-kicker">Consulta i dati</h3>
                <a href={import.meta.env.BASE_URL + "plastico/index.html"}>
                  <Layers /> Lamezia in 3D <ArrowUpRight />
                </a>
                <Link href="/atlante-territoriale?tema=territorio">
                  <Layers /> Come cambia Lamezia <ArrowUpRight />
                </Link>
                {showCensusSections && (
                  <button
                    type="button"
                    onClick={() => go("atlante-dati-censuari")}
                  >
                    <Table2 /> Tabella delle {unit} <ChevronRight />
                  </button>
                )}
                <button type="button" onClick={() => go("storia-comunale")}>
                  <History /> Censimenti storici <ChevronRight />
                </button>
                <button type="button" onClick={() => go("consumo-suolo")}>
                  <Trees /> Consumo di suolo <ChevronRight />
                </button>
                <Link href="/temi">
                  <MapPinned /> Atlante dei temi <ArrowUpRight />
                </Link>
                <Link href="/atlante-territoriale?tema=casa">
                  <House /> Abitazioni e affitti <ArrowUpRight />
                </Link>
                <Link href="/atlante-territoriale?tema=ambiente">
                  <Trees /> Osservatorio ambientale <ArrowUpRight />
                </Link>
                <Link href="/atlante-territoriale?tema=incidenti">
                  <CarFront /> Sicurezza stradale <ArrowUpRight />
                </Link>
                <Link href="/atlante-elettorale">
                  <Vote /> Elezioni · confini stimati <ArrowUpRight />
                </Link>
                {showCensusSections && dataStatus === "official" && (
                  <>
                    <h3 className="atlas-kicker">Dati aperti</h3>
                    <button
                      type="button"
                      onClick={() => go("atlante-download")}
                    >
                      <Download /> Dati e metadati <ChevronRight />
                    </button>
                    <button type="button" onClick={() => go("atlas-sources")}>
                      <Info /> Fonti e limiti <ChevronRight />
                    </button>
                    <h3 className="atlas-kicker">Percorsi di lettura</h3>
                    {[
                      ["quota-anziani", "Dove vivono le diverse generazioni?"],
                      [
                        "residenti-per-kmq",
                        "Dove si concentra la popolazione?",
                      ],
                      [
                        "variazione-abitazioni",
                        "Come cambia il numero di abitazioni?",
                      ],
                    ].map(
                      ([id, label]) =>
                        availableIndicators.some((d) => d.id === id) && (
                          <button
                            type="button"
                            key={id}
                            onClick={() => choose(id)}
                          >
                            <ChartColumn />
                            {label}
                            <ChevronRight />
                          </button>
                        ),
                    )}
                  </>
                )}
              </div>
            )}
          </div>
          {showCensusSections && tab !== "Dati" && (
            <AtlasTableLink onClick={() => go("atlante-dati-censuari")}>
              {features.length}
            </AtlasTableLink>
          )}
        </div>
      )}
      <div className="atlas-canvas" inert={smallScreen && panel}>
        <AtlasReset reset={reset} />
        <label className="atlas-basemap">
          <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span>Sfondo</span>
          <select
            aria-label="Sfondo mappa"
            className="max-w-24 bg-transparent text-xs outline-none sm:max-w-none"
            onChange={(event) =>
              setSelectedBasemapId(event.target.value as BasemapId)
            }
            value={selectedBasemapId}
          >
            <option value={NO_BASEMAP_ID}>Atlante</option>
            {BASEMAP_PROVIDERS.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.label}
              </option>
            ))}
          </select>
        </label>
        <MapContainer
          attributionControl
          bounds={leafletBounds}
          zoomSnap={0.25}
          className="h-full w-full"
          maxBounds={[
            [bounds.minLat - 0.14, bounds.minLng - 0.32],
            [bounds.maxLat + 0.14, bounds.maxLng + 0.32],
          ]}
          minZoom={9}
          maxBoundsViscosity={1}
          maxZoom={selectedBasemap?.maxZoom ?? 18}
          scrollWheelZoom
          zoomControl
        >
          <MapViewResetter
            bounds={leafletBounds}
            resetSignal={resetSignal}
            initial={initial.camera}
            camera={camera}
            visibleCenter={visibleCenter}
            focusBounds={focusBounds}
            panel={panel}
            detail={hasDetail}
          />
          <AtlasContext
            places={dataStatus === "official" ? etichetteZone : undefined}
            features={features}
            base={!selectedBasemap && dataStatus === "official"}
            names={names && showCensusSections}
          />
          {selectedBasemap ? (
            <TileLayer
              key={selectedBasemap.id}
              attribution={selectedBasemap.attribution}
              opacity={0.85}
              url={selectedBasemap.urlTemplate}
            />
          ) : null}
          {showCensusSections ? (
            <GeoJSON
              key={unit}
              ref={census}
              data={mapData as unknown as GeoJSON.GeoJsonObject}
              onEachFeature={(geoFeature, mapLayer) => {
                bindSectionLayer({
                  activeIndicator,
                  feature: geoFeature as unknown as AtlanteFeature,
                  layer: mapLayer,
                  onSectionSelect: selectOnMap,
                  hint,
                });
              }}
              style={style}
            />
          ) : null}
          {circleMarkers}
          <MobilityLines
            piste={mobility.piste.data}
            incidenti={mobility.incidenti.data}
          />
          <MobilityPoints kind="fermate" points={mobility.fermate.data} />
          <MobilityPoints kind="notte" points={mobility.notte.data} />
          {showMunicipalBoundary ? (
            <MunicipalBoundaryAtlasLayer state={municipalBoundaryState} />
          ) : null}
          {showConfiscatedAssets ? (
            <ConfiscatedAssetsAtlasLayer
              focusEntityId={focusConfiscatedAssetId}
              state={confiscatedAssetsState}
            />
          ) : null}
          {civic.enabled && civic.index && (
            <CivicMarkers model={civic} choose={chooseCivic} />
          )}
        </MapContainer>

        {dataStatus === "demo" && (
          <strong className="atlas-note">
            Dato dimostrativo · nessuna analisi reale
          </strong>
        )}
        {dataStatus === "official" &&
          (mobility.active.length > 0 ||
            civic.enabled ||
            (showCensusSections && (focusLabel || place || isChange))) && (
            <div className="atlas-note">
              {mobility.active.length > 0 && (
                <MobilityKeyNote model={mobility} />
              )}
              {civic.enabled && (
                <p role="status">
                  {civic.status || (
                    <>
                      <span
                        className="mr-1 inline-block size-2.5 rounded-full bg-indigo-900"
                        aria-hidden
                      />
                      Documenti per luogo · posizioni indicative
                      {civic.interpretation && (
                        <span className="break-words">
                          {" "}
                          · {civic.interpretation}
                        </span>
                      )}
                    </>
                  )}
                </p>
              )}
              {showCensusSections &&
                (focusLabel || placeSections.length > 0) && (
                  <p>
                    {focusLabel ||
                      locality(placeSections[0])}
                  </p>
                )}
              {showCensusSections && place && (
                <p>
                  {placeStats.availableCount}/{placeSections.length} sezioni con
                  dato ·{" "}
                  {activeIndicator.valueKind === "conteggio"
                    ? "somma"
                    : "mediana"}{" "}
                  {formatAtlanteValue(
                    activeIndicator.valueKind === "conteggio"
                      ? placeStats.sum
                      : placeStats.median,
                    activeIndicator.unitLabel,
                  )}
                </p>
              )}
              {showCensusSections && place && (!panel || tab !== "Esplora") &&
                zoneButton(placeSections[0], true)}
              {showCensusSections && isChange && (
                <p>
                  La differenza risente anche dei cambiamenti nella
                  localizzazione ISTAT. Non misura i trasferimenti di residenza.
                </p>
              )}
            </div>
          )}
        {showCensusSections && (
          <div className="atlas-legend">
            {!panel && (
              <AtlasPicker
                indicator={activeIndicator}
                indicators={availableIndicators}
                official={dataStatus === "official"}
                choose={choose}
              />
            )}
            <MapLegend
              activeIndicator={activeIndicator}
              summary={summary}
              scale={scale}
              title={panel ? currentLabel : ""}
              change={isChange}
              symbols={symbols}
            />
          </div>
        )}
        {zone && (
          <ZoneProfile
            zone={zone}
            features={sections}
            civic={civic}
            close={() => setZone(null)}
          />
        )}
        {civic.selectedId ? (
          <CivicProfile model={civic} close={closeProfile}>
            {zoneButton(civicFeature, !!civicZone)}
          </CivicProfile>
        ) : showCensusSections && selectedFeature && isDetailOpen ? (
          <AreaDetail
            civic={
              dataStatus === "official" && (
                <>
                  {unit === "zone"
                    ? zoneButton(
                        sections.find(
                          (f) =>
                            zoneOfFeature(f) === zoneOfFeature(selectedFeature),
                        ),
                        true,
                      )
                    : zoneButton(selectedFeature)}
                  <CivicSection
                    section={getSectionId(selectedFeature)}
                    model={civic}
                    choose={chooseCivic}
                  />
                </>
              )
            }
            activeIndicator={activeIndicator}
            availableIndicators={availableIndicators}
            official={dataStatus === "official"}
            feature={selectedFeature}
            features={features}
            onClose={closeProfile}
            onIndicatorSelect={choose}
            onSectionSelect={(id) => {
              setPlace(null);
              setFocusLabel("");
              selectOnMap(id);
              focusOn(features.filter((f) => getSectionId(f) === id));
            }}
            summary={summary}
            pinned={pinned}
            onToggle={(id) =>
              setPins((old) =>
                old.includes(id)
                  ? old.filter((x) => x !== id)
                  : [...old, id].slice(0, 3),
              )
            }
          />
        ) : showCensusSections && selectedFeature ? (
          <button
            aria-label={getSectionPublicLabel(selectedFeature) + " · apri dati"}
            className="atlas-reopen rounded-lg border border-border bg-card p-2 text-xs font-semibold shadow"
            type="button"
            onClick={() => {
              onOpenDetail();
              closeSmallPanel();
            }}
          >
            <MapPinned size={16} aria-hidden />
            {getSectionPublicLabel(selectedFeature)}
            {pins.length
              ? " · " +
                pins.length +
                (pins.length === 1 ? " fissata" : " fissate")
              : ""}{" "}
            <ChevronRight size={16} aria-hidden />
          </button>
        ) : null}
      </div>
    </section>
  );
}

function CoverageStrip({
  dataStatus,
  metadata,
  summary,
}: {
  dataStatus: AtlanteLoadedLayer["dataStatus"];
  metadata: AtlanteLayerMetadata;
  summary: ReturnType<typeof buildAtlanteDistribution>;
}) {
  const words = useUnitWords();
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-xs text-muted-foreground">
      <span className="font-semibold text-foreground">
        {unitCount(summary.availableCount, words)} con dato
      </span>
      <span>{unitCount(summary.missingCount, words)} senza dato</span>
      <span>
        {metadata.sourceInstitution} · {metadata.sourceYear}
      </span>
      {dataStatus === "demo" ? (
        <span className="font-semibold text-warning">demo</span>
      ) : null}
    </div>
  );
}

function SourceAndLimits({
  metadata,
  summary,
}: {
  metadata: AtlanteLayerMetadata;
  summary: ReturnType<typeof buildAtlanteDistribution>;
}) {
  const words = useUnitWords();
  return (
    <details
      id="atlas-sources"
      className="rounded-lg border border-border/70 bg-muted/20 text-sm"
    >
      <summary className="cursor-pointer list-none px-3 py-2.5 font-semibold text-foreground marker:hidden">
        Fonte e limiti dei dati censuari
      </summary>
      <div className="grid gap-4 border-t border-border px-3 py-3 text-xs leading-5 text-muted-foreground md:grid-cols-3">
        <div>
          <p className="font-semibold text-foreground">Fonte dati</p>
          <p className="mt-1">{metadata.sourceDataset}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            {metadata.sourcePages?.geometries ? (
              <a
                className="inline-flex min-h-8 items-center gap-1 font-medium text-primary hover:underline"
                href={metadata.sourcePages.geometries}
                rel="noreferrer"
                target="_blank"
              >
                Geometrie ISTAT <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
            {metadata.sourcePages?.variables ? (
              <a
                className="inline-flex min-h-8 items-center gap-1 font-medium text-primary hover:underline"
                href={metadata.sourcePages.variables}
                rel="noreferrer"
                target="_blank"
              >
                Dati ISTAT <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
          </div>
        </div>
        <div>
          <p className="font-semibold text-foreground">Come leggere</p>
          <p className="mt-1">
            Un dato mancante resta distinto dallo zero. I conteggi per età,
            cittadinanza e titoli di studio e l’indice di vecchiaia estendono il
            dizionario di base. L’indice divide i residenti di almeno 65 anni
            per quelli di 0–14 anni e moltiplica per 100. Con pochi giovani il
            rapporto può oscillare molto. Con zero giovani resta indefinito. Nel
            CSV importa il codice sezione come testo e conserva le celle vuote
            come dati mancanti.
          </p>
        </div>
        <div>
          <p className="font-semibold text-foreground">Limiti</p>
          <p className="mt-1">
            {formatInteger(summary.availableCount)} {words.many} hanno un valore e{" "}
            {formatInteger(summary.missingCount)} no. Il layer non assegna
            punteggi, classifiche o giudizi alle aree.
          </p>
          {metadata.knownLimits.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-4">
              {metadata.knownLimits.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </details>
  );
}

function MapLegend({
  title,
  activeIndicator,
  summary,
  scale,
  change,
  symbols,
}: {
  activeIndicator: AtlanteIndicatorDefinition;
  summary: ReturnType<typeof buildAtlanteDistribution>;
  scale: ReturnType<typeof atlasScale>;
  title: string;
  change: boolean;
  symbols: boolean;
}) {
  const words = useUnitWords();
  if (symbols) {
    const max = summary.max ?? 0;
    return (
      <details className="atlas-key">
        <summary
          className="cursor-pointer font-semibold"
          aria-label="Legenda della mappa"
        >
          <span className="atlas-legend-title">
            {title || "Legenda"}
            <ChevronDown size={16} aria-hidden />
          </span>
          <span className="atlas-legend-unit">
            {activeIndicator.unitLabel} · {summary.availableCount} con dato
          </span>
          <span className="mt-1 flex items-center justify-between gap-1 font-normal">
            {[Math.round(max / 4), max].map((n, i) => (
              <span key={i} className="flex items-center gap-1">
                <span
                  className="inline-block rounded-full bg-sky-800"
                  style={{
                    width: symbolRadius(n, max) * 2,
                    height: symbolRadius(n, max) * 2,
                  }}
                />
                {n.toLocaleString("it-IT", { useGrouping: "always" })}
              </span>
            ))}
            <span>n.d. · {summary.missingCount}</span>
          </span>
        </summary>
        L’area del cerchio è proporzionale al conteggio della {words.one}. Il
        centro serve a posizionare il simbolo. Le {summary.zeroCount}{" "}
        {words.many} a zero
        sono chiare e senza cerchio. In grigio quelle senza dato. Ingrandisci la
        mappa per distinguere i cerchi vicini.
      </details>
    );
  }
  return (
    <details className="atlas-key">
      <summary className="cursor-pointer" aria-label="Legenda della mappa">
        <span className="font-semibold">
          <span className="atlas-legend-title">
            {title || "Legenda"}
            <ChevronDown size={16} aria-hidden />
          </span>
          <span className="atlas-legend-unit">
            {activeIndicator.unitLabel} · {summary.availableCount} con dato
          </span>
        </span>
        <span aria-hidden className="my-1 flex overflow-hidden rounded">
          {scale.map((bin, i) => (
            <span
              className="h-2 flex-1"
              key={i}
              style={{ background: bin.color }}
            />
          ))}
        </span>
        <span className="flex items-center justify-between gap-2">
          <span>{change ? "Calo" : summary.min?.toLocaleString("it-IT", { useGrouping: "always" })}</span>
          <span>
            <span
              className="mr-1 inline-block h-2 w-3 border border-dashed"
              style={{ background: atlasFill(null, scale) }}
            />
            n.d. · {summary.missingCount}
          </span>
          <span>
            {change ? "Aumento" : summary.max?.toLocaleString("it-IT", { useGrouping: "always" })}
          </span>
        </span>
      </summary>
      <p className="font-medium">
        {change
          ? "Scarti assoluti · soglia mediana dei cambiamenti in valore assoluto, esclusi gli zeri"
          : "Fino a cinque classi per quantili, valori uguali nella stessa classe"}
      </p>
      {scale.map((bin, i) => (
        <div key={i} className="flex items-center gap-2">
          <span
            className="h-3 w-4 rounded-sm"
            style={{ background: bin.color }}
          />
          {scaleLabel(scale, i, change)}
        </div>
      ))}
      <p>
        {summary.zeroCount} {words.many} a zero. N.d. indica dato assente o non
        calcolabile.
      </p>
    </details>
  );
}

function scaleLabel(
  scale: ReturnType<typeof atlasScale>,
  i: number,
  change: boolean,
) {
  const n = (v: number) =>
    v.toLocaleString("it-IT", { maximumFractionDigits: 4 });
  if (change && i === 2) return "Invariato (0)";
  if (change && i === scale.length - 1) return "> " + n(scale[i - 1].max);
  return (i ? "> " + n(scale[i - 1].max) + " e " : "") + "≤ " + n(scale[i].max);
}

function MapViewResetter({
  bounds,
  resetSignal,
  initial,
  camera,
  visibleCenter,
  focusBounds,
  panel,
  detail,
}: {
  bounds: LatLngBoundsExpression;
  resetSignal: number;
  initial: AtlasCamera | null;
  camera: React.MutableRefObject<AtlasCamera | null>;
  visibleCenter: React.MutableRefObject<(() => AtlasCamera | null) | null>;
  focusBounds: LatLngBoundsExpression | null;
  panel: boolean;
  detail: boolean;
}) {
  const map = useMap();
  // Specialist maps do not share the floating panels. Capture the geographic
  // centre of the unobstructed area only when the switcher opens.
  useEffect(() => {
    visibleCenter.current = () => {
      if (!map.containerPointToLatLng || !map.getSize) return camera.current;
      const size = map.getSize();
      const { paddingTopLeft: a, paddingBottomRight: b } = atlasPadding(size, panel, detail, true);
      const point = map.containerPointToLatLng([
        (size.x + a[0] - b[0]) / 2,
        (size.y + a[1] - b[1]) / 2,
      ]);
      return [point.lat, point.lng, map.getZoom()];
    };
    return () => { visibleCenter.current = null; };
  }, [map, panel, detail, camera, visibleCenter]);
  const previous = useRef({ panel, detail, resetSignal, focusBounds });
  const first = useRef(true);
  useEffect(() => {
    const save = () => {
      if (!map.getCenter) return;
      const center = map.getCenter();
      camera.current = [center.lat, center.lng, map.getZoom()];
    };
    save();
    map.on?.("moveend", save);
    const resize =
      typeof ResizeObserver === "undefined" || !map.getContainer
        ? null
        : new ResizeObserver(() => map.invalidateSize({ animate: false }));
    if (resize) resize.observe(map.getContainer());
    // On phones, source credits wrap as more overlays become visible.
    const container = map.getContainer?.();
    const frame = container?.closest<HTMLElement>(".atlas-frame");
    const credits = container?.querySelector<HTMLElement>(".leaflet-control-attribution");
    const creditResize =
      resize && frame && credits
        ? new ResizeObserver(() => {
            frame.style.setProperty("--credit-space", Math.max(0, credits.offsetHeight - 16) + "px");
          })
        : null;
    if (credits) creditResize?.observe(credits);
    return () => {
      map.off?.("moveend", save);
      resize?.disconnect();
      creditResize?.disconnect();
      frame?.style.removeProperty("--credit-space");
    };
  }, [map, camera]);
  useEffect(() => {
    const before = previous.current;
    previous.current = { panel, detail, resetSignal, focusBounds };
    const size = map.getSize?.();
    const mobile = size?.x <= 760;
    const left = size?.x <= 1070 ? 332 : 372;
    const bottom = mobile ? Math.min((size?.y ?? 500) * 0.58, 480) : 0;
    const start = first.current;
    first.current = false;
    if (start && initial) {
      map.setView?.([initial[0], initial[1]], initial[2], { animate: false });
      return;
    }
    if (
      start ||
      resetSignal !== before.resetSignal ||
      focusBounds !== before.focusBounds
    ) {
      const focus = !!focusBounds;
      map.fitBounds(focusBounds ?? bounds, {
        maxZoom: 16,
        animate: false,
        ...atlasPadding(size, panel, detail, focus),
      });
    } else if (map.panBy) {
      const dx = mobile
        ? 0
        : ((Number(before.panel) - Number(panel)) * left +
            (Number(detail) - Number(before.detail)) * 368) /
          2;
      const dy = mobile
        ? ((Number(detail) - Number(before.detail)) *
            Math.max(0, bottom - 155)) /
          2
        : 0;
      if (dx || dy) map.panBy([dx, dy], { animate: false });
    }
  }, [map, bounds, initial, focusBounds, resetSignal, panel, detail]);
  return null;
}

function DemoNotice() {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2.5 text-sm text-foreground">
      <AlertTriangle className="mt-0.5 h-4 w-4 flex-none text-warning" />
      <p>
        Dato dimostrativo: non contiene sezioni censuarie reali e non va usato
        per analisi.
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
      Caricamento della mappa…
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-sm text-foreground">
      {message}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
      Nessun dato territoriale disponibile.
    </div>
  );
}

function formatInteger(value: number) {
  return new Intl.NumberFormat("it-IT", { useGrouping: "always", maximumFractionDigits: 0 }).format(
    value,
  );
}

function unitCount(count: number, words: { one: string; many: string }) {
  return `${formatInteger(count)} ${count === 1 ? words.one : words.many}`;
}

function formatProfileValue(value: number | null, unitLabel: string) {
  return value === null
    ? "Dato non disponibile"
    : formatAtlanteValue(value, unitLabel);
}

function toLeafletBounds(bounds: GeographicBounds): LatLngBoundsExpression {
  return [
    [bounds.minLat, bounds.minLng],
    [bounds.maxLat, bounds.maxLng],
  ];
}

function getFeatureStyle({
  activeIndicator,
  feature,
  selectedSectionId,
  pins,
  opacity,
  scale,
  symbols,
  place,
}: {
  activeIndicator: AtlanteIndicatorDefinition;
  feature: AtlanteFeature;
  selectedSectionId: string | null;
  pins: string[];
  opacity: number;
  scale: ReturnType<typeof atlasScale>;
  symbols: boolean;
  place: string | null;
}) {
  const id = getSectionId(feature);
  const value = readIndicatorValue(feature, activeIndicator);
  const selected = id === selectedSectionId;
  const pinned = pins.includes(id);
  const dim =
    place &&
    zoneOfFeature(feature)?.id !== place &&
    !selected &&
    !pinned;
  return {
    color: selected
      ? MAP_SELECTED_STROKE
      : pinned
        ? atlasColors.pin
        : value === null
          ? atlasColors.missingEdge
          : MAP_SECTION_STROKE,
    dashArray: pinned ? "6 3" : value === null ? "3 3" : undefined,
    fillColor:
      symbols && value !== null
        ? atlasColors.symbolArea
        : atlasFill(value, scale),
    fillOpacity: (opacity / 100) * (dim ? 0.18 : 1),
    lineJoin: "round" as const,
    opacity: 1,
    weight: selected ? 4 : pinned ? 3 : 0.9,
    className: "lt-census-area",
  };
}

function sectionLabel(
  feature: AtlanteFeature,
  indicator: AtlanteIndicatorDefinition,
) {
  const id = getSectionId(feature);
  const value = formatAtlanteValue(
    readIndicatorValue(feature, indicator),
    indicator.unitLabel,
  );
  return id.startsWith(zonePrefix)
    ? `${getSectionPublicLabel(feature)}: ${value}`
    : `${[getSectionPublicLabel(feature), locality(feature)].filter(Boolean).join(" · ")} (${id}): ${value}`;
}

function bindSectionLayer({
  activeIndicator,
  feature,
  layer,
  onSectionSelect,
  hint,
}: {
  activeIndicator: AtlanteIndicatorDefinition;
  feature: AtlanteFeature;
  layer: SectionLayer;
  onSectionSelect: (sectionId: string) => void;
  hint: React.RefObject<HintTarget | null>;
}) {
  const sectionId = getSectionId(feature);
  const label = sectionLabel(feature, activeIndicator);

  const touch = window.matchMedia?.(
    "(hover: none) and (pointer: coarse)",
  ).matches;
  if (!touch)
    layer.bindTooltip?.(escapeXml(label), { direction: "auto", sticky: true });
  layer.on({
    click: () => onSectionSelect(sectionId),
    mouseout: () => hint.current?.(null),
    mouseover: () => {
      if (!touch) hint.current?.(feature);
    },
  });
  layer.on("add", () => {
    const element = layer.getElement?.();
    if (!element) return;
    element.setAttribute("aria-label", label);
    element.setAttribute("role", "button");
    element.setAttribute("tabindex", "0");
    element.addEventListener("blur", () => hint.current?.(null));
    element.addEventListener("focus", () => hint.current?.(feature));
    element.addEventListener("keydown", (event) => {
      if (
        event instanceof KeyboardEvent &&
        (event.key === "Enter" || event.key === " ")
      ) {
        event.preventDefault();
        onSectionSelect(sectionId);
      }
    });
  });
}

function computeBounds(
  collection: AtlanteFeatureCollection,
): GeographicBounds | null {
  const positions: AtlantePosition[] = [];
  for (const feature of collection.features) {
    if (feature.geometry) collectPositions(feature.geometry, positions);
  }
  if (positions.length === 0) return null;

  return positions.reduce<GeographicBounds>(
    (current, position) => ({
      minLng: Math.min(current.minLng, position[0]),
      minLat: Math.min(current.minLat, position[1]),
      maxLng: Math.max(current.maxLng, position[0]),
      maxLat: Math.max(current.maxLat, position[1]),
    }),
    {
      minLng: positions[0][0],
      minLat: positions[0][1],
      maxLng: positions[0][0],
      maxLat: positions[0][1],
    },
  );
}

function collectPositions(
  geometry: AtlanteGeometry,
  positions: AtlantePosition[],
) {
  if (geometry.type === "Polygon") {
    for (const ring of geometry.coordinates) positions.push(...ring);
    return;
  }
  for (const polygon of geometry.coordinates) {
    for (const ring of polygon) positions.push(...ring);
  }
}

function downloadMapSvg({
  activeIndicator,
  bounds,
  dataStatus,
  features,
  metadata,
  summary,
  scale: classes,
  symbols,
  circles,
  words,
}: {
  words: { one: string; many: string };
  activeIndicator: AtlanteIndicatorDefinition;
  bounds: GeographicBounds;
  dataStatus: AtlanteLoadedLayer["dataStatus"];
  features: AtlanteFeature[];
  metadata: AtlanteLayerMetadata;
  summary: ReturnType<typeof buildAtlanteDistribution>;
  scale: ReturnType<typeof atlasScale>;
  symbols: boolean;
  circles: Array<{ point: [number, number]; radius: number }>;
}) {
  const width = 1200;
  const height = 820;
  const padding = 48;
  const mapHeight = 630;
  const cos = Math.cos(((bounds.maxLat + bounds.minLat) * Math.PI) / 360);
  const lngRange = Math.max(0.000001, (bounds.maxLng - bounds.minLng) * cos);
  const latRange = Math.max(0.000001, bounds.maxLat - bounds.minLat);
  const scale = Math.min(
    (width - padding * 2) / lngRange,
    (mapHeight - padding * 2) / latRange,
  );
  const drawWidth = lngRange * scale;
  const drawHeight = latRange * scale;
  const offsetX = (width - drawWidth) / 2;
  const offsetY = 90 + (mapHeight - padding * 2 - drawHeight) / 2;
  const project = (position: AtlantePosition) => {
    const x = offsetX + (position[0] - bounds.minLng) * cos * scale;
    const y = offsetY + (bounds.maxLat - position[1]) * scale;
    return `${Number(x.toFixed(2))},${Number(y.toFixed(2))}`;
  };
  const paths = features
    .map((feature) => {
      if (!feature.geometry) return "";
      const value = readIndicatorValue(feature, activeIndicator);
      return `<path d="${geometryToSvgPath(feature.geometry, project)}" fill="${symbols && value !== null ? atlasColors.symbolArea : atlasFill(value, classes)}" fill-rule="evenodd" stroke="hsl(0 0% 100%)" stroke-width="1"><title>${escapeXml(
        `${getSectionPublicLabel(feature)}: ${formatAtlanteValue(
          value,
          activeIndicator.unitLabel,
        )}`,
      )}</title></path>`;
    })
    .join("");
  const status =
    dataStatus === "demo" ? "Dato dimostrativo" : metadata.publicLabel;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="hsl(210 40% 98%)" />
  <text x="${padding}" y="44" font-family="Arial, sans-serif" font-size="28" font-weight="700" fill="hsl(222 47% 11%)">Mappa censuaria · Lamezia Terme</text>
  <text x="${padding}" y="72" font-family="Arial, sans-serif" font-size="16" fill="hsl(215 16% 47%)">${escapeXml(
    activeIndicator.label +
      (activeIndicator.period || dataStatus === "demo" ? "" : " · 2023"),
  )} · ${escapeXml(status)}</text>
  ${paths}
  ${circles
    .map(({ point, radius }) => {
      const [cx, cy] = project(point).split(",");
      return `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${atlasColors.symbol}" fill-opacity="0.72" stroke="${atlasColors.sectionEdge}" stroke-width="0.65"/>`;
    })
    .join("")}
  <g font-family="Arial, sans-serif" font-size="13" fill="${atlasColors.ink}">
  ${symbols ? `<circle cx="65" cy="690" r="15" fill="${atlasColors.symbol}"/><text x="90" y="695">${summary.max?.toLocaleString("it-IT", { useGrouping: "always" })} · area proporzionale al conteggio</text><text x="48" y="723">Aree chiare senza cerchio · valore zero</text>` : classes.map((bin, i) => `<rect x="${padding + i * 190}" y="690" width="172" height="12" fill="${bin.color}"/><text x="${padding + i * 190}" y="723">${escapeXml(scaleLabel(classes, i, activeIndicator.id.startsWith("variazione-")))}</text>`).join("")}
  <rect x="1010" y="690" width="140" height="12" fill="${atlasFill(null, classes)}"/><text x="1010" y="723">Senza dato</text>
  <text x="48" y="787">${escapeXml(activeIndicator.unitLabel)} · ${symbols ? "Il simbolo rappresenta il totale dell’area. Il punto interno serve soltanto a collocarlo." : activeIndicator.id.startsWith("variazione-") ? "Il confronto risente anche dei cambiamenti di localizzazione ISTAT." : "Classi per quantili. I valori uguali ricadono nella stessa classe."}</text>
  </g>
  <text x="${padding}" y="760" font-family="Arial, sans-serif" font-size="14" fill="hsl(215 25% 27%)">${escapeXml(
    `Fonte: ${metadata.sourceInstitution}, ${metadata.sourceYear}. ${unitCount(
      summary.availableCount,
      words,
    )} con dato; ${unitCount(summary.missingCount, words)} senza dato.`,
  )}</text>
</svg>`;

  saveAtlasFile(
    svg,
    "image/svg+xml",
    `mappa-censuaria-lamezia-${activeIndicator.id}.svg`,
  );
}

function saveAtlasFile(content: string, type: string, filename: string) {
  const blob = new Blob([content], { type: type + ";charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

function geometryToSvgPath(
  geometry: AtlanteGeometry,
  project: (position: AtlantePosition) => string,
) {
  if (geometry.type === "Polygon") {
    return polygonToSvgPath(geometry.coordinates, project);
  }
  return geometry.coordinates
    .map((polygon) => polygonToSvgPath(polygon, project))
    .join(" ");
}

function polygonToSvgPath(
  rings: AtlantePosition[][],
  project: (position: AtlantePosition) => string,
) {
  return rings
    .map((ring) =>
      ring.length > 0
        ? `M ${project(ring[0])} ${ring
            .slice(1)
            .map((position) => `L ${project(position)}`)
            .join(" ")} Z`
        : "",
    )
    .join(" ");
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
