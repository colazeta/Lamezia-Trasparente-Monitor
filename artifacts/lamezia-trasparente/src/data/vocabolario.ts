// One entry per sense. The exact spelling and geographical scope belong to the citation.
export const checked = "2026-12-19";
export const localities = {
  nicastro: { name: "Nicastro", atlas: "quartiere:nicastro" },
  sambiase: { name: "Sambiase", atlas: "quartiere:sambiase" },
  eufemia: { name: "Sant’Eufemia", atlas: "loc:07916010011" },
};
export type Locality = keyof typeof localities;
export type Area = Locality | "lametino";

const newspaper = "https://www.lameziaterme.it/";
export const sources = {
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
    publication: "Recensione con due proverbi della raccolta",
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
};

type Source = keyof typeof sources;
export type Reference = { source: Source; locator: string; page?: number };
export type Form = Reference & {
  spelling: string;
  // Disambiguate works reproduced in the same source.
  readingId?: string;
  area: Area;
  kind: "Testimonianza" | "Testo" | "Repertorio" | "Da verificare";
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
        genre:
          | "Poesia"
          | "Filastrocca"
          | "Proverbio"
          | "Detto"
          | "Canto popolare"
          | "Canto d’autore"
          | "Racconto"
          | "Memoria";
        area: Area;
        excerpt?: string;
        words: string[];
      }
    | {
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
    italian: "focacce pasquali ripiene",
    definition:
      "Nella poesia una donna ricorda quelle preparate dalla madre. La descrizione delle tradizioni pasquali del Lametino cita un ripieno di ricotta, salsiccia e formaggio.",
    forms: [
      attested("fragùne", "sambiase", "riti", "Borelli, lamento della donna"),
      attested(
        "Fraguni",
        "lametino",
        "pasqua",
        "Cibi di Pasqua",
        "Altra forma al plurale",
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
      attested("pignata", "lametino", "pigna", "Proverbio del cucchiaio"),
      listed("pignata", "spagnola"),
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
    ],
  },
  {
    id: "suli",
    lemma: "suli",
    category: "nome maschile",
    italian: "sole",
    definition:
      "Nella cantilena è ancora in cielo quando comincia a piovere. Fa rima con la parola che indica i fiori.",
    forms: [attested("suli", "lametino", "rime", "Terza filastrocca")],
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
];

export const readings: Reading[] = [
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
    words: ["vindigna", "rappu", "ciucciu", "vozza", "jiascariallu", "vinu"],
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
    words: ["tiagnu", "cori", "ti-ndi-ricuardi", "uacchji", "ricuardi"],
  },
  {
    id: "detto-costa",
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
];
