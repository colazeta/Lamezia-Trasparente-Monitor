import { spoglio } from "./vocabolario-spoglio";

// One entry per sense. The exact spelling and geographical scope belong to the citation.
export const checked = "2026-12-21";
export const localities = {
  nicastro: { name: "Nicastro", atlas: "quartiere:nicastro" },
  sambiase: { name: "Sambiase", atlas: "quartiere:sambiase" },
  eufemia: { name: "Sant’Eufemia", atlas: "loc:07916010011" },
};
export type Locality = keyof typeof localities;
export type Area = Locality | "lametino";

const newspaper = "https://www.lameziaterme.it/";
export const sources = {
  ninnaScala: {
    author: "Francesco Gaspare La Scala",
    title: "Ninna allu Bambiniallu · Versi natalizi sambiasini",
    publication: "Sambiase.com, testo datato 18 dicembre 2018",
    url: "https://www.sambiase.com/index.php?Itemid=24&catid=57%3Al-angolo-della-poesia&id=273%3Afrancesco-la-scala&option=com_content&view=article",
  },
  ieri: {
    author: "Giuseppe Ruberto (a cura di)",
    title: "Ricerca e testimonianza nella Sambiase di ieri",
    publication: "Sambiase.com",
    url: "https://www.sambiase.com/index.php?Itemid=15&catid=53&id=65%3Aricerca-e-testimonianza-nella-sambiase-di-ieri&option=com_content&view=article",
  },
  cuzzupa: {
    author: "Francesco Polopoli",
    title: "La Cuzzùpa",
    publication: "LameziaTerme.it",
    url: newspaper + "la-cuzzupa/",
  },
  nodari: {
    author: "Rosalba Nodari",
    title:
      "L’italiano degli adolescenti. Aspirazione delle occlusive sorde in Calabria e percezione della varietà locale",
    publication: "Scuola Normale Superiore, 2015/2016",
    url: "https://ricerca.sns.it/retrieve/e3aacdfe-ad1e-4c98-e053-3705fe0acb7e/Nodari-PhD-Lettere-definitivo.pdf",
  },
  festa: {
    author: "Gaia Materazzo",
    title:
      "Una festa a distanza. Il caso di Sant’Antonio da Padova a Lamezia Terme (Nicastro)",
    publication: "Il Sileno Edizioni, 2022",
    url: "https://www.ilsileno.it/edizioni/wp-content/uploads/2022/09/Materazzo_Il-Sileno.pdf",
  },
  riti: {
    author: "Giuseppe Ruberto",
    title: "Riti e tradizioni funerarie a Sambiase",
    publication: "Sambiase.com",
    url: "https://www.sambiase.com/index.php?id=52:riti&option=com_content&view=article",
  },
  termini: {
    author: "Sambiase.com",
    title: "Termini dialettali del territorio lametino",
    publication:
      "dialettus.pdf, elenco senza firma visibile. Titolo descrittivo",
    url: "https://www.sambiase.com/documenti/dialettus.pdf",
  },
  proverbi: {
    author: "Il blog del Marchese",
    title: "Cumu dicia Mammama! Proverbi lametini di Luisa De Fazio",
    publication: "Recensione con due citazioni e fotografia delle pp. 14–15 della raccolta",
    url: "https://www.ilblogdelmarchese.com/cumu-dicia-mammama-proverbi-lametini-di-luisa-de-fazio/",
  },
  rime: {
    author: "Francesco Polopoli",
    title: "Filastrocche elementari…",
    publication: "LameziaTerme.it, 20 agosto 2020",
    url: newspaper + "filastrocche-elementari/",
  },
  pigna: {
    author: "Francesco Polopoli",
    title: "Pigna e Pignate",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "pigna-e-pignate/",
  },
  pignatta: {
    author: "Treccani",
    title: "Pignatta",
    publication: "Vocabolario della lingua italiana",
    url: "https://www.treccani.it/vocabolario/pignatta/",
  },
  ceramica: {
    author: "Felicia Villella",
    title: "Usi e costumi locali. L’arte dei pignatari di Nicastro",
    publication: "LameziaTerme.it",
    url: newspaper + "usi-e-costumi-locali-larte-dei-pignatari-di-nicastro/",
  },
  argilla: {
    author: "Francesco Polopoli",
    title:
      "Recipienti e Deterrenti. Quando l’argilla impastava la vita delle genti",
    publication: "LameziaTerme.it, 21 ottobre 2018",
    url: newspaper + "recipienti-deterrenti-argilla-genti/",
  },
  praja: {
    author: "Francesco Domenico Mete",
    title: "Cumu jiamu alla praja navota",
    publication: "LameziaTerme.it, 21 luglio 2019",
    url: newspaper + "cumu-jiamu-alla-praja-navota/",
  },
  cola: {
    author: "Francesco Domenico Mete",
    title: "Cola e lu viscuvu. Strumbelli 'i 'na vota alla vrasera",
    publication: "LameziaTerme.it, 8 settembre 2019",
    url: newspaper + "cola-e-lu-viscuvu-strumbelli-i-na-vota-alla-vrasera/",
  },
  vindigna: {
    author: "Antonietta Muraca",
    title: "‘A vindigna",
    publication: "LameziaTerme.it, 4 ottobre 2020",
    url: newspaper + "a-vindigna/",
  },
  trottola: {
    author: "Francesco La Scala, a cura di Francesco Polopoli",
    title:
      "Ancora sugli strumbuli… Una radiocronaca letteraria più una riflessione etimologica",
    publication: "LameziaTerme.it",
    url:
      newspaper + "strumbuli-radiocronaca-letteraria-riflessione-etimologica/",
  },
  pasqua: {
    author: "Matteo Scalise",
    title: "La Pasqua nel Comprensorio Lametino",
    publication: "Il Reventino, Blabla…Storia!",
    url: "https://www.ilreventino.it/blabla-storia-la-pasqua-nel-comprensorio-lametino/?noamp=mobile",
  },
  organista: {
    author: "Francesco Gaspare La Scala",
    title: "Franciscuzzo Mantello, l’organista dal tocco ineffabile",
    publication: "Sambiase.com",
    url: "https://www.sambiase.com/index.php?Itemid=28&catid=71&id=255:franciscuzzo-mantello-l-organista-dal-tocco-ineffabile&option=com_content&view=article",
  },
  misteri: {
    author: "il Lametino",
    title: "Lamezia, rinnovata la tradizionale processione dei Misteri",
    publication: "Cronaca del Venerdì santo a Sambiase",
    url: "https://www.lametino.it/cultura/lamezia-rinnovata-la-tradizionale-processione-dei-misteri.html",
  },
  canti: {
    author: "Sambiase.com",
    title: "Alcuni dei canti popolari religiosi",
    publication:
      "Tradizioni, usi, costumi · testi della tradizione orale sambiasina",
    url: "https://www.sambiase.com/index.php?Itemid=15&catid=53&id=57%3Aalcuni-dei-canti-popolari-religiosi&option=com_content&view=article",
  },
  davoli: {
    author: "Franco Davoli",
    title: "Si cci piansu",
    publication:
      "Rime dialettali · Sambiase.com, con prefazione di Urbano Giorgio Caporale",
    url: "https://www.sambiase.com/index.php?Itemid=24&catid=57&id=103%3Adavoli-francesco&option=com_content&view=article",
  },
  galli: {
    author: "Dario Galli",
    title: "Dario Galli – Dialetto nicastrese",
    publication:
      "Trascrizione su Dialetto Conflentese, 29 marzo 2010 · da confrontare con l’edizione a stampa",
    url: "https://dialettoconflentese.blogspot.com/2010/03/",
  },
  bella: {
    author: "Antonietta Muraca",
    title: "M’arricuardu a fhesta da Bella",
    publication: "LameziaTerme.it",
    url: newspaper + "lamezia-marricuardu-a-fhesta-da-bella/",
  },
  costa: {
    author: "Francesco Polopoli",
    title: "Qualche nome proverbiale: dalla Bella di Nicastro fino a Sambiase",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "qualche-nome-proverbiale-bella-nicastro-fino-sambiase/",
  },
  costabile: {
    author: "Franco Costabile",
    title: "La rosa nel bicchiere",
    publication:
      "Associazione Premio Franco Costabile · Piccola antologia delle poesie",
    url: "https://www.omaggioafrancocostabile.it/calabritudine-e-poesia-in-franco-costabile-antonio-iacopetta-piccola-antologia-delle-poesie/rosa-bicchiere/",
  },
  toponimo: {
    author: "Wikipedia in italiano",
    title: "Sant’Eufemia Lamezia",
    publication: "Voce collaborativa, grafia da verificare su una fonte locale",
    url: "https://it.wikipedia.org/wiki/Sant%27Eufemia_Lamezia",
  },
  citta: {
    author: "Wikipedia in italiano",
    title: "Lamezia Terme",
    publication: "Voce collaborativa, grafia da verificare su una fonte locale",
    url: "https://it.wikipedia.org/wiki/Lamezia_Terme",
  },
  bore: {
    author: "Salvatore Borelli",
    title: "Quandu vinia Natali",
    publication: "Sambiase.com, profilo del poeta e raccolta di poesie",
    url: "https://www.sambiase.com/index.php?Itemid=24&catid=57&id=101%3Aborelli-salvatore&option=com_content&view=article",
  },
  boreSaveru: {
    author: "Salvatore Borelli",
    title: "Ha turnatu ’u zzu Saveru",
    publication:
      "Duci e Amaru, Rubbettino, 1986 · trascrizione su Sambiase.com",
    url: "https://www.sambiase.com/index.php?Itemid=24&catid=57&id=101%3Aborelli-salvatore&option=com_content&view=article",
  },
  mamma: {
    author: "Antonietta Muraca",
    title: "Mammà",
    publication: "LameziaTerme.it, 10 maggio 2020",
    url: newspaper + "mamma/",
  },
  lascala: {
    author: "Francesco Gaspare La Scala",
    title: "U carrualu d’u Vuascu · Micro Dramma Sambiasino",
    publication: "Sambiase.com, 2 agosto 2019",
    url: "https://www.sambiase.com/index.php?Itemid=24&catid=57%3Al-angolo-della-poesia&id=273%3Afrancesco-la-scala&option=com_content&view=article",
  },
  zamp: {
    author: "Redazione di InfoOggi",
    title:
      "Lamezia Terme. Incontro all’Uniter sulla zampogna nella tradizione popolare calabrese",
    publication: "InfoOggi, 19 dicembre 2019",
    url: "https://www.infooggi.it/articolo/incontro-alluniter-sulla-zampogna-nella-tradizione-popolare-calabrese/118027/amp",
  },
  trestr: {
    author: "Treccani",
    title: "Strenna",
    publication: "Vocabolario della lingua italiana",
    url: "https://www.treccani.it/vocabolario/strenna/",
  },
  vij: {
    author: "Antonella Muraca",
    title: "A Vijilia i Natali",
    publication: "LameziaTerme.it, 24 dicembre 2020 · firma in calce",
    url: newspaper + "a-vijilia-i-natali/",
  },
  deblasi: {
    author: "Nicola De Blasi e Francesco Montuori",
    title: "Storia di parole tra la Sicilia e Napoli",
    publication: "Archivio dell’Università di Napoli Federico II, 2012",
    url: "https://www.iris.unina.it/retrieve/e268a72d-3c21-4c8f-e053-1705fe0a812c/2012_DeBlasi_Montuori_Storia%20di%20parole.pdf",
  },
  sesto: {
    author: "Santo Sesto",
    title: "Santo Sesto · estratto sul significato dei proverbi",
    publication:
      "Quaderni Lametini, n. 7, novembre 1986 · estratto su Sambiase.com",
    url: "https://www.sambiase.com/index.php?Itemid=155&catid=61%3Ale-note-a-latere&id=264%3Asanto-sesto&option=com_content&view=article",
  },
  scene: {
    author: "Santo Sesto",
    title: "I proverbi a Sambiase · Scene di vita",
    publication:
      "Raccolta attribuita a Sesto dalla pagina di presentazione su Sambiase.com",
    url: "https://www.sambiase.com/documenti/proverbi.pdf",
  },
  congedi: {
    author: "Francesco Polopoli",
    title: "Come mandare «al diavolo!» nel dialetto lametino",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "come-mandare-diavolo-dialetto-lametino/",
  },
  pasquale: {
    author: "Francesco Polopoli",
    title: "Casa Vianello, stile lametino!",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "casa-vianello-stile-lametino/",
  },
  trii: {
    author: "Francesco Polopoli",
    title: "Il numero tre nei nostri modi di dire",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "il-numero-tre-nei-nostri-modi-di-dire/",
  },
  anim: {
    author: "Francesco Polopoli",
    title:
      "Il dialetto lametino. Modi di dire, con animali simpatici all’appello!",
    publication: "LameziaTerme.it, Dialettando",
    url:
      newspaper +
      "dialetto-lametino-modi-di-dire-con-animali-simpatici-appello/",
  },
  lupo: {
    author: "Francesco Polopoli",
    title: "Il lupo e la gru. Fa…volando in dialetto, sempre!",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "lupo-gru-favolando-dialetto-sempre/",
  },
  corvo: {
    author: "Francesco Polopoli",
    title: "Il corvo e la volpe. Fedro la(me)tino",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "corvo-volpe-fedro-lametino/",
  },
  rana: {
    author: "Francesco Polopoli",
    title: "La rana scoppiata e il bue. Favola la(me)tina…",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "rana-scoppiata-bue-favola-lametina/",
  },
};

type Source = keyof typeof sources;
export type Reference = { source: Source; locator: string; page?: number };
export type Form = Reference & {
  spelling: string;
  // Disambiguate works reproduced in the same source.
  readingId?: string;
  area: Area;
  kind: "Glossa" | "Testimonianza" | "Testo" | "Repertorio" | "Da verificare";
  detail?:
    | "Variante locale"
    | "Maiuscole della fonte"
    | "Con articolo"
    | "Grafia senza accenti"
    | "Grafia senza accento"
    | "Grafia con accento"
    | "Altra grafia"
    | "Nel verso, dopo cogli"
    | "Plurale"
    | "Plurale nel nome del mercato"
    | "Plurale nel racconto"
    | "Altra forma al plurale"
    | "Presente"
    | "Passato remoto"
    | "Gerundio"
    | "Imperfetto"
    | "Singolare"
    | "Plurale sostantivato"
    | "Nell’invocazione a san Nicola";
};
type Origin = Reference & {
  status: "Analisi linguistica" | "Ipotesi" | "Confronto italiano";
  language: string;
  term: string;
  note?: string;
};
export type Entry = {
  id: string;
  lemma: string;
  category: string;
  italian: string;
  definition: string;
  forms: Form[];
  origins?: Origin[];
  compare?: string;
  placeNamed?: Locality;
};
export type Reading = Reference & {
  id: string;
  title: string;
  byline: string;
  meaning: string;
} & (
    | {
        genre: "Proverbio" | "Detto" | "Modo di dire";
        area: Area;
        words: string[];
        excerpt: string;
        saying: {
          topic: "A tavola" | "Relazioni" | "Tempo" | "Lavoro" | "Battute" | "Animali";
          translation: string;
          // Editorial illustration, never a second attestation.
          example: string;
        };
      }
    | {
        saying?: never;
        genre:
          | "Poesia"
          | "Filastrocca"
          | "Canto popolare"
          | "Canto d’autore"
          | "Favola"
          | "Racconto"
          | "Memoria";
        area: Area;
        excerpt?: string;
        words: string[];
      }
    | {
        saying?: never;
        genre: "Poesia in italiano";
        area: null;
        excerpt?: never;
        // Exact Italian token by dictionary sense. No dialect attestations.
        parallels: Record<string, string>;
      }
  );

// A locality describes the scope claimed by a source, never the author's address.
function attested(
  spelling: string,
  area: Area,
  source: Source,
  locator: string,
  detail?: Form["detail"],
): Form {
  return { spelling, area, source, locator, kind: "Testo", detail };
}
// Infinitives and glosses supplied by a commentator outside the cited passage.
function gloss(...args: Parameters<typeof attested>): Form {
  return { ...attested(...args), kind: "Glossa" };
}
function work(
  spelling: string,
  area: Area,
  source: Source,
  locator: string,
  readingId: string,
  detail?: Form["detail"],
): Form {
  return { ...attested(spelling, area, source, locator, detail), readingId };
}
function reported(
  spelling: string,
  area: Area,
  page: number,
  detail?: Form["detail"],
): Form {
  return {
    spelling,
    area,
    source: "nodari",
    page,
    locator: "Questionario, p. " + page,
    kind: "Testimonianza",
    detail,
  };
}
function cianflone(
  spelling: string,
  page: number,
  note: number,
  detail?: Form["detail"],
): Form {
  return {
    ...attested(
      spelling,
      "nicastro",
      "festa",
      "T. Cianflone, 1923 · p. " + page + ", nota " + note,
      detail,
    ),
    page,
  };
}
function listed(
  spelling: string,
  section: string,
  detail?: Form["detail"],
): Form {
  return {
    spelling,
    area: "lametino",
    source: "termini",
    locator: "Sezione " + section + ", voce «" + spelling + "»",
    kind: "Repertorio",
    detail,
  };
}
function hypothesis(
  language: string,
  term: string,
  ref: Reference,
  note?: string,
): Origin {
  return {
    language,
    term,
    source: ref.source,
    locator: ref.locator,
    page: ref.page,
    status: "Ipotesi",
    note,
  };
}

