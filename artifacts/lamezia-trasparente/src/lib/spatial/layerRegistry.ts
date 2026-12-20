import type {
  SpatialGeometry,
  SpatialGeometryRole,
  SpatialVerificationStatus,
} from "./contract";

export type SpatialLayerStatus =
  | "existing"
  | "pilot"
  | "in_development"
  | "planned";

export type SpatialAtlasStatus = "active" | "thematic" | "planned";

export type SpatialLayerGroup =
  | "reference"
  | "mobility"
  | "population"
  | "legality"
  | "public-investment"
  | "public-assets"
  | "services"
  | "culture"
  | "procurement";

export type SpatialGeometryType = SpatialGeometry["type"];

export type SpatialLayerId =
  | "electoral-estimates-2025-v01"
  | "municipal-boundary"
  | "bus-stops"
  | "night-priorities"
  | "cycleways"
  | "injury-road-segments"
  | "census-sections"
  | "confiscated-assets"
  | "public-works"
  | "pnrr-projects"
  | "public-assets"
  | "schools-services"
  | "cultural-assets"
  | "localised-contract-interventions";

export type SpatialLayerDefinition = {
  id: SpatialLayerId;
  title: string;
  description: string;
  group: SpatialLayerGroup;
  status: SpatialLayerStatus;
  atlasStatus: SpatialAtlasStatus;
  geometryTypes: SpatialGeometryType[];
  allowedGeometryRoles: SpatialGeometryRole[];
  entityTypes: string[];
  sourceLabel: string;
  dataPath?: string | null;
  fallbackDataPath?: string | null;
  defaultVisible: boolean;
  minimumVerification?: SpatialVerificationStatus | null;
  publicationRule: string;
  caveats: string[];
};

/**
 * Registro iniziale dei layer territoriali.
 *
 * È intenzionalmente indipendente dal viewer: Leaflet, GeoLibre o altri client
 * devono leggere la stessa definizione logica e gli stessi dati canonici. Un
 * eventuale `fallbackDataPath` è una distribuzione di continuità esplicita e
 * non sostituisce la sorgente primaria indicata da `dataPath`.
 * `atlasStatus` descrive la disponibilità nella superficie Atlante, non il
 * motore cartografico usato per renderizzare il layer.
 */
