import { Link } from "wouter";
import { useEffect, useMemo, useRef, useState } from "react";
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
  PanelLeftClose,
  ArrowLeft,
  ArrowUpRight,
  ChartColumn,
  ChevronDown,
  ChevronRight,
  Compass,
  Database,
  FlaskConical,
  History,
  Map as MapIcon,
  MapPinned,
  PanelLeftOpen,
  Scan,
  Table2,
  Trees,
  Vote,
  Share2,
  Info,
  ExternalLink,
  Layers,
  Maximize2,
  Minimize2,
  Search,
  X,
} from "lucide-react";
import { AtlasSearch, locality } from "@/components/atlas/AtlasSearch";
import { AreaDetail } from "@/components/atlas/AreaDetail";
import { AtlasContext } from "@/components/atlas/AtlasContext";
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
import "./atlasExplorer.css";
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
  bindTooltip?: (
    content: string,
    options?: { direction?: "top"; sticky?: boolean },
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
  const [loadState, setLoadState] = useState<LoadState>({
    status: "loading",
    layer: null,
    message: null,
  });
  const [selectedIndicatorId, setSelectedIndicatorId] = useState<string | null>(
    initial.indicator,
  );
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    initial.section,
  );
  const [hoveredSectionId, setHoveredSectionId] = useState<string | null>(null);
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
    let cancelled = false;

    loadAtlanteLayer()
      .then((layer) => {
        if (!cancelled) {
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
  }, []);

  const layer = loadState.status === "ready" ? loadState.layer : null;
  const collection = layer?.collection ?? null;
  const features = collection?.features ?? [];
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
  const hoveredFeature = hoveredSectionId
    ? (features.find((feature) => getSectionId(feature) === hoveredSectionId) ??
      null)
    : null;

  const [focusRequest, setFocusRequest] = useState<AtlanteFeature | null>(null);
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
              focusConfiscatedAssetId={focusConfiscatedAssetId}
              hoveredFeature={hoveredFeature}
              hoveredSectionId={hoveredSectionId}
              isDetailOpen={isDetailOpen}
              metadata={metadata}
              onCloseDetail={() => setDetailOpen(false)}
              onIndicatorSelect={setSelectedIndicatorId}
              onLayerVisibilityChange={setLayerVisibility}
              onOpenDetail={() => setDetailOpen(true)}
              onSectionSelect={selectSection}
              selectedBasemapId={selectedBasemapId}
              selectedFeature={selectedFeature}
              selectedSectionId={selectedSectionId}
              setHoveredSectionId={setHoveredSectionId}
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
                    document
                      .getElementById("atlante-mappa")
                      ?.scrollIntoView?.({ block: "start" });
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
                            features,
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
                                  features.map((feature) =>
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
            className="flex flex-wrap items-center gap-4 py-3 text-sm font-medium text-primary"
          >
            <a href="https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/geo/atlante-territoriale.md">
              Metodo e prossimi interventi ↗
            </a>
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
  focusConfiscatedAssetId,
  hoveredFeature,
  hoveredSectionId,
  isDetailOpen,
  metadata,
  onCloseDetail,
  onIndicatorSelect,
  onLayerVisibilityChange,
  onOpenDetail,
  onSectionSelect,
  selectedBasemapId,
  selectedFeature,
  selectedSectionId,
  setHoveredSectionId,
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
  features: AtlanteFeature[];
  focusConfiscatedAssetId: string | null;
  hoveredFeature: AtlanteFeature | null;
  hoveredSectionId: string | null;
  isDetailOpen: boolean;
  metadata: AtlanteLayerMetadata;
  onCloseDetail: () => void;
  onIndicatorSelect: (indicatorId: string) => void;
  onLayerVisibilityChange: (layerId: string, visible: boolean) => void;
  onOpenDetail: () => void;
  onSectionSelect: (sectionId: string) => void;
  selectedBasemapId: BasemapId;
  selectedFeature: AtlanteFeature | null;
  selectedSectionId: string | null;
  setHoveredSectionId: (sectionId: string | null) => void;
  setSelectedBasemapId: (basemapId: BasemapId) => void;
  summary: ReturnType<typeof buildAtlanteDistribution>;
  visibleLayerIds: string[];
}) {
  const [resetSignal, setResetSignal] = useState(0);
  const [panel, setPanel] = useState(
    () =>
      typeof window === "undefined" ||
      !window.matchMedia?.("(max-width: 760px)").matches,
  );
  const [tab, setTab] = useState<"Esplora" | "Livelli" | "Dati">(
    initial.layers.includes("census-sections") ? "Esplora" : "Livelli",
  );
  const [names, setNames] = useState(initial.names);
  const panelBody = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLElement>(null);
  const [smallScreen, setSmallScreen] = useState(
    () =>
      typeof window !== "undefined" &&
      !!window.matchMedia?.("(max-width: 760px)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia?.("(max-width: 760px)");
    const resize = () => {
      setSmallScreen(query.matches);
      setPanel(!query.matches);
    };
    query?.addEventListener?.("change", resize);
    return () => query?.removeEventListener?.("change", resize);
  }, []);
  const [opacity, setOpacity] = useState(initial.opacity);
  const [pins, setPins] = useState(() =>
    initial.pinned.filter((id) => features.some((f) => getSectionId(f) === id)),
  );
  const pinned = pins.flatMap((id) =>
    features.filter((f) => getSectionId(f) === id),
  );
  const camera = useRef<AtlasCamera | null>(initial.camera);
  const [shared, setShared] = useState("");
  const [focusBounds, setFocusBounds] = useState<LatLngBoundsExpression | null>(
    null,
  );
  const [focusLabel, setFocusLabel] = useState("");
  const [place, setPlace] = useState<string | null>(
    initial.place &&
      features.some(
        (f) =>
          f.properties?.istat_location_2021?.loc21_id === initial.place &&
          locality(f),
      )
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
            place: f.properties?.istat_location_2021?.loc21_id,
          },
        ];
      })
      .sort((a, b) => b.radius - a.radius);
  }, [symbols, points, features, activeIndicator, summary.max]);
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
        ? features.filter(
            (f) => f.properties?.istat_location_2021?.loc21_id === place,
          )
        : [],
    [features, place],
  );
  const focusOn = (areas: AtlanteFeature[]) => {
    const box = computeBounds({ type: "FeatureCollection", features: areas });
    if (box) setFocusBounds(toLeafletBounds(box));
  };
  useEffect(() => {
    if (focusRequest) {
      setFocusLabel("");
      setPlace(null);
      if (window.matchMedia?.("(max-width: 1070px)").matches) setPanel(false);
      focusOn([focusRequest]);
    }
  }, [focusRequest]);
  const [isFullPageMap, setFullPageMap] = useState(false);
  useEffect(() => {
    if (!isFullPageMap) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isFullPageMap]);
  useEffect(() => {
    if (shared !== "Link copiato") return;
    const t = window.setTimeout(() => setShared(""), 2400);
    return () => window.clearTimeout(t);
  }, [shared]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        !frame.current
      )
        return;
      const map = frame.current;
      if (map.getBoundingClientRect().bottom < 100) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (e.key !== "Escape") return;
      if (shared) setShared("");
      else if (panel && window.matchMedia?.("(max-width: 760px)").matches)
        closeTools();
      else if (isDetailOpen && selectedFeature) closeProfile();
      else if (isFullPageMap) setFullPageMap(false);
      else if (panel && map.contains(document.activeElement)) closeTools();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const visibleLayerIdSet = useMemo(
    () => new Set(visibleLayerIds),
    [visibleLayerIds],
  );
  const showMunicipalBoundary = visibleLayerIdSet.has("municipal-boundary");
  const showCensusSections = visibleLayerIdSet.has("census-sections");
  const showConfiscatedAssets = visibleLayerIdSet.has("confiscated-assets");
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

  if (!leafletBounds || !activeIndicator || !bounds) {
    return (
      <section className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        La mappa sarà disponibile quando almeno un indicatore territoriale sarà
        presente.
      </section>
    );
  }

  const isMobile = () => window.matchMedia?.("(max-width: 760px)").matches;
  const closeSmallPanel = () => {
    if (isMobile()) setPanel(false);
  };
  const selectOnMap = (id: string) => {
    onSectionSelect(id);
    if (window.matchMedia?.("(max-width: 1070px)").matches) setPanel(false);
  };
  function closeProfile() {
    onCloseDetail();
    requestAnimationFrame(() =>
      frame.current
        ?.querySelector<HTMLButtonElement>(".atlas-reopen")
        ?.focus({ preventScroll: true }),
    );
  }
  function closeTools() {
    setPanel(false);
    requestAnimationFrame(() =>
      frame.current
        ?.querySelector<HTMLButtonElement>(".atlas-open")
        ?.focus({ preventScroll: true }),
    );
  }
  function openTools(which: typeof tab, search = false) {
    setTab(which);
    setPanel(true);
    if (window.matchMedia?.("(max-width: 1070px)").matches) onCloseDetail();
    if (panelBody.current) panelBody.current.scrollTop = 0;
    requestAnimationFrame(() => {
      if (search)
        frame.current
          ?.querySelector<HTMLInputElement>(".atlas-search input")
          ?.focus({ preventScroll: true });
      else
        frame.current
          ?.querySelector<HTMLButtonElement>(
            ".atlas-panel [aria-pressed=true].atlas-tab",
          )
          ?.focus({ preventScroll: true });
    });
  }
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
    setResetSignal((v) => v + 1);
    onCloseDetail();
  };
  const hasDetail = !!(isDetailOpen && selectedFeature && showCensusSections);
  const sectionsOn = () => {
    onLayerVisibilityChange("census-sections", true);
    setTab("Esplora");
  };
  const placeStats = buildAtlanteDistribution(
    placeSections.map((f) => readIndicatorValue(f, activeIndicator)),
  );
  async function share() {
    const href =
      window.location.origin +
      atlasBasePath +
      atlasViewHref(
        {
          layers: visibleLayerIds,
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
      );
    try {
      await navigator.clipboard.writeText(href);
      setShared("Link copiato");
    } catch {
      setShared(href);
    }
  }
  const tabs = (mobile = false) => (
    <div
      className={mobile ? "atlas-dock" : "atlas-tabs"}
      role="group"
      aria-label="Strumenti dell’Atlante"
    >
      {(
        [
          ["Esplora", Compass],
          ["Livelli", Layers],
          ["Dati", Database],
        ] as const
      ).map(([name, Icon]) => (
        <button
          key={name}
          type="button"
          aria-pressed={panel && tab === name}
          className="atlas-tab"
          onClick={() => openTools(name)}
        >
          <Icon size={17} aria-hidden />
          {name}
        </button>
      ))}
    </div>
  );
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
      {!panel && (
        <button
          type="button"
          className="atlas-open"
          aria-label="Cerca e scegli livelli"
          onClick={() =>
            openTools(
              showCensusSections ? "Esplora" : "Livelli",
              !!isMobile() && showCensusSections,
            )
          }
        >
          <PanelLeftOpen size={19} aria-hidden />
          <Search size={19} aria-hidden />
          <span>Atlante territoriale</span>
          <span>
            {showCensusSections && dataStatus === "official"
              ? "Cerca nell’Atlante"
              : "Apri l’Atlante"}
          </span>
        </button>
      )}
      <div className="atlas-toolbar" inert={smallScreen && panel}>
        {dataStatus === "official" && (
          <button
            type="button"
            className="atlas-share-button"
            aria-label="Copia link alla mappa"
            title="Copia link alla mappa"
            onClick={() => void share()}
          >
            <Share2 size={17} aria-hidden />
            <span>Condividi</span>
          </button>
        )}
        {showCensusSections && (
          <UtilityButton
            label="Scarica mappa censuaria in SVG"
            onClick={() =>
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
              })
            }
          >
            <Download className="h-3.5 w-3.5" />
          </UtilityButton>
        )}
        <UtilityButton
          label={isFullPageMap ? "Esci dalla pagina intera" : "Pagina intera"}
          pressed={isFullPageMap}
          onClick={() => setFullPageMap(!isFullPageMap)}
        >
          {isFullPageMap ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </UtilityButton>
      </div>
      {shared && (
        <div
          role="status"
          className="atlas-share rounded-xl border border-border bg-card p-3 text-xs shadow-lg"
        >
          {shared.startsWith("http") ? (
            <input
              readOnly
              aria-label="Link alla mappa"
              onFocus={(e) => e.currentTarget.select()}
              value={shared}
            />
          ) : (
            shared
          )}
          <button
            className="pl-4 underline"
            type="button"
            onClick={() => setShared("")}
          >
            Chiudi
          </button>
        </div>
      )}
      {showCensusSections && (
        <button
          className="atlas-skip sr-only focus:not-sr-only"
          type="button"
          onClick={() => go("atlante-dati-censuari")}
        >
          Salta la mappa e consulta la tabella
        </button>
      )}
      {!panel && !hasDetail && tabs(true)}
      {panel && (
        <div
          className="atlas-panel"
          role="region"
          aria-label="Esplora la città"
        >
          <div className="atlas-panel-heading">
            <span className="atlas-emblem">
              <MapIcon size={22} strokeWidth={1.85} aria-hidden />
            </span>
            <div>
              <p>Atlante territoriale</p>
              <span>Lamezia Terme</span>
            </div>
            <button
              type="button"
              aria-label="Nascondi pannello"
              title="Nascondi pannello"
              onClick={closeTools}
            >
              <PanelLeftClose size={19} />
              <X size={20} />
            </button>
          </div>
          {showCensusSections && dataStatus === "official" && (
            <AtlasSearch
              features={features}
              indicators={availableIndicators}
              onSelect={(id) => {
                selectOnMap(id);
                focusOn(features.filter((f) => getSectionId(f) === id));
                setFocusLabel("");
                setPlace(null);
              }}
              onIndicator={choose}
              onLocality={(code) => {
                const areas = features.filter(
                  (f) => f.properties?.istat_location_2021?.loc21_id === code,
                );
                setPlace(code);
                setTab("Esplora");
                if (panelBody.current) panelBody.current.scrollTop = 0;
                setFocusLabel(
                  locality(areas[0]) + " · località statistica ISTAT 2021",
                );
                focusOn(areas);
                onCloseDetail();
                closeSmallPanel();
              }}
              onStreet={(street) => {
                setPlace(null);
                setFocusLabel(
                  street.name + " · inquadratura indicativa ANNCSU",
                );
                setFocusBounds(street.bounds as [number, number][]);
                onCloseDetail();
                closeSmallPanel();
              }}
            />
          )}
          {tabs()}
          <div ref={panelBody} className="atlas-panel-body">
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
                    <p>
                      Località statistica ISTAT 2021. I confini amministrativi
                      dei quartieri restano da verificare.
                    </p>
                    <details className="mt-1">
                      <summary className="cursor-pointer font-semibold text-primary">
                        Profilo della località
                      </summary>
                      <p>
                        Somma dei conteggi disponibili e mediana delle sezioni
                        per gli altri indicatori. Una copertura parziale limita
                        il confronto.
                      </p>
                      <dl>
                        {availableIndicators.map((def) => {
                          const stats = buildAtlanteDistribution(
                            placeSections.map((f) =>
                              readIndicatorValue(f, def),
                            ),
                          );
                          return (
                            <div key={def.id} className="border-t py-1">
                              <dt>
                                {def.label}
                                {def.period ? "" : " · 2023"}
                              </dt>
                              <dd className="font-semibold">
                                {formatAtlanteValue(
                                  def.valueKind === "conteggio"
                                    ? stats.sum
                                    : stats.median,
                                  def.unitLabel,
                                )}{" "}
                                · {stats.availableCount}/{stats.totalCount}
                              </dd>
                            </div>
                          );
                        })}
                      </dl>
                    </details>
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
                <p className="atlas-fine">
                  {hoveredFeature
                    ? getSectionPublicLabel(hoveredFeature) +
                      " · " +
                      formatProfileValue(
                        readIndicatorValue(hoveredFeature, activeIndicator),
                        activeIndicator.unitLabel,
                      )
                    : selectedFeature
                      ? getSectionPublicLabel(selectedFeature) + " selezionata"
                      : "Tocca un’area oppure usa la tabella sotto la mappa."}
                </p>
              </>
            )}
            <div hidden={tab !== "Livelli"}>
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
                      Nomi delle località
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
                  className="mt-2 text-[11px] font-medium leading-4 text-destructive"
                >
                  {municipalBoundaryState.message}
                </p>
              ) : null}
              {showConfiscatedAssets && confiscatedAssetsCoverage ? (
                <p
                  aria-live="polite"
                  className={`mt-2 text-[11px] leading-4 ${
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
                {showCensusSections && (
                  <button
                    type="button"
                    onClick={() => go("atlante-dati-censuari")}
                  >
                    <Table2 /> Tabella delle sezioni <ChevronRight />
                  </button>
                )}
                <button type="button" onClick={() => go("storia-comunale")}>
                  <History /> Censimenti storici <ChevronRight />
                </button>
                <button type="button" onClick={() => go("consumo-suolo")}>
                  <Trees /> Consumo di suolo <ChevronRight />
                </button>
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
            <button
              type="button"
              className="atlas-table-link"
              aria-label="Apri tabella accessibile"
              onClick={() => go("atlante-dati-censuari")}
            >
              <Table2 size={17} aria-hidden /> Tabella delle sezioni{" "}
              <span>{features.length}</span>
              <ChevronRight size={16} aria-hidden />
            </button>
          )}
        </div>
      )}
      <div className="atlas-canvas" inert={smallScreen && panel}>
        <div className="atlas-tools">
          <UtilityButton label="Reimposta vista" onClick={reset}>
            <Scan size={20} />
          </UtilityButton>
        </div>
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
            focusBounds={focusBounds}
            panel={panel}
            detail={hasDetail}
          />
          <AtlasContext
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
              key={activeIndicator.id}
              data={mapData as unknown as GeoJSON.GeoJsonObject}
              onEachFeature={(geoFeature, mapLayer) => {
                bindSectionLayer({
                  activeIndicator,
                  feature: geoFeature as unknown as AtlanteFeature,
                  layer: mapLayer,
                  onSectionSelect: selectOnMap,
                  setHoveredSectionId,
                });
              }}
              style={(geoFeature) =>
                getFeatureStyle({
                  activeIndicator,
                  feature: geoFeature as unknown as AtlanteFeature,
                  hoveredSectionId,
                  selectedSectionId,
                  pins,
                  opacity,
                  scale,
                  symbols,
                  place,
                })
              }
            />
          ) : null}
          {showCensusSections &&
            circles.map(({ id, point, radius, place: area }) => (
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
            ))}
          {showMunicipalBoundary ? (
            <MunicipalBoundaryAtlasLayer state={municipalBoundaryState} />
          ) : null}
          {showConfiscatedAssets ? (
            <ConfiscatedAssetsAtlasLayer
              focusEntityId={focusConfiscatedAssetId}
              state={confiscatedAssetsState}
            />
          ) : null}
        </MapContainer>

        {dataStatus === "demo" && (
          <strong className="atlas-note">
            Dato dimostrativo · nessuna analisi reale
          </strong>
        )}
        {dataStatus === "official" &&
          showCensusSections &&
          (focusLabel || place || isChange) && (
            <div className="atlas-note">
              {(focusLabel || placeSections.length > 0) && (
                <p>
                  {focusLabel ||
                    locality(placeSections[0]) +
                      " · località statistica ISTAT 2021"}
                </p>
              )}
              {place && (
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
              {isChange && (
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
        {showCensusSections && selectedFeature && isDetailOpen ? (
          <AreaDetail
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
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-xs text-muted-foreground">
      <span className="font-semibold text-foreground">
        {formatSectionCount(summary.availableCount)} con dato
      </span>
      <span>{formatSectionCount(summary.missingCount)} senza dato</span>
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
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                href={metadata.sourcePages.geometries}
                rel="noreferrer"
                target="_blank"
              >
                Geometrie ISTAT <ExternalLink className="h-3 w-3" />
              </a>
            ) : null}
            {metadata.sourcePages?.variables ? (
              <a
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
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
            {formatInteger(summary.availableCount)} sezioni hanno un valore e{" "}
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
                {n.toLocaleString("it-IT")}
              </span>
            ))}
            <span>n.d. · {summary.missingCount}</span>
          </span>
        </summary>
        L’area del cerchio è proporzionale al conteggio della sezione. Il centro
        serve a posizionare il simbolo. Le {summary.zeroCount} sezioni a zero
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
          <span>{change ? "Calo" : summary.min?.toLocaleString("it-IT")}</span>
          <span>
            <span
              className="mr-1 inline-block h-2 w-3 border border-dashed"
              style={{ background: atlasFill(null, scale) }}
            />
            n.d. · {summary.missingCount}
          </span>
          <span>
            {change ? "Aumento" : summary.max?.toLocaleString("it-IT")}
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
        {summary.zeroCount} sezioni a zero. N.d. indica dato assente o non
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

function UtilityButton({
  children,
  label,
  onClick,
  pressed,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  pressed?: boolean;
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={pressed}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      onClick={onClick}
      title={label}
      type="button"
    >
      {children}
    </button>
  );
}

function MapViewResetter({
  bounds,
  resetSignal,
  initial,
  camera,
  focusBounds,
  panel,
  detail,
}: {
  bounds: LatLngBoundsExpression;
  resetSignal: number;
  initial: AtlasCamera | null;
  camera: React.MutableRefObject<AtlasCamera | null>;
  focusBounds: LatLngBoundsExpression | null;
  panel: boolean;
  detail: boolean;
}) {
  const map = useMap();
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
    return () => {
      map.off?.("moveend", save);
      resize?.disconnect();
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
        paddingTopLeft: [
          mobile ? 12 : panel ? left + 12 : 24,
          mobile ? (focus ? 108 : 68) : focus ? 94 : 35,
        ],
        paddingBottomRight: [
          mobile ? 12 : detail && focus ? 390 : 48,
          mobile
            ? detail
              ? bottom + 18
              : 170
            : focus
              ? 110
              : size?.x < 1240 && panel
                ? 120
                : 48,
        ],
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
  return new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0 }).format(
    value,
  );
}

function formatSectionCount(count: number) {
  return `${formatInteger(count)} ${count === 1 ? "sezione" : "sezioni"}`;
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
  hoveredSectionId,
  selectedSectionId,
  pins,
  opacity,
  scale,
  symbols,
  place,
}: {
  activeIndicator: AtlanteIndicatorDefinition;
  feature: AtlanteFeature;
  hoveredSectionId: string | null;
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
  const hover = id === hoveredSectionId;
  const pinned = pins.includes(id);
  const dim =
    place &&
    feature.properties?.istat_location_2021?.loc21_id !== place &&
    !selected &&
    !pinned;
  return {
    color:
      selected || hover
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
    weight: selected ? 4 : hover || pinned ? 3 : 0.9,
  };
}

function bindSectionLayer({
  activeIndicator,
  feature,
  layer,
  onSectionSelect,
  setHoveredSectionId,
}: {
  activeIndicator: AtlanteIndicatorDefinition;
  feature: AtlanteFeature;
  layer: SectionLayer;
  onSectionSelect: (sectionId: string) => void;
  setHoveredSectionId: (sectionId: string | null) => void;
}) {
  const sectionId = getSectionId(feature);
  const label = `${getSectionPublicLabel(feature)} (${sectionId}): ${formatAtlanteValue(
    readIndicatorValue(feature, activeIndicator),
    activeIndicator.unitLabel,
  )}`;

  layer.bindTooltip?.(escapeXml(label), { direction: "top", sticky: true });
  layer.on({
    click: () => onSectionSelect(sectionId),
    mouseout: () => setHoveredSectionId(null),
    mouseover: () => setHoveredSectionId(sectionId),
  });
  layer.on("add", () => {
    const element = layer.getElement?.();
    if (!element) return;
    element.setAttribute("aria-label", label);
    element.setAttribute("role", "button");
    element.setAttribute("tabindex", "0");
    element.addEventListener("blur", () => setHoveredSectionId(null));
    element.addEventListener("focus", () => setHoveredSectionId(sectionId));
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
}: {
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
  ${symbols ? `<circle cx="65" cy="690" r="15" fill="${atlasColors.symbol}"/><text x="90" y="695">${summary.max?.toLocaleString("it-IT")} · area proporzionale al conteggio</text><text x="48" y="723">Sezioni chiare senza cerchio · valore zero</text>` : classes.map((bin, i) => `<rect x="${padding + i * 190}" y="690" width="172" height="12" fill="${bin.color}"/><text x="${padding + i * 190}" y="723">${escapeXml(scaleLabel(classes, i, activeIndicator.id.startsWith("variazione-")))}</text>`).join("")}
  <rect x="1010" y="690" width="140" height="12" fill="${atlasFill(null, classes)}"/><text x="1010" y="723">Senza dato</text>
  <text x="48" y="787">${escapeXml(activeIndicator.unitLabel)} · ${symbols ? "Il simbolo rappresenta il totale della sezione. Il punto interno serve soltanto a collocarlo." : activeIndicator.id.startsWith("variazione-") ? "Il confronto risente anche dei cambiamenti di localizzazione ISTAT." : "Classi per quantili. I valori uguali ricadono nella stessa classe."}</text>
  </g>
  <text x="${padding}" y="760" font-family="Arial, sans-serif" font-size="14" fill="hsl(215 25% 27%)">${escapeXml(
    `Fonte: ${metadata.sourceInstitution}, ${metadata.sourceYear}. ${formatSectionCount(
      summary.availableCount,
    )} con dato; ${formatSectionCount(summary.missingCount)} senza dato.`,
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
