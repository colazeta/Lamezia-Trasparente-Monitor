/**
 * Census of public, cultural and historic places, 24 December 2026.
 * Method, limits and excluded names: docs/geo/censimento-luoghi.md.
 * A link to a street or an area is present only when its source states it.
 */
import type { NamedPlace } from "./geo-landmarks";

/** Millidegrees and reading date, for a map window only. */
type Site = [osm: string, latitude: number, longitude: number, read: string];

const comune = (id: number, name: string) => ({
  source: "Comune di Lamezia Terme · " + name,
  sourceUrl: "https://comune.lamezia-terme.cz.it/it/vivere/" + id,
});
const heritage = (id: number) => ({
  source: "Catalogo generale dei beni culturali · scheda ICCD" + id,
  sourceUrl: "https://sigecweb.beniculturali.it/sigec/item/print/ICCD" + id,
});
const layers = {
  source: "D. Mastroianni, Layers 4, 2019, pp. 39–57",
  sourceUrl: "https://ojs.unica.it/index.php/layers/article/download/3473/3446",
};
const sportsPlan = {
  source: "Lameziaterme.it · impianti candidati ai fondi regionali, 2026",
  sourceUrl:
    "https://www.lameziaterme.it/lamezia-candida-11-impianti-sportivi-finanziamenti-regionali/",
};
const parishes = {
  source: "GCatholic · chiese della diocesi di Lamezia Terme",
  sourceUrl: "https://gcatholic.org/churches/local/lame1-n",
};
/** The same record names the place and its street. */
const on = (code: string, source: { source: string; sourceUrl: string }) => ({
  ...source,
  street: {
    id: "anncsu:" + code,
    source: source.source,
    url: source.sourceUrl,
  },
});

export const censusAreas: (NamedPlace & { kind: "microarea" })[] = [
  {
    key: "lungomare-falcone-borsellino",
    label: "Lungomare Falcone e Borsellino",
    aliases: ["Lungomare Falcone-Borsellino"],
    kind: "microarea",
    parentId: "loc:07916010007",
    ...comune(703046, "Lungomare Falcone-Borsellino, Marinella"),
  },
  {
    key: "terina",
    label: "Area archeologica di Terina",
    aliases: ["Scavi di Terina", "Parco archeologico di Terina"],
    kind: "microarea",
    ...comune(751422, "Area archeologica di Terina"),
  },
  {
    key: "giardino-botanico",
    label: "Giardino botanico",
    aliases: ["Giardino botanico di Lamezia Terme"],
    kind: "microarea",
    parentId: "area:sp-79",
    ...comune(702733, "Giardino botanico, SP 79"),
  },
  {
    key: "parco-san-pietro",
    label: "Parco urbano di San Pietro Lametino",
    aliases: ["Parco di San Pietro Lametino"],
    kind: "microarea",
    parentId: "loc:07916010010",
    ...on("1245818", comune(751228, "Parco urbano, via Sabotino")),
  },
];

