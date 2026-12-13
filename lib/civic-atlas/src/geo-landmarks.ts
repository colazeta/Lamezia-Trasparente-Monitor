/**
 * Public structures and named neighbourhoods from already published records.
 * Only explicitly verified landmark points in proposalGeography are copied.
 * A label by itself never supplies coordinates or a census assignment.
 */
type NamedPlace = {
  key: string;
  label: string;
  aliases?: string[];
  source: string;
  sourceUrl?: string;
  parentId?: string;
  lat?: number;
  lon?: number;
};

const polling = {
  source: "Comune di Lamezia Terme · sedi scolastiche nel prospetto seggi 2021",
  sourceUrl:
    "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/elezioni%20REGIONALI%202021/prospetto-ubicazione-seggi.pdf",
};
const project = (id: number) => ({
  source: "Comune di Lamezia Terme · scheda PNRR " + id,
  sourceUrl:
    "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/" + id,
});
const council = {
  source: "City One · anticipazioni del Consiglio comunale",
  sourceUrl:
    "https://www.cityonelamezia.it/convocato-consiglio-comunale-di-lamezia-terme-in-prossimita-del-ferragosto/",
};
const proposal = {
  source: "Lamezia Trasparente · ambiti descrittivi delle proposte",
  sourceUrl:
    "https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/proposal-geography-provenance.md",
};

// The three historical labels are for navigation only. Point coordinates are
// from quartieriGeoJson in artifacts/api-server/src/data/gis.ts.
export const neighbourhoods: NamedPlace[] = [
  {
    key: "nicastro",
    label: "Nicastro",
    lat: 38.9758,
    lon: 16.3185,
    parentId: "loc:07916010008",
    ...proposal,
  },
  {
    key: "sambiase",
    label: "Sambiase",
    lat: 38.9653632,
    lon: 16.2847257,
    parentId: "loc:07916010008",
    ...proposal,
  },
  { key: "bella", label: "Bella", ...polling },
  { key: "capizzaglie", label: "Capizzaglie", ...proposal },
  { key: "savutano", label: "Savutano", ...proposal },
  {
    key: "san-teodoro",
    label: "San Teodoro",
    aliases: ["S. Teodoro"],
    ...project(3295),
  },
  { key: "timpone", label: "Timpone", ...project(3295) },
  { key: "anzaro", label: "Anzaro", ...project(3283) },
];

// School names must include the school type. In particular, "Fiorentino"
// alone does not distinguish the classical senior school and middle school.
const schoolNames: [string, string, string?, string?][] = [
  ["maggiore-perri", "Maggiore Perri"],
  ["pitagora", "Pitagora"],
  ["manzoni", "A. Manzoni", undefined, "Manzoni"],
  ["nicotera", "G. Nicotera"],
  ["bella", "Bella", "quartiere:bella"],
  ["san-teodoro", "San Teodoro", "quartiere:san-teodoro", "S. Teodoro"],
  ["zangarona", "Zangarona", "loc:07916010014"],
  ["fronti", "Fronti", "loc:07916010005"],
  ["canneto", "Canneto"],
  ["piazza-dicembre", "Piazza 5 Dicembre", "quartiere:sambiase"],
  ["acquafredda", "Acquafredda", "loc:07916010002"],
  ["caronte", "Caronte", "loc:07916010004"],
  ["viale-nazioni", "Viale delle Nazioni", "loc:07916010011"],
  [
    "san-pietro",
    "San Pietro Lametino",
    "loc:07916010010",
    "S. Pietro Lametino",
  ],
  ["mancuso", "Mancuso"],
  ["scina", "Scinà"],
  ["tripodi", "Tripodi"],
  ["barbuto", "Barbuto"],
];

const sportsCentre = {
  source: "LameziaInforma · 17 maggio 2026",
  sourceUrl:
    "https://www.lameziainforma.it/sport/2026/05/17/una-cittadella-dello-sport-paraolimpico-allingresso-di-lamezia-terme-la-proposta-della-regione/67336/",
};

// Local text references outside the pinned gazetteers have no map coordinates.
export const otherPlaces: (NamedPlace & { kind: "microarea" | "strada" })[] = [
  {
    key: "stretto",
    label: "Località Stretto",
    kind: "microarea",
    ...sportsCentre,
  },
  { key: "mitoio", label: "Parco Mitoio", kind: "microarea", ...project(3279) },
  {
    key: "bagni",
    label: "Fiume Bagni",
    aliases: ["Torrente Bagni", "foce del Bagni"],
    kind: "microarea",
    ...project(3279),
  },
  {
    key: "via-mennea",
    label: "Via Pietro Mennea",
    kind: "strada",
    source: "il Lametino · tratto fra via del Progresso e il palazzetto",
    sourceUrl:
      "https://www.lametino.it/ultimora/lamezia-lallarme-dei-residenti-senza-illuminazione-tratto-via-del-progresso-nuovo-palazzetto-pronti-a-lanciare-petizione.html",
  },
];