export const entries: Entry[] = [
  {
    id: "citrola",
    lemma: "citròla",
    category: "nome plurale",
    italian: "cetrioli",
    definition:
      "Gli ortaggi di cui si invita l’interlocutore a tagliare i germogli.",
    forms: [
      work(
        "citròla",
        "lametino",
        "congedi",
        "Primo capoverso, cetrioli",
        "cetrioli",
      ),
    ],
  },
  {
    id: "sparaci",
    lemma: "spàraci",
    category: "nome plurale",
    italian: "asparagi",
    definition:
      "I germogli da andare a cercare nella finta commissione con cui si congeda un seccatore.",
    forms: [
      work(
        "spàraci",
        "lametino",
        "congedi",
        "Primo capoverso, asparagi",
        "asparagi",
      ),
    ],
  },
  {
    id: "stacci",
    lemma: "stacci",
    category: "nome plurale",
    italian: "piastrelle",
    definition:
      "I pezzi usati nel gioco infantile evocato per prendere in giro un adulto.",
    forms: [
      work(
        "stacci",
        "lametino",
        "congedi",
        "Secondo capoverso, gioco delle piastrelle",
        "piastrelle",
      ),
    ],
  },
  {
    id: "dumani",
    lemma: "dumàni",
    category: "avverbio",
    italian: "domani",
    definition:
      "Il giorno dopo quello in cui si parla. Per mastro Pasquale è il giorno, sempre rinviato, del digiuno.",
    forms: [
      work(
        "dumàni",
        "lametino",
        "pasquale",
        "Prima esclamazione, il digiuno",
        "digiuno",
      ),
    ],
  },
  {
    id: "mbutta",
    lemma: "mbutta",
    category: "imperativo",
    italian: "spingi",
    definition:
      "L’ordine rivolto a Maria mentre Pasquale tira dalla parte opposta.",
    forms: [
      work(
        "mbutta",
        "lametino",
        "pasquale",
        "Seconda esclamazione, trasporto di un peso",
        "tira-spingi",
      ),
    ],
  },
  {
    id: "mmanicu",
    lemma: "mmànicu",
    category: "nome",
    italian: "manico",
    definition:
      "La parte dell’uncino che si impugna. Qui completa il ritratto scherzoso di un terzetto.",
    forms: [
      work(
        "mmànicu",
        "lametino",
        "trii",
        "Il trio e il manico dell’uncino",
        "trio-guai",
      ),
    ],
  },
  {
    id: "arienti",
    lemma: "Ariènti",
    category: "nome",
    italian: "Oriente",
    definition:
      "Il punto cardinale evocato nell’appellativo scherzoso per tre persone inseparabili.",
    forms: [
      work(
        "Ariènti",
        "lametino",
        "trii",
        "Il gruppo dei tre dell’Oriente",
        "trio-oriente",
      ),
    ],
  },
  {
    id: "atu",
    lemma: "atu",
    category: "aggettivo",
    italian: "alto",
    definition:
      "Per dire «alto», una testimonianza raccolta da Rosalba Nodari distingue la forma breve di Nicastro da quella di Sambiase, dove dopo la a si sente una u.",
    forms: [
      reported("atu", "nicastro", 170),
      reported("autu", "sambiase", 170, "Variante locale"),
    ],
    origins: [
      {
        language: "Latino",
        term: "altu(m)",
        status: "Analisi linguistica",
        source: "nodari",
        page: 129,
        locator: "§ 7.2.2, p. 129 e commento a p. 170",
        note: "Nodari collega la differenza al modo in cui si è trasformata la l davanti alla t. A Sambiase ne resta una traccia vocalica in autu.",
      },
    ],
  },
  {
    id: "ninnu",
    lemma: "ninnu",
    category: "aggettivo",
    italian: "piccolo",
    definition:
      "È la parola che una persona intervistata associa a Nicastro per dire «piccolo». Nello stesso confronto cita un’altra parola per Sambiase.",
    forms: [
      reported("NINNU", "nicastro", 185, "Maiuscole della fonte"),
      attested(
        "nninni",
        "lametino",
        "bella",
        "Tavolata di grandi e piccoli",
        "Plurale sostantivato",
      ),
    ],
    compare: "picirillo",
  },
  {
    id: "picirillo",
    lemma: "picirillo",
    category: "aggettivo",
    italian: "piccolo",
    definition:
      "Nel questionario compare picirillo. Un canto sambiasino usa piccirillu per Francesco da bambino. Le due grafie, da sole, non dicono come pronunciassero la parola i singoli parlanti.",
    forms: [
      reported("picirillo", "sambiase", 185),
      attested(
        "piccirillu",
        "sambiase",
        "canti",
        "Canto biografico, infanzia del santo",
        "Altra grafia",
      ),
    ],
    compare: "ninnu",
  },
  {
    id: "funilla",
    lemma: "funilla",
    category: "imperativo",
    italian: "finiscila",
    definition:
      "Invito a smettere. Nel questionario di Nodari le due forme si distinguono per la r in furnila e la doppia l in funilla.",
    forms: [
      reported("funilla", "nicastro", 184),
      reported("furnila", "sambiase", 184, "Variante locale"),
    ],
  },
  {
    id: "mulingiana",
    lemma: "mulingiana",
    category: "nome femminile",
    italian: "melanzana",
    definition:
      "L’ortaggio. In un ricordo delle gite al mare le melanzane ripiene fanno parte del pranzo che le famiglie preparavano la sera prima.",
    forms: [
      reported("mulingiana", "sambiase", 184),
      attested(
        "mulingiani",
        "lametino",
        "praja",
        "Preparazione del pranzo",
        "Plurale",
      ),
    ],
  },
  {
    id: "miadicu",
    lemma: "miadicu",
    category: "nome maschile",
    italian: "medico",
    definition:
      "Nel proverbio tramandato dalla famiglia di Luisa De Fazio è il dottore che riflette così a lungo da arrivare tardi.",
    forms: [
      attested("miadicu", "nicastro", "proverbi", "Proverbio di apertura"),
    ],
  },
  {
    id: "tuselli",
    lemma: "tusèlli",
    category: "nome plurale",
    italian: "baldacchini",
    definition:
      "Coperture allestite in occasione del passaggio della statua di sant’Antonio. Cianflone le nomina insieme ai tavoli ornati di rose.",
    forms: [cianflone("tusèlli", 66, 99)],
    origins: [hypothesis("Spagnolo", "dosel", cianflone("tusèlli", 66, 99))],
  },
  {
    id: "buffetta",
    lemma: "buffetta",
    category: "nome femminile",
    italian: "tavolo",
    definition:
      "Piano su cui si mangia o si scrive. A Nicastro i tavoli preparati davanti alle case durante la processione servivano ad appoggiare la statua del santo.",
    forms: [
      listed("buffetta", "francese"),
      cianflone("buffetti", 66, 100, "Plurale"),
    ],
    origins: [
      hypothesis(
        "Francese",
        "buffet",
        cianflone("buffetti", 66, 100),
        "La nota al testo richiama il mobile usato come credenza.",
      ),
    ],
  },
  {
    id: "panarella",
    lemma: "panarella",
    category: "nome plurale",
    italian: "cestini",
    definition:
      "Piccoli panieri che contenevano i premi di un gioco durante la festa di sant’Antonio. Nei versi compaiono accanto alla banda e alla fiaccolata.",
    forms: [cianflone("panarella", 67, 106)],
  },
  {
    id: "cunzari",
    lemma: "cunzari",
    category: "verbo",
    italian: "sistemare, aggiustare",
    definition:
      "Mettere le cose in ordine. Nei versi sulla festa si tratta dei preparativi da portare a termine in ogni angolo della città.",
    forms: [cianflone("cunzari", 67, 102)],
  },
  {
    id: "cusiri",
    lemma: "cusiri",
    category: "verbo",
    italian: "cucire",
    definition:
      "Unire con ago e filo. Una giovane elenca ciò che sa fare, dal cucito alla stiratura alla cucina.",
    forms: [cianflone("cusiri", 67, 110)],
  },
  {
    id: "a-murra",
    lemma: "a murra",
    category: "locuzione",
    italian: "in gran numero",
    definition:
      "Si usa per una grande quantità. Nella preghiera in versi dà la misura dei miracoli attribuiti a sant’Antonio.",
    forms: [cianflone("a murra", 67, 108)],
    origins: [
      hypothesis(
        "Greco",
        "mòra",
        cianflone("a murra", 67, 108),
        "La nota richiama il nome di un reparto militare spartano. L’accostamento riguarda murra.",
      ),
    ],
  },
  {
    id: "puliaju",
    lemma: "puliaju",
    category: "nome maschile",
    italian: "menta selvatica",
    definition:
      "Una piccola menta. In chiusura dell’invocazione il poeta paragona i propri versi a un’erba che cresce spontanea.",
    forms: [cianflone("puliaju", 68, 118)],
    origins: [hypothesis("Latino", "puleium", cianflone("puliaju", 68, 118))],
  },
  {
    id: "cantinera",
    lemma: "cantinera",
    category: "nome femminile",
    italian: "ostessa",
    definition:
      "La donna che gestisce un’osteria e vende vino. È uno dei personaggi che si rivolgono al santo nella poesia nicastrese.",
    forms: [cianflone("cantinera", 68, 114)],
  },
  {
    id: "cuansulu",
    lemma: "cùansulu",
    category: "nome maschile",
    italian: "pasto offerto alla famiglia in lutto",
    definition:
      "Parenti e amici portavano da mangiare nella casa colpita da un lutto. Ruberto ricorda anche l’usanza di tenere spento il focolare.",
    forms: [
      attested(
        "ù cùansulu",
        "sambiase",
        "riti",
        "Offerta del cibo il giorno della morte",
        "Con articolo",
      ),
      attested(
        "u cuansulu",
        "sambiase",
        "riti",
        "Passaggio sul banchetto funebre",
        "Grafia senza accenti",
      ),
    ],
  },
  {
    id: "ciangia",
    lemma: "ciangia",
    category: "verbo, imperfetto",
    italian: "piangeva",
    definition:
      "Salvatore Borelli usa il verbo nel titolo e nell’ultimo verso della poesia ambientata al cimitero.",
    forms: [
      attested("ciangia", "sambiase", "riti", "Titolo della poesia di Borelli"),
      attested(
        "ciangìa",
        "sambiase",
        "riti",
        "Ultimo verso della poesia",
        "Grafia con accento",
      ),
    ],
  },
  {
    id: "juarnu",
    lemma: "jùarnu",
    category: "nome maschile",
    italian: "giorno",
    definition:
      "Nella poesia di Borelli conta la distanza di un giorno tra la visita al cimitero e la commemorazione dei defunti.",
    forms: [
      attested("jùarnu", "sambiase", "riti", "Borelli, prima strofa"),
      attested(
        "iuarnu",
        "sambiase",
        "canti",
        "Canto biografico, incontro con i due giovani",
        "Altra grafia",
      ),
      attested("jùarnu", "lametino", "davoli", "U patruni, ultima strofa"),
      attested(
        "juarnu",
        "lametino",
        "bella",
        "Inizio della processione",
        "Grafia senza accento",
      ),
      attested(
        "jiuarnu",
        "lametino",
        "bella",
        "Dopo il ballo in piazza",
        "Altra grafia",
      ),
      attested(
        "jùarni",
        "sambiase",
        "riti",
        "Borelli, risposta della donna",
        "Plurale",
      ),
      attested(
        "juarnu",
        "lametino",
        "cola",
        "Paga del servitore",
        "Grafia senza accento",
      ),
      attested(
        "juarni",
        "lametino",
        "cola",
        "Racconto della prima settimana",
        "Plurale",
      ),
      attested("jùarnu", "sambiase", "bore", "Quandu vinia Natali · v. 22"),
      {
        ...attested(
          "juarnu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 44 dall’alto",
        ),
        readingId: "giorno-gallo",
        page: 1,
      },
      attested(
        "jùarnu",
        "lametino",
        "lupo",
        "Riscrittura · inizio del racconto",
      ),
      work("ghjiuarnu", "lametino", "mamma", "v. 25", "mamma-muraca"),
      work(
        "jùarni",
        "sambiase",
        "boreSaveru",
        "vv. 7 e 13",
        "saveru-borelli",
        "Plurale",
      ),
      attested(
        "jùarnu",
        "lametino",
        "rana",
        "Riscrittura · inizio del racconto",
      ),
      { spelling: "juarni", area: "sambiase", source: "scene", locator: "Tempo, p. 4, detto 25 contando dall’alto", page: 4, kind: "Testo", readingId: "candelora-inverno" },
    ],
  },
  {
    id: "juri",
    lemma: "jùri",
    category: "nome plurale",
    italian: "fiori",
    definition:
      "Borelli parla di fiori artificiali, Muraca di quelli sugli altarini. Nella filastrocca della pioggia li raccoglie la Madonna. Il rosario sambiasino li colloca nell’orto del santo.",
    forms: [
      attested("jùri", "sambiase", "riti", "Borelli, elenco dei fiori"),
      attested(
        "jiuri",
        "sambiase",
        "canti",
        "Rosario, seconda decade",
        "Altra grafia",
      ),
      attested("jùri", "lametino", "davoli", "U patruni, terza strofa"),
      attested(
        "jiuri",
        "lametino",
        "bella",
        "Preparazione degli altarini",
        "Altra grafia",
      ),
      attested(
        "jjùri",
        "lametino",
        "rime",
        "Filastrocca della pioggia",
        "Nel verso, dopo cogli",
      ),
    ],
  },
  {
    id: "fragune",
    lemma: "fragùne",
    category: "nome plurale",
    italian: "focacce ripiene",
    definition:
      "Nella poesia una donna ricorda quelle preparate dalla madre. La descrizione delle tradizioni pasquali del Lametino cita un ripieno di ricotta, salsiccia e formaggio. Borelli ricorda i fhragùni anche tra i doni di Natale.",
    forms: [
      attested("fragùne", "sambiase", "riti", "Borelli, lamento della donna"),
      attested(
        "Fraguni",
        "lametino",
        "pasqua",
        "Cibi di Pasqua",
        "Altra forma al plurale",
      ),
      attested(
        "fhragùni",
        "sambiase",
        "bore",
        "Quandu vinia Natali · v. 23, cibi ricevuti",
      ),
    ],
  },
  {
    id: "vinella",
    lemma: "vinella",
    category: "nome femminile",
    italian: "vicolo",
    definition:
      "Una strada stretta tra le case. Nel ricordo della novena di Natale è all’imbocco della vinella che si ferma chi deve svegliare l’organista.",
    forms: [
      attested(
        "vinella",
        "sambiase",
        "organista",
        "Inizio del ricordo sulla novena",
      ),
      listed("vinella", "francese"),
    ],
    origins: [hypothesis("Francese", "venelle", listed("vinella", "francese"))],
  },
  {
    id: "risbigghjiati",
    lemma: "risbigghjiati",
    category: "imperativo",
    italian: "svegliati",
    definition:
      "Richiamo del mattino rivolto all’organista per la prima messa della novena. La fonte ricorda anche il fischio che accompagnava la chiamata.",
    forms: [
      attested(
        "Risbigghjiati",
        "sambiase",
        "organista",
        "Chiamata nella vinella",
      ),
    ],
  },
  {
    id: "vozza",
    lemma: "vozza",
    category: "nome femminile",
    italian: "brocca di terracotta",
    definition:
      "Recipiente panciuto a due manici e imboccatura stretta. Serviva a tenere fresca l’acqua anche nelle giornate di lavoro in vigna.",
    forms: [
      attested("vozza", "lametino", "ceramica", "Descrizione del vasellame"),
      attested(
        "vozzi",
        "nicastro",
        "ceramica",
        "Nome del mercato di piazza Sacchi",
        "Plurale nel nome del mercato",
      ),
      attested("vozza", "lametino", "vindigna", "Pausa per il pranzo"),
      attested("vozzi", "lametino", "pigna", "Filastrocca iniziale", "Plurale"),
    ],
  },
  {
    id: "cutrumbulu",
    lemma: "cutrumbulu",
    category: "nome maschile",
    italian: "recipiente di terracotta per l’acqua",
    definition:
      "Si riconosce per le due aperture e per il manico ad anello. Polopoli lo illustra accanto alla vozza.",
    forms: [
      attested(
        "cutrumbulu",
        "lametino",
        "argilla",
        "Descrizione e fotografia del recipiente",
      ),
    ],
  },
  {
    id: "pignata",
    lemma: "pignata",
    category: "nome femminile",
    italian: "pignatta, pentola di terracotta",
    definition:
      "Recipiente per la cottura dei cibi. Ritorna in un proverbio dove il cucchiaio, che gira dentro la pentola, è il solo a conoscerne i guai.",
    forms: [
      work("pignàti", "sambiase", "boreSaveru", "v. 48", "saveru-borelli", "Plurale"),
      attested("pignata", "lametino", "pigna", "Proverbio del cucchiaio"),
      listed("pignata", "spagnola"),
      {
        ...attested(
          "pignata",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 16 dall’alto",
        ),
        page: 1,
      },
    ],
    origins: [
      hypothesis(
        "Latino",
        "pineata",
        { source: "pigna", locator: "Conclusione sulla forma del coperchio" },
        "Polopoli sottintende olla e richiama la forma di una pigna.",
      ),
      hypothesis(
        "Spagnolo",
        "pinata",
        listed("pignata", "spagnola"),
        "Grafia del repertorio. La direzione del prestito resta da verificare.",
      ),
      {
        language: "Italiano",
        term: "pigna",
        source: "pignatta",
        locator: "Etimologia di pignatta",
        status: "Confronto italiano",
        note: "Treccani propone con cautela una somiglianza di forma. La voce riguarda l’italiano pignatta.",
      },
    ],
  },
  {
    id: "cucchjara",
    lemma: "cucchjara",
    category: "nome femminile",
    italian: "cucchiaio da cucina",
    definition:
      "L’utensile con cui si rimescola il contenuto della pentola. Nel proverbio diventa l’immagine di chi conosce una situazione dall’interno.",
    forms: [
      attested("cucchjara", "lametino", "pigna", "Proverbio del cucchiaio"),
    ],
  },
  {
    id: "tiasti",
    lemma: "tìasti",
    category: "nome plurale",
    italian: "tegami di terracotta",
    definition:
      "Recipienti di diverse misure usati per cuocere i legumi, in particolare i fagioli.",
    forms: [
      attested(
        "tìasti",
        "lametino",
        "pigna",
        "Ricordo delle cucine domestiche",
      ),
    ],
  },
  {
    id: "strumbulu",
    lemma: "strùmbulu",
    category: "nome maschile",
    italian: "trottola",
    definition:
      "Giocattolo che ruota su una punta. Nel racconto della Miraglia due bambini portano le trottole alla forgia per far montare i chiodi.",
    forms: [
      listed("strùmbulu", "greca"),
      attested(
        "strumbulu",
        "lametino",
        "trottola",
        "La sfida tra i bambini",
        "Grafia senza accento",
      ),
      attested(
        "strumbula",
        "lametino",
        "trottola",
        "Il dono della fiera",
        "Plurale nel racconto",
      ),
    ],
    origins: [
      hypothesis(
        "Greco",
        "στρόβιλος · stróbilos",
        { source: "trottola", locator: "Nota etimologica, dopo il racconto" },
        "Gli autori richiamano il nome greco della trottola e l’idea del girare.",
      ),
    ],
  },
  {
    id: "streuzu",
    lemma: "streuzu",
    category: "aggettivo",
    italian: "storto",
    definition:
      "Può descrivere gli occhi, ma anche un ragionamento che non fila. La Scala lo usa per raccontare lo sguardo di Fhilici.",
    forms: [
      attested("streuzu", "lametino", "trottola", "Nota sullo sguardo"),
      attested(
        "streuzi",
        "lametino",
        "trottola",
        "Ritratto iniziale di Fhilici",
        "Plurale",
      ),
    ],
    origins: [
      hypothesis(
        "Greco",
        "στρεβλός · streblós",
        { source: "trottola", locator: "Commento alla voce streuzu" },
        "La fonte propone un nesso con l’idea di qualcosa di curvo o storto.",
      ),
    ],
  },
  {
    id: "stranghjiari",
    lemma: "stranghjíari",
    category: "verbo",
    italian: "stiracchiarsi",
    definition:
      "Allungare il corpo per sgranchirsi, come fa il cane che accompagna il bambino nel racconto.",
    forms: [
      attested(
        "stranghjíari",
        "lametino",
        "trottola",
        "Spiegazione del verbo in chiusura",
      ),
      attested(
        "stranghjiava",
        "lametino",
        "trottola",
        "Il cane di Fhilici",
        "Imperfetto",
      ),
    ],
    origins: [
      hypothesis(
        "Greco",
        "στραγγός",
        { source: "trottola", locator: "Ultima nota linguistica" },
        "L’autore suggerisce un legame con la torsione del corpo.",
      ),
    ],
  },
  {
    id: "viartula",
    lemma: "vìartula",
    category: "nome femminile",
    italian: "bisaccia",
    definition:
      "La sacca in cui un misterioso vecchio porterebbe via i bambini irrequieti. Compare in una formula scherzosa per farli stare buoni.",
    forms: [attested("vìartula", "lametino", "rime", "Prima filastrocca")],
  },
  {
    id: "chjovi",
    lemma: "chjòvi",
    category: "verbo, presente",
    italian: "piove",
    definition:
      "Si ripete all’inizio della cantilena che i bambini recitavano quando cadeva la pioggia con il sole.",
    forms: [
      attested("Chjòvi", "lametino", "rime", "Terza filastrocca"),
      attested(
        "chjovi",
        "lametino",
        "pigna",
        "Proverbio sulla pioggia",
        "Grafia senza accento",
      ),
      { spelling: "chjovi", area: "sambiase", source: "scene", locator: "Tempo, p. 4, detto 10 contando dall’alto", page: 4, kind: "Testo", readingId: "pioggia-marina" },
    ],
  },
  {
    id: "suli",
    lemma: "suli",
    category: "nome maschile",
    italian: "sole",
    definition:
      "Nella cantilena è ancora in cielo quando comincia a piovere. Fa rima con la parola che indica i fiori.",
    forms: [
      attested("suli", "lametino", "rime", "Terza filastrocca"),
      {
        ...attested(
          "suli",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 38 dall’alto",
        ),
        readingId: "calore",
        page: 1,
      },
      work(
        "shuli",
        "sambiase",
        "lascala",
        "Prima scena serale",
        "carrualu-lascala",
        "Altra grafia",
      ),
    ],
  },
  {
    id: "fhurniciallu",
    lemma: "fhurnicìallu",
    category: "nome maschile",
    italian: "fornetto",
    definition:
      "Nella filastrocca di spiaggia è il piccolo forno di sabbia umida che si modella attorno al pugno e si cerca di lasciare in piedi sfilando la mano.",
    forms: [attested("Fhurnicìallu", "lametino", "rime", "Quarta filastrocca")],
  },
  {
    id: "paniciallu",
    lemma: "panicìallu",
    category: "nome maschile",
    italian: "piccolo pane",
    definition:
      "La pagnottina immaginaria che i bambini chiedono di poter cuocere nel forno di sabbia.",
    forms: [attested("panicìallu", "lametino", "rime", "Quarta filastrocca")],
  },
  {
    id: "papuzziallu",
    lemma: "papuzzìallu",
    category: "nome maschile",
    italian: "coccinella",
    definition:
      "Il piccolo insetto al quale i bambini si rivolgevano prima che spiccasse il volo dalla punta di un dito.",
    forms: [
      attested(
        "Papuzzìallu",
        "lametino",
        "rime",
        "Cantilena portafortuna",
        "Nell’invocazione a san Nicola",
      ),
    ],
  },
  {
    id: "praja",
    lemma: "praja",
    category: "nome femminile",
    italian: "spiaggia",
    definition:
      "La meta delle gite estive che, nel ricordo di Mete, cominciavano dopo la festa della Madonna del Carmine.",
    forms: [
      attested("praja", "lametino", "praja", "Titolo e inizio del racconto"),
    ],
  },
  {
    id: "ciambra",
    lemma: "ciàmbra",
    category: "nome femminile",
    italian: "riparo da spiaggia",
    definition:
      "Capanna improvvisata per ripararsi dal sole o cambiarsi. Nel racconto si costruisce con le stanghe del carro e qualche lenzuolo.",
    forms: [
      listed("ciàmbra", "francese"),
      attested(
        "ciambra",
        "lametino",
        "praja",
        "Arrivo alla spiaggia",
        "Grafia senza accento",
      ),
    ],
    origins: [hypothesis("Francese", "chambre", listed("ciàmbra", "francese"))],
  },
  {
    id: "sciarretta",
    lemma: "sciarretta",
    category: "nome femminile",
    italian: "carretta",
    definition:
      "Piccolo carro a trazione animale. Con lo stesso mezzo si portavano al mare passeggeri, stoviglie e provviste.",
    forms: [
      work("sciarrètti", "sambiase", "boreSaveru", "v. 27", "saveru-borelli", "Plurale"),
      listed("sciarretta", "francese"),
      attested(
        "sciarrette",
        "lametino",
        "praja",
        "Mezzi di trasporto",
        "Plurale",
      ),
    ],
    origins: [
      hypothesis(
        "Francese",
        "charrette",
        listed("sciarretta", "francese"),
        "Anche Mete indica un prestito dal francese.",
      ),
    ],
  },
  {
    id: "pasta-chjina",
    lemma: "pasta chjina",
    category: "locuzione nominale",
    italian: "pasta ripiena",
    definition:
      "Preparazione delle feste che si poteva portare anche al mare. Due fonti la scrivono con gruppi di lettere diversi.",
    forms: [
      attested(
        "pasta chjina",
        "lametino",
        "praja",
        "Piatti preparati per il viaggio",
      ),
      attested(
        "pasta chiina",
        "lametino",
        "pasqua",
        "Cibi delle Palme e di Pasqua",
        "Altra grafia",
      ),
    ],
  },
  {
    id: "ciucciu",
    lemma: "ciucciu",
    category: "nome maschile",
    italian: "asino",
    definition:
      "Tira il carro nella memoria delle gite al mare. Nella storia di Cola è l’animale che il servitore dovrebbe nutrire con la sua paga.",
    forms: [
      attested("ciucciu", "lametino", "praja", "Arrivo al mare"),
      attested(
        "ciucciu",
        "lametino",
        "cola",
        "Patto fra il vescovo e il servitore",
      ),
      attested("ciucciu", "lametino", "vindigna", "Arrivo dei parenti"),
      {
        ...attested(
          "ciucciu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 9 dall’alto",
        ),
        page: 1,
      },
      {
        ...attested(
          "ciucci",
          "lametino",
          "anim",
          "Modi di dire · la lite degli asini",
          "Plurale",
        ),
        readingId: "barili",
      },
      work(
        "ciùcci",
        "sambiase",
        "boreSaveru",
        "v. 26",
        "saveru-borelli",
        "Plurale",
      ),
    ],
  },
  {
    id: "vinu",
    lemma: "vinu",
    category: "nome maschile",
    italian: "vino",
    definition:
      "La bevanda che la filastrocca dei mestieri associa a Sambiase. Compare anche fra le provviste del pranzo in vigna.",
    forms: [
      attested(
        "vinu",
        "lametino",
        "pigna",
        "Ultimo segmento della filastrocca",
      ),
      attested("vinu", "lametino", "vindigna", "Pausa per il pranzo"),
      attested("vinu", "lametino", "praja", "Bevande tenute al fresco"),
      {
        ...attested(
          "vinu",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 68, la cantiniera",
        ),
        readingId: "santo",
        page: 68,
      },
      {
        ...attested(
          "Vinu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 32 dall’alto",
        ),
        readingId: "olio-vino",
        page: 1,
      },
    ],
  },
  {
    id: "jiascariallu",
    lemma: "jiascariallu",
    category: "nome maschile",
    italian: "fiaschetto",
    definition:
      "Piccolo recipiente per il vino. Compare sia nel pranzo dei vendemmiatori sia nel ricordo di una gita al mare, dove lo si tiene al fresco.",
    forms: [
      attested("jiascariallu", "lametino", "vindigna", "Pasto in vigna"),
      attested("jiascariallu", "lametino", "praja", "Ultimo paragrafo"),
    ],
  },
  {
    id: "vindigna",
    lemma: "vindigna",
    category: "nome femminile",
    italian: "vendemmia",
    definition:
      "La raccolta dell’uva. Nei versi di Antonietta Muraca è un lavoro di famiglia che comincia all’alba e passa dalla vigna alla cantina.",
    forms: [
      attested("vindigna", "lametino", "vindigna", "Titolo e seconda riga"),
    ],
  },
  {
    id: "rappu",
    lemma: "rappu",
    category: "nome maschile",
    italian: "grappolo",
    definition:
      "L’insieme degli acini attaccati al raspo. Nella poesia i grappoli d’uva scura sono ancora appesi, pronti per essere colti.",
    forms: [
      listed("rappu", "francese"),
      attested(
        "rappi",
        "lametino",
        "vindigna",
        "Inizio della poesia",
        "Plurale",
      ),
    ],
  },
  {
    id: "viscuvu",
    lemma: "viscuvu",
    category: "nome maschile",
    italian: "vescovo",
    definition:
      "Nel racconto popolare è il padrone avaro che Cola riesce a raggirare.",
    forms: [
      attested("viscuvu", "lametino", "cola", "Titolo e apertura del racconto"),
    ],
  },
  {
    id: "liattu",
    lemma: "lìattu",
    category: "nome maschile",
    italian: "letto",
    definition:
      "Compare in una buonanotte scherzosa e, senza accento scritto, nel finale del racconto di Cola.",
    forms: [
      attested("lìattu", "lametino", "rime", "Seconda filastrocca"),
      attested(
        "liattu",
        "lametino",
        "cola",
        "Ultimo paragrafo",
        "Grafia senza accento",
      ),
    ],
  },
  {
    id: "mistiari",
    lemma: "Mistiari",
    category: "nome plurale",
    italian: "Misteri della Passione",
    definition:
      "Il nome accompagna la processione del Venerdì santo a Sambiase. Le statue portate per le vie del quartiere raffigurano scene della Passione di Cristo.",
    forms: [
      attested(
        "I Mistiari",
        "sambiase",
        "misteri",
        "Nome della processione, primo paragrafo",
        "Con articolo",
      ),
      attested(
        "Mistiari",
        "sambiase",
        "pasqua",
        "Riti del Venerdì santo a Sambiase",
      ),
    ],
  },
  {
    id: "jiasa",
    lemma: "jiasa",
    category: "nome femminile",
    italian: "chiesa",
    definition:
      "Il rosario sambiasino si apre in chiesa. Nella poesia di Muraca, la piazza davanti all’edificio è un luogo d’incontro prima della messa.",
    forms: [
      attested(
        "jiasa",
        "sambiase",
        "canti",
        "Rosario, invocazione sui grani grossi",
      ),
      attested(
        "gghjìasa",
        "lametino",
        "davoli",
        "U patruni, prima strofa",
        "Altra grafia",
      ),
      attested(
        "gghjiasa",
        "lametino",
        "bella",
        "Piazza e uscita dalla messa",
        "Grafia senza accento",
      ),
      {
        ...attested(
          "gghiasa",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 66, la chiesa esposta a nord",
          "Variante locale",
        ),
        readingId: "santo",
        page: 66,
      },
      {
        ...attested(
          "Gghiasa",
          "nicastro",
          "festa",
          "U Ceriu · p. 71, arrivo in chiesa",
        ),
        readingId: "cerio",
        page: 71,
      },
    ],
  },
  {
    id: "giardiniari",
    lemma: "giardinìari",
    category: "nome maschile",
    italian: "giardiniere",
    definition:
      "Nel rosario il santo è raffigurato come un giardiniere che scende nell’orto a seminare.",
    forms: [
      attested(
        "giardinìari",
        "sambiase",
        "canti",
        "Rosario, inizio della seconda decade",
      ),
    ],
  },
  {
    id: "uartu",
    lemma: "uartu",
    category: "nome maschile",
    italian: "orto",
    definition:
      "Lo spazio coltivato dove il santo semina rose e altri fiori. Nel canto la parola segue la preposizione articolata.",
    forms: [
      attested(
        "uartu",
        "sambiase",
        "canti",
        "Rosario, seconda decade, nella forma all’uartu",
      ),
      work(
        "ùartu",
        "sambiase",
        "boreSaveru",
        "v. 16",
        "saveru-borelli",
        "Grafia con accento",
      ),
    ],
  },
  {
    id: "cummiantu",
    lemma: "cummìantu",
    category: "nome maschile",
    italian: "convento",
    definition:
      "Nel canto su san Francesco è la casa dei frati a Milazzo, meta del viaggio prima dell’incontro con il marinaio.",
    forms: [
      attested(
        "cummìantu",
        "sambiase",
        "canti",
        "Canto biografico, partenza per Milazzo",
      ),
    ],
  },
  {
    id: "dinari",
    lemma: "dinàri",
    category: "nome plurale",
    italian: "soldi",
    definition:
      "Il marinaio chiede un pagamento per il passaggio in barca. La parola ritorna senza accento scritto quando il santo suggerisce di comprare candele.",
    forms: [
      attested(
        "dinàri",
        "sambiase",
        "canti",
        "Canto biografico, risposta del marinaio",
      ),
      attested(
        "dinari",
        "sambiase",
        "canti",
        "Canto biografico, acquisto delle candele",
        "Grafia senza accento",
      ),
    ],
  },
  {
    id: "candili",
    lemma: "candili",
    category: "nome plurale",
    italian: "candele",
    definition:
      "Nella poesia di Borelli illuminano le tombe. Nel racconto cantato dei miracoli di san Francesco un giovane è invitato a comprarle.",
    forms: [
      attested(
        "candili",
        "sambiase",
        "riti",
        "Borelli, elenco dei lumi e dei fiori",
      ),
      attested(
        "candili",
        "sambiase",
        "canti",
        "Canto biografico, consiglio al giovane",
      ),
    ],
  },
  {
    id: "fhesta",
    lemma: "fhesta",
    category: "nome femminile",
    italian: "festa",
    definition:
      "Nella memoria di Muraca la festa della Bella comprende la messa, la processione e il ballo in piazza. La stessa parola indica anche la gioia di ritrovarsi.",
    forms: [
      attested(
        "fhesta",
        "lametino",
        "bella",
        "Titolo, apertura e ritorno della statua",
      ),
      attested("festa", "lametino", "vij", "A Vijilia i Natali · v. 1"),
    ],
  },
  {
    id: "chjiazza",
    lemma: "chjiazza",
    category: "nome femminile",
    italian: "piazza",
    definition:
      "Lo spazio davanti alla chiesa dove si incontrano i parenti. Alla fine della festa si riempie di gente per la tarantella.",
    forms: [
      work(
        "chjazza",
        "lametino",
        "trii",
        "Il gruppo che si incontra in piazza",
        "trio-piazza",
        "Altra grafia",
      ),
      attested("chjiazza", "lametino", "bella", "Fontanella e ballo finale"),
    ],
  },
  {
    id: "prucissioni",
    lemma: "prucissioni",
    category: "nome femminile",
    italian: "processione",
    definition:
      "Il corteo che accompagna la statua della Madonna per le vie del paese sul far della sera.",
    forms: [
      attested(
        "prucissioni",
        "lametino",
        "bella",
        "Passaggio dal pranzo al corteo",
      ),
    ],
  },
  {
    id: "organettu",
    lemma: "organettu",
    category: "nome maschile",
    italian: "organetto",
    definition:
      "Lo strumento che accompagna la tarantella in piazza alla fine della festa della Bella.",
    forms: [attested("organettu", "lametino", "bella", "Tarantella in piazza")],
  },
  {
    id: "guagliuni",
    lemma: "guagliùni",
    category: "nome plurale",
    italian: "ragazzi",
    definition:
      "Nel canto di Davoli sono i ragazzi partiti per emigrare, che la loro terra vorrebbe riabbracciare ormai anziani.",
    forms: [
      attested(
        "guagliùni",
        "lametino",
        "davoli",
        "Saluti, strofa sui capelli bianchi",
      ),
      attested(
        "guagghjiuni",
        "lametino",
        "bella",
        "Fazzolettoni e abiti del ballo",
        "Altra grafia",
      ),
      work("guagliùni", "sambiase", "boreSaveru", "v. 15", "saveru-borelli"),
      {
        ...attested(
          "guagghiuni",
          "nicastro",
          "festa",
          "U Ceriu · p. 70, prima strofa",
        ),
        readingId: "cerio",
        page: 70,
      },
    ],
  },
  {
    id: "lluntani",
    lemma: "lluntàni",
    category: "aggettivo plurale",
    italian: "lontani",
    definition:
      "Nel ritornello il saluto della Calabria raggiunge anche chi vive lontano dalla terra in cui è nato.",
    forms: [
      attested("lluntàni", "lametino", "davoli", "Saluti, primo ritornello"),
    ],
  },
  {
    id: "fhatigaturi",
    lemma: "fhatigatùri",
    category: "nome maschile",
    italian: "lavoratore",
    definition:
      "Davoli attribuisce al patrono il lavoro incessante della preghiera. Nel canto dedicato a chi è emigrato usa la stessa forma al plurale per i lavoratori partiti da giovani.",
    forms: [
      {
        ...attested(
          "fhatigatùri",
          "lametino",
          "davoli",
          "U patruni, ultima strofa",
          "Singolare",
        ),
        readingId: "patrono-davoli",
      },
      {
        ...attested(
          "fhatigatùri",
          "lametino",
          "davoli",
          "Saluti, strofa sui lavoratori emigrati",
          "Plurale",
        ),
        readingId: "saluti-davoli",
      },
    ],
  },
  {
    id: "cori",
    lemma: "cori",
    category: "nome maschile",
    italian: "cuore",
    definition:
      "Per Galli è la sede del dolore per una partenza. Davoli dà un cuore alla Calabria, che vi custodisce il ricordo di chi è andato via.",
    forms: [
      attested("cori", "nicastro", "galli", "Prima strofa, secondo verso"),
      attested(
        "cori",
        "lametino",
        "davoli",
        "Saluti, prima strofa e ritornello",
      ),
      {
        ...attested(
          "cori",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 19 dall’alto",
        ),
        page: 1,
      },
      work("cori", "lametino", "mamma", "v. 15", "mamma-muraca"),
      { spelling: "cori", area: "nicastro", source: "proverbi", locator: "Cumu dicia Mammama!, p. 14, proverbio 6 dall’alto · fotografia nella recensione", kind: "Testo", readingId: "occhio-cuore" },
    ],
  },
  {
    id: "uacchji",
    lemma: "ùacchji",
    category: "nome plurale",
    italian: "occhi",
    definition:
      "Nella seconda strofa tornano alla memoria gli occhi chiari della persona amata e le mani che si stringevano.",
    forms: [
      attested("ùacchji", "nicastro", "galli", "Seconda strofa, secondo verso"),
    ],
  },
  {
    id: "tiagnu",
    lemma: "tìagnu",
    category: "verbo · prima persona singolare",
    italian: "ho",
    definition:
      "Nella poesia attribuita a Galli esprime un dolore che chi parla porta dentro di sé.",
    forms: [
      attested("tìagnu", "nicastro", "galli", "Prima strofa, secondo verso"),
    ],
  },
  {
    id: "ricuardi",
    lemma: "ricùardi",
    category: "nome plurale",
    italian: "ricordi",
    definition:
      "Sono i momenti trascorsi insieme, ora dolorosi. La voce si riferisce al sostantivo alla fine della strofa. La stessa grafia compare prima come verbo.",
    forms: [
      attested("ricùardi", "nicastro", "galli", "Seconda strofa, ultimo verso"),
    ],
  },
  {
    id: "ti-ndi-ricuardi",
    lemma: "Ti 'ndi ricùardi",
    category: "locuzione verbale",
    italian: "te ne ricordi",
    definition:
      "La domanda introduce una scena del passato condivisa con la persona a cui si rivolge il poeta. Qui ricùardi è un verbo.",
    forms: [
      attested(
        "Ti 'ndi ricùardi",
        "nicastro",
        "galli",
        "Seconda strofa, primo verso",
      ),
    ],
  },
  {
    id: "mi-siarvu",
    lemma: "mi sìarvu",
    category: "locuzione verbale",
    italian: "mi servo",
    definition:
      "Chi parla si riserva la prima scelta. Nel detto attribuito a Giovanni Costa gli amici vengono invitati solo se avanza qualcosa.",
    forms: [
      attested(
        "mi sìarvu",
        "sambiase",
        "costa",
        "Detto di Giovanni Costa, primo verso",
      ),
    ],
  },
  {
    id: "ppua",
    lemma: "ppùa",
    category: "avverbio",
    italian: "poi",
    definition:
      "Indica ciò che avviene in un secondo momento. Segna il turno degli amici nel detto e l’arrivo al chiosco nel ricordo della festa.",
    forms: [
      attested(
        "ppùa",
        "sambiase",
        "costa",
        "Detto di Giovanni Costa, secondo verso",
      ),
      attested("pua", "lametino", "bella", "Arrivo al chiosco", "Altra grafia"),
    ],
  },
  {
    id: "mbitu",
    lemma: "‘mbìtu",
    category: "verbo · prima persona singolare",
    italian: "invito",
    definition:
      "Nel secondo verso chi parla promette di invitare gli amici a una condizione. Polopoli rende il verbo in italiano con il futuro «inviterò».",
    forms: [
      attested(
        "‘mbìtu",
        "sambiase",
        "costa",
        "Detto di Giovanni Costa, secondo verso",
      ),
    ],
  },
  {
    id: "nicastru",
    lemma: "Nicastru",
    category: "nome di luogo",
    italian: "Nicastro",
    placeNamed: "nicastro",
    definition:
      "Nome di Nicastro nella poesia dedicata a sant’Antonio e nella filastrocca che collega la città alle terraglie.",
    forms: [
      {
        ...attested(
          "Nicastru",
          "nicastro",
          "festa",
          "Cianflone, invocazione finale, p. 68",
        ),
        page: 68,
      },
      attested("Nicastru", "lametino", "pigna", "Filastrocca iniziale"),
    ],
  },
  {
    id: "sambiasi",
    lemma: "Sambiasi",
    category: "nome di luogo",
    italian: "Sambiase",
    placeNamed: "sambiase",
    definition:
      "Nome di Sambiase nella filastrocca che passa in rassegna i mestieri e i prodotti delle città. Il luogo è citato per il suo vino.",
    forms: [attested("Sambiasi", "lametino", "pigna", "Filastrocca iniziale")],
  },
  {
    id: "santafhemia",
    lemma: "Santafhémia",
    category: "nome di luogo",
    italian: "Sant’Eufemia Lamezia",
    placeNamed: "eufemia",
    definition:
      "Due pagine della stessa enciclopedia riportano il nome con e senza accento. Manca una testimonianza che ne localizzi l’uso tra i parlanti di Sant’Eufemia.",
    forms: [
      {
        spelling: "Santafhémia",
        area: "lametino",
        source: "toponimo",
        kind: "Da verificare",
        locator: "Incipit della voce",
      },
      {
        spelling: "Santafhemia",
        area: "lametino",
        source: "citta",
        kind: "Da verificare",
        locator: "Cenni storici su Sant’Eufemia",
        detail: "Grafia senza accento",
      },
    ],
  },
  {
    id: "risulu",
    lemma: "risulu",
    category: "aggettivo",
    italian: "sorridente",
    definition:
      "A chi ha aspettato la festa per un anno, il volto del santo appare di nuovo sereno, col sorriso sulle labbra.",
    forms: [
      {
        ...attested(
          "risulu",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 66, nota 94",
        ),
        readingId: "santo",
        page: 66,
      },
    ],
  },
  {
    id: "strata",
    lemma: "strata",
    category: "nome femminile",
    italian: "strada",
    definition:
      "Nella poesia di Cianflone è la via da cui si sparano i fuochi. In quella di Borelli, al plurale, sono le strade che la gente percorre per la novena.",
    forms: [
      work("stràti", "sambiase", "boreSaveru", "v. 46", "saveru-borelli", "Plurale"),
      {
        ...attested(
          "strata",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 67, fuochi al giruni",
        ),
        readingId: "santo",
        page: 67,
      },
      {
        ...attested(
          "strati",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 66, nota 95",
          "Plurale",
        ),
        readingId: "santo",
        page: 66,
      },
      attested(
        "strati",
        "sambiase",
        "bore",
        "Quandu vinia Natali · v. 5",
        "Plurale",
      ),
    ],
  },
  {
    id: "scazuni",
    lemma: "scazuni",
    category: "appellativo",
    italian: "scalzo",
    definition:
      "È il nome affettuoso con cui la folla acclama sant’Antonio. La nota alla poesia lo spiega con i piedi nudi della statua del santuario di Nicastro.",
    forms: [
      {
        ...attested(
          "Scazuni",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 66, nota 97",
        ),
        readingId: "santo",
        page: 66,
      },
    ],
  },
  {
    id: "carcassi",
    lemma: "carcassi",
    category: "nome plurale",
    italian: "impalcature per i fuochi d’artificio",
    definition:
      "Sono le strutture che reggono i botti. Nel racconto della festa si ammirano per la loro imponenza.",
    forms: [
      {
        ...attested(
          "carcassi",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 67, nota 104",
        ),
        readingId: "santo",
        page: 67,
      },
    ],
  },
  {
    id: "quintina",
    lemma: "quintina",
    category: "nome femminile",
    italian: "cinquina al lotto",
    definition:
      "La combinazione dei cinque numeri che escono sulla stessa ruota del lotto. Figura tra i desideri affidati al santo.",
    forms: [
      {
        ...attested(
          "quintina",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 67, nota 109",
        ),
        readingId: "santo",
        page: 67,
      },
    ],
  },
  {
    id: "spicuni",
    lemma: "spicuni",
    category: "nome, uso figurato",
    italian: "donna non sposata",
    definition:
      "L’immagine è quella della pannocchia di granoturco. Nei versi una ragazza teme che le venga dato questo soprannome spregiativo se rimarrà senza marito.",
    forms: [
      {
        ...attested(
          "spicuni",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 68, nota 111",
        ),
        readingId: "santo",
        page: 68,
      },
    ],
  },
  {
    id: "arrasa",
    lemma: "arrasa",
    category: "verbo, imperativo",
    italian: "allontana, libera",
    definition:
      "La richiesta rivolta al santo è di tenere lontani dalla città tutti i mali.",
    forms: [
      {
        ...attested(
          "Arrasa",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 68, nota 117",
        ),
        readingId: "santo",
        page: 68,
      },
    ],
  },
  {
    id: "cunsigghiu-cumunali",
    lemma: "cunsigghiu cumunali",
    category: "locuzione nominale",
    italian: "consiglio comunale",
    definition:
      "L’assemblea degli eletti del Comune. Nella satira del 1923 gli autori della supplica ne chiedono lo scioglimento al santo.",
    forms: [
      {
        ...attested(
          "Cunsigghiu Cumunali",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, richiesta di scioglimento",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "bilanciu-cumunali",
    lemma: "bilanciu cumunali",
    category: "locuzione nominale",
    italian: "bilancio comunale",
    definition:
      "Il documento che raccoglie entrate e spese del Comune. Il poeta lo usa anche per indicare il denaro a disposizione della città.",
    forms: [
      {
        ...attested(
          "Bilanciu Cumunali",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, passo sulle spese",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "giunta-cumunali",
    lemma: "giunta cumunali",
    category: "locuzione nominale",
    italian: "giunta comunale",
    definition:
      "L’organo che riunisce sindaco e assessori. La strofa lo nomina alla fine dell’invocazione al santo.",
    forms: [
      {
        ...attested(
          "Giunta Cumunali",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, ultima strofa della pagina",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "sindicu",
    lemma: "sindicu",
    category: "nome maschile",
    italian: "sindaco",
    definition:
      "La persona a capo dell’amministrazione comunale. Si legge Sindicu nella satira sulle tasse del 1923 e Sindacu nei versi sul cero del 1925, entrambi pubblicati a Nicastro.",
    forms: [
      {
        ...attested(
          "Sindicu",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, verso sulla fuga",
        ),
        readingId: "tasse",
        page: 69,
      },
      {
        ...attested(
          "Sindacu",
          "nicastro",
          "festa",
          "U Ceriu · p. 70, arrivo del sindaco",
          "Altra grafia",
        ),
        readingId: "cerio",
        page: 70,
      },
    ],
  },
  {
    id: "assissori",
    lemma: "assissori",
    category: "nome plurale",
    italian: "assessori",
    definition:
      "Le persone che affiancano il sindaco nella giunta. La supplica le nomina subito dopo di lui.",
    forms: [
      {
        ...attested(
          "assissori",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, verso successivo alla nota 120",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "sciugghiri",
    lemma: "sciugghiri",
    category: "verbo",
    italian: "sciogliere",
    definition:
      "Nel linguaggio della satira politica significa porre fine al mandato di un’assemblea.",
    forms: [
      {
        ...attested(
          "sciugghiri",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, nota 119",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "assicutari",
    lemma: "assicutari",
    category: "verbo",
    italian: "mandare via",
    definition:
      "Nel passo sugli assessori è l’azione di cacciare qualcuno dal posto che occupa.",
    forms: [
      {
        ...attested(
          "assicutari",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, nota 121",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "fuijri",
    lemma: "fuijri",
    category: "verbo",
    italian: "fuggire",
    definition:
      "Andarsene in fretta. Nei versi si immagina chi debba essere il primo a scappare.",
    forms: [
      {
        ...attested(
          "fuijri",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, nota 120",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "cumuni",
    lemma: "cumuni",
    category: "nome maschile",
    italian: "comune, municipio",
    definition:
      "Nel racconto della processione indica l’istituzione cittadina e, per estensione, le persone che la rappresentano nel corteo.",
    forms: [
      {
        ...attested(
          "Cumuni",
          "nicastro",
          "festa",
          "U Ceriu · p. 70, prima strofa",
        ),
        readingId: "cerio",
        page: 70,
      },
    ],
  },
  {
    id: "ceriu",
    lemma: "ceriu",
    category: "nome maschile",
    italian: "cero votivo",
    definition:
      "La grande candela offerta a sant’Antonio per la festa. Dà il nome a tutta la composizione satirica.",
    forms: [
      {
        ...attested(
          "Ceriu",
          "nicastro",
          "festa",
          "U Ceriu · p. 70, titolo e strofa sull’offerta",
        ),
        readingId: "cerio",
        page: 70,
      },
    ],
  },
  {
    id: "sponza",
    lemma: "sponza",
    category: "nome femminile",
    italian: "aspersorio",
    definition:
      "Letteralmente una spugna. Qui è ciò che si usa per spruzzare l’acqua benedetta durante la benedizione.",
    forms: [
      {
        ...attested("sponza", "nicastro", "festa", "U Ceriu · p. 71, nota 128"),
        readingId: "cerio",
        page: 71,
      },
    ],
  },
  {
    id: "mbrema",
    lemma: "mbrema",
    category: "nome",
    italian: "simbolo, emblema",
    definition:
      "Un segno che si porta addosso per essere riconosciuti. Nei versi il personaggio racconta di averne indossato un altro.",
    forms: [
      {
        ...attested("mbrema", "nicastro", "festa", "U Ceriu · p. 71, nota 129"),
        readingId: "cerio",
        page: 71,
      },
    ],
  },
  {
    id: "dicembri",
    lemma: "dicèmbri",
    category: "nome maschile",
    italian: "dicembre",
    definition:
      "Il mese con cui comincia il ricordo di Borelli. L’aria sembra già profumata, ancora prima che si vedano i fiori.",
    forms: [
      attested("dicèmbri", "sambiase", "bore", "Quandu vinia Natali · v. 1"),
    ],
  },
  {
    id: "natali",
    lemma: "natàli",
    category: "nome della festa",
    italian: "Natale",
    definition:
      "La festa della Natività. Nelle poesie di Borelli e Muraca l’attesa si misura con i suoni delle strade e con la preparazione della cena.",
    forms: [
      attested("Natàli", "sambiase", "bore", "Quandu vinia Natali · v. 4"),
      attested(
        "Natali",
        "lametino",
        "vij",
        "A Vijilia i Natali · titolo e v. 24",
        "Grafia senza accento",
      ),
    ],
  },
  {
    id: "nuvena",
    lemma: "nuvèna",
    category: "nome femminile",
    italian: "novena",
    definition:
      "La serie di preghiere nei nove giorni che precedono una festa. Qui ci si va infagottati per il freddo, in attesa del Natale.",
    forms: [
      attested("nuvèna", "sambiase", "bore", "Quandu vinia Natali · v. 6"),
      attested(
        "nuvèni",
        "sambiase",
        "bore",
        "Quandu vinia Natali · v. 12",
        "Plurale",
      ),
    ],
  },
  {
    id: "zzocculi",
    lemma: "zzòcculi",
    category: "nome plurale",
    italian: "zoccoli",
    definition:
      "Calzature dal passo rumoroso. A chi ascolta la gente che va a pregare, il loro battere sembra una musica.",
    forms: [
      attested("zzòcculi", "sambiase", "bore", "Quandu vinia Natali · v. 8"),
    ],
  },
  {
    id: "tappini",
    lemma: "tappini",
    category: "nome plurale",
    italian: "pantofole, ciabatte",
    definition:
      "Calzature leggere che Borelli fa sentire per strada insieme agli zoccoli di chi va alla novena.",
    forms: [
      attested("tappini", "sambiase", "bore", "Quandu vinia Natali · v. 8"),
    ],
  },
  {
    id: "sirinati",
    lemma: "sirinàti",
    category: "nome plurale",
    italian: "serenate",
    definition:
      "Canti eseguiti per qualcuno davanti alla sua casa. Il poeta li ricorda insieme alle novene e alle strine.",
    forms: [
      attested("sirinàti", "sambiase", "bore", "Quandu vinia Natali · v. 12"),
    ],
  },
  {
    id: "strina-canto",
    lemma: "strina",
    category: "nome femminile",
    italian: "canto augurale",
    definition:
      "Nel periodo fra Natale e Capodanno si cantava di casa in casa. Borelli ricorda gli strumenti, le voci e il momento in cui si aspettava che il portone si aprisse.",
    forms: [
      attested("strina", "sambiase", "bore", "Quandu vinia Natali · v. 14"),
      attested(
        "strìni",
        "sambiase",
        "bore",
        "Quandu vinia Natali · v. 12",
        "Plurale",
      ),
      {
        spelling: "Strina",
        area: "nicastro",
        source: "zamp",
        locator:
          "Cronaca del concerto all’Uniter · nome della versione nicastrese, senza trascrizione del canto",
        kind: "Testimonianza",
      },
    ],
  },
  {
    id: "zampogni",
    lemma: "zampògni",
    category: "nome plurale",
    italian: "zampogne",
    definition:
      "Strumenti a fiato con una sacca d’aria. Nel ricordo di Borelli accompagnano le voci della strina.",
    forms: [
      attested("zampògni", "sambiase", "bore", "Quandu vinia Natali · v. 15"),
    ],
  },
  {
    id: "capadannu",
    lemma: "capadànnu",
    category: "nome della festa",
    italian: "Capodanno",
    definition:
      "Il primo giorno dell’anno. Nel ritornello degli auguri la festa è nominata insieme al Natale.",
    forms: [
      attested("Capadànnu", "sambiase", "bore", "Quandu vinia Natali · v. 18"),
    ],
  },
  {
    id: "sgrusciu",
    lemma: "sgrùsciu",
    category: "nome maschile",
    italian: "rumore",
    definition:
      "Il suono improvviso che richiama l’attenzione. Per chi canta davanti alla casa è il rumore della maniglia del portone.",
    forms: [
      attested("sgrùsciu", "sambiase", "bore", "Quandu vinia Natali · v. 19"),
    ],
  },
  {
    id: "grispelli",
    lemma: "grispèlli",
    category: "nome plurale",
    italian: "grispelle, frittelle",
    definition:
      "Frittelle che si preparano per le feste. Borelli le aspetta davanti alla porta dopo il canto, Muraca le annuncia pronte per tutti la sera della vigilia.",
    forms: [
      attested(
        "grispèlli",
        "sambiase",
        "bore",
        "Quandu vinia Natali · vv. 20 e 23",
      ),
      attested(
        "grispelli",
        "lametino",
        "vij",
        "A Vijilia i Natali · v. 6",
        "Grafia senza accento",
      ),
    ],
  },
  {
    id: "crucetti",
    lemma: "crucètti",
    category: "nome plurale",
    italian: "crocette di fichi secchi",
    definition:
      "Fichi aperti e disposti a croce. Nella poesia sulla vigilia arrivano in tavola dopo un passaggio in forno.",
    forms: [
      attested("crucètti", "sambiase", "bore", "Quandu vinia Natali · v. 24"),
      attested(
        "crucetti",
        "lametino",
        "vij",
        "A Vijilia i Natali · v. 18",
        "Grafia senza accento",
      ),
    ],
  },
  {
    id: "mianduli",
    lemma: "mianduli",
    category: "nome plurale",
    italian: "mandorle",
    definition:
      "I frutti del mandorlo che compaiono fra le cose buone da sgranocchiare dopo il giro delle case.",
    forms: [
      attested("mianduli", "sambiase", "bore", "Quandu vinia Natali · v. 24"),
    ],
  },
  {
    id: "fhari-gabbu",
    lemma: "fhàri gàbbu",
    category: "locuzione verbale",
    italian: "prendere in giro",
    definition:
      "Borelli chiede a chi lo ascolta di non ridere di lui se confessa di preferire il Natale di una volta.",
    forms: [
      attested(
        "fhàri gàbbu",
        "sambiase",
        "bore",
        "Quandu vinia Natali · v. 27",
      ),
    ],
  },
  {
    id: "strina-dono",
    lemma: "strina",
    category: "nome femminile",
    italian: "strenna, dono augurale",
    definition:
      "Il regalo offerto come buon augurio per le feste. Il repertorio lo registra in questa accezione. A chi cantava la strina si offrivano anche cibi preparati in casa.",
    forms: [
      { ...listed("strina", "latina"), page: 5 },
      attested(
        "strina",
        "sambiase",
        "bore",
        "Quandu vinia Natali · v. 17, richiesta del dono nel ritornello",
      ),
    ],
    origins: [
      hypothesis(
        "Latino",
        "strena",
        {
          source: "termini",
          locator: "Sezione latina, voce «strina»",
          page: 5,
        },
        "Proposta del repertorio per il dono augurale.",
      ),
      {
        status: "Confronto italiano",
        language: "Latino",
        term: "strēna",
        source: "trestr",
        locator: "Etimologia di «strenna»",
        note: "Treccani ricostruisce l’origine del nome italiano del dono. Il passaggio dal dono al nome del canto richiede uno studio distinto.",
      },
    ],
  },
  {
    id: "vijilia",
    lemma: "vijilia",
    category: "nome femminile",
    italian: "vigilia",
    definition:
      "La sera che precede una festa. Nel titolo di Muraca è la sera del 24 dicembre, con la cena in famiglia.",
    forms: [
      attested("Vijilia", "lametino", "vij", "A Vijilia i Natali · titolo"),
    ],
  },
  {
    id: "adduru",
    lemma: "adduru",
    category: "nome maschile",
    italian: "odore, profumo",
    definition:
      "L’odore che si spande per la casa. Nel ricordo della Vigilia si riconosce quello dei cibi che friggono.",
    forms: [
      work("addùru", "sambiase", "boreSaveru", "v. 47", "saveru-borelli"),
      attested("adduru", "lametino", "vij", "A Vijilia i Natali · v. 5"),
    ],
  },
  {
    id: "mullica",
    lemma: "mullica",
    category: "nome femminile",
    italian: "mollica di pane",
    definition:
      "La parte interna del pane, qui usata come ingrediente insieme alle sarde in padella.",
    forms: [
      attested("mullica", "lametino", "vij", "A Vijilia i Natali · v. 7"),
    ],
  },
  {
    id: "fhrissura",
    lemma: "fhrissura",
    category: "nome femminile",
    italian: "padella",
    definition:
      "Recipiente basso per friggere. Nella poesia ci vanno sarde e mollica. In un proverbio basta strofinarcisi contro per sporcarsi.",
    forms: [
      attested("fhrissura", "lametino", "vij", "A Vijilia i Natali · v. 7"),
      {
        ...attested(
          "frissura",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 24 dall’alto",
        ),
        readingId: "padella",
        page: 1,
      },
    ],
  },
  {
    id: "angilli",
    lemma: "angilli",
    category: "nome plurale",
    italian: "anguille",
    definition:
      "I pesci che nella cena descritta da Muraca si preparano impanati, insieme al baccalà.",
    forms: [
      attested("angilli", "lametino", "vij", "A Vijilia i Natali · v. 9"),
    ],
  },
  {
    id: "alivi",
    lemma: "alivi",
    category: "nome plurale",
    italian: "olive",
    definition:
      "Frutti dell’olivo. Alla cena della Vigilia arrivano essiccati, al pranzo della vendemmia si mangiano schiacciati.",
    forms: [
      attested("alivi", "lametino", "vij", "A Vijilia i Natali · v. 10"),
      attested(
        "alivi",
        "lametino",
        "vindigna",
        "A vindigna · pranzo, olive schiacciate",
      ),
      work(
        "alivi",
        "sambiase",
        "lascala",
        "Prima scena serale",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "fhinuacchj",
    lemma: "fhinuacchj",
    category: "nome plurale",
    italian: "finocchi",
    definition:
      "Gli ortaggi serviti tagliati a pezzi, accanto alle arance e alla frutta secca.",
    forms: [
      attested("Fhinuacchj", "lametino", "vij", "A Vijilia i Natali · v. 11"),
      work(
        "fhinuacchjiu",
        "sambiase",
        "lascala",
        "Prima scena serale",
        "carrualu-lascala",
        "Singolare",
      ),
    ],
  },
  {
    id: "arangi",
    lemma: "arangi",
    category: "nome plurale",
    italian: "arance",
    definition:
      "Gli agrumi che compaiono a tavola tra i finocchi e la frutta secca.",
    forms: [
      attested("arangi", "lametino", "vij", "A Vijilia i Natali · v. 11"),
    ],
  },
  {
    id: "ciciaru",
    lemma: "cìciaru",
    category: "nome maschile",
    italian: "cece, ceci",
    definition:
      "Il repertorio registra il singolare. Il plurale si trova nella poesia sulla Vigilia, tra noci e mandarini.",
    forms: [
      { ...listed("cìciaru", "latina"), page: 3 },
      attested(
        "Ciciari",
        "lametino",
        "vij",
        "A Vijilia i Natali · v. 13",
        "Plurale",
      ),
    ],
    origins: [
      hypothesis(
        "Latino",
        "cicer",
        {
          source: "termini",
          locator: "Sezione latina, voce «cìciaru»",
          page: 3,
        },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "ariganu",
    lemma: "ariganu",
    category: "nome maschile",
    italian: "origano",
    definition:
      "L’erba aromatica con cui si condiscono i lupini durante la cena della Vigilia.",
    forms: [
      attested("ariganu", "lametino", "vij", "A Vijilia i Natali · v. 14"),
    ],
  },
  {
    id: "cuallu",
    lemma: "cuallu",
    category: "nome maschile",
    italian: "collo",
    definition:
      "La parte del corpo che sostiene la testa. Nella poesia vi si porta una collana di dolci. Nella favola è il lungo collo della gru a salvare il lupo.",
    forms: [
      attested("cuallu", "lametino", "vij", "A Vijilia i Natali · v. 15"),
      attested(
        "cùallu",
        "lametino",
        "lupo",
        "Riscrittura · intervento della gru",
        "Grafia con accento",
      ),
    ],
  },
  {
    id: "pignulata",
    lemma: "pignulata",
    category: "nome femminile",
    italian: "pignolata",
    definition:
      "Dolce delle feste che nella poesia compare a tavola alla fine della cena, prima di uscire per la messa.",
    forms: [
      attested("pignulata", "lametino", "vij", "A Vijilia i Natali · v. 20"),
    ],
  },
  {
    id: "missa",
    lemma: "missa",
    category: "nome femminile",
    italian: "messa",
    definition:
      "La celebrazione religiosa a cui si va insieme quando la campana interrompe le chiacchiere della sera.",
    forms: [
      attested("missa", "lametino", "vij", "A Vijilia i Natali · v. 23"),
      { spelling: "missa", area: "nicastro", source: "proverbi", locator: "Cumu dicia Mammama!, p. 14, proverbio 12 dall’alto · fotografia nella recensione", kind: "Testo", readingId: "soldi-messa" },
    ],
  },
  {
    id: "menzannotti",
    lemma: "menzannotti",
    category: "nome femminile",
    italian: "mezzanotte",
    definition:
      "L’ora in cui finisce la Vigilia e comincia il giorno di Natale.",
    forms: [
      attested("menzannotti", "lametino", "vij", "A Vijilia i Natali · v. 24"),
      { spelling: "menzannotti", area: "nicastro", source: "proverbi", locator: "Cumu dicia Mammama!, p. 15, proverbio 2 dall’alto · fotografia nella recensione", kind: "Testo", readingId: "buio-mezzanotte" },
    ],
  },
  {
    id: "mbambiniallu",
    lemma: "mbambiniallu",
    category: "nome maschile",
    italian: "Bambinello",
    definition:
      "Un modo affettuoso di chiamare Gesù appena nato, nella scena della stalla con Maria e Giuseppe.",
    forms: [
      attested("mbambiniallu", "lametino", "vij", "A Vijilia i Natali · v. 25"),
    ],
  },
  {
    id: "tavutu",
    lemma: "tavutu",
    category: "nome maschile",
    italian: "bara",
    definition:
      "Le casse funebri che Ruberto descrive in apertura, dalle più semplici a quelle intagliate e foderate.",
    forms: [
      { ...listed("tavutu", "araba"), page: 6 },
      attested(
        "tavuti",
        "sambiase",
        "riti",
        "Ruberto, paragrafo sulle sepolture",
        "Plurale",
      ),
    ],
    origins: [
      hypothesis(
        "Arabo",
        "tābūt",
        {
          source: "deblasi",
          locator: "Discussione di tabuto e tavuto, pp. 168–169",
          page: 7,
        },
        "Per la famiglia di tavuto gli studiosi discutono una possibile mediazione galloromanza o iberoromanza. Il percorso fino a Sambiase resta da accertare.",
      ),
    ],
  },
  {
    id: "scasari",
    lemma: "scasari",
    category: "verbo",
    italian: "morire, spirare",
    definition:
      "Nel racconto delle credenze sul trapasso l’anima lascia il corpo come si lascia una casa. Si dice di chi fatica a esalare l’ultimo respiro.",
    forms: [
      attested(
        "scasari",
        "sambiase",
        "riti",
        "Ruberto, passo sulla lunga agonia, nota 2",
      ),
    ],
  },
  {
    id: "lumera",
    lemma: "lumera",
    category: "nome femminile",
    italian: "lucerna a olio",
    definition:
      "La lampada che si reggeva in mano. Ruberto la ricorda nel racconto dei divieti popolari legati al fuoco e alla luce.",
    forms: [
      attested("lumera", "sambiase", "riti", "Ruberto, paragrafo sui tabù"),
      { spelling: "lumera", area: "nicastro", source: "proverbi", locator: "Cumu dicia Mammama!, p. 14, proverbio 9 dall’alto · fotografia nella recensione", kind: "Testo", readingId: "lume-uguali" },
    ],
  },
  {
    id: "migere",
    lemma: "migere",
    category: "nome plurale",
    italian: "prefiche, lamentatrici",
    definition:
      "Donne che durante il lutto ricordavano a voce alta i meriti di chi era morto. Per questo compito si poteva ricevere un compenso.",
    forms: [
      attested(
        "migere",
        "sambiase",
        "riti",
        "Ruberto, passo sul pianto rituale, nota 4",
      ),
    ],
  },
  {
    id: "maccaturu",
    lemma: "maccaturu",
    category: "nome maschile",
    italian: "fazzoletto",
    definition:
      "Il panno che si usava legare intorno al capo del defunto per tenere ferma la mandibola.",
    forms: [
      attested(
        "ù maccaturu",
        "sambiase",
        "riti",
        "Ruberto, preparazione della salma",
        "Con articolo",
      ),
    ],
  },
  {
    id: "patrimma",
    lemma: "pàtrimma",
    category: "nome con possessivo",
    italian: "mio padre",
    definition:
      "È la parola con cui nel lamento si indica il padre appena perduto. Il possessivo è unito al nome.",
    forms: [
      attested(
        "pàtrimma",
        "sambiase",
        "riti",
        "Ruberto, invocazioni durante la veglia",
      ),
    ],
  },
  {
    id: "mammama",
    lemma: "màmmama",
    category: "nome con possessivo",
    italian: "mia madre",
    definition:
      "La madre di chi parla. Nel lamento è la persona che è venuta a mancare, nei versi di Cianflone è chi ha cresciuto la ragazza fra le carezze.",
    forms: [
      attested(
        "màmmama",
        "sambiase",
        "riti",
        "Ruberto, invocazioni durante la veglia",
      ),
      {
        ...attested(
          "mammama",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 67, preghiera della ragazza",
          "Grafia senza accento",
        ),
        readingId: "santo",
        page: 67,
      },
    ],
  },
  {
    id: "fhratimma",
    lemma: "fhràtimma",
    category: "nome con possessivo",
    italian: "mio fratello",
    definition:
      "La forma riunisce in una sola parola il nome di parentela e il possessivo. Ruberto la registra fra le invocazioni di chi ha perso un familiare.",
    forms: [
      attested(
        "fhràtimma",
        "sambiase",
        "riti",
        "Ruberto, invocazioni durante la veglia",
      ),
    ],
  },
  {
    id: "pizzenti",
    lemma: "pizzenti",
    category: "nome plurale",
    italian: "poveri, indigenti",
    definition:
      "Le persone che hanno poco da mettere in tavola. Il proverbio ne mette in risalto l’ospitalità.",
    forms: [
      {
        ...attested(
          "pizzenti",
          "lametino",
          "sesto",
          "Sesto · ospitalità, secondo proverbio",
        ),
        readingId: "tozzi",
      },
    ],
  },
  {
    id: "strozza",
    lemma: "strozza",
    category: "nome plurale",
    italian: "tozzi di pane",
    definition:
      "Piccoli pezzi di pane che bastano a offrire qualcosa da mangiare a chi arriva senza preavviso.",
    forms: [
      {
        ...attested(
          "strozza",
          "lametino",
          "sesto",
          "Sesto · ospitalità, secondo proverbio",
        ),
        readingId: "tozzi",
      },
    ],
  },
  {
    id: "gnuri",
    lemma: "'gnuri",
    category: "appellativo",
    italian: "signore",
    definition:
      "Il titolo di rispetto che le famiglie degli sposi riservavano al compare d’anello.",
    forms: [
      attested(
        "'gnuri",
        "lametino",
        "sesto",
        "Comparatico · appellativo del compare d’anello",
      ),
    ],
  },
  {
    id: "cummari-ugna",
    lemma: "cummàri 'i l'ugna",
    category: "locuzione nominale",
    italian: "comare del primo taglio delle unghie",
    definition:
      "La donna, spesso una vicina di casa, che per la prima volta tagliava le unghie a un neonato. Il gesto creava un legame con la famiglia.",
    forms: [
      attested(
        "cummàri 'i l'ugna",
        "lametino",
        "sesto",
        "Comparatico · passo sulla comare del neonato",
      ),
    ],
  },
  {
    id: "sangiuanni",
    lemma: "sangiuànni",
    category: "nome plurale",
    italian: "compari e comari",
    definition:
      "Un solo nome collettivo per le persone legate dal comparatico. Sesto ricorda quanto potesse estendersi questa rete intorno a una famiglia.",
    forms: [
      attested(
        "sangiuànni",
        "lametino",
        "sesto",
        "Comparatico · commento al proverbio sulla moglie",
      ),
    ],
  },
  {
    id: "cumpariallu",
    lemma: "cumparìallu",
    category: "nome maschile",
    italian: "figlioccio",
    definition:
      "Il bambino attraverso il quale si stabilisce il rapporto tra la famiglia e i padrini. Sesto lo indica come il punto d’unione del comparatico.",
    forms: [
      {
        ...attested(
          "cumparìallu",
          "lametino",
          "sesto",
          "Sesto · comparatico, primo proverbio",
        ),
        readingId: "figlioccio",
      },
      gloss(
        "cumpariallu",
        "lametino",
        "sesto",
        "Sesto, spiegazione in prosa subito dopo il proverbio sul figlioccio",
        "Grafia senza accento",
      ),
    ],
  },
  {
    id: "ccumpari",
    lemma: "ccumpàri",
    category: "nome plurale",
    italian: "compari",
    definition:
      "Persone unite da un legame che nasce, per esempio, da un battesimo o da un matrimonio e che può coinvolgere intere famiglie.",
    forms: [
      {
        ...attested(
          "ccumpàri",
          "lametino",
          "sesto",
          "Sesto · comparatico, primo proverbio",
        ),
        readingId: "figlioccio",
      },
      {
        ...attested(
          "ccumpàri",
          "lametino",
          "sesto",
          "Sesto · comparatico, secondo proverbio",
        ),
        readingId: "rione",
      },
    ],
  },
  {
    id: "muartu",
    lemma: "mùartu",
    category: "participio passato",
    italian: "morto",
    definition:
      "Nel proverbio sul comparatico indica la morte del figlioccio da cui era nato il legame tra le due famiglie.",
    forms: [
      {
        ...attested(
          "mùartu",
          "lametino",
          "sesto",
          "Sesto · comparatico, primo proverbio",
        ),
        readingId: "figlioccio",
      },
      {
        ...attested(
          "muartu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 23 dall’alto",
          "Grafia senza accento",
        ),
        page: 1,
      },
    ],
  },
  {
    id: "muglieri",
    lemma: "muglièri",
    category: "nome femminile",
    italian: "moglie",
    definition:
      "La donna che si prende in sposa. Il proverbio riporta il consiglio tradizionale di cercarla tra le ragazze del proprio quartiere.",
    forms: [
      {
        ...attested(
          "muglièri",
          "lametino",
          "sesto",
          "Sesto · comparatico, secondo proverbio",
        ),
        readingId: "rione",
      },
      {
        ...attested(
          "muglieri",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 40 dall’alto",
          "Grafia senza accento",
        ),
        page: 1,
      },
    ],
  },
  {
    id: "ruga",
    lemma: "ruga",
    category: "nome femminile",
    italian: "rione, vicinato",
    definition:
      "La parte della città in cui si abita, con le persone che si conoscono da vicino. Sesto la contrappone alla lontananza di Roma.",
    forms: [
      {
        ...attested(
          "ruga",
          "lametino",
          "sesto",
          "Sesto · comparatico, secondo proverbio",
        ),
        readingId: "rione",
      },
    ],
  },
  {
    id: "mulinu",
    lemma: "mulìnu",
    category: "nome maschile",
    italian: "mulino",
    definition:
      "Il luogo in cui l’acqua mette in moto la macina. Nei proverbi conta sia chi riesce a farla arrivare sia il momento in cui passa.",
    forms: [
      {
        ...attested(
          "mulìnu",
          "lametino",
          "sesto",
          "Sesto · egoismo, primo proverbio",
        ),
        readingId: "acqua-mulino",
      },
      {
        ...attested(
          "mulinu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 26 dall’alto",
          "Grafia senza accento",
        ),
        readingId: "acqua-passata",
        page: 1,
      },
    ],
  },
  {
    id: "amaru",
    lemma: "amàru",
    category: "aggettivo",
    italian: "sventurato, infelice",
    definition:
      "Si dice di chi si trova in difficoltà e deve contare sul soccorso di qualcun altro.",
    forms: [
      {
        ...attested(
          "amàru",
          "lametino",
          "sesto",
          "Sesto · egoismo, secondo proverbio",
        ),
        readingId: "soccorso",
      },
    ],
  },
  {
    id: "bbisuagnu",
    lemma: "bbisùagnu",
    category: "nome maschile",
    italian: "bisogno, necessità",
    definition:
      "La condizione in cui si è costretti a rivolgersi ad altri per avere una mano.",
    forms: [
      {
        ...attested(
          "bbisùagnu",
          "lametino",
          "sesto",
          "Sesto · egoismo, secondo proverbio",
        ),
        readingId: "soccorso",
      },
    ],
  },
  {
    id: "aiutu",
    lemma: "aiùtu",
    category: "nome maschile",
    italian: "aiuto, soccorso",
    definition:
      "Il sostegno che si va a chiedere a qualcuno. Il proverbio si ripete quando il sostegno ricevuto è deludente.",
    forms: [
      {
        ...attested(
          "aiùtu",
          "lametino",
          "sesto",
          "Sesto · egoismo, secondo proverbio",
        ),
        readingId: "soccorso",
      },
    ],
  },
  {
    id: "mastru-custuliri",
    lemma: "mastru custuliri",
    category: "locuzione nominale",
    italian: "sarto",
    definition:
      "L’artigiano che confeziona abiti. È il protagonista del detto sul maestro che perde l’ago.",
    forms: [
      {
        ...attested(
          "mastru custuliri",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 1 dall’alto",
        ),
        readingId: "sarto",
        page: 1,
      },
    ],
  },
  {
    id: "acu",
    lemma: "acu",
    category: "nome maschile",
    italian: "ago",
    definition:
      "Il piccolo strumento del sarto, tanto facile da smarrire quanto indispensabile per cucire.",
    forms: [
      {
        ...attested(
          "acu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 1 dall’alto",
        ),
        readingId: "sarto",
        page: 1,
      },
    ],
  },
  {
    id: "capu",
    lemma: "capu",
    category: "nome femminile",
    italian: "testa",
    definition:
      "La parte del corpo che il sarto si gratta per la perplessità. Nel detto sul pesce rappresenta chi guida un gruppo.",
    forms: [
      {
        ...attested(
          "capu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 1 dall’alto",
        ),
        readingId: "sarto",
        page: 1,
      },
      {
        ...attested(
          "capu",
          "lametino",
          "anim",
          "Modi di dire · la testa del pesce",
        ),
        readingId: "pesce",
      },
    ],
  },
  {
    id: "puarcu",
    lemma: "puarcu",
    category: "nome maschile",
    italian: "maiale",
    definition:
      "L’animale da cortile che mangia al truogolo e poi lo capovolge.",
    forms: [
      {
        ...attested(
          "puarcu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 10 dall’alto",
        ),
        readingId: "truogolo",
        page: 1,
      },
    ],
  },
  {
    id: "scifhu",
    lemma: "scifhu",
    category: "nome maschile",
    italian: "truogolo",
    definition:
      "Il recipiente in cui si mette il mangime per i maiali. È l’oggetto rovesciato nel proverbio sull’ingratitudine.",
    forms: [
      {
        ...attested(
          "scifhu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 10 dall’alto",
        ),
        readingId: "truogolo",
        page: 1,
      },
      { ...listed("scifhu", "greca"), page: 2 },
    ],
    origins: [
      hypothesis(
        "Greco",
        "skyphos",
        { source: "termini", locator: "Sezione greca, voce «scifhu»", page: 2 },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "viacchju",
    lemma: "viacchju",
    category: "aggettivo",
    italian: "vecchio, invecchiato",
    definition:
      "Nel consiglio su cosa portare in tavola si dice del vino maturato col tempo.",
    forms: [
      {
        ...attested(
          "viacchju",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 32 dall’alto",
        ),
        readingId: "olio-vino",
        page: 1,
      },
    ],
  },
  {
    id: "uagliu",
    lemma: "uagliu",
    category: "nome maschile",
    italian: "olio",
    definition:
      "Il condimento ricavato dalle olive. A differenza del vino, nel proverbio si preferisce quello nuovo.",
    forms: [
      {
        ...attested(
          "uagliu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 32 dall’alto",
        ),
        readingId: "olio-vino",
        page: 1,
      },
    ],
  },
  {
    id: "nuavu",
    lemma: "nuavu",
    category: "aggettivo",
    italian: "nuovo",
    definition:
      "Riferito all’olio, indica quello ottenuto dalla raccolta più recente.",
    forms: [
      {
        ...attested(
          "nuavu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 32 dall’alto",
        ),
        readingId: "olio-vino",
        page: 1,
      },
    ],
  },
  {
    id: "ncujina",
    lemma: "'ncujina",
    category: "nome femminile",
    italian: "incudine",
    definition:
      "Il blocco di metallo su cui si batte il ferro. Nel detto rappresenta chi si trova a dover ricevere i colpi.",
    forms: [
      {
        ...attested(
          "'ncujina",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 33 dall’alto",
        ),
        readingId: "incudine",
        page: 1,
      },
    ],
  },
  {
    id: "martiallu",
    lemma: "martiallu",
    category: "nome maschile",
    italian: "martello",
    definition:
      "L’attrezzo del fabbro che batte sul ferro. Nel proverbio rappresenta la possibilità di passare all’azione.",
    forms: [
      {
        ...attested(
          "martiallu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 33 dall’alto",
        ),
        readingId: "incudine",
        page: 1,
      },
    ],
  },
  {
    id: "vatti",
    lemma: "vatti",
    category: "verbo, imperativo",
    italian: "batti, colpisci",
    definition:
      "È l’invito a dare il colpo quando ci si trova dalla parte del martello.",
    forms: [
      {
        ...attested(
          "vatti",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 33 dall’alto",
        ),
        readingId: "incudine",
        page: 1,
      },
    ],
  },
  {
    id: "scarfa",
    lemma: "scarfa",
    category: "verbo, presente",
    italian: "scalda",
    definition:
      "Detto del sole, comunica calore a chi viene raggiunto dai suoi raggi.",
    forms: [
      {
        ...attested(
          "scarfa",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 38 dall’alto",
        ),
        readingId: "calore",
        page: 1,
      },
    ],
  },
  {
    id: "fuacu",
    lemma: "fuacu",
    category: "nome maschile",
    italian: "fuoco",
    definition:
      "Il calore del focolare che si condivide per ospitalità insieme all’acqua e al pane.",
    forms: [
      {
        ...attested(
          "fuacu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 45 dall’alto",
        ),
        readingId: "ospitalita",
        page: 1,
      },
    ],
  },
  {
    id: "pani",
    lemma: "pani",
    category: "nome maschile",
    italian: "pane",
    definition:
      "Il cibo quotidiano offerto a chi ne ha bisogno. Nella poesia sulla vendemmia è quello fatto in casa e portato tra le vigne.",
    forms: [
      {
        ...attested(
          "pani",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 45 dall’alto",
        ),
        readingId: "ospitalita",
        page: 1,
      },
      attested(
        "pani",
        "lametino",
        "vindigna",
        "A vindigna · pranzo, pane di casa",
      ),
      work(
        "pàni",
        "sambiase",
        "boreSaveru",
        "v. 20",
        "saveru-borelli",
        "Grafia con accento",
      ),
      { spelling: "pani", area: "sambiase", source: "scene", locator: "Tempo, p. 4, detto 5 contando dall’alto", page: 4, kind: "Testo", readingId: "giugno-pane" },
    ],
  },
  {
    id: "panaru",
    lemma: "panaru",
    category: "nome maschile",
    italian: "paniere",
    definition:
      "Il cesto in cui si mettono i grappoli appena staccati dalla vite.",
    forms: [
      attested(
        "panaru",
        "lametino",
        "vindigna",
        "A vindigna · raccolta dell’uva",
      ),
    ],
  },
  {
    id: "fhuarbici",
    lemma: "fhuarbici",
    category: "nome plurale",
    italian: "forbici",
    definition:
      "Lo strumento a due lame che insieme ai coltelli serve a tagliare i grappoli.",
    forms: [
      attested(
        "fhuarbici",
        "lametino",
        "vindigna",
        "A vindigna · taglio dei grappoli",
      ),
    ],
  },
  {
    id: "fhilari",
    lemma: "fhilari",
    category: "nome plurale",
    italian: "filari",
    definition:
      "Le file ordinate delle viti tra le quali la carriola fa la spola durante la raccolta.",
    forms: [
      attested(
        "fhilari",
        "lametino",
        "vindigna",
        "A vindigna · passaggio della carriola",
      ),
    ],
  },
  {
    id: "coccia",
    lemma: "coccia",
    category: "nome plurale",
    italian: "acini d’uva",
    definition:
      "I singoli chicchi che si staccano dal grappolo. Nella poesia tocca alla bambina raccogliere quelli caduti per terra.",
    forms: [
      attested(
        "coccia",
        "lametino",
        "vindigna",
        "A vindigna · compiti della bambina",
      ),
    ],
  },
  {
    id: "minzighjiuarnu",
    lemma: "minzighjiuarnu",
    category: "nome maschile",
    italian: "mezzogiorno",
    definition:
      "L’ora in cui si sente brontolare lo stomaco e si apparecchia davanti alla casetta nella vigna.",
    forms: [
      attested(
        "minzighjiuarnu",
        "lametino",
        "vindigna",
        "A vindigna · preparazione del pranzo",
      ),
    ],
  },
  {
    id: "fhurmaggiu",
    lemma: "fhurmaggiu",
    category: "nome maschile",
    italian: "formaggio",
    definition:
      "Il cibo che alla vendemmia ciascuno porta da condividere. Nella favola è il boccone che la volpe vuole sottrarre al corvo.",
    forms: [
      attested(
        "fhurmaggiu",
        "lametino",
        "vindigna",
        "A vindigna · pranzo, accanto ai salumi",
      ),
      attested(
        "fhurmaggiu",
        "lametino",
        "corvo",
        "Riscrittura · boccone rubato",
      ),
    ],
    compare: "casu",
  },
  {
    id: "parmiantu",
    lemma: "parmiantu",
    category: "nome maschile",
    italian: "palmento",
    definition:
      "La vasca in cui si pigia l’uva. Dopo il pranzo i vendemmiatori vi entrano a piedi nudi.",
    forms: [
      attested(
        "parmiantu",
        "lametino",
        "vindigna",
        "A vindigna · ritorno in cantina",
      ),
      work(
        "parmìantu",
        "sambiase",
        "boreSaveru",
        "v. 37",
        "saveru-borelli",
        "Grafia con accento",
      ),
    ],
  },
  {
    id: "mustu",
    lemma: "mustu",
    category: "nome maschile",
    italian: "mosto",
    definition:
      "Il succo ottenuto dalla pigiatura dell’uva. Il racconto ne segue la trasformazione in vino fino a San Martino.",
    forms: [
      attested(
        "mustu",
        "lametino",
        "vindigna",
        "A vindigna · pigiatura e attesa di San Martino",
      ),
      work(
        "mùstu",
        "sambiase",
        "boreSaveru",
        "v. 40",
        "saveru-borelli",
        "Grafia con accento",
      ),
      { spelling: "mustu", area: "sambiase", source: "scene", locator: "Tempo, p. 4, detto 17 contando dall’alto", page: 4, kind: "Testo", readingId: "agosto-mosto" },
    ],
  },
  {
    id: "torchjiu",
    lemma: "torchjiu",
    category: "nome maschile",
    italian: "torchio",
    definition:
      "L’attrezzo usato in cantina per spremere ciò che rimane dell’uva dopo la pigiatura.",
    forms: [
      attested(
        "torchjiu",
        "lametino",
        "vindigna",
        "A vindigna · dopo la pigiatura",
      ),
      work(
        "tòrchji",
        "sambiase",
        "boreSaveru",
        "v. 40",
        "saveru-borelli",
        "Plurale",
      ),
    ],
  },
  {
    id: "vutti",
    lemma: "vutti",
    category: "nome plurale",
    italian: "botti",
    definition:
      "I grandi recipienti da cantina che si tengono pronti per riempirli dopo la spremitura dell’uva.",
    forms: [
      attested(
        "Vutti",
        "lametino",
        "vindigna",
        "A vindigna · riempimento dei recipienti",
      ),
      {
        ...attested(
          "vutti",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 34 dall’alto",
        ),
        page: 1,
      },
    ],
  },
  {
    id: "varriali",
    lemma: "varriali",
    category: "nome plurale",
    italian: "barili",
    definition:
      "Recipienti per contenere e trasportare liquidi. Nella poesia fanno compagnia alle botti, nel detto sono il carico degli asini.",
    forms: [
      attested(
        "varriali",
        "lametino",
        "vindigna",
        "A vindigna · riempimento dei recipienti",
      ),
      {
        ...attested(
          "varrili",
          "lametino",
          "anim",
          "Modi di dire · la lite degli asini",
          "Altra forma al plurale",
        ),
        readingId: "barili",
      },
    ],
  },
  {
    id: "thravasari",
    lemma: "thravasari",
    category: "verbo",
    italian: "travasare",
    definition:
      "Trasferire il vino da un recipiente a un altro. È una delle operazioni che richiedono attesa dopo la vendemmia.",
    forms: [
      attested(
        "thravasari",
        "lametino",
        "vindigna",
        "A vindigna · dopo il riempimento delle botti",
      ),
    ],
  },
  {
    id: "liticanu",
    lemma: "si liticanu",
    category: "verbo, presente",
    italian: "litigano",
    definition:
      "Detto di due o più persone che bisticciano. Nel proverbio a farlo sono gli asini carichi di barili.",
    forms: [
      {
        ...attested(
          "si liticanu",
          "lametino",
          "anim",
          "Modi di dire · la lite degli asini",
        ),
        readingId: "barili",
      },
    ],
  },
  {
    id: "rumpinu",
    lemma: "si rumpinu",
    category: "verbo, presente",
    italian: "si rompono",
    definition:
      "Vanno in pezzi. Nel detto sono i barili a subire le conseguenze della lite fra gli asini.",
    forms: [
      {
        ...attested(
          "si rumpinu",
          "lametino",
          "anim",
          "Modi di dire · la lite degli asini",
        ),
        readingId: "barili",
      },
    ],
  },
  {
    id: "piacura",
    lemma: "pìacura",
    category: "nome femminile",
    italian: "pecora",
    definition:
      "Nel detto rappresenta chi si mostra tanto remissivo da diventare facile preda di chi è più forte.",
    forms: [
      {
        ...attested(
          "pìacura",
          "lametino",
          "anim",
          "Modi di dire · la pecora e il lupo",
        ),
        readingId: "pecora",
      },
    ],
  },
  {
    id: "lupu",
    lemma: "lupu",
    category: "nome maschile",
    italian: "lupo",
    definition:
      "Predatore della pecora nel detto. Nella favola della gru è lui ad avere bisogno di aiuto quando gli si ferma un osso in gola.",
    forms: [
      {
        ...attested(
          "lupu",
          "lametino",
          "anim",
          "Modi di dire · la pecora e il lupo",
        ),
        readingId: "pecora",
      },
      attested("lupu", "lametino", "lupo", "Riscrittura · osso inghiottito"),
    ],
  },
  {
    id: "pisci",
    lemma: "pisci",
    category: "nome maschile",
    italian: "pesce",
    definition:
      "L’animale di cui il detto invita a riconoscere il cattivo odore a partire dalla testa.",
    forms: [
      {
        ...attested(
          "pisci",
          "lametino",
          "anim",
          "Modi di dire · la testa del pesce",
        ),
        readingId: "pesce",
      },
    ],
  },
  {
    id: "feti",
    lemma: "feti",
    category: "verbo, presente",
    italian: "puzza",
    definition:
      "Emana un odore sgradevole. Il verbo è riferito al pesce che comincia ad andare a male.",
    forms: [
      {
        ...attested(
          "feti",
          "lametino",
          "anim",
          "Modi di dire · la testa del pesce",
        ),
        readingId: "pesce",
      },
    ],
  },
  {
    id: "uassu",
    lemma: "uassu",
    category: "nome maschile",
    italian: "osso",
    definition:
      "Quello che il lupo ingoia intero e che soltanto la gru riesce a tirargli fuori dalla gola.",
    forms: [
      attested("uassu", "lametino", "lupo", "Riscrittura · osso inghiottito"),
      {
        ...attested(
          "uassu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 29 dall’alto",
        ),
        page: 1,
      },
    ],
  },
  {
    id: "cannarozza",
    lemma: "cannarozza",
    category: "nome",
    italian: "gola",
    definition:
      "Il tratto in cui si ferma l’osso che toglie il respiro al lupo.",
    forms: [
      attested(
        "cannarozza",
        "lametino",
        "lupo",
        "Riscrittura · osso rimasto di traverso",
      ),
    ],
  },
  {
    id: "vuci",
    lemma: "vuci",
    category: "nome femminile",
    italian: "voce",
    definition:
      "Il suono con cui ci si fa sentire. Il lupo grida per la paura, mentre il corvo vuole mostrare come sa cantare.",
    forms: [
      attested("vuci", "lametino", "lupo", "Riscrittura · grida del lupo"),
      attested("vuci", "lametino", "corvo", "Riscrittura · invito al canto"),
      attested(
        "vùci",
        "sambiase",
        "bore",
        "Quandu vinia Natali · v. 16",
        "Plurale",
      ),
      { spelling: "vuci", area: "sambiase", source: "scene", locator: "Amicizia, p. 4, detto 7 contando dall’alto", page: 4, kind: "Testo", readingId: "amico-canto" },
    ],
  },
  {
    id: "quazari",
    lemma: "quazàri",
    category: "verbo",
    italian: "morire",
    definition:
      "Qui significa essere sul punto di morire. È ciò che teme il lupo quando sente di soffocare.",
    forms: [
      attested(
        "quazandu",
        "lametino",
        "lupo",
        "Riscrittura · timore di soffocare",
        "Gerundio",
      ),
      gloss("quazàri", "lametino", "lupo", "Postilla etimologica · infinito"),
    ],
    origins: [
      hypothesis(
        "Latino",
        "quatio",
        { source: "lupo", locator: "Postilla etimologica" },
        "Polopoli propone il collegamento al verbo latino per «battere». Il valore di «morire» è quello figurato che riconosce in questa favola.",
      ),
    ],
  },
  {
    id: "picurella",
    lemma: "picurella",
    category: "nome femminile",
    italian: "pecorella",
    definition:
      "Diminutivo di pecora. Il narratore lo sceglie per l’aria improvvisamente mite del lupo in pericolo.",
    forms: [
      attested(
        "picurella",
        "lametino",
        "lupo",
        "Riscrittura · similitudine prima delle promesse",
      ),
    ],
  },
  {
    id: "luangu",
    lemma: "lùangu",
    category: "aggettivo",
    italian: "lungo",
    definition:
      "La qualità del collo della gru che le permette di raggiungere l’osso in fondo alla gola del lupo.",
    forms: [
      attested(
        "lùangu",
        "lametino",
        "lupo",
        "Riscrittura · intervento della gru",
      ),
    ],
  },
  {
    id: "vucca",
    lemma: "vucca",
    category: "nome femminile",
    italian: "bocca",
    definition:
      "La bocca del lupo in cui la gru infila il collo. Per il corvo la stessa parola indica il becco che si apre per cantare.",
    forms: [
      work("vùcchi", "sambiase", "boreSaveru", "v. 31", "saveru-borelli", "Plurale"),
      attested(
        "vucca",
        "lametino",
        "lupo",
        "Riscrittura · intervento della gru",
      ),
      attested(
        "vucca",
        "lametino",
        "corvo",
        "Riscrittura · tentativo di cantare",
      ),
    ],
  },
  {
    id: "prijari",
    lemma: "prijari",
    category: "verbo",
    italian: "lodare",
    definition:
      "Rivolge a qualcuno parole di ammirazione. Le lodi della volpe servono a convincere il corvo a cantare.",
    forms: [
      attested(
        "prèja",
        "lametino",
        "corvo",
        "Riscrittura · massima d’apertura",
        "Presente",
      ),
      gloss("prijari", "lametino", "corvo", "Postilla etimologica · infinito"),
    ],
    origins: [
      hypothesis(
        "Latino",
        "prĕ(ti)are",
        { source: "corvo", locator: "Postilla etimologica" },
        "Polopoli propone un verbo del latino tardo legato a pretium, il valore.",
      ),
    ],
  },
  {
    id: "cuarvu",
    lemma: "cùarvu",
    category: "nome maschile",
    italian: "corvo",
    definition:
      "L’uccello che, posato su un albero con il formaggio nel becco, si lascia incantare dai complimenti della volpe.",
    forms: [
      attested(
        "cùarvu",
        "lametino",
        "corvo",
        "Riscrittura · inizio del racconto",
      ),
      attested(
        "cuarvu",
        "lametino",
        "corvo",
        "Riscrittura · reazione alle lodi",
        "Grafia senza accento",
      ),
    ],
  },
  {
    id: "arvuru",
    lemma: "arvuru",
    category: "nome maschile",
    italian: "albero",
    definition:
      "La pianta in cima alla quale il corvo si è sistemato per mangiare al riparo il suo boccone.",
    forms: [
      attested(
        "arvuru",
        "lametino",
        "corvo",
        "Riscrittura · posizione del corvo",
      ),
    ],
  },
  {
    id: "murzicchjiu",
    lemma: "murzicchjiu",
    category: "nome maschile",
    italian: "boccone, pezzetto",
    definition:
      "Una piccola quantità di cibo. Qui è il pezzo di formaggio che il corvo tiene stretto nel becco.",
    forms: [
      attested(
        "murzicchjiu",
        "lametino",
        "corvo",
        "Riscrittura · boccone rubato",
      ),
    ],
  },
  {
    id: "fhurnesta",
    lemma: "fhurnesta",
    category: "nome femminile",
    italian: "finestra",
    definition:
      "L’apertura di una casa vicina da cui il corvo ha portato via il formaggio.",
    forms: [
      attested(
        "fhurnesta",
        "lametino",
        "corvo",
        "Riscrittura · provenienza del boccone",
      ),
    ],
  },
  {
    id: "vurpi",
    lemma: "vurpi",
    category: "nome femminile",
    italian: "volpe",
    definition:
      "L’animale che nella favola riesce a procurarsi il pranzo con un complimento ben studiato.",
    forms: [
      attested(
        "vurpi",
        "lametino",
        "corvo",
        "Riscrittura · arrivo della volpe",
      ),
    ],
  },
  {
    id: "pinni",
    lemma: "pinni",
    category: "nome plurale",
    italian: "penne, piume",
    definition:
      "La volpe attira l’attenzione del corvo lodando la lucentezza del suo piumaggio.",
    forms: [
      attested("pinni", "lametino", "corvo", "Riscrittura · primo complimento"),
    ],
  },
  {
    id: "casu",
    lemma: "casu",
    category: "nome maschile",
    italian: "formaggio",
    definition:
      "È lo stesso boccone chiamato fhurmaggiu all’inizio della favola. Il narratore cambia parola proprio quando il formaggio cade dal becco.",
    forms: [
      attested("casu", "lametino", "corvo", "Riscrittura · caduta del boccone"),
    ],
    compare: "fhurmaggiu",
  },
  {
    id: "voi",
    lemma: "vòi",
    category: "nome maschile",
    italian: "bue",
    definition:
      "Il grande animale che pascola e che la rana prende a modello per misurare la propria grandezza.",
    forms: [
      attested("vòi", "lametino", "rana", "Riscrittura · incontro al pascolo"),
    ],
  },
  {
    id: "imbidia",
    lemma: "imbìdia",
    category: "nome femminile",
    italian: "invidia",
    definition:
      "Il sentimento che spinge la rana a volere a tutti i costi la stessa corporatura del bue.",
    forms: [
      attested("imbìdia", "lametino", "rana", "Riscrittura · primo tentativo"),
    ],
  },
  {
    id: "ujjiari",
    lemma: "ujjiàri",
    category: "verbo",
    italian: "gonfiarsi",
    definition:
      "È l’azione della rana che si riempie d’aria per raggiungere la grandezza del bue.",
    forms: [
      attested(
        "ss’ujjiàu",
        "lametino",
        "rana",
        "Riscrittura · primo e ultimo tentativo",
        "Passato remoto",
      ),
      gloss("ujjiàri", "lametino", "rana", "Postilla etimologica · infinito"),
    ],
    origins: [
      hypothesis(
        "Latino",
        "sŭfflare",
        { source: "rana", locator: "Postilla etimologica" },
        "La postilla propone un legame con il verbo latino per «soffiare». Nel racconto la forma ha valore riflessivo.",
      ),
    ],
  },
  {
    id: "sira",
    lemma: "sira",
    category: "nome femminile",
    italian: "sera",
    definition:
      "La parte finale del giorno. Il bue passa a mangiare tutto il tempo che va dal mattino alla sera.",
    forms: [
      attested("sira", "lametino", "rana", "Riscrittura · descrizione del bue"),
    ],
  },
  {
    id: "erva",
    lemma: "erva",
    category: "nome femminile",
    italian: "erba",
    definition:
      "Quello che il bue bruca al pascolo mentre la rana cerca di imitarne le dimensioni.",
    forms: [
      attested("erva", "lametino", "rana", "Riscrittura · descrizione del bue"),
    ],
  },
  {
    id: "cripau",
    lemma: "cripàu",
    category: "verbo, passato remoto",
    italian: "scoppiò",
    definition:
      "Dopo essersi gonfiata oltre misura, la rana scoppia. Il verbo chiude la gara con il bue.",
    forms: [
      attested("cripàu", "lametino", "rana", "Riscrittura · ultima riga"),
    ],
  },
  {
    id: "grasta",
    lemma: "grasta",
    category: "nome femminile",
    italian: "vaso da fiori",
    definition: "Il recipiente in cui si coltiva una pianta da fiore.",
    forms: [{ ...listed("grasta", "greca"), page: 2 }],
    origins: [
      hypothesis(
        "Greco",
        "gàstra",
        { source: "termini", locator: "Sezione greca, voce «grasta»", page: 2 },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "cupiallu",
    lemma: "cupìallu",
    category: "nome maschile",
    italian: "mastello per l’uva",
    definition:
      "Recipiente di legno di media grandezza in cui si raccoglie l’uva durante la vendemmia.",
    forms: [
      work("cupìalli", "sambiase", "boreSaveru", "v. 40", "saveru-borelli", "Plurale"),
      { ...listed("cupìallu", "greca"), page: 2 },
    ],
  },
  {
    id: "pisualu",
    lemma: "pisùalu",
    category: "nome maschile",
    italian: "sedile in muratura",
    definition:
      "Il piccolo sedile costruito vicino alla porta delle case di una volta, dove ci si poteva fermare all’ingresso.",
    forms: [{ ...listed("pisùalu", "greca"), page: 2 }],
  },
  {
    id: "sulligari",
    lemma: "sulligari",
    category: "verbo",
    italian: "legare i tralci",
    definition:
      "Riunire e fissare i tralci della vite per proteggerli dal vento e tenere i grappoli sollevati da terra.",
    forms: [{ ...listed("sulligari", "greca"), page: 2 }],
  },
  {
    id: "frisculu",
    lemma: "frìsculu",
    category: "nome maschile",
    italian: "fiscolo",
    definition:
      "Il disco forato al centro in cui si distribuisce la pasta delle olive prima di spremerla al frantoio.",
    forms: [
      work("fhrìsculi", "sambiase", "boreSaveru", "v. 48", "saveru-borelli", "Plurale"),
      { ...listed("frìsculu", "latina"), page: 4 },
    ],
    origins: [
      hypothesis(
        "Latino",
        "fisculus",
        {
          source: "termini",
          locator: "Sezione latina, voce «frìsculu»",
          page: 4,
        },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "piandula",
    lemma: "pìandula",
    category: "nome femminile",
    italian: "uva appesa per conservarla",
    definition:
      "Uno o più grappoli d’uva legati per il gambo e lasciati appesi per poterli mangiare anche dopo la vendemmia.",
    forms: [{ ...listed("pìandula", "latina"), page: 4 }],
    origins: [
      hypothesis(
        "Latino",
        "pendula",
        {
          source: "termini",
          locator: "Sezione latina, voce «pìandula»",
          page: 4,
        },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "suraca",
    lemma: "suràca",
    category: "nome femminile",
    italian: "fagiolo",
    definition:
      "Il nome del fagiolo nell’elenco dei termini del Lametino. La fonte non precisa la varietà coltivata.",
    forms: [{ ...listed("suràca", "latina"), page: 5 }],
  },
  {
    id: "trappitu",
    lemma: "trappitu",
    category: "nome maschile",
    italian: "frantoio",
    definition: "Il luogo in cui si lavorano le olive per ricavarne l’olio.",
    forms: [
      { ...listed("trappitu", "latina"), page: 5 },
      work("trappiti", "sambiase", "ieri", "Frantoi lungo il Cantagalli", "campi-sambiase", "Plurale"),
      work(
        "Trappìta",
        "sambiase",
        "boreSaveru",
        "v. 48",
        "saveru-borelli",
        "Plurale",
      ),
    ],
    origins: [
      hypothesis(
        "Latino",
        "trapetum",
        {
          source: "termini",
          locator: "Sezione latina, voce «trappitu»",
          page: 5,
        },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "cibbia",
    lemma: "cìbbia",
    category: "nome femminile",
    italian: "vasca per l’irrigazione",
    definition:
      "Una riserva d’acqua per i campi. Nella descrizione del repertorio è costruita in muratura e raccoglie la pioggia.",
    forms: [{ ...listed("cìbbia", "araba"), page: 5 }],
    origins: [
      hypothesis(
        "Arabo",
        "gàbiya",
        { source: "termini", locator: "Sezione araba, voce «cìbbia»", page: 5 },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "giarra",
    lemma: "giàrra",
    category: "nome femminile",
    italian: "giara da olio",
    definition:
      "Un recipiente capace, fatto di argilla, in cui si conserva l’olio dopo la spremitura.",
    forms: [
      { ...listed("giàrra", "araba"), page: 5 },
      work(
        "giàrri",
        "sambiase",
        "boreSaveru",
        "v. 48",
        "saveru-borelli",
        "Plurale",
      ),
    ],
    origins: [
      hypothesis(
        "Arabo",
        "giarrah",
        { source: "termini", locator: "Sezione araba, voce «giàrra»", page: 5 },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "giurgiulena",
    lemma: "giurgiulèna",
    category: "nome femminile",
    italian: "dolce di sesamo e miele",
    definition:
      "Una preparazione a base di semi di sesamo legati con il miele. La versione descritta dal repertorio prevede anche farina di frumento.",
    forms: [{ ...listed("giurgiulèna", "araba"), page: 6 }],
  },
  {
    id: "scirubbetta",
    lemma: "scirubbetta",
    category: "nome femminile",
    italian: "sorbetto di neve e vino cotto",
    definition:
      "Un dolce freddo ottenuto profumando con il vino cotto la neve appena caduta.",
    forms: [{ ...listed("scirubbetta", "araba"), page: 6 }],
  },
  {
    id: "fhari-caviali",
    lemma: "fhari caviàli",
    category: "locuzione verbale",
    italian: "fare caso, notare",
    definition:
      "Accorgersi di qualcosa, prestarvi attenzione. Il repertorio riferisce l’espressione a Sambiase e registra caviàli soltanto in questa combinazione.",
    forms: [
      {
        spelling: "fhari caviàli",
        area: "sambiase",
        source: "termini",
        locator:
          "Sezione latina, p. 3, voce «caviàli», espressione indicata come sambiasina",
        page: 3,
        kind: "Repertorio",
      },
    ],
    origins: [
      hypothesis(
        "Latino",
        "cavère",
        {
          source: "termini",
          locator: "Sezione latina, voce «caviàli»",
          page: 3,
        },
        "L’accostamento riguarda il secondo elemento della locuzione e il significato di fare attenzione.",
      ),
    ],
  },
  {
    id: "mamma",
    lemma: "mammà",
    category: "nome femminile",
    italian: "mamma",
    definition:
      "La madre a cui Antonietta Muraca rivolge un ricordo familiare. La grafia accentata compare anche nel titolo della poesia.",
    forms: [
      work(
        "Mammà",
        "lametino",
        "mamma",
        "Titolo e invocazione",
        "mamma-muraca",
      ),
      { spelling: "mamma", area: "nicastro", source: "proverbi", locator: "Cumu dicia Mammama!, p. 15, proverbio 8 dall’alto · fotografia nella recensione", kind: "Testo", readingId: "bene-madre" },
    ],
  },
  {
    id: "miagghjiu",
    lemma: "miagghjiu",
    category: "aggettivo",
    italian: "meglio, migliore",
    definition:
      "Comparativo usato per affermare che non esiste niente di migliore di una madre.",
    forms: [work("miagghjiu", "lametino", "mamma", "v. 3", "mamma-muraca")],
  },
  {
    id: "fhigghjia",
    lemma: "fhigghjia",
    category: "nome femminile",
    italian: "figlia",
    definition:
      "La figlia. Nel testo introduce il rapporto fra la madre ricordata e suo padre.",
    forms: [work("fhigghjia", "lametino", "mamma", "v. 5", "mamma-muraca")],
  },
  {
    id: "pathri",
    lemma: "pathri",
    category: "nome maschile",
    italian: "padre",
    definition:
      "Il padre, nominato nella ricostruzione dei legami familiari della protagonista.",
    forms: [work("pathri", "lametino", "mamma", "v. 5", "mamma-muraca")],
  },
  {
    id: "suprannumi",
    lemma: "suprannumi",
    category: "nome maschile",
    italian: "soprannome",
    definition:
      "Il nome aggiunto a quello anagrafico. La poesia lo presenta come custode di una verità sulle persone.",
    forms: [work("suprannumi", "lametino", "mamma", "v. 6", "mamma-muraca")],
  },
  {
    id: "fhimmina",
    lemma: "fhimmina",
    category: "nome femminile",
    italian: "donna",
    definition:
      "Una donna, descritta nel testo attraverso il rispetto che ispira e la sua bontà.",
    forms: [work("fhimmina", "lametino", "mamma", "v. 8", "mamma-muraca")],
  },
  {
    id: "bunta",
    lemma: "buntà",
    category: "nome femminile",
    italian: "bontà",
    definition:
      "La bontà attribuita alla madre, un tratto che gli anni non hanno cancellato dalla memoria.",
    forms: [work("buntà", "lametino", "mamma", "v. 8", "mamma-muraca")],
  },
  {
    id: "scurda",
    lemma: "scurdà",
    category: "verbo",
    italian: "dimenticare",
    definition:
      "Dimenticare. Nel verso la forma segue un verbo servile e riguarda un ricordo che nessuno riesce a perdere.",
    forms: [work("scurdà", "lametino", "mamma", "v. 9", "mamma-muraca")],
  },
  {
    id: "ngioventu",
    lemma: "ngioventù",
    category: "nome femminile",
    italian: "gioventù",
    definition:
      "La giovinezza, il periodo in cui la voce narrante dice di avere perduto la madre.",
    forms: [work("ngioventù", "lametino", "mamma", "v. 11", "mamma-muraca")],
  },
  {
    id: "laminteli",
    lemma: "laminteli",
    category: "nome plurale",
    italian: "lamenti",
    definition:
      "Le manifestazioni di dolore che la madre, secondo il ricordo della figlia, esprimeva raramente.",
    forms: [work("laminteli", "lametino", "mamma", "v. 14", "mamma-muraca")],
  },
  {
    id: "paroli",
    lemma: "paroli",
    category: "nome plurale",
    italian: "parole",
    definition:
      "Le parole trattenute insieme ai lamenti. Il verso insiste sulla riservatezza della madre.",
    forms: [work("paroli", "lametino", "mamma", "v. 14", "mamma-muraca")],
  },
  {
    id: "duluri",
    lemma: "duluri",
    category: "nome maschile",
    italian: "dolore",
    definition:
      "Il dolore custodito nella mente e non pienamente compreso, all’epoca, dalla figlia.",
    forms: [work("duluri", "lametino", "mamma", "v. 16", "mamma-muraca")],
  },
  {
    id: "niputi",
    lemma: "niputi",
    category: "nome plurale",
    italian: "nipoti",
    definition:
      "I nipoti che la nonna avrebbe voluto godersi prima che la malattia la costringesse a partire.",
    forms: [work("niputi", "lametino", "mamma", "v. 18", "mamma-muraca")],
  },
  {
    id: "pinitianza",
    lemma: "pinitianza",
    category: "nome femminile",
    italian: "penitenza, sofferenza",
    definition:
      "Una sofferenza diventata ormai troppo dura. Nel testo è il modo con cui viene descritta la malattia.",
    forms: [work("pinitianza", "lametino", "mamma", "v. 20", "mamma-muraca")],
  },
  {
    id: "tiampu",
    lemma: "tiampu",
    category: "nome maschile",
    italian: "tempo",
    definition:
      "Il tempo che, secondo un detto richiamato dalla poesia, dovrebbe curare il dolore della perdita.",
    forms: [work("tiampu", "lametino", "mamma", "v. 24", "mamma-muraca")],
  },
  {
    id: "criatura",
    lemma: "criatura",
    category: "nome femminile",
    italian: "figlia, bambina",
    definition:
      "La più piccola delle figlie della voce narrante, che la nonna non ha potuto conoscere.",
    forms: [work("criatura", "lametino", "mamma", "v. 26", "mamma-muraca")],
  },
  {
    id: "ammucciari",
    lemma: "ammucciari",
    category: "verbo",
    italian: "nascondere",
    definition:
      "Nascondere. La voce narrante lo usa quando decide di non celare più la verità sul proprio dolore.",
    forms: [work("ammucciari", "lametino", "mamma", "v. 36", "mamma-muraca")],
  },
  {
    id: "campari",
    lemma: "campari",
    category: "verbo",
    italian: "vivere",
    definition:
      "Continuare a vivere. Nel congedo della poesia indica ciò che la figlia ha dovuto imparare senza la madre.",
    forms: [work("campari", "lametino", "mamma", "v. 37", "mamma-muraca")],
  },
  {
    id: "jucavamu",
    lemma: "jucàvamu",
    category: "verbo",
    italian: "giocavamo",
    definition:
      "Il narratore ricorda i giochi che faceva da ragazzo con i compagni nell’orto.",
    forms: [
      work("jucàvamu", "sambiase", "boreSaveru", "v. 16", "saveru-borelli"),
    ],
  },
  {
    id: "fhami",
    lemma: "fhàmi",
    category: "nome femminile",
    italian: "fame",
    definition:
      "Il bisogno di mangiare con cui Saveru spiega le incursioni nell’orto.",
    forms: [
      work("fhàmi", "sambiase", "boreSaveru", "v. 19", "saveru-borelli"),
    ],
  },
  {
    id: "spartia",
    lemma: "spartìa",
    category: "verbo",
    italian: "divideva o dividevo",
    definition:
      "Il pane veniva diviso fra amici. Il contesto non scioglie con certezza la persona dell’imperfetto.",
    forms: [
      work("spartìa", "sambiase", "boreSaveru", "v. 20", "saveru-borelli"),
    ],
  },
  {
    id: "spicchjava",
    lemma: "spicchjàva",
    category: "verbo",
    italian: "si specchiava",
    definition:
      "Con si, indica il riflesso della luna sulla superficie dell’acqua.",
    forms: [
      work("spicchjàva", "sambiase", "boreSaveru", "v. 25", "saveru-borelli"),
    ],
  },
  {
    id: "vacchi",
    lemma: "vàcchi",
    category: "nome plurale",
    italian: "vacche",
    definition:
      "Bovine adulte ricordate insieme agli asini e ai muli.",
    forms: [
      work("vàcchi", "sambiase", "boreSaveru", "v. 26", "saveru-borelli"),
    ],
  },
  {
    id: "muli",
    lemma: "mùli",
    category: "nome plurale",
    italian: "muli",
    definition:
      "Animali da lavoro che compaiono accanto ai carri nel ricordo di Saveru.",
    forms: [
      work("mùli", "sambiase", "boreSaveru", "v. 26", "saveru-borelli"),
    ],
  },
  {
    id: "sdanghi",
    lemma: "sdànghi",
    category: "nome plurale",
    italian: "stanghe",
    definition:
      "Le aste delle carrette fra le quali si attacca l’animale da tiro.",
    forms: [
      work("sdànghi", "sambiase", "boreSaveru", "v. 27", "saveru-borelli"),
    ],
  },
  {
    id: "cialu",
    lemma: "cìalu",
    category: "nome maschile",
    italian: "cielo",
    definition:
      "Nel ricordo di Saveru le cime degli alberi sembravano toccarlo.",
    forms: [
      work("cìalu", "sambiase", "boreSaveru", "v. 28", "saveru-borelli"),
    ],
  },
  {
    id: "fhuntani",
    lemma: "fhuntàni",
    category: "nome plurale",
    italian: "fontane",
    definition:
      "I due punti d’acqua dove chi passava poteva dissetarsi e lavarsi.",
    forms: [
      work("fhuntàni", "sambiase", "boreSaveru", "v. 30", "saveru-borelli"),
    ],
  },
  {
    id: "fhirmava",
    lemma: "fhirmàva",
    category: "verbo",
    italian: "si fermava",
    definition:
      "Con si, indica le soste di Saveru lungo il percorso. Al verso 32 si ferma chi cerca ristoro alle fontane.",
    forms: [
      work("fhirmàva", "sambiase", "boreSaveru", "v. 11", "saveru-borelli"),
      work("fhirmàva", "sambiase", "boreSaveru", "v. 32", "saveru-borelli"),
    ],
  },
  {
    id: "dijuna",
    lemma: "dijùna",
    category: "verbo",
    italian: "digiunerà",
    definition:
      "Nel detto su Pasquale il digiuno è rimandato al giorno dopo. La traduzione di Polopoli usa il futuro.",
    forms: [
      work("dijùna", "lametino", "pasquale", "Prima esclamazione, il digiuno", "digiuno"),
    ],
  },
  {
    id: "larghimi",
    lemma: "làrghimi",
    category: "nome plurale",
    italian: "lacrime",
    definition:
      "Le lacrime che accompagnano il racconto dell’emigrato tornato a Sambiase dopo quarant’anni.",
    forms: [
      work("làrghimi", "sambiase", "boreSaveru", "v. 4", "saveru-borelli"),
    ],
  },
  {
    id: "riscuardi",
    lemma: "riscùardi",
    category: "verbo",
    italian: "ricordi",
    definition:
      "Seconda persona del verbo ricordare, nella domanda rivolta a chi è rimasto a lungo in America.",
    forms: [
      work("riscùardi", "sambiase", "boreSaveru", "v. 6", "saveru-borelli"),
    ],
  },
  {
    id: "ruajuli",
    lemma: "rùajuli",
    category: "nome plurale",
    italian: "luoghi, strade del paese",
    definition:
      "I luoghi del paese percorsi dal protagonista al suo ritorno. Una nota del testo li presenta come tanti luoghi visitati.",
    forms: [
      work(
        "rùajuli",
        "sambiase",
        "boreSaveru",
        "v. 8 e nota 1",
        "saveru-borelli",
      ),
    ],
  },
  {
    id: "ritrattava",
    lemma: "ritrattàva",
    category: "verbo",
    italian: "fotografava",
    definition:
      "Imperfetto usato per il gesto di fotografare ogni cosa antica incontrata durante il ritorno.",
    forms: [
      work("ritrattàva", "sambiase", "boreSaveru", "v. 12", "saveru-borelli"),
    ],
  },
  {
    id: "lattuchi",
    lemma: "lattùchi",
    category: "nome plurale",
    italian: "lattughe",
    definition:
      "Le lattughe dell’orto ricordato dal protagonista insieme ai giochi e ai piccoli furti dell’infanzia.",
    forms: [
      work("lattùchi", "sambiase", "boreSaveru", "v. 17", "saveru-borelli"),
    ],
  },
  {
    id: "fhuttiamu",
    lemma: "fhuttìamu",
    category: "verbo",
    italian: "rubavamo",
    definition:
      "Imperfetto plurale riferito alle verdure prese di nascosto, la sera, nell’orto dell’infanzia.",
    forms: [
      work("fhuttìamu", "sambiase", "boreSaveru", "v. 18", "saveru-borelli"),
    ],
  },
  {
    id: "garagi",
    lemma: "garàgi",
    category: "nome maschile",
    italian: "garage",
    definition:
      "Un garage che ha sostituito la villa conservandone soltanto il nome, segno della trasformazione del paese.",
    forms: [
      work("garàgi", "sambiase", "boreSaveru", "v. 22", "saveru-borelli"),
    ],
  },
  {
    id: "arbulatura",
    lemma: "arbulatùra",
    category: "nome femminile",
    italian: "alberatura, fila di alberi",
    definition:
      "Un insieme di alberi tanto alto, nel ricordo, da sembrare capace di urtare il cielo.",
    forms: [
      work("arbulatùra", "sambiase", "boreSaveru", "v. 28", "saveru-borelli"),
    ],
  },
  {
    id: "suduri",
    lemma: "sudùri",
    category: "nome maschile",
    italian: "sudore",
    definition:
      "Il sudore che la gente stanca lavava alle fontane lungo il percorso.",
    forms: [
      work("sudùri", "sambiase", "boreSaveru", "v. 33", "saveru-borelli"),
    ],
  },
  {
    id: "purvirata",
    lemma: "purviràta",
    category: "nome femminile",
    italian: "polvere addosso",
    definition:
      "La polvere accumulata sul corpo durante il cammino e sciacquata insieme al sudore.",
    forms: [
      work("purviràta", "sambiase", "boreSaveru", "v. 33", "saveru-borelli"),
    ],
  },
  {
    id: "arruniatu",
    lemma: "arruniàtu",
    category: "aggettivo",
    italian: "rovinato",
    definition:
      "Lo stato in cui il protagonista ritrova il paesaggio e gli ambienti della propria memoria.",
    forms: [
      work("arruniàtu", "sambiase", "boreSaveru", "v. 36", "saveru-borelli"),
    ],
  },
  {
    id: "tini",
    lemma: "tini",
    category: "nome plurale",
    italian: "tini",
    definition:
      "I grandi recipienti della cantina, ricordati fra gli oggetti sparsi attorno al palmento.",
    forms: [work("tini", "sambiase", "boreSaveru", "v. 41", "saveru-borelli")],
  },
  {
    id: "raspi",
    lemma: "ràspi",
    category: "nome plurale",
    italian: "raspi d’uva",
    definition:
      "Le parti legnose dei grappoli rimaste fra gli attrezzi e i recipienti della lavorazione dell’uva.",
    forms: [work("ràspi", "sambiase", "boreSaveru", "v. 41", "saveru-borelli")],
  },
  {
    id: "fhraga",
    lemma: "fhràga",
    category: "nome femminile",
    italian: "fragranza, profumo",
    definition:
      "Il profumo salutare che, nel ricordo, si sentiva attorno agli ambienti della produzione agricola.",
    forms: [
      work("fhràga", "sambiase", "boreSaveru", "v. 42", "saveru-borelli"),
    ],
  },
  {
    id: "fhianu",
    lemma: "fhìanu",
    category: "nome maschile",
    italian: "fieno",
    definition:
      "Il fieno, il cui odore si mescolava a quello del mosto e del pane nelle strade del paese.",
    forms: [
      work("fhìanu", "sambiase", "boreSaveru", "v. 47", "saveru-borelli"),
    ],
  },
  {
    id: "utri",
    lemma: "ùtri",
    category: "nome plurale",
    italian: "otri",
    definition:
      "I recipienti di pelle per i liquidi, accatastati con giare, orci e altri contenitori.",
    forms: [work("ùtri", "sambiase", "boreSaveru", "v. 49", "saveru-borelli")],
  },
  {
    id: "lancelli",
    lemma: "lancèlli",
    category: "nome plurale",
    italian: "brocche di terracotta",
    definition:
      "Recipienti di terracotta elencati con gli altri oggetti tradizionali conservati e trasportati nel paese.",
    forms: [
      work("lancèlli", "sambiase", "boreSaveru", "v. 49", "saveru-borelli"),
    ],
  },
  {
    id: "carrualu",
    lemma: "carrualu",
    category: "nome maschile",
    italian: "carrareccia, strada per carri",
    definition:
      "La strada del Vuascu che apre il microdramma ed è paragonata, con ironia, a un’autostrada.",
    forms: [
      work(
        "carrualu",
        "sambiase",
        "lascala",
        "Titolo e incipit",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "licerti",
    lemma: "Licerti",
    category: "nome plurale",
    italian: "lucertole",
    definition:
      "Le lucertole in movimento lungo la strada, nella scena naturale che apre il microdramma.",
    forms: [
      work(
        "licèrti",
        "lametino",
        "congedi",
        "Terzo capoverso, lucertole",
        "lucertole",
        "Altra grafia",
      ),
      work("Licerti", "sambiase", "lascala", "Prima frase", "carrualu-lascala"),
    ],
  },
  {
    id: "carvunari",
    lemma: "carvunari",
    category: "nome plurale",
    italian: "carbonai",
    definition:
      "I carbonai descritti mentre percorrono le siepi nel paesaggio rurale del Vuascu.",
    forms: [
      work(
        "carvunari",
        "sambiase",
        "lascala",
        "Prima frase",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "rizzi",
    lemma: "rizzi",
    category: "nome plurale",
    italian: "ricci",
    definition:
      "I ricci sorpresi nella sequenza di animali che popolano il paesaggio serale.",
    forms: [
      work("rizzi", "sambiase", "lascala", "Prima frase", "carrualu-lascala"),
    ],
  },
  {
    id: "cicali",
    lemma: "cicali",
    category: "nome plurale",
    italian: "cicale",
    definition:
      "Le cicale stordite dal caldo nel quadro naturale con cui si apre il testo.",
    forms: [
      work("cicali", "sambiase", "lascala", "Prima frase", "carrualu-lascala"),
    ],
  },
  {
    id: "runduni",
    lemma: "runduni",
    category: "nome plurale",
    italian: "rondoni",
    definition:
      "Gli uccelli inseguiti in volo dai piccoli pipistrelli nel crepuscolo.",
    forms: [
      work("runduni", "sambiase", "lascala", "Prima frase", "carrualu-lascala"),
    ],
  },
  {
    id: "pampini",
    lemma: "pampini",
    category: "nome plurale",
    italian: "pampini, foglie della vite",
    definition:
      "Le foglie della vite attraversate dall’ultimo raggio di sole insieme alle cime degli ulivi.",
    forms: [
      work(
        "pampini",
        "sambiase",
        "lascala",
        "Prima scena serale",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "piarsichi",
    lemma: "piarsichi",
    category: "nome plurale",
    italian: "pesche",
    definition:
      "Le pesche il cui profumo, insieme a quello del finocchio maturo, riempie la scena rurale.",
    forms: [
      work(
        "piarsichi",
        "sambiase",
        "lascala",
        "Prima scena serale",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "muzzuni",
    lemma: "muzzuni",
    category: "nome maschile",
    italian: "mozzicone",
    definition:
      "Il mozzicone spento che un personaggio tiene attaccato alle labbra mentre lavora.",
    forms: [
      work(
        "muzzuni",
        "sambiase",
        "lascala",
        "Secondo capoverso",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "negghji",
    lemma: "negghji",
    category: "nome plurale",
    italian: "nuvole",
    definition:
      "Le nuvole che si allontanano per lasciare alle stelle lo spazio della notte.",
    forms: [
      work(
        "negghji",
        "sambiase",
        "lascala",
        "Secondo capoverso",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "stilli",
    lemma: "stilli",
    category: "nome plurale",
    italian: "stelle",
    definition:
      "Le stelle chiamate a scrivere nel cielo mentre le nuvole si diradano.",
    forms: [
      work(
        "stilli",
        "sambiase",
        "lascala",
        "Secondo capoverso",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "vicinu",
    lemma: "vicìnu",
    category: "nome maschile",
    italian: "vicino di casa",
    definition:
      "Il vicino prospero dal cui benessere, secondo il proverbio, trae vantaggio anche chi gli vive accanto.",
    forms: [
      work(
        "vicìnu",
        "lametino",
        "sesto",
        "Vicinato, terzo proverbio",
        "vicino-prospero",
      ),
    ],
  },
  {
    id: "nimicizzi",
    lemma: "nimicizzi",
    category: "nome plurale",
    italian: "inimicizie",
    definition:
      "I contrasti che, secondo il proverbio, nascono facilmente quando si prestano soldi o si criticano i difetti altrui.",
    forms: [
      work(
        "'nimicizzi",
        "lametino",
        "sesto",
        "Prestiti e vizi",
        "prestiti-vizi",
      ),
    ],
  },
  {
    id: "mpresta",
    lemma: "mpresta",
    category: "verbo",
    italian: "presta",
    definition:
      "Imperativo del verbo prestare, usato ironicamente nella ricetta per procurarsi inimicizie.",
    forms: [
      work("'mpresta", "lametino", "sesto", "Prestiti e vizi", "prestiti-vizi"),
    ],
  },
  {
    id: "rriprindi",
    lemma: "rriprìndi",
    category: "verbo",
    italian: "rimprovera, censura",
    definition:
      "Imperativo che invita, in modo sarcastico, a biasimare i vizi altrui se si vogliono creare contrasti.",
    forms: [
      work(
        "rriprìndi",
        "lametino",
        "sesto",
        "Prestiti e vizi",
        "prestiti-vizi",
      ),
    ],
  },
  {
    id: "vizzi",
    lemma: "vizzi",
    category: "nome plurale",
    italian: "vizi, difetti",
    definition:
      "I difetti del prossimo che il proverbio sconsiglia di riprendere apertamente.",
    forms: [
      work("vizzi", "lametino", "sesto", "Prestiti e vizi", "prestiti-vizi"),
    ],
  },
  {
    id: "ajimu",
    lemma: "ájimu",
    category: "aggettivo",
    italian: "azzimo",
    definition: "Si dice di pane preparato senza far lievitare l’impasto.",
    forms: [
      { ...listed("ájimu", "greca"), page: 1 },
    ],
  },
  {
    id: "amprari",
    lemma: "amprári",
    category: "verbo",
    italian: "stendere",
    definition: "Aprire del tutto qualcosa che era ripiegato.",
    forms: [
      { ...listed("amprári", "greca"), page: 1 },
    ],
  },
  {
    id: "astutari",
    lemma: "astutári",
    category: "verbo",
    italian: "spegnere",
    definition: "Far cessare una fiamma o un fuoco acceso.",
    forms: [
      { ...listed("astutári", "greca"), page: 1 },
    ],
  },
  {
    id: "cacentaru",
    lemma: "cacentaru",
    category: "nome",
    italian: "lombrico",
    definition: "Il verme che si incontra smuovendo la terra.",
    forms: [
      { ...listed("cacentaru", "greca"), page: 1 },
    ],
  },
  {
    id: "cacumbaru",
    lemma: "cacúmbaru",
    category: "nome",
    italian: "corbezzolo",
    definition: "Il nome del corbezzolo nel repertorio del Lametino.",
    forms: [
      { ...listed("cacúmbaru", "greca"), page: 1 },
    ],
  },
  {
    id: "cantaru",
    lemma: "cántaru",
    category: "nome",
    italian: "vaso da notte",
    definition: "Recipiente che si teneva in camera per i bisogni notturni.",
    forms: [
      { ...listed("cántaru", "greca"), page: 1 },
    ],
  },
  {
    id: "carusari",
    lemma: "carusári",
    category: "verbo",
    italian: "rapare",
    definition: "Tagliare i capelli fino a lasciare la testa quasi rasata.",
    forms: [
      { ...listed("carusári", "greca"), page: 1 },
    ],
  },
  {
    id: "catuaju",
    lemma: "catúaju",
    category: "nome",
    italian: "sottoscala",
    definition: "Lo spazio sotto la scala dove si accatastava la legna. Poteva ospitare anche il maiale.",
    forms: [
      { ...listed("catúaju", "greca"), page: 1 },
    ],
  },
  {
    id: "ciaramiru",
    lemma: "ciaramíru",
    category: "nome",
    italian: "tegola",
    definition: "Uno degli elementi che si sovrappongono per coprire il tetto.",
    forms: [
      { ...listed("ciaramíru", "greca"), page: 1 },
    ],
  },
  {
    id: "cillunaru",
    lemma: "cillunáru",
    category: "nome",
    italian: "mezzadro",
    definition: "Contadino che coltiva un fondo dividendo il raccolto con il proprietario.",
    forms: [
      { ...listed("cillunáru", "greca"), page: 1 },
    ],
  },
  {
    id: "ciumari",
    lemma: "ciumári",
    category: "verbo",
    italian: "sonnecchiare",
    definition: "Prendere un po’ di sonno durante una pausa.",
    forms: [
      { ...listed("ciumári", "greca"), page: 1 },
    ],
  },
  {
    id: "copanata",
    lemma: "copanáta",
    category: "nome",
    italian: "batosta",
    definition: "Un colpo dato con forza.",
    forms: [
      { ...listed("copanáta", "greca"), page: 1 },
    ],
  },
  {
    id: "curtaglia",
    lemma: "curtàglia",
    category: "nome",
    italian: "letame",
    definition: "Lo stallatico che si sparge sulla terra per concimarla.",
    forms: [
      { ...listed("curtàglia", "greca"), page: 2 },
    ],
  },
  {
    id: "cuzzupa",
    lemma: "cuzzupa",
    category: "nome",
    italian: "dolce pasquale",
    definition: "Un uovo intero resta incastonato nella pasta del dolce durante la cottura.",
    forms: [
      { ...listed("cuzzupa", "greca"), page: 2 },
      gloss("Cuzzupa", "lametino", "cuzzupa", "Elenco delle denominazioni, Lamezia Terme", "Maiuscole della fonte"),
    ],
  },
  {
    id: "friscatula",
    lemma: "friscàtula",
    category: "nome",
    italian: "polenta",
    definition: "Pietanza che si ottiene cuocendo e mescolando la farina in acqua.",
    forms: [
      { ...listed("friscàtula", "greca"), page: 2 },
    ],
  },
  {
    id: "gurna",
    lemma: "gurna",
    category: "nome",
    italian: "pozza",
    definition: "Un avvallamento in cui si raccoglie l’acqua.",
    forms: [
      { ...listed("gurna", "greca"), page: 2 },
    ],
  },
  {
    id: "jascu",
    lemma: "jàscu",
    category: "nome",
    italian: "fiasco",
    definition: "Un recipiente dal collo stretto e dalla pancia larga.",
    forms: [
      { ...listed("jàscu", "greca"), page: 2 },
    ],
  },
  {
    id: "mimmillu",
    lemma: "mimmillu",
    category: "nome",
    italian: "ugola",
    definition: "La piccola parte del palato che pende in fondo alla bocca.",
    forms: [
      { ...listed("mimmillu", "greca"), page: 2 },
    ],
  },
  {
    id: "muca",
    lemma: "muca",
    category: "nome",
    italian: "muffa",
    definition: "La patina che si può formare sugli alimenti o sulle pareti umide.",
    forms: [
      { ...listed("muca", "greca"), page: 2 },
    ],
  },
  {
    id: "ncignari",
    lemma: "'ncignari",
    category: "verbo",
    italian: "inaugurare",
    definition: "Cominciare a usare qualcosa per la prima volta.",
    forms: [
      { ...listed("'ncignari", "greca"), page: 2 },
    ],
  },
  {
    id: "parrasia",
    lemma: "parrasìa",
    category: "nome",
    italian: "loquacità eccessiva",
    definition: "Un parlare così fitto che le parole sembrano non finire mai.",
    forms: [
      { ...listed("parrasìa", "greca"), page: 2 },
    ],
  },
  {
    id: "pissulu",
    lemma: "pìssulu",
    category: "nome",
    italian: "scheggia di legna",
    definition: "Un frammento di legno da mettere sul fuoco.",
    forms: [
      { ...listed("pìssulu", "greca"), page: 2 },
    ],
  },
  {
    id: "putiga",
    lemma: "putìga",
    category: "nome",
    italian: "bottega",
    definition: "Lo spazio in cui un artigiano lavora o un commerciante vende la sua merce.",
    forms: [
      { ...listed("putìga", "greca"), page: 2 },
      work("putiga", "sambiase", "ieri", "La bottega dell’artigiano", "botteghe-sambiase", "Grafia senza accento"),
    ],
  },
  {
    id: "quatraru",
    lemma: "quatràru",
    category: "nome",
    italian: "ragazzo",
    definition: "Una persona giovane, indicata al maschile.",
    forms: [
      { ...listed("quatràru", "greca"), page: 2 },
    ],
  },
  {
    id: "rugagnu",
    lemma: "rugagnu",
    category: "nome",
    italian: "recipiente",
    definition: "Un contenitore in terracotta o latta. Poteva servire anche da vaso da notte.",
    forms: [
      { ...listed("rugagnu", "greca"), page: 2 },
    ],
  },
  {
    id: "sciartu",
    lemma: "sciàrtu",
    category: "nome",
    italian: "fune",
    definition: "Una corda di grosso spessore.",
    forms: [
      { ...listed("sciàrtu", "greca"), page: 2 },
    ],
  },
  {
    id: "spinzu",
    lemma: "spinzu",
    category: "nome",
    italian: "fringuello",
    definition: "Il piccolo uccello dal canto vivace e dalle barre bianche sulle ali.",
    forms: [
      { ...listed("spinzu", "greca"), page: 2 },
    ],
  },
  {
    id: "spissula",
    lemma: "spìssula",
    category: "nome",
    italian: "scintilla",
    definition: "Una particella incandescente che si stacca dal fuoco.",
    forms: [
      { ...listed("spìssula", "greca"), page: 2 },
    ],
  },
  {
    id: "tuppitiari",
    lemma: "tuppitiàri",
    category: "verbo",
    italian: "battere più volte",
    definition: "Dare una serie di colpi uno dopo l’altro.",
    forms: [
      { ...listed("tuppitiàri", "greca"), page: 2 },
    ],
  },
  {
    id: "vrullu",
    lemma: "vrullu",
    category: "nome",
    italian: "giunco",
    definition: "Si usava il fusto flessibile di questa pianta d’acqua per fare legature.",
    forms: [
      { ...listed("vrullu", "greca"), page: 2 },
    ],
  },
  {
    id: "abbacari",
    lemma: "abbacàri",
    category: "verbo",
    italian: "avere tempo libero",
    definition: "Essere disponibili perché liberi da impegni.",
    forms: [
      { ...listed("abbacàri", "latina"), page: 3 },
    ],
  },
  {
    id: "addimmurari",
    lemma: "addimmurari",
    category: "verbo",
    italian: "indugiare",
    definition: "Trattenersi più del previsto e fare tardi.",
    forms: [
      { ...listed("addimmurari", "latina"), page: 3 },
    ],
  },
  {
    id: "antura",
    lemma: "antùra",
    category: "avverbio",
    italian: "poco fa",
    definition: "Colloca un fatto appena prima del momento in cui si parla.",
    forms: [
      { ...listed("antùra", "latina"), page: 3 },
    ],
  },
  {
    id: "aunu",
    lemma: "àunu",
    category: "nome",
    italian: "agnello",
    definition: "Il piccolo della pecora.",
    forms: [
      { ...listed("àunu", "latina"), page: 3 },
    ],
  },
  {
    id: "biafha",
    lemma: "biàfha",
    category: "nome",
    italian: "foraggio",
    definition: "Il cibo che si dà agli animali della stalla.",
    forms: [
      { ...listed("biàfha", "latina"), page: 3 },
    ],
  },
  {
    id: "caccavella",
    lemma: "caccavella",
    category: "nome",
    italian: "pentola",
    definition: "Un recipiente di terracotta o metallo in cui si cucinavano le vivande.",
    forms: [
      { ...listed("caccavella", "latina"), page: 3 },
    ],
  },
  {
    id: "cardillu",
    lemma: "cardillu",
    category: "nome",
    italian: "lucchetto",
    definition: "Una chiusura mobile che si aggancia, per esempio, agli anelli di una catena.",
    forms: [
      { ...listed("cardillu", "latina"), page: 3 },
    ],
  },
  {
    id: "chjaccu",
    lemma: "chjàccu",
    category: "nome",
    italian: "cappio",
    definition: "Il nodo che lascia un anello di corda.",
    forms: [
      { ...listed("chjàccu", "latina"), page: 3 },
    ],
  },
  {
    id: "cipulla",
    lemma: "cipulla",
    category: "nome",
    italian: "cipolla",
    definition: "L’ortaggio a bulbo le cui parti si staccano a strati.",
    forms: [
      { ...listed("cipulla", "latina"), page: 3 },
    ],
  },
  {
    id: "crivu",
    lemma: "crivu",
    category: "nome",
    italian: "crivello",
    definition: "Un setaccio che separa i chicchi dalle impurità.",
    forms: [
      { ...listed("crivu", "latina"), page: 3 },
    ],
  },
  {
    id: "cucuzza",
    lemma: "cucuzza",
    category: "nome",
    italian: "zucca",
    definition: "L’ortaggio dalla scorza dura che racchiude polpa e semi.",
    forms: [
      { ...listed("cucuzza", "latina"), page: 3 },
    ],
  },
  {
    id: "dipillari",
    lemma: "dipillari",
    category: "verbo",
    italian: "depilare",
    definition: "Togliere i peli dalla pelle.",
    forms: [
      { ...listed("dipillari", "latina"), page: 3 },
    ],
  },
  {
    id: "fhella",
    lemma: "fhella",
    category: "nome",
    italian: "fetta",
    definition: "La porzione che si stacca con un taglio, per esempio da una pagnotta.",
    forms: [
      { ...listed("fhella", "latina"), page: 3 },
    ],
  },
  {
    id: "fhitazzu",
    lemma: "fhitazzu",
    category: "nome",
    italian: "staccio",
    definition: "Un setaccio come quello che si usa per vagliare la farina.",
    forms: [
      { ...listed("fhitazzu", "latina"), page: 3 },
    ],
  },
  {
    id: "fhora",
    lemma: "fhora",
    category: "avverbio",
    italian: "fuori",
    definition: "Indica una posizione all’esterno o un movimento verso l’esterno.",
    forms: [
      { ...listed("fhora", "latina"), page: 3 },
    ],
  },
  {
    id: "fhrusculu",
    lemma: "fhrùsculu",
    category: "nome",
    italian: "cucciolo",
    definition: "Un animale piccolo, anche appena nato.",
    forms: [
      { ...listed("fhrùsculu", "latina"), page: 3 },
    ],
  },
  {
    id: "garabbattuli",
    lemma: "garabbàttuli",
    category: "nome plurale",
    italian: "cianfrusaglie",
    definition: "Oggetti di casa di poco valore che si accumulano alla rinfusa.",
    forms: [
      { ...listed("garabbàttuli", "latina"), page: 4 },
    ],
  },
  {
    id: "gavita",
    lemma: "gàvita",
    category: "nome",
    italian: "cunetta",
    definition: "Il piccolo canale che raccoglie l’acqua al margine della strada.",
    forms: [
      { ...listed("gàvita", "latina"), page: 4 },
    ],
  },
  {
    id: "gliombaru",
    lemma: "gliòmbaru",
    category: "nome",
    italian: "gomitolo",
    definition: "Un filo avvolto su sé stesso fino a formare una palla.",
    forms: [
      { ...listed("gliòmbaru", "latina"), page: 4 },
    ],
  },
  {
    id: "guvitu",
    lemma: "gùvitu",
    category: "nome",
    italian: "gomito",
    definition: "Il punto in cui il braccio si piega.",
    forms: [
      { ...listed("gùvitu", "latina"), page: 4 },
    ],
  },
  {
    id: "jatu",
    lemma: "jàtu",
    category: "nome",
    italian: "fiato",
    definition: "L’aria che si manda fuori respirando o soffiando.",
    forms: [
      { ...listed("jàtu", "latina"), page: 4 },
    ],
  },
  {
    id: "jiancu",
    lemma: "jìancu",
    category: "nome",
    italian: "giovenco",
    definition: "Un bovino maschio ancora giovane.",
    forms: [
      { ...listed("jìancu", "latina"), page: 4 },
    ],
  },
  {
    id: "jiniparu",
    lemma: "jinìparu",
    category: "nome",
    italian: "ginepro",
    definition: "L’arbusto sempreverde dalle foglie pungenti e dalle bacche aromatiche.",
    forms: [
      { ...listed("jinìparu", "latina"), page: 4 },
    ],
  },
  {
    id: "jiunta",
    lemma: "jìunta",
    category: "nome",
    italian: "quantità contenuta nelle mani",
    definition: "Una misura che si prende accostando le mani a coppa.",
    forms: [
      { ...listed("jìunta", "latina"), page: 4 },
    ],
  },
  {
    id: "juacculu",
    lemma: "jùacculu",
    category: "nome",
    italian: "nappa",
    definition: "Un ciuffo di fili legati insieme a un’estremità per ornamento.",
    forms: [
      { ...listed("jùacculu", "latina"), page: 4 },
    ],
  },
  {
    id: "junda",
    lemma: "jùnda",
    category: "nome",
    italian: "fionda",
    definition: "L’attrezzo con cui si scaglia a distanza un sassolino.",
    forms: [
      { ...listed("jùnda", "latina"), page: 4 },
    ],
  },
  {
    id: "juvu",
    lemma: "jùvu",
    category: "nome",
    italian: "giogo",
    definition: "La traversa che unisce gli animali da tiro per farli lavorare in coppia.",
    forms: [
      { ...listed("jùvu", "latina"), page: 4 },
    ],
  },
  {
    id: "lavina",
    lemma: "lavìna",
    category: "nome",
    italian: "rivolo di fango",
    definition: "L’acqua trascina con sé la terra e forma un piccolo corso dopo un forte rovescio.",
    forms: [
      { ...listed("lavìna", "latina"), page: 4 },
    ],
  },
  {
    id: "miarulu",
    lemma: "mìarulu",
    category: "nome",
    italian: "merlo",
    definition: "L’uccello canoro il cui maschio adulto ha piume nere e becco giallo.",
    forms: [
      { ...listed("mìarulu", "latina"), page: 4 },
    ],
  },
  {
    id: "mintumari",
    lemma: "mintumari",
    category: "verbo",
    italian: "menzionare",
    definition: "Richiamare qualcuno o qualcosa alla memoria facendone il nome.",
    forms: [
      { ...listed("mintumari", "latina"), page: 4 },
    ],
  },
  {
    id: "palumbu",
    lemma: "palumbu",
    category: "nome",
    italian: "colombo",
    definition: "L’uccello che in italiano si chiama anche piccione.",
    forms: [
      { ...listed("palumbu", "latina"), page: 4 },
    ],
  },
  {
    id: "pircuacu",
    lemma: "pircùacu",
    category: "nome",
    italian: "pesca precoce",
    definition: "Una varietà di pesca che matura all’inizio della stagione.",
    forms: [
      { ...listed("pircùacu", "latina"), page: 4 },
    ],
  },
  {
    id: "primura",
    lemma: "primùra",
    category: "nome",
    italian: "fretta",
    definition: "L’urgenza di sbrigarsi per fare qualcosa.",
    forms: [
      { ...listed("primùra", "latina"), page: 4 },
    ],
  },
  {
    id: "pullura",
    lemma: "pùllura",
    category: "nome",
    italian: "farfalla",
    definition: "L’insetto dalle grandi ali che si sviluppa dal bruco.",
    forms: [
      { ...listed("pùllura", "latina"), page: 4 },
    ],
  },
  {
    id: "purtusu",
    lemma: "purtusu",
    category: "nome",
    italian: "foro",
    definition: "Una piccola apertura attraverso cui si può passare o guardare.",
    forms: [
      { ...listed("purtusu", "latina"), page: 4 },
    ],
  },
  {
    id: "rijillu",
    lemma: "rijìllu",
    category: "nome",
    italian: "scricciolo",
    definition: "Un uccellino minuto che tiene spesso la coda sollevata.",
    forms: [
      { ...listed("rijìllu", "latina"), page: 4 },
    ],
  },
  {
    id: "ruviattu",
    lemma: "ruvìattu",
    category: "nome",
    italian: "rovo",
    definition: "La pianta spinosa delle more e, per estensione, il groviglio dei suoi rami.",
    forms: [
      { ...listed("ruvìattu", "latina"), page: 4 },
    ],
  },
  {
    id: "scapolari",
    lemma: "scapolari",
    category: "verbo",
    italian: "finire la giornata di lavoro",
    definition: "Smettere di lavorare quando si è conclusa la giornata.",
    forms: [
      { ...listed("scapolari", "latina"), page: 5 },
    ],
  },
  {
    id: "scrima",
    lemma: "scrima",
    category: "nome",
    italian: "riga dei capelli",
    definition: "La linea che divide i capelli quando li si pettina in due direzioni.",
    forms: [
      { ...listed("scrima", "latina"), page: 5 },
    ],
  },
  {
    id: "scupulu",
    lemma: "scùpulu",
    category: "nome",
    italian: "scopetta",
    definition: "Una scopa di dimensioni ridotte.",
    forms: [
      { ...listed("scùpulu", "latina"), page: 5 },
    ],
  },
  {
    id: "scutulari",
    lemma: "scutulari",
    category: "verbo",
    italian: "scuotere",
    definition: "Muovere qualcosa a scatti per far cadere ciò che vi è rimasto attaccato.",
    forms: [
      { ...listed("scutulari", "latina"), page: 5 },
    ],
  },
  {
    id: "suvaru",
    lemma: "sùvaru",
    category: "nome",
    italian: "sughera",
    definition: "Il nome vale anche per il sughero che si ricava dalla corteccia dell’albero.",
    forms: [
      { ...listed("sùvaru", "latina"), page: 5 },
    ],
  },
  {
    id: "tanticchja",
    lemma: "tantìcchja",
    category: "locuzione quantitativa",
    italian: "un pochino",
    definition: "Una quantità minima, appena un poco.",
    forms: [
      { ...listed("tantìcchja", "latina"), page: 5 },
    ],
  },
  {
    id: "trastujina",
    lemma: "trastùjina",
    category: "nome",
    italian: "testuggine",
    definition: "L’animale protetto dal guscio, chiamato anche tartaruga.",
    forms: [
      { ...listed("trastùjina", "latina"), page: 5 },
    ],
  },
  {
    id: "vadu",
    lemma: "vadu",
    category: "nome",
    italian: "guado",
    definition: "Il punto in cui si riesce ad attraversare un corso d’acqua.",
    forms: [
      { ...listed("vadu", "latina"), page: 5 },
    ],
  },
  {
    id: "vignanu",
    lemma: "vignanu",
    category: "nome",
    italian: "pianerottolo",
    definition: "Il ripiano a cui si arriva salendo la scala esterna di una casa.",
    forms: [
      { ...listed("vignanu", "latina"), page: 5 },
    ],
  },
  {
    id: "caciuaffulu",
    lemma: "caciùaffulu",
    category: "nome",
    italian: "carciofo",
    definition: "L’ortaggio di cui si mangia il capolino prima che il fiore si apra.",
    forms: [
      { ...listed("caciùaffulu", "araba"), page: 5 },
    ],
  },
  {
    id: "catusu",
    lemma: "catùsu",
    category: "nome",
    italian: "canale di scolo",
    definition: "Un fosso coperto di pietre che permette all’acqua di defluire.",
    forms: [
      { ...listed("catùsu", "araba"), page: 5 },
    ],
  },
  {
    id: "garrubba",
    lemma: "garrubba",
    category: "nome",
    italian: "carrubo",
    definition: "L’albero che produce le carrube, lunghi baccelli dolci.",
    forms: [
      { ...listed("garrubba", "araba"), page: 5 },
    ],
  },
  {
    id: "fhundu",
    lemma: "fhundu",
    category: "nome",
    italian: "podere",
    definition: "Una proprietà agricola che può estendersi su un’ampia superficie.",
    forms: [
      { ...listed("fhundu", "araba"), page: 5 },
    ],
  },
  {
    id: "margiu",
    lemma: "màrgiu",
    category: "nome",
    italian: "terreno incolto",
    definition: "Un appezzamento lasciato senza colture o che non dà raccolto.",
    forms: [
      { ...listed("màrgiu", "araba"), page: 6 },
    ],
  },
  {
    id: "mazzara",
    lemma: "màzzara",
    category: "nome",
    italian: "pietra da salamoia",
    definition: "Si posa sulle conserve per tenerle premute sotto il livello della salamoia.",
    forms: [
      { ...listed("màzzara", "araba"), page: 6 },
    ],
  },
  {
    id: "sanzali",
    lemma: "sanzàli",
    category: "nome",
    italian: "sensale",
    definition: "Chi mette in contatto compratore e venditore e li aiuta a concludere l’affare.",
    forms: [
      { ...listed("sanzàli", "araba"), page: 6 },
    ],
  },
  {
    id: "sunnacca",
    lemma: "sunnacca",
    category: "nome",
    italian: "collana",
    definition: "Un ornamento che si porta intorno al collo.",
    forms: [
      { ...listed("sunnacca", "araba"), page: 6 },
    ],
  },
  {
    id: "trabbacca",
    lemma: "trabbacca",
    category: "nome",
    italian: "spalliera del letto",
    definition: "La parte del letto che si alza dietro i cuscini.",
    forms: [
      { ...listed("trabbacca", "araba"), page: 6 },
    ],
  },
  {
    id: "zagarella",
    lemma: "zagarella",
    category: "nome",
    italian: "nastro",
    definition: "Una striscia di tessuto stretta e lunga, da legare o usare come ornamento.",
    forms: [
      { ...listed("zagarella", "araba"), page: 6 },
    ],
  },
  {
    id: "ammurzari",
    lemma: "ammurzari",
    category: "verbo",
    italian: "fare merenda",
    definition: "Mangiare qualcosa tra un pasto e l’altro.",
    forms: [
      { ...listed("ammurzari", "spagnola"), page: 6 },
    ],
  },
  {
    id: "assaramintari",
    lemma: "assaramintàri",
    category: "verbo",
    italian: "raccogliere sarmenti",
    definition: "Radunare i tralci tagliati durante la potatura della vite.",
    forms: [
      { ...listed("assaramintàri", "spagnola"), page: 6 },
    ],
  },
  {
    id: "atturrari",
    lemma: "atturrari",
    category: "verbo",
    italian: "tostare",
    definition: "Far prendere colore a un alimento esponendolo al calore secco.",
    forms: [
      { ...listed("atturrari", "spagnola"), page: 6 },
    ],
  },
  {
    id: "gregna",
    lemma: "gregna",
    category: "nome",
    italian: "mannello di grano",
    definition: "Un fascio di spighe raccolte insieme durante la mietitura.",
    forms: [
      { ...listed("gregna", "spagnola"), page: 7 },
    ],
  },
  {
    id: "jennaru",
    lemma: "jènnaru",
    category: "nome",
    italian: "genero",
    definition: "Il marito di una figlia rispetto ai genitori di lei.",
    forms: [
      { ...listed("jènnaru", "spagnola"), page: 7 },
    ],
  },
  {
    id: "jinostra",
    lemma: "jinòstra",
    category: "nome",
    italian: "ginestra",
    definition: "L’arbusto dai fiori gialli che cresce sui pendii assolati.",
    forms: [
      { ...listed("jinòstra", "spagnola"), page: 7 },
    ],
  },
  {
    id: "juavi",
    lemma: "jùavi",
    category: "nome",
    italian: "giovedì",
    definition: "Il giorno della settimana fra mercoledì e venerdì.",
    forms: [
      { ...listed("jùavi", "spagnola"), page: 7 },
    ],
  },
  {
    id: "lumia",
    lemma: "lumìa",
    category: "nome",
    italian: "limone dolce",
    definition: "Un agrume che dà poco succo e ha un sapore dolce.",
    forms: [
      { ...listed("lumìa", "spagnola"), page: 7 },
    ],
  },
  {
    id: "mulinaru",
    lemma: "mulinàru",
    category: "nome",
    italian: "mugnaio",
    definition: "Chi lavora al mulino e macina il grano.",
    forms: [
      { ...listed("mulinàru", "spagnola"), page: 7 },
    ],
  },
  {
    id: "pisari",
    lemma: "pisari",
    category: "verbo",
    italian: "trebbiare",
    definition: "Separare i chicchi del cereale dalle spighe dopo la mietitura.",
    forms: [
      { ...listed("pisari", "spagnola"), page: 7 },
    ],
  },
  {
    id: "scampari",
    lemma: "scampàri",
    category: "verbo impersonale",
    italian: "spiovere",
    definition: "Si usa quando la pioggia smette di cadere.",
    forms: [
      { ...listed("scampàri", "spagnola"), page: 7 },
    ],
  },
  {
    id: "scattagnola",
    lemma: "scattagnola",
    category: "nome",
    italian: "fico acerbo",
    definition: "Il frutto ha già preso forma sull’albero ma deve ancora maturare.",
    forms: [
      { ...listed("scattagnola", "spagnola"), page: 7 },
    ],
  },
  {
    id: "simana",
    lemma: "simana",
    category: "nome",
    italian: "settimana",
    definition: "Un periodo di sette giorni.",
    forms: [
      { ...listed("simana", "spagnola"), page: 7 },
    ],
  },
  {
    id: "suprissata",
    lemma: "suprissata",
    category: "nome",
    italian: "soppressata",
    definition: "Un salume di carne suina insaccata e stagionata.",
    forms: [
      { ...listed("suprissata", "spagnola"), page: 7 },
    ],
  },
  {
    id: "tuvaglia",
    lemma: "tuvaglia",
    category: "nome",
    italian: "asciugamano",
    definition: "Il panno con cui ci si asciuga dopo essersi lavati.",
    forms: [
      { ...listed("tuvaglia", "spagnola"), page: 7 },
    ],
  },
  {
    id: "vrasa",
    lemma: "vrasa",
    category: "nome",
    italian: "brace",
    definition: "Quel che resta acceso sotto la cenere quando la fiamma si abbassa.",
    forms: [
      { ...listed("vrasa", "spagnola"), page: 7 },
    ],
  },
  {
    id: "accattari",
    lemma: "accattari",
    category: "verbo",
    italian: "comprare",
    definition: "Ottenere qualcosa pagandone il prezzo.",
    forms: [
      { ...listed("accattari", "francese"), page: 8 },
    ],
  },
  {
    id: "acciu",
    lemma: "àcciu",
    category: "nome",
    italian: "sedano",
    definition: "L’ortaggio di cui si usano in cucina le coste e le foglie.",
    forms: [
      { ...listed("àcciu", "francese"), page: 8 },
    ],
  },
  {
    id: "allumari",
    lemma: "allumari",
    category: "verbo",
    italian: "accendere",
    definition: "Dare fuoco o far partire una fiamma.",
    forms: [
      { ...listed("allumari", "francese"), page: 8 },
    ],
  },
  {
    id: "buatta",
    lemma: "buàtta",
    category: "nome",
    italian: "barattolo",
    definition: "Un contenitore per alimenti o altri prodotti, spesso di latta.",
    forms: [
      { ...listed("buàtta", "francese"), page: 8 },
    ],
  },
  {
    id: "cirasu",
    lemma: "cirasu",
    category: "nome",
    italian: "ciliegia",
    definition: "Il nome indica sia il frutto sia il ciliegio che lo produce.",
    forms: [
      { ...listed("cirasu", "francese"), page: 8 },
    ],
  },
  {
    id: "ciarvuni",
    lemma: "ciarvùni",
    category: "nome",
    italian: "listello del tetto",
    definition: "La striscia di legno sulla quale poggiano le tegole.",
    forms: [
      { ...listed("ciarvùni", "francese"), page: 8 },
    ],
  },
  {
    id: "fhermatura",
    lemma: "fhermatura",
    category: "nome",
    italian: "serratura",
    definition: "Il meccanismo in cui si gira la chiave per chiudere una porta.",
    forms: [
      { ...listed("fhermatura", "francese"), page: 8 },
    ],
  },
  {
    id: "galissu",
    lemma: "galissu",
    category: "nome",
    italian: "calesse",
    definition: "Una carrozza leggera a due ruote trainata da un animale.",
    forms: [
      { ...listed("galissu", "francese"), page: 8 },
    ],
  },
  {
    id: "gradiglia",
    lemma: "gradìglia",
    category: "nome",
    italian: "graticola",
    definition: "La griglia che regge il cibo sopra le braci.",
    forms: [
      { ...listed("gradìglia", "francese"), page: 8 },
    ],
  },
  {
    id: "guastella",
    lemma: "guastella",
    category: "nome",
    italian: "focaccia",
    definition: "Un pane basso e schiacciato.",
    forms: [
      { ...listed("guastella", "francese"), page: 8 },
    ],
  },
  {
    id: "gugliata",
    lemma: "gugliàta",
    category: "nome",
    italian: "gugliata",
    definition: "La lunghezza di filo che si infila nell’ago per una volta.",
    forms: [
      { ...listed("gugliàta", "francese"), page: 8 },
    ],
  },
  {
    id: "mantera",
    lemma: "mantèra",
    category: "nome",
    italian: "grembiule da lavoro",
    definition: "Fabbri e calzolai lo indossavano per proteggersi con uno strato di cuoio o di tessuto robusto.",
    forms: [
      { ...listed("mantèra", "francese"), page: 8 },
    ],
  },
  {
    id: "marvizza",
    lemma: "marvizza",
    category: "nome",
    italian: "tordo",
    definition: "L’uccello dal petto chiaro punteggiato di macchie scure.",
    forms: [
      { ...listed("marvizza", "francese"), page: 8 },
    ],
  },
  {
    id: "mbrocca",
    lemma: "mbrocca",
    category: "nome",
    italian: "forchetta",
    definition: "La posata con i rebbi per infilzare il cibo.",
    forms: [
      { ...listed("mbrocca", "francese"), page: 8 },
    ],
  },
  {
    id: "pirrera",
    lemma: "pirrera",
    category: "nome",
    italian: "cava di pietra",
    definition: "Il luogo in cui si estrae la pietra da costruzione.",
    forms: [
      { ...listed("pirrera", "francese"), page: 9 },
    ],
  },
  {
    id: "pumu",
    lemma: "pumu",
    category: "nome",
    italian: "mela",
    definition: "Il frutto del melo, con i semi raccolti nel torsolo.",
    forms: [
      { ...listed("pumu", "francese"), page: 9 },
    ],
  },
  {
    id: "riscignualu",
    lemma: "riscignùalu",
    category: "nome",
    italian: "usignolo",
    definition: "Un piccolo uccello che si fa riconoscere per il canto anche di notte.",
    forms: [
      { ...listed("riscignùalu", "francese"), page: 9 },
    ],
  },
  {
    id: "sciafferru",
    lemma: "sciafferru",
    category: "nome",
    italian: "autista",
    definition: "Chi guida un’automobile per mestiere.",
    forms: [
      { ...listed("sciafferru", "francese"), page: 9 },
    ],
  },
  {
    id: "spergia",
    lemma: "spèrgia",
    category: "nome",
    italian: "albicocca",
    definition: "La voce designa il frutto e anche l’albero che lo produce.",
    forms: [
      { ...listed("spèrgia", "francese"), page: 9 },
      { ...listed("sbercia", "francese", "Altra grafia"), page: 9 },
    ],
  },
  {
    id: "tirabuso",
    lemma: "tirabusò",
    category: "nome",
    italian: "cavatappi",
    definition: "L’utensile a vite con cui si estrae il tappo dalla bottiglia.",
    forms: [
      { ...listed("tirabusò", "francese"), page: 9 },
    ],
  },
  {
    id: "tuppu",
    lemma: "tuppu",
    category: "nome",
    italian: "crocchia",
    definition: "I capelli raccolti e avvolti dietro la nuca.",
    forms: [
      { ...listed("tuppu", "francese"), page: 9 },
    ],
  },
  {
    id: "vagliu",
    lemma: "vàgliu",
    category: "nome",
    italian: "cortile",
    definition: "Lo spazio aperto su cui si affacciano una o più abitazioni.",
    forms: [
      { ...listed("vàgliu", "francese"), page: 9 },
    ],
  },
  {
    id: "vriastu",
    lemma: "vrìastu",
    category: "nome",
    italian: "mattone crudo",
    definition: "Si mescolano argilla e paglia e si lascia asciugare il mattone al sole. Nella memoria di Sambiase la parola designa anche l’impasto.",
    forms: [
      { ...listed("vrìastu", "francese"), page: 9 },
    ],
  },
  {
    id: "vucciari",
    lemma: "vuccìari",
    category: "nome",
    italian: "macellaio",
    definition: "Chi taglia e vende la carne in bottega.",
    forms: [
      { ...listed("vuccìari", "francese"), page: 9 },
    ],
  },
  {
    id: "vucciria",
    lemma: "vuccirìa",
    category: "nome",
    italian: "macelleria",
    definition: "La bottega dove si acquistano i tagli di carne.",
    forms: [
      { ...listed("vuccirìa", "francese"), page: 9 },
    ],
  },
  {
    id: "cruaccu",
    lemma: "crùaccu",
    category: "nome",
    italian: "uncino",
    definition: "Un gancio che può essere ricavato anche dalla punta ricurva di un bastone.",
    forms: [
      { ...listed("crùaccu", "germanica"), page: 9 },
    ],
  },
  {
    id: "fhauda",
    lemma: "fhàuda",
    category: "nome",
    italian: "lembo dell’abito",
    definition: "Una parte del vestito che forma una piega o ricade sul bordo.",
    forms: [
      { ...listed("fhàuda", "germanica"), page: 9 },
    ],
  },
  {
    id: "ganga",
    lemma: "ganga",
    category: "nome",
    italian: "guancia",
    definition: "La parte del viso fra la bocca e l’orecchio.",
    forms: [
      { ...listed("ganga", "germanica"), page: 9 },
      { spelling: "ganga", area: "sambiase", source: "scene", locator: "Filosofia, p. 3, detto 8 contando dall’alto", page: 3, kind: "Testo", readingId: "gamba-guancia" },
    ],
  },
  {
    id: "turra",
    lemma: "turra",
    category: "nome",
    italian: "casetta",
    definition: "Un’unica stanza, con pareti di mattoni di terra asciugati al sole.",
    forms: [
      work("turra", "sambiase", "ieri", "Abitazioni, pavimenti e muri", "casa-sambiase"),
    ],
  },
  {
    id: "vriastu-impasto",
    lemma: "vrìastu",
    category: "nome",
    italian: "impasto per mattoni",
    definition: "Terra bagnata, argilla e paglia si lavoravano insieme prima di dare forma ai mattoni.",
    forms: [
      work("vriastu", "sambiase", "ieri", "Abitazioni, preparazione dei mattoni", "casa-sambiase", "Grafia senza accento"),
    ],
  },
  {
    id: "littera",
    lemma: "littera",
    category: "nome",
    italian: "letto di famiglia",
    definition: "Il letto della stanza comune era tanto alto che per salirci occorreva una sedia.",
    forms: [
      work("littera", "sambiase", "ieri", "Camera da letto", "casa-sambiase"),
    ],
  },
  {
    id: "allu-capizzu",
    lemma: "allu capizzu",
    category: "locuzione",
    italian: "a capo del letto",
    definition: "Il posto dalla parte dei cuscini, riservato nel racconto ai genitori e alle figlie.",
    forms: [
      work("allu capizzu", "sambiase", "ieri", "Camera da letto, disposizione della famiglia", "casa-sambiase"),
    ],
  },
  {
    id: "alli-pidizzi",
    lemma: "alli pidizzi",
    category: "locuzione",
    italian: "ai piedi del letto",
    definition: "L’estremità opposta alla testata, dove dormivano i figli maschi.",
    forms: [
      work("alli pidizzi", "sambiase", "ieri", "Camera da letto, disposizione della famiglia", "casa-sambiase"),
    ],
  },
  {
    id: "lissia",
    lemma: "lissìa",
    category: "nome",
    italian: "bucato con la cenere",
    definition: "Si usava la cenere cotta per lavare i panni e si andava al fiume a risciacquarli.",
    forms: [
      work("lissìa", "sambiase", "ieri", "Bucato, Cantagalli e fiume Calabria", "casa-sambiase"),
      { spelling: "lissìa", area: "sambiase", source: "scene", locator: "Filosofia, p. 3, detto 20 contando dall’alto", page: 3, kind: "Testo", readingId: "asino-bucato" },
    ],
  },
  {
    id: "tata",
    lemma: "tata",
    category: "nome",
    italian: "papà",
    definition: "Il nome con cui i figli chiamavano il padre che la sera tornava dai campi.",
    forms: [
      work("tata", "sambiase", "ieri", "Cena, ritorno del padre", "casa-sambiase"),
    ],
  },
  {
    id: "limba",
    lemma: "limba",
    category: "nome",
    italian: "piatto comune",
    definition: "Un grande piatto fondo al centro della tavola. Tutta la famiglia mangiava dallo stesso recipiente.",
    forms: [
      work("limba", "sambiase", "ieri", "Cena in famiglia", "casa-sambiase"),
    ],
  },
  {
    id: "stiavuccu",
    lemma: "stiavuccu",
    category: "nome",
    italian: "fagotto del pranzo",
    definition: "Il bracciante avvolgeva pane, olive e sarde in una tovaglietta e la legava allo zappone.",
    forms: [
      work("stiavuccu", "sambiase", "ieri", "Braccianti in attesa di lavoro", "campi-sambiase"),
    ],
  },
  {
    id: "gregni",
    lemma: "gregni",
    category: "nome plurale",
    italian: "fasci di lino",
    definition: "Dopo il taglio si legavano insieme gli steli del lino per farli seccare al sole.",
    forms: [
      work("gregni", "sambiase", "ieri", "Lino, taglio ed essiccazione", "campi-sambiase"),
    ],
  },
  {
    id: "cunocchia",
    lemma: "cunocchia",
    category: "nome",
    italian: "conocchia",
    definition: "La rocca che regge le fibre da filare. Il racconto la ricorda insieme al fuso.",
    forms: [
      work("cunocchia", "sambiase", "ieri", "Lino, filatura", "campi-sambiase"),
    ],
  },
  {
    id: "fusu",
    lemma: "fusu",
    category: "nome",
    italian: "fuso",
    definition: "Lo strumento che gira fra le dita per torcere il filo e avvolgerlo durante la filatura.",
    forms: [
      work("fusu", "sambiase", "ieri", "Lino, filatura", "campi-sambiase"),
    ],
  },
  {
    id: "scarma",
    lemma: "scarma",
    category: "nome",
    italian: "caduta delle olive",
    definition: "Le prime olive cadevano a terra fra agosto e settembre e le raccoglitrici passavano da un fondo all’altro.",
    forms: [
      work("scarma", "sambiase", "ieri", "Raccolta delle olive, primo passaggio", "campi-sambiase"),
    ],
  },
  {
    id: "morga",
    lemma: "morga",
    category: "nome",
    italian: "residuo dell’olio",
    definition: "Ciò che restava della lavorazione delle olive trovava ancora un impiego nella preparazione del sapone.",
    forms: [
      work("morga", "sambiase", "ieri", "Olio e sapone", "campi-sambiase"),
    ],
  },
  {
    id: "barchi",
    lemma: "barchi",
    category: "nome plurale",
    italian: "agrumeti",
    definition: "Gli appezzamenti coltivati ad agrumi, in particolare per la vendita delle arance.",
    forms: [
      work("barchi", "sambiase", "ieri", "Agrumi e gelso", "campi-sambiase"),
    ],
  },
  {
    id: "mbastari",
    lemma: "mbastari",
    category: "nome plurale",
    italian: "bastai",
    definition: "Artigiani che preparavano il basto da mettere sul dorso dell’asino per trasportare i carichi.",
    forms: [
      work("mbastari", "sambiase", "ieri", "Asini e bardature", "botteghe-sambiase"),
    ],
  },
  {
    id: "scarparu",
    lemma: "scarparu",
    category: "nome",
    italian: "calzolaio",
    definition: "Nella sua bottega faceva scarpe nuove e riparava quelle consumate.",
    forms: [
      work("scarparu", "sambiase", "ieri", "Mestieri, ciabattino", "botteghe-sambiase"),
    ],
  },
  {
    id: "umbrillaru",
    lemma: "umbrillaru",
    category: "nome",
    italian: "ombrellaio",
    definition: "Passava per le strade a riparare ombrelli. Si poteva pagarlo anche con vino, olio o legumi.",
    forms: [
      work("umbrillaru", "sambiase", "ieri", "Mestieri, riparazione degli ombrelli", "botteghe-sambiase"),
    ],
  },
  {
    id: "seggiaru",
    lemma: "seggiaru",
    category: "nome",
    italian: "riparatore di sedie",
    definition: "Girava per il paese e si fermava a casa di chi aveva una sedia da aggiustare.",
    forms: [
      work("seggiaru", "sambiase", "ieri", "Mestieri, riparazioni a domicilio", "botteghe-sambiase"),
    ],
  },
  {
    id: "summastru",
    lemma: "summastru",
    category: "appellativo",
    italian: "signor maestro",
    definition: "Titolo di rispetto per chi dirigeva la bottega. Bastava il titolo, senza aggiungere il nome.",
    forms: [
      work("summastru", "sambiase", "ieri", "Gerarchia fra artigiani", "botteghe-sambiase"),
    ],
  },
  {
    id: "mastru",
    lemma: "mastru",
    category: "appellativo",
    italian: "maestro artigiano",
    definition: "Davanti al nome di battesimo indicava il grado di maestro nella bottega.",
    forms: [
      work("mastru", "sambiase", "ieri", "Gerarchia fra artigiani", "botteghe-sambiase"),
    ],
  },
  {
    id: "crivaru",
    lemma: "crivaru",
    category: "nome",
    italian: "setacciaio",
    definition: "Fabbricava crivelli per pulire il grano. Trovava la materia prima nelle zone umide della piana di Sant’Eufemia.",
    forms: [
      work("crivaru", "sambiase", "ieri", "Scomparsa del setacciaio", "botteghe-sambiase"),
    ],
  },
  ...spoglio,
];

export const readings: Reading[] = [
  {
    id: "cetrioli",
    genre: "Modo di dire",
    title: "I germogli dei cetrioli",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "Va’ scurìna citròla!",
    saying: {
      translation: "Va’ a tagliare i germogli dei cetrioli!",
      topic: "Battute",
      example:
        "Dopo il terzo consiglio non richiesto su come curare l’orto, perdi la pazienza.",
    },
    meaning:
      "L’invito a tagliare i germogli dei cetrioli è un modo brusco per mandare via qualcuno.",
    source: "congedi",
    locator: "Primo capoverso, cetrioli",
    words: ["citrola"],
  },
  {
    id: "asparagi",
    genre: "Modo di dire",
    title: "A raccogliere asparagi",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "ma va ‘a spàraci",
    saying: {
      translation: "Ma va’ a raccogliere asparagi!",
      topic: "Battute",
      example:
        "Un amico ti stuzzica da tutta la mattina. Con una battuta gli fai capire che può bastare.",
    },
    meaning:
      "Si manda qualcuno a raccogliere asparagi per fargli capire che è ora di togliersi di mezzo.",
    source: "congedi",
    locator: "Primo capoverso, asparagi",
    words: ["sparaci"],
  },
  {
    id: "piastrelle",
    genre: "Modo di dire",
    title: "Il gioco delle piastrelle",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "va’jòca alli stacci!",
    saying: {
      translation: "Va’ a giocare con le piastrelle!",
      topic: "Battute",
      example:
        "Un adulto cambia le regole della partita appena comincia a perdere.",
    },
    meaning:
      "Si rimanda una persona ai giochi dell’infanzia per farle notare che si comporta da bambino.",
    source: "congedi",
    locator: "Secondo capoverso, gioco delle piastrelle",
    words: ["stacci"],
  },
  {
    id: "lucertole",
    genre: "Modo di dire",
    title: "A caccia di lucertole",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "va’ nchjàcca licèrti!",
    saying: {
      translation: "Va’ a prendere lucertole!",
      topic: "Battute",
      example:
        "Un amico continua a nasconderti le chiavi per scherzo. Lo mandi a giocare altrove.",
    },
    meaning:
      "L’invito ad andare a prendere lucertole serve a liquidare con una battuta chi si comporta in modo infantile.",
    source: "congedi",
    locator: "Terzo capoverso, lucertole",
    words: ["licerti"],
  },
  {
    id: "digiuno",
    genre: "Modo di dire",
    title: "Il digiuno di mastro Pasquale",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "Mastru Pasquàli, dumàni, dijùna!",
    saying: {
      translation: "Mastro Pasquale digiunerà domani!",
      topic: "Tempo",
      example:
        "Ogni domenica qualcuno promette che da lunedì andrà a correre. È già la quarta domenica.",
    },
    meaning:
      "Mastro Pasquale digiunerà domani. È la risposta ironica a chi rimanda di giorno in giorno un buon proposito.",
    source: "pasquale",
    locator: "Prima esclamazione, il digiuno",
    words: ["dumani", "dijuna"],
  },
  {
    id: "tira-spingi",
    genre: "Modo di dire",
    title: "Pasquale e Maria alle prese con un peso",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "Tira, Pasquàli, e mbutta, Maria!",
    saying: {
      translation: "Tira, Pasquale, e spingi, Maria!",
      topic: "Lavoro",
      example: "Per spostare un comodino in due vi incastrate sulla porta.",
    },
    meaning:
      "Pasquale tira e Maria spinge. Si scherza su due persone che fanno fatica insieme per un lavoro che una sola sbrigherebbe prima.",
    source: "pasquale",
    locator: "Seconda esclamazione, trasporto di un peso",
    words: ["mbutta"],
  },
  {
    id: "trio-guai",
    genre: "Modo di dire",
    title: "Tre combinaguai",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "Cricchi, crùaccu e mmànicu ᾿i ᾿ncinu",
    saying: {
      translation: "Cric, croc e manico d’uncino.",
      topic: "Battute",
      example:
        "Riconosci i tre cugini che l’anno scorso hanno fatto saltare la corrente alla festa.",
    },
    meaning:
      "Due suoni e un manico d’uncino diventano i soprannomi di tre amici che insieme finiscono sempre per combinare qualche guaio.",
    source: "trii",
    locator: "Il trio e il manico dell’uncino",
    words: ["mmanicu"],
  },
  {
    id: "trio-oriente",
    genre: "Modo di dire",
    title: "I tre dell’Oriente",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "i tri ddi l’Ariènti",
    saying: {
      translation: "I tre dell’Oriente.",
      topic: "Relazioni",
      example:
        "Al bar entra uno dei tre amici. Prima ancora che si sieda, spuntano gli altri due.",
    },
    meaning:
      "Si dà questo nome, con una punta di sarcasmo, a tre persone che si vedono sempre insieme.",
    source: "trii",
    locator: "Il gruppo dei tre dell’Oriente",
    words: ["arienti"],
  },
  {
    id: "trio-piazza",
    genre: "Modo di dire",
    title: "I tre della piazza",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "i tre d’a chjazza!",
    saying: {
      translation: "I tre della piazza!",
      topic: "Relazioni",
      example:
        "Cambi strada per andare al mercato. Sulla solita panchina ci sono già tutti e tre.",
    },
    meaning:
      "Un soprannome per tre amici che si ritrovano sempre nella stessa piazza a chiacchierare e curiosare.",
    source: "trii",
    locator: "Il gruppo che si incontra in piazza",
    words: ["chjiazza"],
  },
  {
    id: "mamma-muraca",
    genre: "Poesia",
    title: "Mammà",
    byline: "Antonietta Muraca · 10 maggio 2020",
    area: "lametino",
    meaning:
      "Una figlia ricorda la madre, la malattia affrontata in silenzio e l’assenza avvertita nei passaggi della vita familiare.",
    source: "mamma",
    locator: "Poesia completa, versi numerati dal titolo",
    words: [
      "mamma",
      "miagghjiu",
      "fhigghjia",
      "pathri",
      "suprannumi",
      "fhimmina",
      "bunta",
      "scurda",
      "ngioventu",
      "laminteli",
      "paroli",
      "duluri",
      "niputi",
      "pinitianza",
      "tiampu",
      "criatura",
      "ammucciari",
      "campari",
      "juarnu",
      "cori",
      "carma",
      "principiu",
      "longa",
      "nthramenti",
      "sarvari",
      "cunzumari",
      "chjiusu",
      "capisciutu",
      "gudiri",
      "throppu",
      "pircio",
      "porti",
      "mumentu",
      "midicina",
      "urtima",
      "mathrimmuani",
      "bbasatu",
      "mbeci",
      "aspittari",
      "allura",
      "chjiamari",
      "mparari",
      "cridimmi",
      "mammarella",
    ],
  },
  {
    id: "saveru-borelli",
    genre: "Poesia",
    title: "Ha turnatu ’u zzu Saveru",
    byline: "Salvatore Borelli · Duci e Amaru, 1986",
    area: "sambiase",
    meaning:
      "Un emigrato torna dopo quarant’anni e percorre i luoghi dell’infanzia. Il confronto fra memoria e presente segue orti, fontane, cantine e antichi mestieri.",
    source: "boreSaveru",
    locator: "Dal libro Duci e Amaru · poesia e note riprodotte nella pagina",
    words: [
      "jucavamu",
      "fhami",
      "spartia",
      "spicchjava",
      "vacchi",
      "muli",
      "sdanghi",
      "cialu",
      "fhuntani",
      "fhirmava",
      "sciarretta",
      "vucca",
      "cupiallu",
      "strata",
      "adduru",
      "frisculu",
      "pignata",
      "larghimi",
      "riscuardi",
      "ruajuli",
      "ritrattava",
      "lattuchi",
      "fhuttiamu",
      "garagi",
      "arbulatura",
      "suduri",
      "purvirata",
      "arruniatu",
      "tini",
      "raspi",
      "fhraga",
      "fhianu",
      "utri",
      "lancelli",
      "juarnu",
      "ciucciu",
      "uartu",
      "guagliuni",
      "pani",
      "parmiantu",
      "mustu",
      "torchjiu",
      "trappitu",
      "giarra",
    ],
  },
  {
    id: "carrualu-lascala",
    genre: "Racconto",
    title: "U carrualu d’u Vuascu",
    byline: "Francesco Gaspare La Scala · 2 agosto 2019",
    area: "sambiase",
    meaning:
      "Il microdramma attraversa una strada rurale del Vuascu al tramonto. Animali, colture e lavoro nei campi compongono una scena dichiaratamente scritta in sambiasino.",
    source: "lascala",
    locator: "Brano arcaico · Micro Dramma Sambiasino",
    words: [
      "carrualu",
      "licerti",
      "carvunari",
      "rizzi",
      "cicali",
      "runduni",
      "pampini",
      "piarsichi",
      "muzzuni",
      "negghji",
      "stilli",
      "suli",
      "alivi",
      "fhinuacchj",
    ],
  },
  {
    id: "vicino-prospero",
    excerpt: "quandu 'u vicìnu teni 'addùru ti ndi veni",
    saying: {
      translation: "Quando il vicino ha da mangiare, te ne arriva il profumo.",
      topic: "Relazioni",
      example:
        "Il vicino ha raccolto più fichi del solito. La sera ne trovi un cestino sulla soglia.",
    },
    genre: "Proverbio",
    title: "Il benessere del vicino",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "La prosperità di una famiglia finisce per produrre qualche beneficio anche nel vicinato. Il proverbio invita a non guardarla con invidia.",
    source: "sesto",
    locator: "Vicinato, terzo proverbio e spiegazione",
    words: ["vicinu"],
  },
  {
    id: "prestiti-vizi",
    excerpt: "si vua acquistàri 'nimicizzi, 'mpresta dinàri e rriprìndi vizzi",
    saying: {
      translation: "Se vuoi farti dei nemici, presta denaro e rimprovera i vizi.",
      topic: "Relazioni",
      example:
        "Un amico ti chiede un prestito e ti torna in mente come si è concluso l’ultimo.",
    },
    genre: "Proverbio",
    title: "Prestiti e rimproveri",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "Prestare denaro e censurare i difetti altrui è presentato come un modo sicuro per guastare i rapporti.",
    source: "sesto",
    locator: "Prestiti e vizi, proverbio e spiegazione",
    words: ["nimicizzi", "mpresta", "rriprindi", "vizzi"],
  },
  {
    id: "santo",
    genre: "Poesia",
    title: "Santu miraculusu e giuviniallu",
    byline: "T. Cianflone · 12 giugno 1923",
    area: "nicastro",
    excerpt: "T’arma tusèlli e buffetti ccu rosi",
    meaning:
      "La città prepara per il santo baldacchini e tavoli con le rose. L’autore intreccia il racconto della festa alle richieste di grazia degli abitanti.",
    source: "festa",
    page: 65,
    locator:
      "Dall’incipit, pp. 65–68. La Nuova Stampa, n. 7, trascritta in Materazzo",
    words: [
      "tuselli",
      "buffetta",
      "panarella",
      "cunzari",
      "cusiri",
      "a-murra",
      "puliaju",
      "cantinera",
      "nicastru",
      "risulu",
      "strata",
      "scazuni",
      "carcassi",
      "quintina",
      "spicuni",
      "arrasa",
      "jiasa",
      "vinu",
      "mammama",
      "miraculusu",
      "giuviniallu",
      "annu",
      "rividinu",
      "biallu",
      "cunfidanu",
      "malannu",
      "viti",
      "ficu",
      "gigghii",
      "dintra",
      "muriri",
      "cantandu",
      "sarmi",
      "diciandu",
      "sintianu",
      "tramuntana",
      "genti",
      "sempri",
      "rosi",
      "cosi",
      "mancari",
      "supra",
      "bambinu",
      "rivutari",
      "mutari",
      "distinu",
      "scanza",
      "canusci",
      "affettu",
      "randi",
      "matinu",
      "livatu",
      "cantu-luogo",
      "maistusi",
      "sparammi",
      "giruni",
      "fuachi",
      "custusi",
      "valluni",
      "fiacculata",
      "chiantatu",
      "figghiu",
      "gridandu",
      "ricchia",
      "fatiga",
      "fazzu",
      "arcu",
      "russi",
      "accussi",
      "giuvinella",
      "nicastrisi",
      "billizzi",
      "crisciu",
      "carizzi",
      "sacciu",
      "stirari",
      "cucinari",
      "nfini",
      "fera",
      "arrubbari",
      "portafogghii",
      "imbrogghii",
      "auza",
      "carni",
      "mortacina",
      "diri",
      "suspiri",
      "spiciali",
      "mali",
      "spisi",
      "priastu",
      "cumitatu",
      "unurari",
      "vutu",
      "viarsi",
      "sarvaggia",
      "aspittari",
      "chjiamari",
    ],
  },
  {
    id: "borelli",
    genre: "Poesia",
    title: "Unn' era ppi lla mamma chi ciangia",
    byline: "Salvatore Borelli · Duci e Amaru",
    area: "sambiase",
    excerpt: "Làmpadi e candili, rosi e cardinali",
    meaning:
      "Tra lumini e fiori, un uomo incontra una donna al cimitero. Il ricordo della madre lascia affiorare l’amarezza per le differenze sociali che si vedono anche sulle tombe.",
    source: "riti",
    locator: "Poesia riportata da Ruberto, nota 9",
    words: ["ciangia", "juarnu", "juri", "fragune", "candili"],
  },
  {
    id: "pioggia",
    genre: "Filastrocca",
    title: "Chjòvi, chjòvi ccu llu suli",
    byline: "Tradizione orale · raccolta da Francesco Polopoli",
    area: "lametino",
    excerpt: "‘A Madonna cogli jjùri!",
    meaning:
      "Piove mentre splende il sole e la Madonna raccoglie i fiori. Polopoli ricorda il ritornello cantato dai bambini sorpresi da un acquazzone di primavera.",
    source: "rime",
    locator: "Terza filastrocca",
    words: ["chjovi", "suli", "juri"],
  },
  {
    id: "sabbia",
    genre: "Filastrocca",
    title: "Il forno di sabbia",
    byline: "Tradizione orale · raccolta da Francesco Polopoli",
    area: "lametino",
    excerpt: "fhammi fhàr’ ‘u panicìallu!",
    meaning:
      "Un pugno coperto di sabbia umida diventa un forno. Si chiede al forno un piccolo pane e si sfila la mano cercando di non far crollare la volta.",
    source: "rime",
    locator: "Quarta filastrocca, titolo redazionale",
    words: ["fhurniciallu", "paniciallu"],
  },
  {
    id: "coccinella",
    genre: "Filastrocca",
    title: "La coccinella",
    byline: "Tradizione orale · raccolta da Francesco Polopoli",
    area: "lametino",
    excerpt: "Papuzzìallu ‘i Santu Nicola",
    meaning:
      "Quando una coccinella saliva sulla mano le si rivolgeva una piccola formula di buon augurio, finché prendeva il volo.",
    source: "rime",
    locator: "Cantilena portafortuna, titolo redazionale",
    words: ["papuzziallu"],
  },
  {
    id: "mestieri",
    genre: "Filastrocca",
    title: "Il vino e le terraglie",
    byline: "Tradizione orale · riportata da Francesco Polopoli",
    area: "lametino",
    excerpt: "a Nicastru pignatelli e vozzi",
    meaning:
      "A ogni città viene associata una produzione. Dopo Napoli e Catanzaro, il racconto si ferma sulle ceramiche di Nicastro e sul vino di Sambiase.",
    source: "pigna",
    locator: "Apertura dell’articolo, titolo redazionale",
    words: ["nicastru", "vozza", "sambiasi", "vinu"],
  },
  {
    id: "medico",
    saying: {
      translation: "Mentre il medico studia, il malato se ne va.",
      topic: "Tempo",
      example:
        "Siete ancora a discutere su quale treno prendere e intanto è partito anche l’ultimo.",
    },
    genre: "Proverbio",
    title: "Il medico e il malato",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    area: "nicastro",
    excerpt: "Anzina ca u miadicu studia, u malatu si nda va",
    meaning:
      "Mentre il medico continua a studiare il caso, il malato muore. Un modo per dire che, a forza di ragionare, si può perdere il momento di agire.",
    source: "proverbi",
    locator: "Detto di apertura riportato nella recensione, titolo redazionale",
    words: ["miadicu"],
  },
  {
    id: "pentola",
    saying: {
      translation: "I guai della pentola li conosce il cucchiaio che ci gira dentro.",
      topic: "A tavola",
      example:
        "Tutti hanno un consiglio per chi si prende cura di un familiare. Chi passa le notti in bianco è uno solo.",
    },
    genre: "Proverbio",
    title: "I guai della pentola",
    byline: "Tradizione orale · riportata da Francesco Polopoli",
    area: "lametino",
    excerpt: "’i guai d’ ‘a pignata ‘i sa lla cucchjara ca cci ròta",
    meaning:
      "Solo il cucchiaio che gira nella pentola ne conosce i guai. Per capire una difficoltà bisogna averla vissuta da vicino.",
    source: "pigna",
    locator: "Proverbio dopo la filastrocca, titolo redazionale",
    words: ["pignata", "cucchjara"],
  },
  {
    id: "vendemmia",
    genre: "Poesia",
    title: "‘A vindigna",
    byline: "Antonietta Muraca · 2020",
    area: "lametino",
    excerpt: "L’acqua nthra a vozza a si rimpriscari",
    meaning:
      "L’acqua si rinfresca nella brocca. Il pranzo condiviso interrompe il lavoro della vendemmia e riunisce i parenti prima di portare l’uva in cantina.",
    source: "vindigna",
    locator: "Poesia, dalla partenza alla pigiatura",
    words: [
      "vindigna",
      "rappu",
      "ciucciu",
      "vozza",
      "jiascariallu",
      "vinu",
      "panaru",
      "fhuarbici",
      "fhilari",
      "coccia",
      "minzighjiuarnu",
      "fhurmaggiu",
      "pani",
      "alivi",
      "parmiantu",
      "mustu",
      "torchjiu",
      "vutti",
      "varriali",
      "thravasari",
      "niguri",
      "mpinduti",
      "nonnu",
      "allimpiadi",
      "setti",
      "motocoltivatori",
      "cassoni",
      "zza",
      "zzu",
      "attaccatu",
      "fhriscu",
      "scindianu",
      "gabbijittella",
      "tagghjiavanu",
      "curtella",
      "spizzava",
      "cariola",
      "nzina",
      "aiutari",
      "bbiviri",
      "nterra",
      "nasu",
      "stomacu",
      "pumaduari",
      "spaccati",
      "sardi",
      "salati",
      "baccala",
      "fhrijiutu",
      "fhrittata",
      "patati",
      "pezza",
      "ammaccati",
      "rimpriscari",
      "bicchiriari",
      "cantina",
      "pinzari",
      "piadi",
      "pistariari",
      "pacianza",
      "orammai",
      "parintatu",
      "mmai",
      "sbagu",
      "cambiatu",
      "turnari",
    ],
  },
  {
    id: "spiaggia",
    genre: "Memoria",
    title: "Cumu jiamu alla praja navota",
    byline: "Francesco Domenico Mete · 2019",
    area: "lametino",
    excerpt: "na’ ciambra dove ci si spogliava",
    meaning:
      "Il racconto ripercorre le gite al mare degli anni Cinquanta e Sessanta. Una volta staccato l’asino, la famiglia trasformava la carretta in uno spogliatoio.",
    source: "praja",
    locator: "Ricordo delle gite estive",
    words: [
      "praja",
      "sciarretta",
      "pasta-chjina",
      "mulingiana",
      "ciucciu",
      "ciambra",
      "jiascariallu",
      "vinu",
      "dopu",
      "filera",
      "fhazizza",
      "vrasoli",
      "siccati",
      "capaccualli",
      "musci",
      "priparati",
      "passaggiu-a-livellu",
      "miluni",
      "vagnata",
      "jurnata",
    ],
  },
  {
    id: "trottole",
    genre: "Racconto",
    title: "Fhilici, dua strumbula shi fhici",
    byline: "Francesco La Scala",
    area: "lametino",
    excerpt: "i mazzi a sti dua strumbula",
    meaning:
      "Due trottole ricevute alla fiera vanno portate dal fabbro per dotarle di punta. Il racconto segue i ragazzi dalla Miraglia alla forgia.",
    source: "trottola",
    locator: "Racconto e spiegazioni linguistiche in calce",
    words: ["strumbulu", "streuzu", "stranghjiari"],
  },
  {
    id: "vescovo",
    genre: "Racconto",
    title: "Cola e lu viscuvu",
    byline: "Francesco Domenico Mete · 2019",
    area: "lametino",
    excerpt: "Tuttu ppi Cola",
    meaning:
      "Il vescovo pretende che una sola paga basti per sfamare lui, il servitore e l’asino. Cola piega a proprio vantaggio il patto e infine le parole del padrone.",
    source: "cola",
    locator: "Storia raccontata al braciere",
    words: ["viscuvu", "ciucciu", "juarnu", "liattu"],
  },
  {
    id: "rosario-francesco",
    genre: "Canto popolare",
    title: "Rosario a san Francesco",
    byline: "Tradizione orale sambiasina · trascrizione di Sambiase.com",
    area: "sambiase",
    meaning:
      "Le invocazioni seguono i grani del rosario. Nella seconda decade il santo coltiva un orto. I fiori, che in altri testi ornano gli altari, qui crescono sotto le sue mani.",
    source: "canti",
    locator: "Rosario, apertura e seconda decade",
    words: ["jiasa", "giardiniari", "uartu", "juri"],
  },
  {
    id: "canto-francesco",
    genre: "Canto popolare",
    title: "Canto biografico su san Francesco di Paola",
    byline: "Tradizione orale sambiasina · trascrizione di Sambiase.com",
    area: "sambiase",
    meaning:
      "Dopo l’infanzia di Francesco il canto racconta il viaggio verso Milazzo. Un marinaio chiede denaro per il passaggio. Il santo stende il mantello sull’acqua e lo usa per attraversare lo Stretto.",
    source: "canti",
    locator: "Canto biografico, dall’infanzia all’incontro con i due giovani",
    words: ["picirillo", "cummiantu", "dinari", "juarnu", "candili"],
  },
  {
    id: "patrono-davoli",
    genre: "Poesia",
    title: "U patruni ‘i Sambiasi",
    byline: "Franco Davoli · Si cci piansu",
    area: "lametino",
    meaning:
      "A giugno, fra i fiori, il patrono attraversa Sambiase. Il poeta lo immagina al lavoro giorno e notte per le famiglie che gli chiedono pace.",
    source: "davoli",
    locator: "U patruni ‘i Sambiasi, dalla prima all’ultima strofa",
    words: ["jiasa", "juri", "fhatigaturi", "juarnu"],
  },
  {
    id: "saluti-davoli",
    genre: "Canto d’autore",
    title: "Saluti da’ Calabria",
    byline: "Franco Davoli · Si cci piansu",
    area: "lametino",
    meaning:
      "Chi canta porta il saluto della Calabria ai suoi emigrati. La terra li ha visti partire ragazzi e li invita a tornare con i capelli bianchi. La raccolta presenta il testo come canto folk.",
    source: "davoli",
    locator: "Saluti da’ Calabria, ritornello e strofa sugli emigrati",
    words: ["cori", "lluntani", "guagliuni", "fhatigaturi"],
  },
  {
    id: "festa-bella",
    genre: "Poesia",
    title: "M’arricuardu a fhesta da Bella",
    byline: "Antonietta Muraca",
    area: "lametino",
    meaning:
      "L’otto settembre una bambina percorre con la nonna le strade della Bella. Dopo i dolci, la messa e il pranzo in famiglia, il racconto segue la processione fino alla tarantella in piazza.",
    source: "bella",
    locator: "Dalla visita ai parenti al ballo in piazza",
    words: [
      "fhesta",
      "ppua",
      "chjiazza",
      "jiasa",
      "ninnu",
      "prucissioni",
      "juarnu",
      "juri",
      "guagliuni",
      "organettu",
      "menti",
      "settembri",
      "manu",
      "parianti",
      "purtava",
      "cuntianti",
      "rigalari",
      "caramelli",
      "manuzzi",
      "saccarelli",
      "chjioscariallu",
      "sistimatu",
      "birricella",
      "gazzusella",
      "fhuntanella",
      "dumandari",
      "discurziari",
      "ntinnu",
      "campani",
      "paisani",
      "cumandata",
      "lestu",
      "postu",
      "capilli",
      "janchi",
      "gunnella",
      "madunnella",
      "ringrazziava",
      "nisciuta",
      "vesta",
      "vistitura",
      "spandia",
      "tavulati",
      "assiami",
      "assittati",
      "rispittari",
      "thradizzioni",
      "lluminata",
      "appriassu",
      "sunava",
      "rusaru",
      "artarini",
      "passata",
      "signuri",
      "barcuni",
      "tilaru",
      "dammascati",
      "fhini",
      "caminata",
      "biniditta",
      "trasuta",
      "cuminciava",
      "parcu",
      "fhorti",
      "abballari",
      "mbustini",
      "suttani",
      "mantisini",
      "fhazzulittuni",
      "tarantella",
      "suannu",
      "rispettu",
      "divuzzioni",
      "ghjiriti",
      "ciarbialli",
    ],
  },
  {
    id: "partenza-galli",
    genre: "Poesia",
    title: "Il ricordo di una partenza",
    byline: "Dario Galli · attribuzione della trascrizione online",
    area: "nicastro",
    meaning:
      "Il ricordo degli occhi e delle mani della persona amata riporta il poeta al momento della separazione. Nella seconda strofa ricùardi passa da verbo a sostantivo.",
    source: "galli",
    locator:
      "29 marzo 2010, ore 8.59, prime due strofe. Titolo redazionale, in attesa di riscontro a stampa",
    words: [
      "tiagnu",
      "cori",
      "ti-ndi-ricuardi",
      "uacchji",
      "ricuardi",
      "ppartuta",
      "pena",
      "guardava",
      "chjari",
    ],
  },
  {
    id: "detto-costa",
    excerpt:
      "prima mi sìarvu, iu, Ggiuànn’ ‘i Costa e, ppùa, ndì ‘mbìtu amìci, si ndi resta!",
    saying: {
      translation: "Prima mi servo io, Giovanni di Costa, poi invito gli amici, se ne resta!",
      topic: "A tavola",
      example:
        "Al taglio della torta qualcuno tiene per sé la fetta più grande e poi chiede chi ne vuole.",
    },
    genre: "Detto",
    title: "Prima mi sìarvu",
    byline: "Attribuito a Giovanni Costa · raccolto da Francesco Polopoli",
    area: "sambiase",
    meaning:
      "Chi si serve per primo promette di invitare gli amici se resterà qualcosa. Il detto ironizza su una generosità che comincia solo dopo aver soddisfatto i propri desideri.",
    source: "costa",
    locator: "Distico finale, titolo ricavato dall’incipit",
    words: ["mi-siarvu", "ppua", "mbitu"],
  },
  {
    id: "rosa-costabile",
    genre: "Poesia in italiano",
    title: "La rosa nel bicchiere",
    byline: "Franco Costabile",
    area: null,
    meaning:
      "Costabile ritrae la Calabria attraverso oggetti e scene di ogni giorno. Le carrette e la spiaggia richiamano le gite al mare raccontate da Francesco Domenico Mete. Dalla voce praja si può leggere il suo ricordo.",
    source: "costabile",
    locator:
      "Dall’organetto iniziale alle immagini dell’estate e di san Francesco",
    parallels: {
      organettu: "organetto",
      liattu: "letto",
      vinu: "Vino",
      fhesta: "festa",
      sciarretta: "Carrette",
      praja: "spiaggia",
      suli: "sole",
    },
  },
  {
    id: "tasse",
    genre: "Poesia",
    title: "Una preghiera sulle tasse comunali",
    byline: "La Nuova Stampa · Nicastro, 12 giugno 1923",
    area: "nicastro",
    meaning:
      "In una preghiera satirica gli abitanti affidano al santo le loro lamentele sulle tasse del dopoguerra. I nomi degli organi comunali entrano così nel linguaggio di una supplica.",
    source: "festa",
    page: 69,
    locator:
      "Titolo redazionale · Materazzo, pp. 69–70, nota 124, n. 7 del giornale",
    words: [
      "cunsigghiu-cumunali",
      "bilanciu-cumunali",
      "giunta-cumunali",
      "sindicu",
      "assissori",
      "sciugghiri",
      "assicutari",
      "fuijri",
      "cumbricula",
      "paisi",
      "ruina",
      "dogghia",
      "stintina",
      "acciziunali",
      "partiti",
      "casa-cumunali",
      "pisi",
      "populu",
      "mmpigati",
      "sapiri",
      "virita",
      "ginirali",
      "pesta",
      "qualeru",
      "spindutu",
      "cunumia",
    ],
  },
  {
    id: "cerio",
    genre: "Poesia",
    title: "U Ceriu a Sant’Antoni",
    byline: "La Nuova Stampa · Nicastro, 20 giugno 1925",
    area: "nicastro",
    meaning:
      "Per l’offerta del cero il poeta si aspetta un corteo solenne. A fargli contare i presenti e gli assenti, con ironia, è il contrasto tra il cerimoniale e il piccolo seguito del sindaco.",
    source: "festa",
    page: 70,
    locator: "Materazzo, pp. 70–72, nota 131, n. 22 del giornale",
    words: [
      "sindicu",
      "cumuni",
      "ceriu",
      "guagliuni",
      "jiasa",
      "sponza",
      "mbrema",
      "bersagghieri",
      "ucchiali",
      "nguantati",
      "corsu",
      "sindicuni",
      "surtantu",
      "affari",
      "prisintava",
      "tri",
      "vutava",
      "manca",
      "facci",
      "jiri",
    ],
  },
  {
    id: "natale-borelli",
    genre: "Poesia",
    title: "Quandu vinia Natali",
    byline: "Salvatore Borelli",
    area: "sambiase",
    meaning:
      "L’arrivo del Natale si sente dai passi di chi corre alla novena. Le voci dei cantori si fermano davanti alle case e al rumore del portone segue l’arrivo dei doni.",
    source: "bore",
    locator:
      "Raccolta di poesie, sotto il titolo in maiuscolo · versi contati dal primo della poesia",
    words: [
      "dicembri",
      "natali",
      "strata",
      "nuvena",
      "zzocculi",
      "tappini",
      "sirinati",
      "strina-canto",
      "zampogni",
      "capadannu",
      "sgrusciu",
      "grispelli",
      "juarnu",
      "fragune",
      "crucetti",
      "mianduli",
      "fhari-gabbu",
      "strina-dono",
      "vuci",
      "pruthumava",
      "ppuru",
      "allirghizza",
      "cristiani",
      "scialli",
      "mantillini",
      "scuru",
      "zzancu",
      "lluci",
      "ncatrambati",
      "manigliuni",
      "spurtuni",
      "abbrazzati",
      "affratillati",
      "fratillanza",
      "riligioni",
    ],
  },
  {
    id: "vigilia",
    genre: "Poesia",
    title: "A Vijilia i Natali",
    byline: "Antonella Muraca · 24 dicembre 2020",
    area: "lametino",
    meaning:
      "La Vigilia si racconta seguendo l’odore della frittura, i piatti che arrivano in tavola e le chiacchiere dei commensali. Il suono della campana porta la famiglia a messa.",
    source: "vij",
    locator:
      "Firma in calce alla poesia · numerazione dal primo verso dopo il titolo",
    words: [
      "vijilia",
      "natali",
      "fhesta",
      "adduru",
      "grispelli",
      "mullica",
      "fhrissura",
      "angilli",
      "alivi",
      "fhinuacchj",
      "arangi",
      "ciciaru",
      "ariganu",
      "cuallu",
      "crucetti",
      "pignulata",
      "missa",
      "menzannotti",
      "mbambiniallu",
    ],
  },
  {
    id: "tozzi",
    excerpt: "a ccasa 'i pizzenti 'u' mmanca strozza",
    saying: {
      translation: "A casa dei poveri un boccone non manca.",
      topic: "A tavola",
      example: "Passa un amico mentre scoli la pasta. Prendi un altro piatto.",
    },
    genre: "Proverbio",
    title: "Un pezzo di pane per l’ospite",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "Anche chi ha pochissimo trova un boccone da offrire al vicino. La scena è quella di una visita inaspettata all’ora di pranzo.",
    source: "sesto",
    locator: "Titolo redazionale · ospitalità, secondo proverbio",
    words: ["pizzenti", "strozza"],
  },
  {
    id: "figlioccio",
    excerpt: "mùartu 'u cumparìallu 'u' ssimu cchjù ccumpàri",
    saying: {
      translation: "Morto il figlioccio, non siamo più compari.",
      topic: "Relazioni",
      example:
        "Dopo la perdita del figlioccio, le due famiglie che si vedevano ogni domenica hanno smesso di frequentarsi.",
    },
    genre: "Proverbio",
    title: "Quanto dura il comparatico",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "Il detto racconta con amarezza che, alla morte del bambino, si scioglie anche il legame tra i genitori e i padrini.",
    source: "sesto",
    locator: "Titolo redazionale · comparatico, primo proverbio",
    words: ["cumpariallu", "ccumpari", "muartu"],
  },
  {
    id: "rione",
    excerpt: "muglièri 'i ruga e ccumpàri 'i Roma",
    saying: {
      translation: "Moglie del vicinato e compare di Roma.",
      topic: "Relazioni",
      example:
        "A un matrimonio si scherza sulla scelta del compare che abita proprio alla porta accanto.",
    },
    genre: "Proverbio",
    title: "La moglie del rione e il compare di Roma",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "Alla vicinanza desiderata per la sposa il detto oppone la distanza consigliata per il compare. Roma, spiega Sesto, vale per un posto molto lontano.",
    source: "sesto",
    locator: "Titolo redazionale · comparatico, secondo proverbio",
    words: ["muglieri", "ruga", "ccumpari"],
  },
  {
    id: "acqua-mulino",
    excerpt: "ognùnu tira ll'acqua allu mulìnu sua",
    saying: {
      translation: "Ognuno tira l’acqua al proprio mulino.",
      topic: "Lavoro",
      example:
        "Si preparano i turni. Chi scrive il calendario si è tenuto tutte le domeniche libere.",
    },
    genre: "Proverbio",
    title: "L’acqua al proprio mulino",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "Chi devia l’acqua per far girare la propria macina può lasciare gli altri all’asciutto. È l’immagine di chi guarda soltanto al proprio interesse.",
    source: "sesto",
    locator: "Titolo redazionale · egoismo, primo proverbio",
    words: ["mulinu"],
  },
  {
    id: "soccorso",
    excerpt: "amàru chi teni bbisùagnu e ccerca aiùtu",
    saying: {
      translation: "Povero chi ha bisogno e chiede aiuto.",
      topic: "Relazioni",
      example:
        "Per il trasloco si erano offerti in dieci. Il giorno delle scatole non si presenta nessuno.",
    },
    genre: "Proverbio",
    title: "Quando si chiede aiuto",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "Secondo Sesto lo ripete amareggiato chi ha chiesto una mano e si è sentito rispondere di no o ha ricevuto ben poco.",
    source: "sesto",
    locator: "Titolo redazionale · egoismo, secondo proverbio",
    words: ["amaru", "bbisuagnu", "aiutu"],
  },
  {
    id: "sarto",
    excerpt: "U mastru custuliri perdi l'acu e si gratta lla capu.",
    saying: {
      translation: "Il sarto perde l’ago e si gratta la testa.",
      topic: "Lavoro",
      example:
        "La sarta ha già preso tutte le misure e tagliato il tessuto. Adesso non trova più l’ago.",
    },
    genre: "Proverbio",
    title: "Il sarto senza ago",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "Il sarto si gratta la testa dopo aver perso l’ago. Basta smarrire l’attrezzo più piccolo perché anche un maestro del mestiere si trovi in difficoltà.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 1 contando dall’alto",
    words: [
      "mastru-custuliri",
      "acu",
      "capu",
      "perdi",
      "gratta",
    ],
  },
  {
    id: "truogolo",
    excerpt: "U puarcu mangia e arruazzula llu scifhu.",
    saying: {
      translation: "Il maiale mangia e rovescia il truogolo.",
      topic: "Animali",
      example:
        "Un amico ti presta la macchina e gliela riporti col serbatoio vuoto.",
    },
    genre: "Proverbio",
    title: "Il maiale e il truogolo",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "Dopo aver mangiato, l’animale rovescia il recipiente che gli ha appena dato da vivere. Il gesto suggerisce l’ingratitudine.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 10 contando dall’alto",
    words: [
      "puarcu",
      "scifhu",
      "arruazzula",
    ],
  },
  {
    id: "padella",
    excerpt: "Chi si strica alla frissura si tingi.",
    saying: {
      translation: "Chi si strofina alla padella si sporca.",
      topic: "Relazioni",
      example:
        "Hai passato il pomeriggio con quelli che hanno combinato il guaio. Ora chiedono spiegazioni anche a te.",
    },
    genre: "Proverbio",
    title: "La padella che lascia il segno",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "Lo sporco della padella resta addosso a chi ci si strofina. L’immagine invita a fare attenzione alle compagnie che si frequentano.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 24 contando dall’alto",
    words: [
      "fhrissura",
      "tingi",
    ],
  },
  {
    id: "acqua-passata",
    excerpt: "Acqua passata un macina mulinu.",
    saying: {
      translation: "L’acqua passata non fa girare il mulino.",
      topic: "Tempo",
      example:
        "Ripensi a cosa avresti potuto dire a un colloquio ormai finito.",
    },
    genre: "Proverbio",
    title: "Quando l’acqua è già passata",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "La corrente, una volta oltrepassata la ruota, non può più azionare la macina. Un’immagine per le occasioni perdute.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 26 contando dall’alto",
    words: [
      "mulinu",
      "macina",
    ],
  },
  {
    id: "olio-vino",
    excerpt: "Vinu viacchju, ma uagliu nuavu.",
    saying: {
      translation: "Vino vecchio, ma olio nuovo.",
      topic: "A tavola",
      example:
        "È arrivato l’olio del frantoio. Per le bruschette si apre la latta di oggi e si stappa una bottiglia di qualche anno fa.",
    },
    genre: "Proverbio",
    title: "L’età del vino e dell’olio",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "A chi si mette a tavola il detto suggerisce di scegliere il vino invecchiato e l’olio della nuova raccolta.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 32 contando dall’alto",
    words: ["viacchju", "uagliu", "nuavu", "vinu"],
  },
  {
    id: "incudine",
    excerpt: "Quandu si 'ncujina statti, quandu si martiallu vatti.",
    saying: {
      translation: "Quando sei incudine sta’ fermo, quando sei martello batti.",
      topic: "Lavoro",
      example:
        "Da apprendista hai dovuto accettare gli orari degli altri. Adesso tocca a te stabilire i turni.",
    },
    genre: "Proverbio",
    title: "L’incudine e il martello",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "C’è un momento in cui bisogna reggere i colpi e un altro in cui si può battere il ferro. A ogni attrezzo corrisponde un modo di agire.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 33 contando dall’alto",
    words: [
      "ncujina",
      "martiallu",
      "vatti",
      "statti",
    ],
  },
  {
    id: "calore",
    excerpt: "U suli a chini vidi scarfa.",
    saying: {
      translation: "Il sole scalda chi vede.",
      topic: "Tempo",
      example:
        "È inverno. Al bar sposti la sedia di mezzo metro per trovare un po’ di sole.",
    },
    genre: "Proverbio",
    title: "Chi vede il sole",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "Il sole scalda chi raggiunge con la sua luce. Il detto gli attribuisce occhi con cui riconoscere le persone che ha davanti.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 38 contando dall’alto",
    words: ["suli", "scarfa"],
  },
  {
    id: "ospitalita",
    excerpt: "Acqua, fuacu e pani un si neganu mancu alli cani.",
    saying: {
      translation: "Acqua, fuoco e pane non si negano nemmeno ai cani.",
      topic: "A tavola",
      example:
        "Un passante chiede un bicchiere d’acqua. Lo fai entrare e gli offri anche del pane.",
    },
    genre: "Proverbio",
    title: "Le tre cose che si offrono a tutti",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "Acqua, fuoco e pane sono tanto necessari che il detto li vorrebbe assicurati persino agli animali.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 45 contando dall’alto",
    words: [
      "fuacu",
      "pani",
      "neganu",
    ],
  },
  {
    id: "barili",
    excerpt: "Quandu i ciucci si liticanu i varrili si rumpinu.",
    saying: {
      translation: "Quando gli asini litigano si rompono i barili.",
      topic: "Animali",
      example: "Due soci litigano e a restare senza paga sono i dipendenti.",
    },
    genre: "Detto",
    title: "La lite degli asini",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    meaning:
      "Mentre gli asini litigano, a rompersi sono i barili. Polopoli lo riferisce alle conseguenze che le decisioni dei potenti hanno su chi dipende da loro.",
    source: "anim",
    locator: "Titolo redazionale · primo detto, con spiegazione",
    words: ["ciucciu", "liticanu", "varriali", "rumpinu"],
  },
  {
    id: "pecora",
    excerpt: "Si pìacura ti fhai, lupu ti mangia.",
    saying: {
      translation: "Se ti fai pecora, il lupo ti mangia.",
      topic: "Animali",
      example:
        "Hai accettato di coprire un turno per cortesia. Adesso ti chiedono di farlo ogni sabato.",
    },
    genre: "Detto",
    title: "La pecora e il lupo",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    meaning:
      "Il detto mette in guardia da un’eccessiva arrendevolezza. Chi si comporta da pecora si espone all’appetito del lupo.",
    source: "anim",
    locator: "Titolo redazionale · secondo detto, con spiegazione",
    words: ["piacura", "lupu"],
  },
  {
    id: "pesce",
    excerpt: "’U pisci feti da capu.",
    saying: {
      translation: "Il pesce puzza dalla testa.",
      topic: "Animali",
      example:
        "Il responsabile si lamenta dei ritardi, ma è sempre l’ultimo ad arrivare.",
    },
    genre: "Detto",
    title: "La testa del pesce",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    meaning:
      "Da quale parte del pesce viene il cattivo odore? La risposta diventa un modo per ricordare che chi comanda dà l’esempio.",
    source: "anim",
    locator: "Titolo redazionale · quarto detto, con spiegazione",
    words: ["pisci", "feti", "capu"],
  },
  {
    id: "favola-lupo",
    genre: "Favola",
    title: "Il lupo e la gru",
    byline: "Francesco Polopoli · riscrittura in dialetto",
    area: "lametino",
    meaning:
      "Un osso rimane in gola al lupo. La gru lo estrae ma, invece di una ricompensa, riceve il consiglio di rallegrarsi di essere uscita viva dalle sue fauci.",
    source: "lupo",
    locator: "Riscrittura dialettale, prima della postilla etimologica",
    words: [
      "lupu",
      "juarnu",
      "uassu",
      "cannarozza",
      "vuci",
      "quazari",
      "picurella",
      "cuallu",
      "luangu",
      "vucca",
      "beni",
      "sanu",
      "mpacchjiau",
      "disperau",
      "affucatu",
      "morti",
      "paria",
      "umili",
      "vidiri",
      "prumittia",
      "munti",
      "gru",
      "calau",
      "pirchi",
      "dissi",
      "cacciatu",
    ],
  },
  {
    id: "favola-corvo",
    genre: "Favola",
    title: "Il corvo e la volpe",
    byline: "Francesco Polopoli · riscrittura in dialetto",
    area: "lametino",
    meaning:
      "La volpe loda le piume del corvo e finge di volerlo sentire cantare. Il corvo apre il becco e lascia cadere proprio ciò che la volpe voleva.",
    source: "corvo",
    locator: "Riscrittura dialettale, prima della postilla etimologica",
    words: [
      "prijari",
      "cuarvu",
      "arvuru",
      "murzicchjiu",
      "fhurmaggiu",
      "fhurnesta",
      "vurpi",
      "pinni",
      "vuci",
      "vucca",
      "casu",
      "piggljia",
      "lucenti",
      "purtamentu",
      "vortu",
      "mancamentu",
      "aggilluzzi",
      "aviri",
      "giustu",
      "nzurfatu",
      "rapiriu",
      "cantu-voce",
      "cadiri",
      "beccu",
      "ricugljiu",
      "subitu",
      "sperta",
      "ciota",
    ],
  },
  {
    id: "favola-rana",
    genre: "Favola",
    title: "La rana scoppiata e il bue",
    byline: "Francesco Polopoli · riscrittura in dialetto",
    area: "lametino",
    meaning:
      "Una rana vuole diventare grande come il bue che vede al pascolo. Si gonfia e chiede ai figli di confrontarli. Ogni loro risposta la spinge a un nuovo sforzo, fino a scoppiarne.",
    source: "rana",
    locator: "Riscrittura dialettale, prima della postilla etimologica",
    words: [
      "juarnu",
      "voi",
      "imbidia",
      "ujjiari",
      "sira",
      "erva",
      "cripau",
      "mbidia",
      "scatta",
      "rana",
      "pasculu",
      "aggualava",
      "figlji",
      "bastimentu",
      "a-scattaficatu",
    ],
  },
  {
    id: "casa-sambiase",
    title: "Una stanza per tutti",
    genre: "Memoria",
    area: "sambiase",
    byline: "Giuseppe Ruberto (a cura di)",
    meaning: "Per salire sul letto serviva una sedia. La sera i posti si dividevano fra la testata e i piedi del letto. A cena, invece, un unico piatto raccoglieva tutta la famiglia.",
    source: "ieri",
    locator: "Abitazioni, bucato e cena",
    words: [
      "turra",
      "vriastu-impasto",
      "littera",
      "allu-capizzu",
      "alli-pidizzi",
      "lissia",
      "tata",
      "limba"
    ]
  },
  {
    id: "campi-sambiase",
    title: "Il pranzo legato alla zappa",
    genre: "Memoria",
    area: "sambiase",
    byline: "Giuseppe Ruberto (a cura di)",
    meaning: "Il bracciante portava il pranzo annodato alla zappa. Il racconto segue anche le donne che filavano il lino, raccoglievano le olive e recuperavano perfino i residui dell’olio per farne sapone.",
    source: "ieri",
    locator: "Braccianti, lino, olive e agrumi",
    words: [
      "stiavuccu",
      "gregni",
      "cunocchia",
      "fusu",
      "scarma",
      "morga",
      "barchi",
      "trappitu"
    ]
  },
  {
    id: "botteghe-sambiase",
    title: "Chi lavorava per strada e chi in bottega",
    genre: "Memoria",
    area: "sambiase",
    byline: "Giuseppe Ruberto (a cura di)",
    meaning: "L’ombrellaio e il riparatore di sedie cercavano i clienti di porta in porta. In bottega si poteva capire chi dirigeva il lavoro già dal modo in cui gli altri lo salutavano.",
    source: "ieri",
    locator: "Dal basto al mestiere del setacciaio",
    words: [
      "mbastari",
      "scarparu",
      "umbrillaru",
      "seggiaru",
      "summastru",
      "mastru",
      "crivaru",
      "putiga"
    ]
  },
  {
    id: "sposo-nicastro",
    genre: "Poesia",
    title: "Un marito in segreto",
    byline: "A Sbumba · Nicastro, 12 giugno 1904",
    area: "nicastro",
    meaning: "La giovane chiede a sant’Antonio un marito con qualche soldo in tasca. Ha anche una condizione. Le altre ragazze non devono sapere nulla, perché cercano marito anche loro.",
    source: "festa",
    page: 64,
    locator: "Materazzo, pp. 64–65, note 78–86. Titolo redazionale",
    words: [
      "vangelu",
      "mustrari",
      "miraculi",
      "puarti",
      "mundu",
      "patruni",
      "dammi",
      "riccu",
      "pariggiatu",
      "cuntadini",
      "sacchi",
      "mianzi",
      "chjini",
      "buanu",
      "mbiatu",
      "mandammillu",
      "allammucciuni",
      "buagghjiu",
      "sannu",
      "aguannu",
      "lluacu",
      "maritu",
      "cca",
      "disgrazza",
      "scippanu",
      "mmo",
      "custa",
      "puacu",
      "quatraru-fidanzato",
      "grazziusu",
      "grazzia",
    ],
  },
  {
    id: "vigne-nicastro",
    genre: "Poesia",
    title: "Una preghiera per le vigne",
    byline: "A Sbumba · Nicastro, 1906",
    area: "nicastro",
    meaning: "Al santo si chiede tanto vino quanti sono i pesci del mare. Poi il protagonista aggiunge un secondo desiderio, una moglie bella e benestante.",
    source: "festa",
    page: 65,
    locator: "Materazzo, p. 65, note 87–93. Titolo redazionale",
    words: [
      "monachiallu",
      "groliusu",
      "sugnu",
      "spaturnatu",
      "mbriacuni",
      "sordu",
      "chiarusu",
      "vindera",
      "vigni",
      "ucchijata",
      "mari",
      "annata",
      "ngrolia",
      "mbriacari",
      "ciarcu",
      "fharticchiara",
      "pulita",
      "vurzuni",
      "puazzu",
    ],
  },
  {
    id: "ninna-bambiniallu",
    genre: "Poesia",
    title: "Ninna allu Bambiniallu",
    byline: "Francesco Gaspare La Scala · 18 dicembre 2018",
    area: "sambiase",
    meaning: "Il cielo setaccia le stelle sui cortili. Nella casa senza luce la luna si riflette in uno specchio rotto e chi un tempo cantava per tanti bambini cerca le parole per farne addormentare uno solo.",
    source: "ninnaScala",
    locator: "Versi natalizi sambiasini, prima poesia",
    words: [
      "cerni",
      "paru-paru",
      "cadinu",
      "nivi",
      "fhriddu",
      "ali",
      "capuzzi",
      "luna",
      "argiantu",
      "vinutu",
      "ninni",
      "girarota",
      "riasciu",
      "ntuarnu",
      "mbrazza",
      "risu",
      "notti",
      "allergu",
      "dobotti",
      "sula",
      "quadia",
      "truvari",
      "mangiatura",
      "stritta",
      "bulletti",
      "specchjiu",
      "ruttu",
      "ricamu",
      "fhigghjiciallu",
      "duarmi",
      "cantari",
    ],
  },
  {
    id: "povero-ricco",
    genre: "Proverbio",
    title: "Il riso del diavolo",
    excerpt: "Si u povaru duna allu riccu, llu diavulu si 'ndi ridi.",
    saying: {
      topic: "Relazioni",
      translation: "Se il povero dà al ricco, il diavolo se la ride.",
      example: "Al pranzo comune chi ha il salario più basso finisce per pagare anche per gli altri.",
    },
    meaning: "La scena capovolge l’idea dell’elemosina. A privarsi di qualcosa è proprio chi ha meno.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 2 contando dall’alto",
    words: ["povaru", "duna", "diavulu", "ridi"],
  },
  {
    id: "gallina-cammina",
    genre: "Proverbio",
    title: "La gallina in cammino",
    excerpt: "A gallina chi camina porta la vozza chjina.",
    saying: {
      topic: "Animali",
      translation: "La gallina che cammina torna col gozzo pieno.",
      example: "Hai chiesto lavoro in tre botteghe. Nella quarta ti hanno detto di tornare lunedì.",
    },
    meaning: "La gallina becca un po’ qua e un po’ là. Chi si muove trova occasioni che da fermo non vedrebbe.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 3 contando dall’alto",
    words: ["gallina"],
  },
  {
    id: "semina-uccelli",
    genre: "Proverbio",
    title: "Gli uccelli e la semina",
    excerpt: "Ppi pagura d'aggialli un siminu ranu?",
    saying: {
      topic: "Lavoro",
      translation: "Per paura degli uccelli non semino grano?",
      example: "Un amico ha già pronti i disegni per una mostra ma teme che non venga nessuno.",
    },
    meaning: "La domanda mette a confronto una perdita possibile con quella certa di chi rinuncia a seminare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 5 contando dall’alto",
    words: ["pagura"],
  },
  {
    id: "rugiada-pozzo",
    genre: "Proverbio",
    title: "La rugiada e il pozzo",
    excerpt: "L'acquazzina un linchji puzzu.",
    saying: {
      topic: "Lavoro",
      translation: "La rugiada non riempie il pozzo.",
      example: "Al tetto servono travi nuove e qualcuno propone di cambiare due tegole.",
    },
    meaning: "Al mattino la terra sembra bagnata, ma in fondo al pozzo manca ancora l’acqua. Per certi bisogni un piccolo aiuto non basta.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 15 contando dall’alto",
    words: ["acquazzina", "linchji", "puzzu"],
  },
  {
    id: "pentola-fredda",
    genre: "Proverbio",
    title: "Una pentola silenziosa",
    excerpt: "Si a pignata un vulli malu signu.",
    saying: {
      topic: "A tavola",
      translation: "Se la pentola non bolle, è un brutto segno.",
      example: "È mezzogiorno e nella casa di fronte da giorni non si accende il fuoco.",
    },
    meaning: "Una cucina silenziosa all’ora del pasto può tradire la mancanza di cibo in casa.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 16 contando dall’alto",
    words: ["pignata", "vulli", "signu"],
  },
  {
    id: "amici-prova",
    genre: "Proverbio",
    title: "Gli amici alla prova",
    excerpt: "Carciru, malatia e nicissità scumborginu u'cori d'amici.",
    saying: {
      topic: "Relazioni",
      translation: "Carcere, malattia e necessità svelano il cuore degli amici.",
      example: "Durante la convalescenza ti porta la spesa un vicino con cui scambiavi appena un saluto.",
    },
    meaning: "Quando aiutare costa tempo o fatica si capisce su chi contare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 19 contando dall’alto",
    words: ["cori", "carciru", "malatia", "nicissita"],
  },
  {
    id: "serpe-pietra",
    genre: "Proverbio",
    title: "Il morso della serpe",
    excerpt: "A serpa a cacci di sutta a petra e ppua ti muzzica.",
    saying: {
      topic: "Animali",
      translation: "Tiri fuori la serpe da sotto la pietra e poi ti morde.",
      example: "Hai presentato un amico a un cliente e lui ha cercato di farti perdere il lavoro.",
    },
    meaning: "Il morso è la risposta ingrata di chi ha appena ricevuto aiuto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 35 contando dall’alto",
    words: ["serpa", "sutta", "petra", "muzzica"],
  },
  {
    id: "sole-tutti",
    genre: "Proverbio",
    title: "Un’alba per tutti",
    excerpt: "Quandu u suli nesci, nesci ppi tutti.",
    saying: {
      topic: "Tempo",
      translation: "Quando il sole sorge, sorge per tutti.",
      example: "Tuo fratello è scoraggiato perché gli amici hanno già trovato lavoro.",
    },
    meaning: "La luce del giorno è un bene che nessuno può riservare a sé. Si può dire anche per incoraggiare chi aspetta la propria occasione.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 37 contando dall’alto",
    words: ["nesci"],
  },
  {
    id: "cane-stracci",
    genre: "Proverbio",
    title: "Il cane e gli stracci",
    excerpt: "U cani muzzica sempri a llu strazzatu.",
    saying: {
      topic: "Animali",
      translation: "Il cane morde sempre chi è vestito di stracci.",
      example: "Proprio il mese in cui hai perso un’entrata, si rompe la lavatrice.",
    },
    meaning: "Le disgrazie sembrano accanirsi su chi è già in difficoltà.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 39 contando dall’alto",
    words: ["strazzatu"],
  },
  {
    id: "due-manici",
    genre: "Proverbio",
    title: "Le due anse del vaso",
    excerpt: "U pignataru na manica a minti n'duvi vo, ma l'autra l'à di mintiri 'nduvi cadi.",
    saying: {
      topic: "Lavoro",
      translation: "Il vasaio mette un manico dove vuole, ma l’altro deve metterlo dove capita.",
      example: "Hai deciso dove mettere la scala e adesso ti resta un solo posto per la porta.",
    },
    meaning: "Una volta fissata la prima ansa, la seconda ha il posto quasi obbligato. La prima scelta condiziona quelle successive.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 41 contando dall’alto",
    words: ["pignataru", "manica", "mintiri"],
  },
  {
    id: "gallo-uovo",
    genre: "Proverbio",
    title: "Chi fa l’uovo e chi si lamenta",
    excerpt: "A gallina fha l'uavu e allu gallu ci vrusa llu culu.",
    saying: {
      topic: "Battute",
      translation: "La gallina fa l’uovo e al gallo brucia il culo.",
      example: "Hai portato su tutti gli scatoloni e chi ti ha tenuto aperta la porta vuole riposare.",
    },
    meaning: "La battuta, volutamente volgare, prende in giro chi si lamenta della fatica fatta da un altro.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 43 contando dall’alto",
    words: ["uavu", "gallu", "vrusa", "culu"],
  },
  {
    id: "giorno-gallo",
    genre: "Proverbio",
    title: "Il giorno senza il gallo",
    excerpt: "Ccu llu gallu e senza gallu Diu fha juarnu.",
    saying: {
      topic: "Animali",
      translation: "Con il gallo o senza il gallo, Dio fa giorno.",
      example: "Un organizzatore si ritira convinto che la festa salterà, ma la piazza si riempie lo stesso.",
    },
    meaning: "Il gallo annuncia l’alba e può anche illudersi di farla arrivare. Si dice a chi si sente indispensabile.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 44 contando dall’alto",
    words: ["juarnu", "diu"],
  },
  {
    id: "fame-bosco",
    genre: "Proverbio",
    title: "Il lupo fuori dal bosco",
    excerpt: "A fami caccia llu lupu d'u vuascu.",
    saying: {
      topic: "Animali",
      translation: "La fame spinge il lupo fuori dal bosco.",
      example: "Un parente che non voleva allontanarsi dal paese accetta un lavoro fuori.",
    },
    meaning: "Il bisogno fa lasciare perfino un rifugio sicuro.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 46 contando dall’alto",
    words: ["vuascu"],
  },
  {
    id: "pentimento-tardi",
    genre: "Proverbio",
    title: "Il rimpianto tardivo",
    excerpt: "U pentari i pua a nenti t'aggiuva.",
    saying: {
      topic: "Tempo",
      translation: "Pentirsi dopo non ti serve a niente.",
      example: "Un amico sta per vendere un oggetto di famiglia a cui tiene molto.",
    },
    meaning: "Il momento per ripensarci è prima che la decisione diventi definitiva.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 1 contando dall’alto",
    words: ["pentari", "nenti", "aggiuva"],
  },
  {
    id: "prima-pensa",
    genre: "Proverbio",
    title: "Prima di agire",
    excerpt: "Prima penza e pua fà, nun curriri 'nvuluntà.",
    saying: {
      topic: "Tempo",
      translation: "Prima pensa e poi agisci, non precipitarti seguendo l’impulso.",
      example: "Hai scritto una risposta arrabbiata. Prima di inviarla la rileggi a mente fredda.",
    },
    meaning: "Una pausa fra la prima reazione e il gesto può evitare un errore.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 3 contando dall’alto",
    words: ["penza", "curriri"],
  },
  {
    id: "spartitore",
    genre: "Proverbio",
    title: "La parte di chi divide",
    excerpt: "Spartituri sparti beni ca un sai chillu chi ti veni.",
    saying: {
      topic: "A tavola",
      translation: "Dividi bene, perché non sai quale parte toccherà a te.",
      example: "Uno taglia la torta e gli altri prendono la fetta per primi.",
    },
    meaning: "Chi prepara le porzioni ha un buon motivo per farle uguali se sceglie per ultimo.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 7 contando dall’alto",
    words: ["spartituri"],
  },
  {
    id: "vita-come-viene",
    genre: "Proverbio",
    title: "La vita come viene",
    excerpt: "Si vua jiri beni piglia a vita cumu veni.",
    saying: {
      topic: "Tempo",
      translation: "Se vuoi stare bene, prendi la vita come viene.",
      example: "Il temporale interrompe la gita e si improvvisa il pranzo sotto un portico.",
    },
    meaning: "È un invito ad adattarsi agli imprevisti che non si possono cambiare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 9 contando dall’alto",
    words: ["jiri"],
  },
  {
    id: "silenzio-nemico",
    genre: "Proverbio",
    title: "La risposta che manca",
    excerpt: "Si vua cripàri 'u tua nimicu illu mu parra e tu stai citu.",
    saying: {
      topic: "Relazioni",
      translation: "Se vuoi far crepare il tuo nemico, lascialo parlare e tu sta’ zitto.",
      example: "Un conoscente ti punzecchia davanti a tutti e tu riprendi la conversazione di prima.",
    },
    meaning: "Chi provoca conta sulla risposta per continuare la lite. Il silenzio gli toglie l’occasione.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 10 contando dall’alto",
    words: ["parra", "citu"],
  },
  {
    id: "togliere-rimettere",
    genre: "Proverbio",
    title: "La scorta che finisce",
    excerpt: "'Nduvi cacci e un minti resta vacandi.",
    saying: {
      topic: "Lavoro",
      translation: "Dove togli e non rimetti, resta il vuoto.",
      example: "In ogni turno qualcuno prende gli attrezzi dall’armadio e nessuno li riporta.",
    },
    meaning: "Nessuna riserva dura se si continua ad attingervi senza ricostituirla.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 11 contando dall’alto",
    words: ["vacandi"],
  },
  {
    id: "pelle-tesa",
    genre: "Proverbio",
    title: "Quanto si può tirare",
    excerpt: "A pella s'à di tirari però un s'à da guastari.",
    saying: {
      topic: "Lavoro",
      translation: "La pelle va tirata, ma non bisogna rovinarla.",
      example: "Dopo una settimana di straordinari si chiede alla squadra di lavorare anche domenica.",
    },
    meaning: "Nel tendere la pelle bisogna sentire quando fermarsi. Vale anche per le richieste che si fanno agli altri.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 12 contando dall’alto",
    words: ["pella", "tirari", "guastari"],
  },
  {
    id: "spine-scalzo",
    genre: "Proverbio",
    title: "Le spine sotto i piedi",
    excerpt: "Chi simina spini un pò jiri scàuzu.",
    saying: {
      topic: "Relazioni",
      translation: "Chi semina spine non può andare scalzo.",
      example: "Hai voluto una regola rigidissima per tutti e ora avresti bisogno di un’eccezione.",
    },
    meaning: "Chi crea difficoltà agli altri rischia di ritrovarle sulla propria strada.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 18 contando dall’alto",
    words: ["spini"],
  },
  {
    id: "ferro-caldo",
    genre: "Proverbio",
    title: "Il ferro sulla forgia",
    excerpt: "'U fhiarru vò vattutu quandu è càudu.",
    saying: {
      topic: "Lavoro",
      translation: "Il ferro va battuto quando è caldo.",
      example: "I vicini sono finalmente d’accordo sul progetto e proponi di fissare subito la data.",
    },
    meaning: "Il fabbro ha poco tempo per dare forma al metallo. Anche un’occasione favorevole può durare poco.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 23 contando dall’alto",
    words: ["fhiarru", "caudu"],
  },
  {
    id: "tino-pieno",
    genre: "Proverbio",
    title: "Il fondo del tino",
    excerpt: "Spiragna a tina quandu è chjina, ca quandu u culacchjiu pari cchi servi stu spiragnari?",
    saying: {
      topic: "A tavola",
      translation: "Risparmia quando il tino è pieno. Quando si vede il fondo, a che serve risparmiare?",
      example: "Appena fatto l’olio, in famiglia si decide quanto tenerne da parte per l’estate.",
    },
    meaning: "Il momento per dosare le provviste arriva quando sembrano abbondanti.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 28 contando dall’alto",
    words: ["tina", "spiragnari"],
  },
  {
    id: "pesce-anticipo",
    genre: "Proverbio",
    title: "Il pesce già pagato",
    excerpt: "Chi paga prima si mangia llu pisci fhitusu.",
    saying: {
      topic: "A tavola",
      translation: "Chi paga prima si mangia il pesce puzzolente.",
      example: "Al mercato vuoi vedere il contenuto della cassetta prima di saldare il conto.",
    },
    meaning: "Chi ha già pagato tutto ha meno forza per protestare se riceve merce scadente.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 30 contando dall’alto",
    words: ["fhitusu"],
  },
  {
    id: "prezzo-bellezza",
    genre: "Proverbio",
    title: "Il prezzo della bellezza",
    excerpt: "Chi biallu vò pariri, gran duluri ha di sentiri.",
    saying: {
      topic: "Battute",
      translation: "Chi vuole apparire bello deve sopportare un gran dolore.",
      example: "A metà del matrimonio ti togli di nascosto le scarpe nuove.",
    },
    meaning: "Si scherza sui disagi che si accettano pur di fare bella figura.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 32 contando dall’alto",
    words: ["pariri"],
  },
  {
    id: "piatto-ingratitudine",
    genre: "Proverbio",
    title: "Il piatto di ieri",
    excerpt: "'Nto piattu chi prima si ci ha mangiatu un ci ha di sputari.",
    saying: {
      topic: "A tavola",
      translation: "Non si sputa nel piatto in cui si è mangiato.",
      example: "Un ex apprendista deride la bottega dove ha imparato il mestiere.",
    },
    meaning: "Il piatto ricorda il sostegno ricevuto. Disprezzarlo dopo averne approfittato è un segno d’ingratitudine.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 33 contando dall’alto",
    words: ["piattu", "sputari"],
  },
  {
    id: "gobba-propria",
    genre: "Proverbio",
    title: "La propria gobba",
    excerpt: "Ognunu mu si guarda lu jimbu sua.",
    saying: {
      topic: "Relazioni",
      translation: "Ciascuno guardi la propria gobba.",
      example: "A tavola tutti criticano un assente per un’abitudine che hanno anche loro.",
    },
    meaning: "Il detto usa un tratto fisico come immagine dei difetti che è più facile vedere negli altri.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 34 contando dall’alto",
    words: ["jimbu"],
  },
  {
    id: "marinaio-rischio",
    genre: "Proverbio",
    title: "Il marinaio in porto",
    excerpt: "U' marinaru chi 'un arrizica nè perdi nè guadagna.",
    saying: {
      topic: "Lavoro",
      translation: "Il marinaio che non rischia non perde e non guadagna.",
      example: "Una sarta valuta se affittare il primo locale per aprire la sua bottega.",
    },
    meaning: "Restare al riparo evita una perdita ma può anche far rinunciare al guadagno.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 43 contando dall’alto",
    words: ["marinaru", "arrizica"],
  },
  {
    id: "ricambiare",
    genre: "Proverbio",
    title: "Chi ti chiama",
    excerpt: "Ama a chi ti ama e rispundi a chi ti chiama.",
    saying: {
      topic: "Relazioni",
      translation: "Ama chi ti ama e rispondi a chi ti chiama.",
      example: "Una zia telefona sempre per prima e oggi decidi di chiamarla tu.",
    },
    meaning: "Il secondo gesto rende concreto il primo. L’affetto si ricambia anche facendosi trovare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 44 contando dall’alto",
    words: ["rispundi"],
  },
  {
    id: "barba-coda",
    genre: "Proverbio",
    title: "La barba e la coda",
    excerpt: "Un tuccari varva ad omu e nemmenu cuda a cani.",
    saying: {
      topic: "Battute",
      translation: "Non toccare la barba a un uomo e nemmeno la coda a un cane.",
      example: "Un amico insiste con una battuta che ha già messo a disagio chi la riceve.",
    },
    meaning: "La coppia di immagini suggerisce di non provocare qualcuno proprio nel suo punto sensibile.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 51 contando dall’alto",
    words: ["tuccari", "varva", "cuda"],
  },
  {
    id: "gatta-carezze",
    genre: "Proverbio",
    title: "Le carezze alla gatta",
    excerpt: "A gatta cchiù lla lisci e cchiù si auza.",
    saying: {
      topic: "Animali",
      translation: "Più accarezzi la gatta, più si solleva.",
      example: "A ogni favore, il beneficiario torna a chiederne uno più grande.",
    },
    meaning: "Chi si sente assecondato può pretendere sempre di più.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 4 contando dall’alto",
    words: ["gatta", "lisci"],
  },
  {
    id: "porta-aperta",
    genre: "Proverbio",
    title: "La porta aperta",
    excerpt: "Cani e villani dassanu a porta aperta.",
    saying: {
      topic: "Battute",
      translation: "Cani e villani lasciano la porta aperta.",
      example: "Un ragazzo entra di corsa e lascia entrare anche il freddo.",
    },
    meaning: "La rima serve a rimproverare chi entra senza richiudere. Il paragone è volutamente sgarbato.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 7 contando dall’alto",
    words: ["dassanu"],
  },
  {
    id: "comodita-confessore",
    genre: "Proverbio",
    title: "La comodità sprecata",
    excerpt: "Chini ha llu comitu e un si 'ndi servi un trova cùmpissuri mu s'assorvi.",
    saying: {
      topic: "Lavoro",
      translation: "Chi ha una comodità e non se ne serve non trova confessore che lo assolva.",
      example: "Qualcuno porta i sacchi a braccia pur avendo una carriola.",
    },
    meaning: "Rinunciare a un aiuto già disponibile sembra quasi un peccato.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 8 contando dall’alto",
    words: ["cumpissuri"],
  },
  {
    id: "turno-asino",
    genre: "Proverbio",
    title: "A turno sull’asino",
    excerpt: "Na vota ppi d'unu ncavallu allu ciucciu.",
    saying: {
      topic: "Relazioni",
      translation: "Una volta per uno in groppa all’asino.",
      example: "Due fratelli vogliono entrambi il posto accanto al finestrino.",
    },
    meaning: "Un privilegio si può condividere facendo a turno.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 9 contando dall’alto",
    words: ["ciucciu", "vota"],
  },
  {
    id: "pepe-cavoli",
    genre: "Proverbio",
    title: "Il pepe sui cavoli",
    excerpt: "Chi teni pipi assai u minti alli cavuli.",
    saying: {
      topic: "A tavola",
      translation: "Chi ha molto pepe lo mette anche sui cavoli.",
      example: "Un appassionato mette lo stesso condimento in ogni piatto.",
    },
    meaning: "L’abbondanza induce a usare una cosa anche dove se ne potrebbe fare a meno.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 14 contando dall’alto",
    words: ["cavuli"],
  },
  {
    id: "vino-pompiere",
    genre: "Proverbio",
    title: "La pompa e il pompiere",
    excerpt: "Acqua alla pompa e vinu allu pumpiari.",
    saying: {
      topic: "Battute",
      translation: "Acqua alla pompa e vino al pompiere.",
      example: "Finito di annaffiare l’orto, chi ha tenuto il tubo chiede un bicchiere.",
    },
    meaning: "Il gioco di parole rivendica un ristoro per chi ha faticato.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 18 contando dall’alto",
    words: ["pumpiari"],
  },
  {
    id: "conti-mercante",
    genre: "Proverbio",
    title: "I conti del mercante",
    excerpt: "Mircanti e puarcu tandu pari quandu è muartu.",
    saying: {
      topic: "Lavoro",
      translation: "Il mercante e il maiale mostrano il loro valore quando sono morti.",
      example: "Alla chiusura della bottega emergono debiti insospettati.",
    },
    meaning: "Come la resa del maiale, la ricchezza del mercante si conosce solo al bilancio finale.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 23 contando dall’alto",
    words: ["muartu", "mircanti", "tandu"],
  },
  {
    id: "pasta-venerdi",
    genre: "Proverbio",
    title: "L’impasto del venerdì",
    excerpt: "Viàta chilla pasta chi di vènnari s'impasta.",
    saying: {
      topic: "A tavola",
      translation: "Beata quella pasta che si impasta il venerdì.",
      example: "Mentre si prepara il pane, qualcuno ricorda il giorno scelto dalla nonna.",
    },
    meaning: "La benedizione lega un lavoro di casa al ritmo della settimana.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 25 contando dall’alto",
    words: ["vennari"],
  },
  {
    id: "lite-sposi",
    genre: "Proverbio",
    title: "Fra marito e moglie",
    excerpt: "Ammianzu du maritu e d'à muglieri, un si sapi chi si piritau.",
    saying: {
      topic: "Battute",
      translation: "Fra marito e moglie non si sa chi abbia fatto la scorreggia.",
      example: "Due coniugi raccontano versioni opposte di un litigio.",
    },
    meaning: "L’immagine scherzosa mette in guardia dal distribuire colpe nelle faccende di coppia.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 40 contando dall’alto",
    words: ["muglieri", "ammianzu", "piritau"],
  },
  {
    id: "fama-mietitura",
    genre: "Proverbio",
    title: "La fama e la mietitura",
    excerpt: "Auza fhama e va a mètari.",
    saying: {
      topic: "Lavoro",
      translation: "Fatti una reputazione e va’ a mietere.",
      example: "Un artigiano riceve incarichi grazie al nome che si è fatto.",
    },
    meaning: "La fama precede chi cerca lavoro e può pesare più della prova sul campo.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 42 contando dall’alto",
    words: ["fhama", "metari"],
  },
  {
    id: "mondo-frittuli",
    genre: "Proverbio",
    title: "Un mondo di frittole",
    excerpt: "Ajiu ammazzatu u puarcu iu, tuttu u mundu è frìttuli.",
    saying: {
      topic: "A tavola",
      translation: "Ho ammazzato il maiale io e tutto il mondo è pieno di frittole.",
      example: "Dopo una buona annata, un coltivatore dà per scontato che tutti abbiano il granaio pieno.",
    },
    meaning: "Si tende a vedere ovunque la situazione che si vive in casa propria.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 47 contando dall’alto",
    words: ["frittuli"],
  },
  {
    id: "pochi-tavola",
    genre: "Proverbio",
    title: "Meglio in pochi",
    excerpt: "Binidica, binidicamu, cchjiù poci simu e cchjiu megliu jamu.",
    saying: {
      topic: "Battute",
      translation: "Benedici, benediciamo, meno siamo e meglio andiamo.",
      example: "A cena avanza una sola fetta di torta e un ospite si alza.",
    },
    meaning: "La finta benedizione fa sorridere chi ha già calcolato la propria porzione.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 50 contando dall’alto",
    words: ["poci", "jamu"],
  },
  {
    id: "liberta-vincoli",
    genre: "Proverbio",
    title: "Restare liberi",
    excerpt: "Chi libiru po stari un si divi 'ncatturari.",
    saying: {
      topic: "Relazioni",
      translation: "Chi può stare libero non deve farsi imprigionare.",
      example: "Una persona sta per accettare un incarico che le occuperà tutte le domeniche.",
    },
    meaning: "Un impegno preso alla leggera può costare autonomia.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 2 contando dall’alto",
    words: ["libiru"],
  },
  {
    id: "rossore-unico",
    genre: "Proverbio",
    title: "Arrossire una volta",
    excerpt: "E' megliu n'a vota arrussicari e nò ciantu 'ngialiniri.",
    saying: {
      topic: "Relazioni",
      translation: "Meglio arrossire una volta che impallidire cento.",
      example: "Chi non può sostenere una spesa lo dice subito agli amici.",
    },
    meaning: "Un momento di imbarazzo può risparmiare una lunga serie di timori.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 20 contando dall’alto",
    words: ["arrussicari"],
  },
  {
    id: "occhio-fortunato",
    genre: "Proverbio",
    title: "Il vantaggio di un occhio",
    excerpt: "Allu mundu d'ì cicati viàtu chin'à n'uacchiu.",
    saying: {
      topic: "Relazioni",
      translation: "Nel paese dei ciechi, beato chi ha un occhio.",
      example: "Basta conoscere poche parole della lingua locale per fare da interprete a tutti.",
    },
    meaning: "Il valore di una capacità dipende anche dalle risorse del gruppo. La metafora riflette il linguaggio dell’epoca.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 21 contando dall’alto",
    words: ["cicati"],
  },
  {
    id: "compagnia-pulci",
    genre: "Proverbio",
    title: "I ragazzi e le pulci",
    excerpt: "Chi 'cu guagliuni si mbisca 'cu pulici si trova.",
    saying: {
      topic: "Animali",
      translation: "Chi si mescola ai ragazzi si ritrova con le pulci.",
      example: "Lo zio comincia una battaglia di gavettoni e torna a casa fradicio.",
    },
    meaning: "La battuta avverte che si rischia di subire le conseguenze delle burle a cui si partecipa.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 26 contando dall’alto",
    words: ["mbisca", "pulici"],
  },
  {
    id: "ricambio-gesto",
    genre: "Proverbio",
    title: "Rendere la stessa moneta",
    excerpt: "Fa cumu t'à fattu ca un è piccatu.",
    saying: {
      topic: "Relazioni",
      translation: "Fa’ come ti ha fatto, che non è peccato.",
      example: "Dopo tanti inviti rifiutati, anche l’altro decide di restare a casa.",
    },
    meaning: "La formula offre una giustificazione a chi ricambia un torto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 27 contando dall’alto",
    words: ["piccatu"],
  },
  {
    id: "arte-parte",
    genre: "Proverbio",
    title: "Il mestiere e la parte",
    excerpt: "Dùnami arti e nun mi dari parti.",
    saying: {
      topic: "Lavoro",
      translation: "Dammi un mestiere e non darmi una quota.",
      example: "Un apprendista chiede di imparare l’intera lavorazione.",
    },
    meaning: "Un sapere che permette di mantenersi può valere più di un bene ricevuto una volta sola.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 29 contando dall’alto",
    words: ["arti"],
  },
  {
    id: "consiglio-testa",
    genre: "Proverbio",
    title: "Il consiglio della propria testa",
    excerpt: "Tutti i cunsigli lassa e piglia, e nun ti partiri di chillu d'à capu tua.",
    saying: {
      topic: "Relazioni",
      translation: "Vaglia tutti i consigli e non allontanarti da quello della tua testa.",
      example: "Una ragazza sceglie il corso di studi dopo aver sentito tutta la famiglia.",
    },
    meaning: "Vale la pena ascoltare più pareri tenendo per sé la decisione finale.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 31 contando dall’alto",
    words: ["cunsigli"],
  },
  {
    id: "beni-comuni",
    genre: "Proverbio",
    title: "La roba nel vallone",
    excerpt: "A rrobba ncumùni jettala 'nto valluni.",
    saying: {
      topic: "Lavoro",
      translation: "La roba in comune buttala nel vallone.",
      example: "La scala del cortile è rotta da mesi e ciascuno aspetta che intervenga un altro.",
    },
    meaning: "Con amara esagerazione si denuncia l’incuria che nasce quando nessuno si sente responsabile.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 36 contando dall’alto",
    words: ["rrobba", "ncumuni"],
  },
  {
    id: "pane-mantello",
    genre: "Proverbio",
    title: "Il pane e il mantello",
    excerpt: "Pani e mantu grava ssì ma non tantu.",
    saying: {
      topic: "Lavoro",
      translation: "Pane e mantello pesano sì, ma non tanto.",
      example: "Prima della camminata si infila nello zaino anche una giacca.",
    },
    meaning: "Il piccolo peso di una provvista è poca cosa quando arriva il bisogno.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 41 contando dall’alto",
    words: ["mantu"],
  },
  {
    id: "risparmio-fatica",
    genre: "Proverbio",
    title: "Risparmiare le fatiche",
    excerpt: "Stipati i mangiari e nno di fhatigari.",
    saying: {
      topic: "Lavoro",
      translation: "Risparmia sul mangiare e non sul lavorare.",
      example: "Alla vigilia della raccolta si discute se lasciare una parte del campo indietro.",
    },
    meaning: "La massima contadina esalta la parsimonia e l’impegno nel lavoro.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 42 contando dall’alto",
    words: ["mangiari", "fhatigari"],
  },
  {
    id: "cento-lepri",
    genre: "Proverbio",
    title: "Cento lepri",
    excerpt: "Chi ciantu riapuli vo m'acchiappa unu fhuji e n'autru scappa.",
    saying: {
      topic: "Animali",
      translation: "Chi vuole prendere cento lepri ne vede fuggire una e scappare un’altra.",
      example: "Un venditore apre cinque trattative e non ne conclude una.",
    },
    meaning: "Inseguire troppe occasioni insieme può farle perdere tutte.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 48 contando dall’alto",
    words: ["acchiappa"],
  },
  {
    id: "passo-compagno",
    genre: "Proverbio",
    title: "Il passo del compagno",
    excerpt: "Chi va ccu' llu zuappu prima i l'annu zuppìa puru illu.",
    saying: {
      topic: "Relazioni",
      translation: "Chi va con chi zoppica, prima che passi l’anno zoppica anche lui.",
      example: "Anche il più puntuale del gruppo ha cominciato ad arrivare tardi.",
    },
    meaning: "La vecchia metafora del passo descrive quanto facilmente si imitano le abitudini altrui.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 49 contando dall’alto",
    words: ["zuappu", "zuppia"],
  },
  {
    id: "sapere-abbastanza",
    genre: "Proverbio",
    title: "Quanto basta sapere",
    excerpt: "U sapiri un è mai abbastanza.",
    saying: {
      topic: "Lavoro",
      translation: "Il sapere non è mai abbastanza.",
      example: "Il maestro chiede all’apprendista di mostrargli una tecnica nuova.",
    },
    meaning: "Anche chi ha esperienza ha qualcosa da imparare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 1 contando dall’alto",
    words: ["sapiri"],
  },
  {
    id: "vizio-natura",
    genre: "Proverbio",
    title: "Il vizio di natura",
    excerpt: "Vizzu i natura fhinu alla morti dura.",
    saying: {
      topic: "Relazioni",
      translation: "Il vizio di natura dura fino alla morte.",
      example: "Il solito ritardatario promette ancora una volta di essere puntuale.",
    },
    meaning: "Chi parla dubita che un’abitudine radicata possa cambiare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 2 contando dall’alto",
    words: ["morti"],
  },
  {
    id: "parole-vento",
    genre: "Proverbio",
    title: "Parole al vento",
    excerpt: "Chi parra assai caca vvìantu.",
    saying: {
      topic: "Battute",
      translation: "Chi parla molto caga vento.",
      example: "Dopo una lunga riunione manca ancora una decisione.",
    },
    meaning: "L’immagine volutamente grossolana sgonfia le pretese di chi abbonda in parole.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 4 contando dall’alto",
    words: ["parra"],
  },
  {
    id: "serpe-paolo",
    genre: "Proverbio",
    title: "La serpe e san Paolo",
    excerpt: "Quandu vidi a serpa chiami a San Paulu.",
    saying: {
      topic: "Animali",
      translation: "Quando vedi la serpe invochi san Paolo.",
      example: "Un conoscente si fa sentire solo quando è nei guai.",
    },
    meaning: "Ci si ricorda di chiedere protezione solo al comparire del pericolo.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 5 contando dall’alto",
    words: ["serpa"],
  },
  {
    id: "gamba-guancia",
    genre: "Proverbio",
    title: "La gamba e la guancia",
    excerpt: "A gamba cuverna lla ganga.",
    saying: {
      topic: "Lavoro",
      translation: "La gamba governa la guancia.",
      example: "Prima di aprire il banco il venditore è già andato due volte al mercato.",
    },
    meaning: "Per avere di che mangiare bisogna darsi da fare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 8 contando dall’alto",
    words: ["ganga"],
  },
  {
    id: "luna-gennaio",
    genre: "Proverbio",
    title: "La luna di gennaio",
    excerpt: "Si vua linchìri u' cillaru puta e liga alla luna di jinnaru.",
    saying: {
      topic: "Tempo",
      translation: "Se vuoi riempire la cantina, pota e lega alla luna di gennaio.",
      example: "Guardando i filari spogli si ricordano i tempi della potatura.",
    },
    meaning: "Il calendario contadino associa la futura vendemmia alla cura invernale delle viti.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 29 contando dall’alto",
    words: ["luna"],
  },
  {
    id: "buon-pagatore",
    genre: "Proverbio",
    title: "La borsa degli altri",
    excerpt: "U bùanu pagaturi è patruni d'à vurza d'autru.",
    saying: {
      topic: "Relazioni",
      translation: "Il buon pagatore è padrone della borsa altrui.",
      example: "Il bottegaio concede credito a chi ha sempre saldato il conto.",
    },
    meaning: "Chi restituisce puntualmente trova più facilmente qualcuno disposto a prestargli ancora.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 14 contando dall’alto",
    words: ["buanu"],
  },
  {
    id: "bello-piace",
    genre: "Proverbio",
    title: "Il bello e il gusto",
    excerpt: "Un è biallu chillu ch'è biallu, è biallu chillu chi piaci.",
    saying: {
      topic: "Relazioni",
      translation: "Non è bello ciò che è bello, è bello ciò che piace.",
      example: "Due sorelle scelgono per la casa colori opposti.",
    },
    meaning: "Il gusto personale chiude una discussione sulla bellezza.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 19 contando dall’alto",
    words: ["biallu"],
  },
  {
    id: "asino-bucato",
    genre: "Proverbio",
    title: "Il bucato dell’asino",
    excerpt: "A lavari a testa a l'asinu cci piardi u tiampu e lla lissìa.",
    saying: {
      topic: "Animali",
      translation: "A lavare la testa all’asino perdi il tempo e la liscivia.",
      example: "Dopo la terza spiegazione l’interlocutore si rifiuta ancora di ascoltare.",
    },
    meaning: "Il lavoro e il materiale vanno entrambi sprecati quando il destinatario è ostinato.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 20 contando dall’alto",
    words: ["lissia"],
  },
  {
    id: "tavola-vestito",
    genre: "Proverbio",
    title: "A tavola e allo specchio",
    excerpt: "Mangiari a gustu tua e vistiri a gustu d'autri.",
    saying: {
      topic: "A tavola",
      translation: "Mangia a gusto tuo e vestiti a gusto degli altri.",
      example: "Per una cerimonia si lascia nell’armadio la comoda giacca di tutti i giorni.",
    },
    meaning: "Il detto distingue un piacere privato dalle convenzioni del presentarsi in pubblico.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 21 contando dall’alto",
    words: ["mangiari"],
  },
  {
    id: "confidenza-educazione",
    genre: "Proverbio",
    title: "Troppa confidenza",
    excerpt: "A troppu cumpidenza sciurti a mala crianza.",
    saying: {
      topic: "Relazioni",
      translation: "Dalla troppa confidenza viene la maleducazione.",
      example: "Un ospite abituale comincia a frugare nei cassetti di casa.",
    },
    meaning: "La familiarità può far dimenticare il riguardo dovuto agli altri.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 23 contando dall’alto",
    words: ["crianza"],
  },
  {
    id: "succo-pietra",
    genre: "Proverbio",
    title: "Il succo della pietra",
    excerpt: "Si mungi n'à petra, sucu u' ndi nesci.",
    saying: {
      topic: "Lavoro",
      translation: "Se mungi una pietra non ne esce succo.",
      example: "Al sarto chiedono un altro paio di maniche con l’ultimo ritaglio.",
    },
    meaning: "Insistere serve a poco quando manca la risorsa stessa.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 24 contando dall’alto",
    words: ["petra"],
  },
  {
    id: "gatta-salato",
    genre: "Proverbio",
    title: "La gatta e la provvista",
    excerpt: "A gatta chi un pò arrivari allu salatu dici ca fheti.",
    saying: {
      topic: "Animali",
      translation: "La gatta che non arriva al cibo sotto sale dice che puzza.",
      example: "Sfumato l’acquisto, il candidato compratore elenca i difetti della casa.",
    },
    meaning: "Si svaluta ciò che si era desiderato appena diventa irraggiungibile.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 35 contando dall’alto",
    words: ["gatta"],
  },
  {
    id: "fortuna-mare",
    genre: "Proverbio",
    title: "La fortuna in mare",
    excerpt: "Dammi furtuna e jettami a mari.",
    saying: {
      topic: "Relazioni",
      translation: "Dammi fortuna e gettami in mare.",
      example: "Un viaggiatore perde il treno e sul successivo incontra chi gli offrirà lavoro.",
    },
    meaning: "Chi si sente assistito dalla sorte crede di potersela cavare ovunque.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 44 contando dall’alto",
    words: ["mari"],
  },
  {
    id: "peccato-nascosto",
    genre: "Proverbio",
    title: "Mezzo perdono",
    excerpt: "Piccatu ammucciatu è mianzu pirdunatu.",
    saying: {
      topic: "Battute",
      translation: "Peccato nascosto è mezzo perdonato.",
      example: "Sparisce l’ultimo dolce e qualcuno si affretta a pulire le briciole.",
    },
    meaning: "La battuta ironizza su chi misura la gravità di una mancanza dalla sua visibilità.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 52 contando dall’alto",
    words: ["piccatu"],
  },
  {
    id: "fretta-rana",
    genre: "Proverbio",
    title: "La fretta della rana",
    excerpt: "A rana dopu na simana saglìu la toppa, s'arruzzulau e jiestimau alla prescia santa.",
    saying: {
      topic: "Animali",
      translation: "Dopo una settimana la rana salì sul rialzo, rotolò giù e maledisse la gran fretta.",
      example: "Dopo mesi di rinvii, al primo errore si dà la colpa ai tempi stretti.",
    },
    meaning: "Il tempo lunghissimo della salita rende comica la scusa della fretta.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 53 contando dall’alto",
    words: ["rana"],
  },
  {
    id: "mani-amicizia",
    genre: "Proverbio",
    title: "Una mano va, l’altra viene",
    excerpt: "Chi vo amicizza mu teni, na manu mu va e l'autra mu veni.",
    saying: {
      topic: "Relazioni",
      translation: "Chi vuole conservare un’amicizia faccia andare una mano e venire l’altra.",
      example: "Oggi presto il furgone a un amico che ieri mi ha aiutato nel trasloco.",
    },
    meaning: "L’amicizia si alimenta con gesti di aiuto reciproco.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Amicizia, p. 4, detto 1 contando dall’alto",
    words: ["manu"],
  },
  {
    id: "quintale-sale",
    genre: "Proverbio",
    title: "Un quintale di sale",
    excerpt: "Ppi canuscira na persuna ti c'è mangiari nu quintali i sali.",
    saying: {
      topic: "A tavola",
      translation: "Per conoscere una persona devi mangiarci insieme un quintale di sale.",
      example: "Dopo una sola cena qualcuno si dice già sicuro del nuovo socio.",
    },
    meaning: "Il sale consumato poco alla volta misura la lunga consuetudine necessaria per conoscersi.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Amicizia, p. 4, detto 3 contando dall’alto",
    words: ["mangiari"],
  },
  {
    id: "candelora-inverno",
    genre: "Proverbio",
    title: "I giorni della Candelora",
    excerpt: "Alla candilora 'a virnata è fora, o chiovi o un chiovi quaranta juarni c'è ancora.",
    saying: {
      topic: "Tempo",
      translation: "Alla Candelora l’inverno è fuori, ma che piova o no restano ancora quaranta giorni.",
      example: "Al primo sole di febbraio qualcuno vuole già riporre le coperte.",
    },
    meaning: "La seconda metà della rima raffredda l’ottimismo della prima sulle giornate di febbraio.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 25 contando dall’alto",
    words: ["juarnu"],
  },
  {
    id: "amico-canto",
    genre: "Proverbio",
    title: "L’amico e il canto",
    excerpt: "Quandu amicu un ti rispundi a prima vuci, è signu ca u cantari 'un ci piaci.",
    saying: {
      topic: "Relazioni",
      translation: "Se un amico non risponde al primo richiamo, è segno che il canto non gli piace.",
      example: "A un invito a partire insieme l’amico cambia discorso.",
    },
    meaning: "Il silenzio può essere un modo discreto di declinare una proposta.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Amicizia, p. 4, detto 7 contando dall’alto",
    words: ["vuci"],
  },
  {
    id: "visita-affetto",
    genre: "Proverbio",
    title: "La visita a casa",
    excerpt: "Chi mi vò beni 'n casa mi veni.",
    saying: {
      topic: "Relazioni",
      translation: "Chi mi vuole bene viene a casa mia.",
      example: "Una persona anziana preferisce un pomeriggio in compagnia a un regalo.",
    },
    meaning: "La visita è una prova concreta di affetto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Amicizia, p. 4, detto 15 contando dall’alto",
    words: ["beni"],
  },
  {
    id: "giugno-pane",
    genre: "Proverbio",
    title: "La pioggia e il pane",
    excerpt: "L'acqua di giugnu leva llu pani d'ù furnu.",
    saying: {
      topic: "Tempo",
      translation: "La pioggia di giugno toglie il pane dal forno.",
      example: "Le nuvole si addensano sulle spighe pronte per il taglio.",
    },
    meaning: "Il timore di perdere il grano alla mietitura si esprime nell’immagine del forno vuoto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 5 contando dall’alto",
    words: ["pani"],
  },
  {
    id: "neve-santi",
    genre: "Proverbio",
    title: "La neve di Ognissanti",
    excerpt: "A tutti i Santi a nivi ppi lli canti.",
    saying: {
      topic: "Tempo",
      translation: "A Ognissanti la neve agli angoli.",
      example: "Il primo novembre una famiglia riaccende il camino.",
    },
    meaning: "La rima fissa nella memoria l’arrivo dei primi freddi.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 6 contando dall’alto",
    words: ["nivi"],
  },
  {
    id: "pioggia-marina",
    genre: "Proverbio",
    title: "Il tempo dalla marina",
    excerpt: "Quandu chjovi dda marina piglia 'a pignata e và cucina.",
    saying: {
      topic: "Tempo",
      translation: "Quando piove dalla parte del mare prendi la pentola e va’ a cucinare.",
      example: "Dal campo si vede avanzare un fronte scuro sul golfo.",
    },
    meaning: "La provenienza della pioggia suggerisce di rinunciare al lavoro all’aperto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 10 contando dall’alto",
    words: ["chjovi"],
  },
  {
    id: "sonno-maggio",
    genre: "Proverbio",
    title: "Il sonno di maggio",
    excerpt: "Maju d'ù suannu caju.",
    saying: {
      topic: "Tempo",
      translation: "A maggio casco dal sonno.",
      example: "Dopo pranzo si fatica a tenere gli occhi aperti.",
    },
    meaning: "La rima dà voce alla sonnolenza delle prime giornate calde.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 12 contando dall’alto",
    words: ["suannu"],
  },
  {
    id: "saio-maggio",
    genre: "Proverbio",
    title: "Il saio di maggio",
    excerpt: "A maju un mutari saju.",
    saying: {
      topic: "Tempo",
      translation: "A maggio non cambiare saio.",
      example: "La mattina è tiepida ma al tramonto torna il fresco.",
    },
    meaning: "Il consiglio è di aspettare prima di alleggerire il vestiario.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 14 contando dall’alto",
    words: ["mutari"],
  },
  {
    id: "gennaio-massaro",
    genre: "Proverbio",
    title: "Il massaro a gennaio",
    excerpt: "Jinnaru siccu massaru riccu.",
    saying: {
      topic: "Tempo",
      translation: "Gennaio asciutto, massaro ricco.",
      example: "Sul campo asciutto si fanno pronostici per l’annata.",
    },
    meaning: "La tradizione lega un gennaio secco alla speranza di un raccolto abbondante.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 16 contando dall’alto",
    words: ["riccu"],
  },
  {
    id: "agosto-mosto",
    genre: "Proverbio",
    title: "Olio, miele e mosto",
    excerpt: "L'acqua d'agustu ùagliu, meli e mustu.",
    saying: {
      topic: "Tempo",
      translation: "La pioggia d’agosto porta olio, miele e mosto.",
      example: "Dopo settimane di arsura si salutano le prime gocce sulla vigna.",
    },
    meaning: "Tre prodotti riassumono le speranze riposte nella pioggia estiva.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 17 contando dall’alto",
    words: ["mustu"],
  },
  {
    id: "uovo-oggi",
    genre: "Proverbio",
    title: "L’uovo di oggi",
    excerpt: "E' megli oji l'uavu ca dumani lla gallina.",
    saying: {
      topic: "Animali",
      translation: "Meglio oggi l’uovo che domani la gallina.",
      example: "Un lavoratore sceglie un incarico sicuro mentre aspetta una proposta incerta.",
    },
    meaning: "Un piccolo vantaggio certo può essere preferibile a una promessa più generosa.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 33 contando dall’alto",
    words: ["uavu"],
  },
  {
    id: "sordo-cieco",
    genre: "Proverbio",
    title: "Quando si sceglie di ignorare",
    excerpt: "’U veru surdu è chillu c’a ’un bo sintiri; e llu veru cicatu è chillu c’a ’un bo vidiri.",
    saying: {
      topic: "Relazioni",
      translation: "Il vero sordo è chi non vuole sentire e il vero cieco è chi non vuole vedere.",
      example: "Una persona continua a negare l’evidenza anche dopo aver visto i conti.",
    },
    meaning: "Il parallelismo rimprovera chi sceglie di ignorare ciò che gli si mostra.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 1 dall’alto · fotografia nella recensione",
    words: ["vidiri"],
  },
  {
    id: "gatta-fretta",
    genre: "Proverbio",
    title: "La gatta frettolosa",
    excerpt: "’A gatta presciarola fhici lli fhigghj cicati.",
    saying: {
      topic: "Animali",
      translation: "La gatta frettolosa fece i piccoli ciechi.",
      example: "Per consegnare subito, il falegname taglia le assi senza misurarle.",
    },
    meaning: "La fretta può compromettere il risultato fin dall’inizio.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 2 dall’alto · fotografia nella recensione",
    words: ["gatta"],
  },
  {
    id: "soldi-vista",
    genre: "Proverbio",
    title: "La vista e i soldi",
    excerpt: "I sordi fhannu viniri ’a vista alli cicati.",
    saying: {
      topic: "Battute",
      translation: "I soldi fanno tornare la vista ai ciechi.",
      example: "Spunta un compenso e anche il più distratto si offre di aiutare.",
    },
    meaning: "L’iperbole prende di mira chi si accorge di un’occasione soltanto quando intravede un guadagno.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 3 dall’alto · fotografia nella recensione",
    words: ["sordi"],
  },
  {
    id: "male-paura",
    genre: "Proverbio",
    title: "La coscienza tranquilla",
    excerpt: "Mali ’un fari, paura ’unn aviri.",
    saying: {
      topic: "Relazioni",
      translation: "Non fare del male e non avere paura.",
      example: "Prima di un chiarimento, un amico rassicura chi si è comportato lealmente.",
    },
    meaning: "La rima lega la tranquillità di coscienza alla correttezza delle proprie azioni.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 4 dall’alto · fotografia nella recensione",
    words: ["pagura"],
  },
  {
    id: "occhio-cuore",
    genre: "Proverbio",
    title: "L’occhio e il cuore",
    excerpt: "Uacchju non vidi, cori ’un doli.",
    saying: {
      topic: "Relazioni",
      translation: "Occhio non vede, cuore non duole.",
      example: "Per non rimpiangere la vecchia casa si evita di passare davanti al portone.",
    },
    meaning: "Ciò che resta fuori dalla vista può risparmiare un dispiacere.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 6 dall’alto · fotografia nella recensione",
    words: ["cori"],
  },
  {
    id: "lume-uguali",
    genre: "Proverbio",
    title: "Alla luce della lucerna",
    excerpt: "Allu lustru d’a lumera, simu tutti ’i ’na manera.",
    saying: {
      topic: "Relazioni",
      translation: "Alla luce della lucerna siamo tutti uguali.",
      example: "A fine serata tutti, padrone di casa e invitati, si ritrovano a sparecchiare.",
    },
    meaning: "Nel chiarore incerto della lampada le differenze si attenuano. È un invito a ridimensionare le pretese di superiorità.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 9 dall’alto · fotografia nella recensione",
    words: ["lumera"],
  },
  {
    id: "gatto-topi",
    genre: "Proverbio",
    title: "Il ballo dei topi",
    excerpt: "Quandu ’u gattu un c’è, i surici abballanu.",
    saying: {
      topic: "Animali",
      translation: "Quando il gatto non c’è, i topi ballano.",
      example: "L’insegnante esce un momento e in classe comincia il chiasso.",
    },
    meaning: "Chi si sente sorvegliato si prende qualche libertà appena viene meno il controllo.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 10 dall’alto · fotografia nella recensione",
    words: ["surici"],
  },
  {
    id: "soldi-messa",
    genre: "Proverbio",
    title: "Il costo della festa",
    excerpt: "Senza sordi ’un si ndi canta missa.",
    saying: {
      topic: "Lavoro",
      translation: "Senza soldi non si canta messa.",
      example: "Il comitato ha deciso il programma della festa ma deve ancora trovare i fondi.",
    },
    meaning: "La battuta ricorda il costo concreto anche delle iniziative animate dalle migliori intenzioni.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 12 dall’alto · fotografia nella recensione",
    words: ["missa"],
  },
  {
    id: "mani-discrete",
    genre: "Proverbio",
    title: "Una mano discreta",
    excerpt: "’A manu destra unn’ha di sapiri chillu chi fha lla sinistra.",
    saying: {
      topic: "Relazioni",
      translation: "La mano destra non deve sapere quello che fa la sinistra.",
      example: "Chi paga la spesa a una famiglia chiede al negoziante di tacere il suo nome.",
    },
    meaning: "L’immagine delle due mani esorta a fare del bene con discrezione.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 14 dall’alto · fotografia nella recensione",
    words: ["manu"],
  },
  {
    id: "guai-pala",
    genre: "Proverbio",
    title: "Guai a palate",
    excerpt: "Guai ccu lla pala e muarti mai.",
    saying: {
      topic: "Battute",
      translation: "Guai a palate e morti mai.",
      example: "Dopo una grandinata si contano i danni e ci si consola perché nessuno si è ferito.",
    },
    meaning: "Anche in un periodo pieno di disavventure si esprime l’augurio che siano tutti salvi.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 1 dall’alto · fotografia nella recensione",
    words: ["pala"],
  },
  {
    id: "buio-mezzanotte",
    genre: "Proverbio",
    title: "Più buia di mezzanotte",
    excerpt: "Cchju scura d’a menzannotti, ’un po’ arrivari.",
    saying: {
      topic: "Tempo",
      translation: "Più buia della mezzanotte non può arrivare.",
      example: "Dopo una serie di raccolti andati male si trova la forza di seminare ancora.",
    },
    meaning: "L’ora più buia suggerisce che una situazione difficile abbia ormai toccato il fondo.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 2 dall’alto · fotografia nella recensione",
    words: ["menzannotti"],
  },
  {
    id: "mangiare-bere",
    genre: "Proverbio",
    title: "Di che si vive",
    excerpt: "Di mangiari e di viviri si campa.",
    saying: {
      topic: "A tavola",
      translation: "Di mangiare e di bere si vive.",
      example: "Si discute da ore di grandi progetti e qualcuno propone di fermarsi a pranzo.",
    },
    meaning: "La massima riporta l’attenzione sulle necessità quotidiane, a cominciare dalla tavola.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 3 dall’alto · fotografia nella recensione",
    words: ["mangiari"],
  },
  {
    id: "bisogno-pretese",
    genre: "Proverbio",
    title: "Bisogno e pretese",
    excerpt: "’U bisugnusu è prisuntusu.",
    saying: {
      topic: "Relazioni",
      translation: "Chi ha bisogno è presuntuoso.",
      example: "Chi ha chiesto un passaggio pretende di scegliere anche l’itinerario.",
    },
    meaning: "La rima esprime il giudizio severo di chi offre aiuto e si sente imporre condizioni. È uno stereotipo della tradizione.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 6 dall’alto · fotografia nella recensione",
    words: ["prisuntusu"],
  },
  {
    id: "bene-madre",
    genre: "Proverbio",
    title: "Le promesse di affetto",
    excerpt: "Chini dici c’a ti vo beni cchjù da mamma: o ti tradisci o t’inganna!",
    saying: {
      topic: "Relazioni",
      translation: "Chi dice di volerti più bene della mamma o ti tradisce o ti inganna.",
      example: "Una persona appena conosciuta assicura devozione assoluta prima di chiedere un favore.",
    },
    meaning: "L’affetto materno diventa il metro con cui valutare le promesse esagerate.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 8 dall’alto · fotografia nella recensione",
    words: ["mamma"],
  },
  {
    id: "madre-cento",
    genre: "Proverbio",
    title: "Una madre e cento figli",
    excerpt: "’Na mamma guverna ciantu fhigghj, ma ciantu fhigghj ’un guvernanu ’na mamma.",
    saying: {
      topic: "Relazioni",
      translation: "Una madre accudisce cento figli, ma cento figli non accudiscono una madre.",
      example: "Fra tanti fratelli nessuno ha ancora trovato il tempo di accompagnare la mamma.",
    },
    meaning: "Il capovolgimento dei numeri denuncia la solitudine che può vivere un genitore anziano.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 9 dall’alto · fotografia nella recensione",
    words: ["ciantu"],
  },
  {
    id: "tondo-quadrato",
    genre: "Proverbio",
    title: "Tondo e quadrato",
    excerpt: "Chini nesci tundu, ’un po’ muriri quatratu.",
    saying: {
      topic: "Relazioni",
      translation: "Chi nasce tondo non può morire quadrato.",
      example: "Dopo aver promesso di cambiare, il solito distratto perde di nuovo le chiavi.",
    },
    meaning: "Le due figure geometriche esprimono lo scetticismo di chi vede riaffiorare un tratto del carattere.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 10 dall’alto · fotografia nella recensione",
    words: ["muriri"],
  },
  {
    id: "candela-santi",
    genre: "Proverbio",
    title: "Una candela per ciascuno",
    excerpt: "Ad ogni santu divi ’na candila.",
    saying: {
      topic: "Relazioni",
      translation: "A ogni santo devi una candela.",
      example: "Dopo una festa riuscita si ringraziano anche le persone che hanno lavorato dietro le quinte.",
    },
    meaning: "La candela votiva ricorda che ciascuno di quelli che hanno dato una mano merita riconoscenza.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 13 dall’alto · fotografia nella recensione",
    words: ["candila"],
  },
];
