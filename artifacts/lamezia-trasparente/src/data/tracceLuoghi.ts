import type { Related } from "./tracce";

export type HistoricPlace = {
  name: string;
  /** Representative position, WGS84. */
  at: [latitude: number, longitude: number];
  /** OpenStreetMap object the position comes from, ODbL 1.0. */
  osm?: string;
  /** The position orients the reader and does not locate a building. */
  approximate?: true;
  /** Place id in the Atlante territoriale. */
  atlas?: string;
  /** Locality card in the Atlante that also lists the place. */
  within?: string;
  related?: Related[];
};

// Positions read from OpenStreetMap on 22 December 2026. Hamlets without an
// object use the centre of their ISTAT 2021 locality. See
// docs/tracce-del-lametino.md before adding or moving a place.
export const places = {
  castello: {
    name: "Castello di Nicastro",
    at: [38.98164, 16.32388],
    osm: "way/264774159",
    atlas: "edificio:castello-normanno-svevo",
    related: [
      {
        kind: "comune",
        label: "contratti, programma e Consiglio",
        href: "/temi/?luogo=edificio%3Acastello-normanno-svevo",
      },
    ],
  },
  "san-teodoro": {
    name: "Rione San Teodoro",
    at: [38.98071, 16.32341],
    osm: "way/1056729372",
    approximate: true,
    atlas: "quartiere:san-teodoro",
  },
  veterana: {
    name: "La Veterana",
    at: [38.98374, 16.32448],
    osm: "way/1056729375",
    atlas: "edificio:chiesa-veterana",
  },
  mulino: {
    name: "Mulino delle Fate",
    at: [38.98374, 16.32645],
    osm: "way/1056729376",
    atlas: "edificio:mulino-fate",
  },
  timpone: {
    name: "Timpone",
    at: [38.97803, 16.32228],
    osm: "node/9710020837",
    approximate: true,
  },
  // In Palazzo Nicotera. Position from the municipal record of the building,
  // https://comune.lamezia-terme.cz.it/it/vivere/751221.
  libro: {
    name: "Casa del Libro Antico",
    at: [38.97453, 16.31954],
    osm: "way/263849483",
    atlas: "edificio:casa-libro-antico",
  },
  federico: {
    name: "Statua di Federico II",
    at: [38.97728, 16.32194],
    osm: "node/9710029495",
    atlas: "edificio:statua-federico-ii",
  },
  cattedrale: {
    name: "Cattedrale dei Santi Pietro e Paolo",
    at: [38.97638, 16.3204],
    osm: "way/308263822",
    atlas: "edificio:cattedrale",
  },
  "santa-caterina": {
    name: "Santa Caterina",
    at: [38.97602, 16.31978],
    osm: "way/1056729363",
    atlas: "edificio:chiesa-santa-caterina",
  },
  // The catalogue sheet ICCD14441371 gives this position without a survey.
  "santa-maria-maggiore": {
    name: "Santa Maria Maggiore",
    at: [38.97511, 16.31738],
    approximate: true,
    atlas: "edificio:chiesa-santa-maria-maggiore",
  },
  "san-domenico": {
    name: "San Domenico e Museo archeologico",
    at: [38.97459, 16.31864],
    osm: "way/263859773",
    atlas: "edificio:san-domenico",
  },
  "sant-antonio": {
    name: "Sant’Antonio",
    at: [38.97389, 16.32302],
    osm: "way/1373611167",
    atlas: "edificio:santuario-sant-antonio",
  },
  zangarona: {
    name: "Zangarona",
    at: [38.97038, 16.34321],
    osm: "node/2649977671",
    approximate: true,
    atlas: "loc:07916010014",
  },
  sambiase: {
    name: "Sambiase",
    at: [38.96536, 16.28473],
    osm: "node/1210423156",
    approximate: true,
    atlas: "quartiere:sambiase",
  },
  minimi: {
    name: "San Francesco di Paola",
    at: [38.96738, 16.28016],
    osm: "way/596233757",
    atlas: "edificio:santuario-san-francesco",
  },
  carmine: {
    name: "Chiesa del Carmine",
    at: [38.96837, 16.285],
    osm: "way/596226686",
    atlas: "edificio:chiesa-carmine",
  },
  "terme-caronte": {
    name: "Terme di Caronte",
    at: [38.97493, 16.25949],
    osm: "way/1323629041",
    atlas: "edificio:terme-caronte",
    within: "loc:07916010004",
  },
  quaranta: {
    name: "Abbazia dei Quaranta Martiri",
    at: [38.98368, 16.25472],
    osm: "node/9051868498",
    atlas: "edificio:abbazia-quaranta-martiri",
  },
  mitoio: {
    name: "Mitoio",
    at: [38.99478, 16.25219],
    osm: "node/1929220912",
    approximate: true,
    atlas: "loc:07916020032",
  },
  vonio: {
    name: "Vonio",
    at: [38.97519, 16.23851],
    osm: "node/1928891067",
    approximate: true,
    atlas: "loc:07916026651",
  },
  bucolia: {
    name: "Bucolia",
    at: [38.9875, 16.2899],
    approximate: true,
    atlas: "loc:07916020006",
  },
  caria: {
    name: "Caria",
    at: [39.0115, 16.269],
    approximate: true,
    atlas: "loc:07916026613",
  },
  terina: {
    name: "Terina, Iardini di Renda",
    at: [38.93931, 16.23392],
    osm: "way/274565909",
    atlas: "area:terina",
    within: "loc:07916010012",
  },
  abbazia: {
    name: "Abbazia di Santa Maria",
    at: [38.93386, 16.23446],
    osm: "way/355283848",
    atlas: "edificio:abbazia-santa-maria",
  },
  "san-giovanni": {
    name: "San Giovanni Battista",
    at: [38.94432, 16.23826],
    osm: "way/1250596349",
    atlas: "edificio:chiesa-san-giovanni",
    within: "loc:07916010012",
  },
  bastione: {
    name: "Bastione di Malta",
    at: [38.93037, 16.22154],
    osm: "way/274577332",
    atlas: "edificio:bastione-malta",
    within: "loc:07916026603",
  },
  "eufemia-nuova": {
    name: "Sant’Eufemia Lamezia",
    at: [38.92023, 16.25251],
    osm: "node/1769504053",
    approximate: true,
    atlas: "loc:07916010011",
  },
  zuccherificio: {
    name: "Ex Zuccherificio",
    at: [38.91833, 16.2586],
    osm: "way/310661546",
    atlas: "edificio:ex-zuccherificio",
  },
  "san-sidero": {
    name: "San Sidero",
    at: [38.96274, 16.24089],
    osm: "node/8582829687",
    approximate: true,
  },
  amatello: {
    name: "Bosco Amatello",
    at: [38.9305, 16.2464],
    approximate: true,
    atlas: "loc:07916020004",
  },
  zinnavo: {
    name: "Zinnavo",
    at: [38.966, 16.224],
    approximate: true,
    atlas: "loc:07916026652",
  },
  // Midpoints of ISTAT 2021 locality bounds in geo-data.generated.ts.
  // Show the modern locality only, never a findspot or a field boundary.
  "san-pietro-lametino": {
    name: "San Pietro Lametino",
    at: [38.86948, 16.27742],
    approximate: true,
    atlas: "loc:07916010010",
  },
  "sant-ermia": {
    name: "Sant’Ermia",
    at: [38.96292, 16.22891],
    approximate: true,
    atlas: "loc:07916020044",
  },
  trigna: {
    name: "Trigna",
    at: [38.89539, 16.23712],
    approximate: true,
    atlas: "loc:07916030017",
  },
  carra: {
    name: "Carrà",
    at: [38.9336, 16.2999],
    approximate: true,
    atlas: "loc:07916030006",
  },
  acconia: {
    name: "Terme romane di Acconia",
    at: [38.8382, 16.27455],
    osm: "way/748810876",
  },
  "sant-elia": {
    name: "Sant’Elia Vecchio, Curinga",
    at: [38.82482, 16.33169],
    osm: "way/483458396",
  },
  ogliastro: {
    name: "Torre dell’Ogliastro",
    at: [38.95369, 16.16575],
    osm: "way/749414376",
  },
  "mezza-praia": {
    name: "Torre di Mezza Praia",
    at: [38.82169, 16.2234],
    osm: "way/748812266",
  },
  vena: {
    name: "Vena di Maida",
    at: [38.88858, 16.40695],
    osm: "node/2587266256",
    approximate: true,
  },
} satisfies Record<string, HistoricPlace>;

export type PlaceId = keyof typeof places;
export const placeIds = Object.keys(places) as PlaceId[];
export const isPlace = (id: string | null): id is PlaceId =>
  id !== null && Object.hasOwn(places, id);
export const placeHref = (id: PlaceId) => "/tracce/?vista=luoghi&luogo=" + id;
export const placesOnAtlas = (atlas: string | null | undefined) =>
  placeIds.filter((id) => {
    const place: HistoricPlace = places[id];
    return atlas && (place.atlas === atlas || place.within === atlas);
  });
