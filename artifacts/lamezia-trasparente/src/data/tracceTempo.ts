import { periods, type Sight } from "./tracce";

/**
 * Estremi in anni, negativi avanti Cristo. Servono a disegnare la linea del
 * tempo. Le date da leggere sono in `years` e in `dates`.
 */
export const spans: Record<string, [from: number, to: number]> = {
  origini: [-700, -540],
  greci: [-540, -200],
  brettii: [-360, -200],
  romani: [-200, 476],
  bizantini: [500, 1060],
  arabi: [830, 1060],
  normanni: [1050, 1194],
  svevi: [1194, 1266],
  angioini: [1266, 1442],
  spagnoli: [1442, 1707],
  borbone: [1734, 1860],
  francesi: [1799, 1815],
  novecento: [1900, 2000],
};

/** Che cosa succede in quell’epoca, in due righe. */
export const summaries: Record<string, string> = {
  origini:
    "Si coltiva già la piana e si usano le grotte del monte Sant’Elia.",
  greci:
    "Coloni di Crotone fondano Terina, vicino al mare. Intorno ci sono fattorie, tombe e monete nascoste sottoterra.",
  brettii:
    "Le genti dell’interno prendono Terina. Nelle tombe si ritrovano usanze diverse.",
  romani:
    "Passa la strada per Reggio. Nella piana ci sono ville con le terme, i magazzini e i torchi per l’olio e il vino.",
  bizantini:
    "Monaci di lingua greca fondano monasteri e coltivano la terra. Nicastro si chiama Neocastron.",
  arabi: "Non ci sono resti di un loro dominio. Ci sono le parole.",
  normanni:
    "Roberto il Guiscardo affida Sant’Eufemia ai benedettini. Nicastro ha un castello e una nuova cattedrale.",
  svevi:
    "Federico II ingrandisce il castello e vi tiene prigioniero il figlio.",
  angioini:
    "Il castello si prepara alle armi da fuoco. Al Timpone vive una comunità ebraica che concia le pelli e tinge i panni.",
  spagnoli:
    "Arrivano i profughi albanesi, si alzano torri contro gli attacchi dal mare. Nel 1638 il terremoto abbatte quasi tutto e si ricostruisce.",
  borbone:
    "I pignatari lavorano l’argilla. Si contano gli alberi dei boschi e si progetta di prosciugare i laghi.",
  francesi: "Nel 1806 inglesi e francesi si combattono nella piana.",
  novecento:
    "La bonifica, la ferrovia, la guerra, lo zuccherificio. Di questi anni conosciamo anche i nomi di chi lavorava.",
};