export const landmarks: NamedPlace[] = [
  ...schoolNames.map(([key, name, parentId, alias]) => ({
    key: "scuola-" + key,
    label: "Scuola " + name,
    parentId,
    aliases: [
      "edificio scolastico",
      "plesso",
      "plesso scolastico",
      "scuola",
      "scuola elementare",
      "scuola primaria",
      "scuola media",
      "scuola media statale",
      "scuola materna",
    ].flatMap((prefix) =>
      [name, ...(alias ? [alias] : [])].map((n) => prefix + " " + n),
    ),
    ...polling,
  })),
  {
    key: "stadio-carlei",
    label: "Stadio Carlei",
    parentId: "area:stretto",
    ...sportsCentre,
  },
  {
    key: "mensa-ardito-don-bosco",
    label: "Mensa presso l’Istituto Comprensivo Ardito – Don Bosco",
    ...project(3239),
  },
  {
    key: "rambaldi-de-fazio",
    label: "Polo tecnologico professionale Rambaldi-De Fazio",
    aliases: ["polo Rambaldi-De Fazio", "istituto Rambaldi-De Fazio"],
    source: "il Lametino · accesso al polo scolastico",
    sourceUrl:
      "https://www.lametino.it/ultimora/lamezia-nuovo-cdu-provincia-intervenga-per-migliorare-laccesso-al-polo-rambaldi-de-fazio.html",
  },
  { key: "liceo-fiorentino", label: "Liceo classico Fiorentino", ...polling },
  {
    key: "media-fiorentino",
    label: "Scuola media Fiorentino",
    aliases: ["Scuola media statale Fiorentino"],
    ...polling,
  },
  {
    key: "plesso-rose",
    label: "Plesso scolastico di via delle Rose",
    aliases: [
      "plesso scolastico via delle Rose",
      "plesso di via delle Rose",
      "plesso via delle Rose",
      "scuola di via delle Rose",
    ],
    parentId: "anncsu:1245266",
    ...project(3310),
  },
  {
    key: "nido-estia",
    label: "Asilo nido Estia",
    aliases: ["nido Estia", "nido d'infanzia Estia"],
    ...project(3304),
  },
  {
    key: "nido-nike",
    label: "Asilo nido Nike",
    aliases: ["nido Nike", "nido d'infanzia Nike"],
    ...project(3302),
  },
  {
    key: "nido-ligea",
    label: "Nido d’infanzia Ligea",
    aliases: ["nido Ligea", "asilo nido Ligea"],
    ...project(3309),
  },
  {
    key: "stadio-renda",
    label: "Stadio Gianni Renda",
    aliases: [
      "stadio Renda",
      "stadio G. Renda",
      "stadio comunale G. Renda",
      "stadio comunale Gianni Renda",
    ],
    parentId: "quartiere:sambiase",
    ...project(3238),
  },
  {
    key: "stadio-riga",
    label: "Stadio Rocco Riga",
    aliases: ["stadio Riga", "stadio R. Riga", "stadio comunale Rocco Riga"],
    parentId: "loc:07916010011",
    ...project(3237),
  },
  {
    key: "castello-normanno-svevo",
    label: "Castello Normanno-Svevo",
    ...council,
  },
  {
    key: "teatro-grandinetti",
    label: "Teatro comunale Grandinetti",
    aliases: ["teatro Grandinetti"],
    ...council,
  },
  {
    key: "teatro-costabile",
    label: "Teatro Politeama Franco Costabile",
    aliases: [
      "teatro Franco Costabile",
      "teatro Costabile",
      "Politeama Franco Costabile",
      "Politeama Costabile",
    ],
    parentId: "quartiere:sambiase",
    source: "Corriere di Lamezia · 17 novembre 2026",
    sourceUrl:
      "https://www.corrieredilamezia.it/politica/2026_11_17/lamezia-progetto-civico-italia-dove-finito-il-teatro-costabile_68412/",
  },
  {
    key: "ex-cinema-grandinetti",
    label: "Ex Cinema Grandinetti",
    aliases: [
      "ex Cinema Teatro Grandinetti",
      "Cinema Teatro Grandinetti di Sambiase",
      "cinema Grandinetti",
    ],
    lat: 38.96586,
    lon: 16.27891,
    parentId: "quartiere:sambiase",
    source: "OpenStreetMap / Mapcarta · way 596701561",
    sourceUrl: "https://mapcarta.com/W596701561",
  },
  {
    key: "palasparti",
    label: "Palazzetto dello Sport Alfio Sparti",
    aliases: ["PalaSparti", "Pala Sparti"],
    lat: 38.96492,
    lon: 16.2959,
    parentId: "quartiere:sambiase",
    source: "OpenStreetMap / Mapcarta · way 303144181",
    sourceUrl: "https://mapcarta.com/W303144181",
  },
  {
    key: "ospedale-giovanni-paolo-ii",
    label: "Presidio ospedaliero Giovanni Paolo II",
    aliases: [
      "Area ospedaliera Giovanni Paolo II",
      "Ospedale Giovanni Paolo II",
      "P.O. Giovanni Paolo II",
      "Ospedale Giovanni Paolo Secondo",
      "Presidio ospedaliero Giovanni Paolo Secondo",
    ],
    // The proposals disagree on the quarter. Keep the official point only.
    lat: 38.9583756,
    lon: 16.3001498,
    source: "Regione Calabria · DGR 720/2023, strutture ospedaliere",
    sourceUrl:
      "https://www.regione.calabria.it/wp-content/uploads/2023/12/dgr--720----del-15.12.2023-_.pdf",
  },
];