export const censusBuildings: NamedPlace[] = [
  // Sport
  {
    key: "piscina-comunale",
    label: "Piscina comunale",
    aliases: ["Piscina comunale di Lamezia Terme"],
    ...on("1246097", comune(702730, "Piscina comunale, via De Sensi")),
  },
  {
    key: "palestra-agraria-savutano",
    label: "Palestra della scuola Agraria di Savutano",
    aliases: [
      "Palestra scuola Agraria Savutano",
      "Palestra dell’Istituto Agrario di Savutano",
    ],
    parentId: "quartiere:savutano",
    ...comune(751459, "Palestra scuola Agraria Savutano"),
  },
  {
    key: "palestra-rambaldi",
    label: "Palestra del Polo Rambaldi",
    aliases: ["Palestra Rambaldi"],
    source: "Corriere di Lamezia · bilancio dello sport, 3 settembre 2026",
    sourceUrl:
      "https://www.corrieredilamezia.it/attualita/2026_09_03/un-anno-di-sport-a-lamezia-terme-il-bilancio-dellassessore-salvatore-pirelli-tra-nuove-strutture-cantieri-e-grandi-eventi_66166/",
  },
  {
    key: "campo-acquadauzano",
    label: "Campo sportivo di Acquadauzano",
    aliases: ["Campo sportivo Acquadauzano", "Campo di Acquadauzano"],
    parentId: "loc:07916010001",
    ...sportsPlan,
  },
  {
    key: "campo-gabella",
    label: "Campo sportivo di Gabella",
    aliases: ["Campo sportivo Gabella", "Campo di Gabella"],
    parentId: "loc:07916010006",
    ...sportsPlan,
  },
  {
    key: "campetto-via-nazioni",
    label: "Campetto di via delle Nazioni",
    aliases: ["Campetto via delle Nazioni"],
    ...on("1245264", sportsPlan),
  },
  {
    key: "playground-argada",
    label: "Playground del Parco Argada",
    aliases: ["Playground del Parco Adelchi Argada"],
    parentId: "area:parco-argada",
    source: "LameziaInforma · progetto del playground, 8 novembre 2026",
    sourceUrl:
      "https://www.lameziainforma.it/istituzione/2026/11/08/passi-in-avanti-per-la-realizzazione-di-un-playground-in-una-porzione-del-parco-adelchi-argada/70172/",
  },
  // Stage, screen and culture
  {
    key: "tip-teatro",
    label: "TIP Teatro",
    ...on("1245025", {
      source: "Scenari Visibili · TIP Teatro, via Aspromonte",
      sourceUrl: "https://www.scenarivisibili.it/amerikatsi/",
    }),
  },
  {
    key: "ex-cinema-capitol",
    label: "Ex Cinema Capitol",
    aliases: ["Cinema Capitol"],
    parentId: "quartiere:nicastro",
    source: "Sambiase.com · Francesco Grandinetti e i cinema di Nicastro",
    sourceUrl:
      "https://sambiase.com/index.php?Itemid=26&catid=71&id=147%3Adon-ciccio-grandinetti-pioniere-del-cinematografo-a-nicastro-e-sambiase&option=com_content&view=article",
  },
  {
    key: "anfiteatro-savutano",
    label: "Anfiteatro di Savutano",
    parentId: "quartiere:savutano",
    source: "Comune di Lamezia Terme · eventi natalizi a Savutano, 2026",
    sourceUrl:
      "https://comune.lamezia-terme.cz.it/it/eventi/programma-eventi-natalizi-insieme-per-savutano-736959-736961-736963-736964-736965",
  },
  {
    key: "anfiteatro-lungomare",
    label: "Anfiteatro del lungomare Falcone e Borsellino",
    aliases: ["Anfiteatro sul lungomare Falcone e Borsellino"],
    parentId: "area:lungomare-falcone-borsellino",
    source: "il Lametino · corsa di inizio anno, 2019",
    sourceUrl:
      "https://www.lametino.it/sport/lamezia-corsa-e-tuffo-di-inizio-anno-per-l-asd-nik-run-for-nicholas-green.html",
  },
  {
    key: "museo-diocesano",
    label: "Museo diocesano",
    aliases: ["Museo diocesano di Lamezia Terme"],
    ...on("1245307", comune(751427, "Museo diocesano, piazza D’Ippolito")),
  },
  {
    key: "ecomuseo-memoria",
    label: "Ecomuseo Luogo della Memoria",
    aliases: ["Museo etnografico Luogo della Memoria"],
    parentId: "quartiere:sambiase",
    ...on("1245319", {
      source: "FAI · Ecomuseo Luogo della Memoria, via Ferruccio, Sambiase",
      sourceUrl:
        "https://fondoambiente.it/luoghi/eco-museo-luogo-della-memoria",
    }),
  },
  {
    key: "casa-libro-antico",
    label: "Casa del Libro Antico",
    ...on(
      "1245974",
      comune(702719, "Casa del libro antico, piazza Tommaso Campanella"),
    ),
  },
  {
    key: "civico-trame",
    label: "Civico Trame",
    ...on("1245220", comune(760415, "Civico Trame, via degli Oleandri")),
  },
  // Monuments and historic sites
  {
    key: "bastione-malta",
    label: "Bastione di Malta",
    parentId: "loc:07916026603",
    ...on("1245007", comune(702721, "Bastione di Malta, via Cappelli")),
  },
  {
    key: "terme-caronte",
    label: "Terme di Caronte",
    aliases: ["Complesso termale di Caronte"],
    parentId: "loc:07916010004",
    ...comune(751289, "Terme di Caronte"),
  },
  {
    key: "abbazia-quaranta-martiri",
    label: "Abbazia dei Quaranta Martiri",
    aliases: ["Abbazia dei Santi Quaranta Martiri"],
    source: "il Lametino · ruderi dell’abbazia, 2015",
    sourceUrl:
      "https://www.lametino.it/Cultura/lamezia-alla-riscoperta-dell-abbazia-dei-quaranta-martiri.html",
  },
  {
    key: "mulino-fate",
    label: "Antico Mulino delle Fate",
    aliases: ["Mulino delle Fate"],
    source: "Calabria Digital · Antico Mulino delle Fate, torrente Canne",
    sourceUrl:
      "https://www.calabriadigital.it/places/antico-mulino-delle-fate-di-lamezia-terme",
  },
  {
    key: "statua-federico-ii",
    label: "Statua di Federico II",
    aliases: ["Statua bronzea di Federico II", "Statua bronzea Federico II"],
    ...on("1245430", comune(702720, "Statua di Federico II, via Garibaldi")),
  },
  {
    key: "statua-ligea",
    label: "Statua della Sirena Ligea",
    aliases: ["Statua di Ligea"],
    parentId: "quartiere:nicastro",
    ...on("1245701", comune(702727, "Sirena Ligea, largo San Domenico")),
  },
  {
    key: "organo-marino",
    label: "La Voce del Vento – Organo marino",
    aliases: ["Organo marino di Lamezia Terme"],
    parentId: "area:lungomare-falcone-borsellino",
    ...comune(758419, "La Voce del Vento, lungomare Falcone-Borsellino"),
  },
  {
    key: "stazione-centrale",
    label: "Stazione di Lamezia Terme Centrale",
    aliases: ["Stazione Lamezia Terme Centrale"],
    ...on("1245249", {
      source: "Wikipedia · Lamezia Terme Centrale railway station",
      sourceUrl:
        "https://en.wikipedia.org/wiki/Lamezia_Terme_Centrale_railway_station",
    }),
  },
  // Historic buildings
  {
    key: "palazzo-greco-stella",
    label: "Palazzo Greco Stella",
    ...on("1245834", {
      source: "Palazzo Greco Stella · piazza Salvo d’Acquisto",
      sourceUrl: "https://www.palazzogrecostella.com/il-palazzo/",
    }),
  },
  {
    key: "ex-servizi-sociali",
    label: "Ex palazzo dei Servizi sociali",
    aliases: ["Ex sede dei Servizi sociali"],
    ...on("1245701", {
      source: "il Lametino · lavori in corso Numistrano, 3 settembre 2026",
      sourceUrl:
        "https://www.lametino.it/ultimora/lamezia-al-via-lavori-per-il-recupero-dellex-palazzo-dei-servizi-sociali-e-del-teatro-umberto.html",
    }),
  },
  {
    key: "casa-giovanni-nicotera",
    label: "Casa natale di Giovanni Nicotera",
    aliases: ["Palazzo Giovanni Nicotera"],
    parentId: "quartiere:sambiase",
    source: "Corriere di Lamezia · visita a Sambiase, 20 luglio 2021",
    sourceUrl:
      "https://www.corrieredilamezia.it/attualita/2021_07_20/lassociazione-le-citta-visibili-in-giro-per-sambiase-tra-vicoli-chiese-palazzi-murales-e-poeti_7278/",
  },
  {
    key: "seminario-vescovile",
    label: "Palazzo del Seminario vescovile",
    aliases: ["Seminario vescovile"],
    ...on("1245307", comune(751427, "Museo diocesano, piazza D’Ippolito")),
  },
  // Churches and shrines
  {
    key: "cattedrale",
    label: "Cattedrale dei Santi Pietro e Paolo",
    aliases: [
      "Cattedrale dei SS. Pietro e Paolo",
      "Cattedrale di Lamezia Terme",
      "Cattedrale di Nicastro",
    ],
    source: "Regione Calabria · Cattedrale dei Santi Pietro e Paolo",
    sourceUrl:
      "https://calabriastraordinaria.it/luoghi/cattedrale-dei-santi-pietro-e-paolo-lamezia-terme",
  },
  {
    key: "chiesa-san-pancrazio",
    label: "Chiesa di San Pancrazio",
    aliases: ["Chiesa matrice di San Pancrazio"],
    parentId: "quartiere:sambiase",
    ...heritage(15977549),
  },
  {
    key: "chiesa-santa-caterina",
    label: "Chiesa di Santa Caterina",
    ...heritage(14441291),
  },
  {
    key: "chiesa-santa-maria-maggiore",
    label: "Chiesa di Santa Maria Maggiore",
    ...heritage(14441371),
  },
  {
    key: "chiesa-veterana",
    label: "Chiesa della Veterana",
    aliases: ["Chiesa La Veterana"],
    ...heritage(14441360),
  },
  {
    key: "santuario-sant-antonio",
    label: "Santuario di Sant’Antonio di Padova",
    aliases: [
      "Santuario di Sant’Antonio",
      "Santuario Sant’Antonio da Padova",
      "Santuario di Sant’Antonio da Padova",
    ],
    ...heritage(16594328),
  },
  {
    key: "santuario-san-francesco",
    label: "Santuario di San Francesco di Paola",
    aliases: ["Santuario San Francesco di Paola"],
    parentId: "quartiere:sambiase",
    ...on("1245255", heritage(15977549)),
  },
  {
    key: "chiesa-carmine",
    label: "Chiesa del Carmine",
    aliases: [
      "Chiesa della Beata Vergine del Carmelo",
      "Chiesa della Beata Vergine del Carmine",
    ],
    parentId: "quartiere:sambiase",
    ...layers,
  },
  {
    // Not the parish of the same name on via delle Nazioni.
    key: "chiesa-san-giovanni",
    label: "Chiesa di San Giovanni Battista a Sant’Eufemia Vetere",
    aliases: ["Chiesa di San Giovanni Battista di Sant’Eufemia Vetere"],
    parentId: "loc:07916010012",
    ...layers,
  },
  {
    key: "chiesa-san-raffaele",
    label: "Chiesa di San Raffaele Arcangelo",
    aliases: [
      "Parrocchia San Raffaele Arcangelo",
      "Parrocchia di San Raffaele Arcangelo",
    ],
    source: "GCatholic · Chiesa San Raffaele Arcangelo",
    sourceUrl: "https://gcatholic.org/churches/italia/70295",
  },
  {
    key: "santuario-soccorso",
    label: "Chiesa di Santa Maria del Soccorso",
    aliases: ["Santuario della Madonna del Soccorso"],
    parentId: "loc:07916020027",
    ...parishes,
  },
  {
    key: "santuario-spina",
    label: "Santuario della Madonna della Spina",
    aliases: ["Santuario Madonna della Spina"],
    ...parishes,
  },
];