/** Ordine e data da leggere. Ogni traccia ne ha una: lo controlla un test. */
export const dates: Record<string, [order: number, label: string]> = {
  "san-pietro-neolitico": [-5000, "Neolitico"],
  "burrone-colonnello": [-4900, "Neolitico ed età greca"],
  "grotta-manichelli": [-1100, "Dal Bronzo finale"],
  "nome-lamezia": [-600, "Nome antico"],

  "terina-greca": [-530, "Età greca"],
  "terina-lametinoi": [-520, "Prima età della colonia"],
  ocinaro: [-510, "Età greca"],
  "ormeggi-terina": [-509, "Età greca"],
  "elemosina-necropoli": [-508, "Età greca"],
  damiurgo: [-490, "V sec. a.C."],
  "serrone-monete": [-480, "Circa 480 a.C."],
  moscarello: [-465, "475–450 a.C."],
  "terina-anthropiskos": [-450, "V sec. a.C."],
  "monete-amatello": [-400, "Circa 400 a.C."],
  "cerzeto-monete": [-398, "Inizio del IV sec. a.C."],
  "cerzeto-tombe": [-388, "400–375 a.C."],
  "terina-vicoli": [-350, "IV–III sec. a.C."],
  "terina-canalette": [-349, "IV–III sec. a.C."],
  tesoro: [-315, "330–300 a.C."],
  "palazzo-fattoria": [-300, "Età ellenistica"],
  "zuppello-fattoria": [-299, "Età ellenistica"],
  "sidero-fattoria": [-298, "Età ellenistica"],
  "balzano-fattoria": [-297, "Età ellenistica"],
  "terina-piene": [-200, "Dopo l’abbandono"],

  "terina-brettii": [-350, "Metà del IV sec. a.C."],
  "tombe-san-sidero": [-320, "Età greca e brettia"],
  "sidero-lipari": [-250, "III sec. a.C."],

  "piana-costa": [-200, "Età greca e romana"],
  "carra-bollo": [-50, "I sec. a.C."],
  "via-cona-bagni": [1, "Età romana"],
  "via-amatello": [2, "Età romana"],
  "aquae-angae": [3, "Età romana"],
  "ad-turres": [4, "Età romana"],
  "terme-acconia": [100, "Età romana"],
  "acconia-frigidarium": [101, "Età romana"],
  "pian-delle-vigne": [102, "Età romana"],
  "villa-palazzo": [103, "Età romana"],
  "sidero-laterizi": [104, "Età romana"],
  "mosaico-carmine": [105, "Età romana"],
  zuppello: [106, "Età imperiale"],
  sarcofago: [250, "III sec. d.C."],
  palazzi: [450, "Fino all’alto Medioevo"],
  paracocchio: [451, "Fino all’alto Medioevo"],

  "piana-sedimenti": [500, "Tarda antichità"],
  "torri-diocesi": [600, "VII secolo"],
  neocastron: [700, "Nome bizantino"],
  gurna: [701, "Nome forse greco"],
  caronte: [702, "Nome bizantino"],
  "neokastron-diocesi": [886, "886–912"],
  "quaranta-sebaste": [1000, "Prima dell’XI secolo"],
  "quaranta-inventario": [1010, "1000–1050"],
  "eufemia-greca": [1011, "1000–1050"],
  "san-costantino": [1012, "1000–1050"],
  "terre-costantino": [1013, "1000–1050"],
  "sant-elia-vecchio": [1040, "XI secolo"],
  "san-biagio": [1050, "Nome medievale"],
  "sambiase-prime-case": [1051, "Medioevo"],
  "quaranta-martiri": [1055, "Ruderi medievali"],

  "castello-nicastro": [1055, "1050–1100"],
  "nicastro-rupe": [1056, "Età normanna"],
  "nicastro-scala": [1057, "Prima degli Angioini"],
  "san-teodoro": [1058, "Età normanna"],
  "eufemia-grantmesnil": [1062, "1062"],
  "abbazia-santa-maria": [1063, "Dal 1062"],
  "porto-san-senatore": [1064, "1062"],
  "porto-fico": [1065, "1062"],
  colonne: [1070, "Dall’abbazia"],
  "nicastro-enrico": [1094, "1094–1124"],
  "pietro-paolo": [1101, "Cattedrale medievale"],
  "chiesa-ermia": [1150, "XII secolo"],

  mastio: [1220, "Età di Federico II"],
  enrico: [1235, "Età di Federico II"],
  veterana: [1240, "1240, dice la leggenda"],
  pitizzanni: [1250, "Nome forse svevo"],
  falco: [1260, "Statua moderna"],

  "quaranta-monete": [1270, "Età angioina"],
  giudecca: [1271, "XIII–XVI secolo"],
  "santa-maria-maggiore": [1400, "1400, secondo Fiore"],
  "torri-castello": [1430, "Fino ai viceré"],

  zangarona: [1470, "XV secolo"],
  vena: [1471, "1450–1500"],
  "san-domenico": [1510, "XVI secolo"],
  "sant-antonio": [1545, "1545"],
  "bastione-malta": [1550, "Circa 1550"],
  "mezza-praia": [1551, "XVI secolo"],
  minimi: [1552, "XVI secolo"],
  campanella: [1585, "1585–1587"],
  mulino: [1600, "XVII secolo, forse"],
  ogliastro: [1638, "1638"],
  campanile: [1640, "Dal 1640"],

  "contrada-miceli": [1740, "Nome di contrada"],
  "pignatari-nicastro": [1746, "1746"],
  "boschi-conventi": [1795, "1783–1795"],
  "lago-imbutillo": [1834, "1834"],
  "mitoio-1844": [1844, "1844"],

  "sambiase-comune": [1799, "1799 e 1811"],
  "santa-caterina": [1806, "1806–1822"],
  "bastione-1806": [1806.5, "1° luglio 1806"],
  "maida-vale": [1806.6, "4 luglio 1806"],

  "pastelli-malta": [1900, "1900"],
  polesine: [1931, "1931–1935"],
  "otto-strade": [1936, "Anni Trenta"],
  zuccherificio: [1937, "Dagli anni Trenta"],
  "trigna-riso": [1938, "Novecento"],
  "scuola-trigna": [1939, "Novecento"],
  "lapide-eufemia": [1943, "13 agosto 1943"],
  portabagagli: [1960, "Novecento"],
  vaporiera: [1988, "1988"],
};

export const dateOf = (sight: Sight) => dates[sight.id][1];

export const chronology = [...periods]
  .sort((a, b) => spans[a.id][0] - spans[b.id][0])
  .map((period) => ({
    ...period,
    sights: [...period.sights].sort((a, b) => dates[a.id][0] - dates[b.id][0]),
  }));

export const kinds = {
  sito: "Siti",
  reperto: "Reperti",
  fatto: "Persone e fatti",
  nome: "Nomi",
} as const;
export type Kind = keyof typeof kinds;

// Oggetti che si possono prendere in mano o staccare da un muro.
const finds = new Set([
  "san-pietro-neolitico",
  "moscarello",
  "damiurgo",
  "monete-amatello",
  "tesoro",
  "terina-anthropiskos",
  "cerzeto-monete",
  "serrone-monete",
  "carra-bollo",
  "sarcofago",
  "mosaico-carmine",
  "colonne",
  "quaranta-monete",
  "campanella",
  "vaporiera",
]);
const events = new Set([
  "terina-lametinoi",
  "terina-brettii",
  "piana-costa",
  "torri-diocesi",
  "piana-sedimenti",
  "neokastron-diocesi",
  "terre-costantino",
  "quaranta-sebaste",
  "eufemia-grantmesnil",
  "nicastro-enrico",
  "enrico",
  "pignatari-nicastro",
  "boschi-conventi",
  "bastione-1806",
  "pastelli-malta",
  "polesine",
  "trigna-riso",
  "lapide-eufemia",
  "portabagagli",
  "scuola-trigna",
]);

/** Un sito si visita, un reperto si guarda. Il resto è storia di persone o un nome. */
export const kindOf = (sight: Sight): Kind =>
  sight.id.startsWith("nome-") && sight.id !== "nome-lamezia"
    ? "nome"
    : finds.has(sight.id)
      ? "reperto"
      : events.has(sight.id)
        ? "fatto"
        : sight.heard
          ? "nome"
          : "sito";