export const SPATIAL_LAYER_REGISTRY: SpatialLayerDefinition[] = [
  {
    id: "municipal-boundary",
    title: "Confine comunale",
    description:
      "Perimetro geografico di riferimento del Comune di Lamezia Terme.",
    group: "reference",
    status: "existing",
    atlasStatus: "active",
    geometryTypes: ["Polygon", "MultiPolygon"],
    allowedGeometryRoles: ["administrative_boundary"],
    entityTypes: ["municipality"],
    sourceLabel: "OpenStreetMap / Nominatim",
    dataPath: "/data/processed/territorio/lamezia_confine_comunale.geojson",
    defaultVisible: true,
    publicationRule:
      "Usare esclusivamente come perimetro amministrativo di riferimento; conservare attribuzione e provenienza e non associare al confine significati non presenti nella fonte.",
    caveats: [
      "Il layer è una geometria di riferimento derivata da OpenStreetMap/Nominatim e non sostituisce eventuali basi cartografiche ufficiali comunali o nazionali più autorevoli che dovessero diventare disponibili.",
    ],
  },
  {
    id: "census-sections",
    title: "Sezioni censuarie",
    description:
      "Geometrie ufficiali ISTAT 2021 con indicatori del Censimento permanente 2021 e 2023 selezionabili nell'Atlante.",
    group: "population",
    status: "existing",
    atlasStatus: "active",
    geometryTypes: ["Polygon", "MultiPolygon"],
    allowedGeometryRoles: ["census_area"],
    entityTypes: ["census_section"],
    sourceLabel:
      "ISTAT — Basi territoriali 2021 e dati per sezioni di censimento 2021 e 2023",
    dataPath:
      "/data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
    defaultVisible: true,
    publicationRule:
      "Usare le geometrie ISTAT processate e gli indicatori validati dichiarati nei metadati del dataset, mantenendo distinto un valore mancante dallo zero.",
    caveats: [
      "Le geometrie sono riferite al 2021, con indicatori del 2021 e del 2023. Solo le sezioni con valori in entrambi gli anni sono confrontabili.",
      "Non tutte le geometrie ufficiali dispongono di un valore per gli indicatori 2021 e 2023: la copertura deve restare visibile e i valori mancanti non vanno imputati.",
      "Non confondere sezioni censuarie con sezioni catastali, zone OMI, CAP o altre partizioni territoriali.",
    ],
  },
  {
    id: "confiscated-assets",
    title: "Beni confiscati",
    description:
      "Beni confiscati con localizzazione sufficientemente documentata e collegamento alla scheda pubblica.",
    group: "legality",
    status: "pilot",
    atlasStatus: "active",
    geometryTypes: ["Point", "Polygon", "MultiPolygon"],
    allowedGeometryRoles: ["asset_location", "parcel"],
    entityTypes: ["confiscated_asset"],
    sourceLabel: "ANBSC / localizzazioni redazionali qualificate",
    dataPath: "/api/beni-confiscati/geojson",
    fallbackDataPath:
      "/data/processed/territorio/beni_confiscati_lamezia.geojson",
    defaultVisible: false,
    minimumVerification: "machine_geocoded",
    publicationRule:
      "Fail-closed: pubblicare soltanto coordinate valide con provenienza geografica coerente e geoVerify=false; i record approssimati o ancora da verificare restano esclusi dal layer pubblico.",
    caveats: [
      "Le coordinate già presenti nei record non bastano da sole: devono essere accompagnate da provenienza e stato di verifica coerenti.",
      "Il feed API costruito dal database resta la distribuzione primaria, così le localizzazioni redazionali qualificate non vengono perse.",
      "Lo snapshot statico è soltanto un fallback di continuità ANBSC: espone copertura e motivi di esclusione senza sostituire il database o trasformare un errore in assenza di beni.",
      "La fotografia ANBSC corrente espone coordinate comunali, non posizioni dei singoli beni: questi record restano esclusi dal layer puntuale.",
      "Mantenere la mappa Leaflet esistente finché il layer canonico non è validato nell'Atlante.",
    ],
  },
  {
    id: "bus-stops",
    title: "Fermate bus mappate",
    description: "Solo fermate identificate in OpenStreetMap nella rete delle isocrone.",
    group: "mobility",
    status: "existing",
    atlasStatus: "thematic",
    geometryTypes: ["Point"],
    allowedGeometryRoles: ["facility_location"],
    entityTypes: ["bus_stop"],
    sourceLabel: "© OpenStreetMap contributors · ODbL",
    dataPath: "/data/mobilita/fermate-atlante.json",
    defaultVisible: false,
    publicationRule: "Solo fermate OSM con nodo. Escludere riferimenti indicativi e posizioni assenti.",
    caveats: ["Copertura parziale. Servizio da verificare con il gestore."],
  },
  {
    id: "night-priorities",
    title: "Luce e traffico",
    description: "Centro dei 30 tratti da verificare in base alla luce satellitare 2023–25 e al traffico giornaliero stimato.",
    group: "mobility",
    status: "existing",
    atlasStatus: "thematic",
    geometryTypes: ["Point"],
    allowedGeometryRoles: ["other"],
    entityTypes: ["night_road_priority"],
    sourceLabel: "EOG · VIIRS, Markelj et al. · CC BY 4.0, © OpenStreetMap contributors · ODbL",
    dataPath: "/notte/priorita-atlante.json",
    defaultVisible: false,
    publicationRule: "Solo centri dei tratti pubblicati nella graduatoria con rinvio ai dossier.",
    caveats: ["Il satellite rileva anche luci private. I punti non identificano guasti."],
  },
  {
    id: "cycleways",
    title: "Piste ciclabili mappate",
    description: "Tratti censiti in OpenStreetMap, inclusi raccordi e lati paralleli.",
    group: "mobility",
    status: "existing",
    atlasStatus: "thematic",
    geometryTypes: ["LineString"],
    allowedGeometryRoles: ["route"],
    entityTypes: ["cycleway"],
    sourceLabel: "© OpenStreetMap contributors · ODbL",
    dataPath: "/ciclabilita/rete.geojson",
    defaultVisible: false,
    publicationRule: "Solo geometrie OSM incluse nel conteggio delle piste. Escludere esempi, ipotesi e progetti.",
    caveats: ["Apertura e continuità da verificare."],
  },
  {
    id: "injury-road-segments",
    title: "Tratti con incidenti",
    description: "Chilometri con incidenti con lesioni nel 2023–2025 su A2, SS 18 e SS 280.",
    group: "mobility",
    status: "existing",
    atlasStatus: "thematic",
    geometryTypes: ["MultiLineString"],
    allowedGeometryRoles: ["route"],
    entityTypes: ["road_segment"],
    sourceLabel: "ACI–ISTAT · LIS 2023–2025",
    dataPath: "/ciclabilita/confronto.json",
    defaultVisible: false,
    publicationRule: "Solo tratti aggregati con almeno un incidente con lesioni. Nessuna posizione di singoli eventi.",
    caveats: ["Copertura parziale, tutti i veicoli. I conteggi non misurano il rischio per transito."],
  },
  {
    id: "electoral-estimates-2025-v01",
    title: "Sezioni elettorali stimate · Comunali 2025",
    description: "Ricostruzione LT079160-2025-v01 dai civici, con indicazione del supporto per sezione.",
    group: "reference",
    status: "pilot",
    // A thematic view keeps the permanent caveat and the 150 m mask together.
    // These are never selectable as ordinary census overlays.
    atlasStatus: "thematic",
    geometryTypes: ["Polygon", "MultiPolygon"],
    allowedGeometryRoles: ["approximate_area"],
    entityTypes: ["electoral_section"],
    sourceLabel: "Comune di Lamezia Terme, ANNCSU e ISTAT · elaborazione Lamezia Trasparente",
    dataPath: "/data/elezioni/2025/v01/sezioni_2025.geojson",
    defaultVisible: false,
    minimumVerification: "needs_review",
    publicationRule: "Solo nella vista elettorale con avviso permanente sui confini stimati. Esclusa la sezione 78.",
    caveats: [
      "Stradario di ottobre 2020, civici di dicembre 2026 e perimetro ISTAT del 2025.",
      "Nessuna certificazione comunale. Non usare per individuare il seggio o per altre consultazioni.",
    ],
  },
  {
    id: "public-works",
    title: "Opere pubbliche",
    description:
      "Opere e interventi pubblici con luogo di esecuzione verificabile.",
    group: "public-investment",
    status: "planned",
    atlasStatus: "planned",
    geometryTypes: [
      "Point",
      "LineString",
      "MultiLineString",
      "Polygon",
      "MultiPolygon",
    ],
    allowedGeometryRoles: ["intervention_site", "intervention_area", "route"],
    entityTypes: ["public_work", "project"],
    sourceLabel:
      "BDAP-MOP, Comune di Lamezia Terme e altre fonti pubbliche validate",
    defaultVisible: false,
    publicationRule:
      "Pubblicare soltanto la geometria del luogo o dell'area di intervento, non la sede del soggetto attuatore o dell'affidatario.",
    caveats: [
      "La granularità della localizzazione può variare tra edificio, strada, area e intero comune.",
    ],
  },
  {
    id: "pnrr-projects",
    title: "Progetti PNRR",
    description:
      "Progetti PNRR territorialmente localizzabili nel Comune di Lamezia Terme.",
    group: "public-investment",
    status: "planned",
    atlasStatus: "planned",
    geometryTypes: [
      "Point",
      "LineString",
      "MultiLineString",
      "Polygon",
      "MultiPolygon",
    ],
    allowedGeometryRoles: ["intervention_site", "intervention_area", "route"],
    entityTypes: ["pnrr_project"],
    sourceLabel: "ReGiS / Italia Domani / fonti amministrative collegate",
    defaultVisible: false,
    publicationRule:
      "La mappa deve rappresentare il luogo dell'intervento quando documentato; un'associazione al solo Comune non deve essere trasformata in un punto preciso.",
    caveats: [
      "Per progetti comunali senza localizzazione infra-comunale usare, se utile, un riferimento a livello comunale chiaramente dichiarato.",
    ],
  },
  {
    id: "public-assets",
    title: "Patrimonio pubblico",
    description:
      "Immobili, aree e strutture pubbliche con geometria verificabile.",
    group: "public-assets",
    status: "planned",
    atlasStatus: "planned",
    geometryTypes: ["Point", "Polygon", "MultiPolygon"],
    allowedGeometryRoles: ["asset_location", "facility_location", "parcel"],
    entityTypes: ["public_asset", "public_facility"],
    sourceLabel:
      "Comune di Lamezia Terme e altre fonti patrimoniali pubbliche validate",
    defaultVisible: false,
    publicationRule:
      "Associare ogni geometria al bene corretto e conservare la data di osservazione per evitare di presentare come attuale una situazione storica.",
    caveats: [],
  },
  {
    id: "schools-services",
    title: "Scuole e servizi",
    description:
      "Strutture scolastiche e servizi pubblici territorialmente identificabili.",
    group: "services",
    status: "planned",
    atlasStatus: "planned",
    geometryTypes: ["Point", "Polygon", "MultiPolygon"],
    allowedGeometryRoles: ["facility_location"],
    entityTypes: ["school", "public_service"],
    sourceLabel: "Fonti istituzionali e comunali validate",
    defaultVisible: false,
    publicationRule:
      "Usare la localizzazione della struttura o del servizio, con identificativo stabile e collegamento alla relativa entità.",
    caveats: [],
  },
  {
    id: "cultural-assets",
    title: "Beni culturali",
    description:
      "Beni e luoghi culturali collegabili alla lettura territoriale della città.",
    group: "culture",
    status: "planned",
    atlasStatus: "planned",
    geometryTypes: ["Point", "Polygon", "MultiPolygon"],
    allowedGeometryRoles: ["asset_location", "facility_location", "parcel"],
    entityTypes: ["cultural_asset"],
    sourceLabel: "Fonti culturali e istituzionali validate",
    defaultVisible: false,
    publicationRule:
      "Conservare separatamente localizzazione, fonte descrittiva e fonte della geometria quando non coincidono.",
    caveats: [],
  },
  {
    id: "localised-contract-interventions",
    title: "Contratti con intervento localizzato",
    description:
      "Contratti collegati a un luogo di esecuzione o a un'opera territorialmente verificabile.",
    group: "procurement",
    status: "planned",
    atlasStatus: "planned",
    geometryTypes: [
      "Point",
      "LineString",
      "MultiLineString",
      "Polygon",
      "MultiPolygon",
    ],
    allowedGeometryRoles: ["intervention_site", "intervention_area", "route"],
    entityTypes: ["contract"],
    sourceLabel: "ANAC e documentazione amministrativa collegata",
    defaultVisible: false,
    publicationRule:
      "Non usare supplier_registered_office o contracting_authority_office come sostituti del luogo di esecuzione. Se il contratto eredita la posizione da un'opera, conservare il collegamento all'entità territoriale sorgente.",
    caveats: [
      "Il numero di contratti mappabili sarà inferiore al numero totale di contratti: questa differenza deve essere mostrata come copertura, non colmata con geocodifiche improprie.",
    ],
  },
];

export function getSpatialLayer(
  layerId: string,
): SpatialLayerDefinition | null {
  return SPATIAL_LAYER_REGISTRY.find((layer) => layer.id === layerId) ?? null;
}

export function getSpatialLayersByGroup(
  group: SpatialLayerGroup,
): SpatialLayerDefinition[] {
  return SPATIAL_LAYER_REGISTRY.filter((layer) => layer.group === group);
}

export function getActiveAtlasSpatialLayers(): SpatialLayerDefinition[] {
  return SPATIAL_LAYER_REGISTRY.filter(
    (layer) => layer.atlasStatus === "active" && Boolean(layer.dataPath),
  );
}

export function getInitialAtlasVisibleLayerIds(
  requestedLayerIds: string[] = [],
): string[] {
  const activeLayers = getActiveAtlasSpatialLayers();
  const activeLayerIds = new Set<string>(activeLayers.map((layer) => layer.id));

  return Array.from(
    new Set([
      ...activeLayers
        .filter((layer) => layer.defaultVisible)
        .map((layer) => layer.id),
      ...requestedLayerIds.filter((layerId) => activeLayerIds.has(layerId)),
    ]),
  );
}