// © OpenStreetMap contributors, ODbL 1.0. Same objects as the public pages
// Tracce (read 22 December 2026) and Vivere Lamezia (read 23 December 2026).
export const censusSites: Record<string, Site> = {
  "area:terina": ["way/274565909", 38939, 16234, "2026-12-22"],
  "edificio:bastione-malta": ["way/274577332", 38930, 16222, "2026-12-22"],
  "edificio:terme-caronte": ["way/1323629041", 38975, 16259, "2026-12-22"],
  "edificio:abbazia-quaranta-martiri": [
    "node/9051868498",
    38984,
    16255,
    "2026-12-22",
  ],
  "edificio:mulino-fate": ["way/1056729376", 38984, 16326, "2026-12-22"],
  "edificio:statua-federico-ii": [
    "node/9710029495",
    38977,
    16322,
    "2026-12-22",
  ],
  "edificio:cattedrale": ["way/308263822", 38976, 16320, "2026-12-22"],
  "edificio:chiesa-santa-caterina": [
    "way/1056729363",
    38976,
    16320,
    "2026-12-22",
  ],
  "edificio:chiesa-veterana": ["way/1056729375", 38984, 16324, "2026-12-22"],
  "edificio:santuario-sant-antonio": [
    "way/1373611167",
    38974,
    16323,
    "2026-12-22",
  ],
  "edificio:santuario-san-francesco": [
    "way/596233757",
    38967,
    16280,
    "2026-12-22",
  ],
  "edificio:chiesa-carmine": ["way/596226686", 38968, 16285, "2026-12-22"],
  "edificio:chiesa-san-giovanni": [
    "way/1250596349",
    38944,
    16238,
    "2026-12-22",
  ],
  // Via Aspromonte: the municipal register places it two kilometres away.
  "edificio:tip-teatro": ["way/262132888", 38976, 16318, "2026-12-23"],
};
