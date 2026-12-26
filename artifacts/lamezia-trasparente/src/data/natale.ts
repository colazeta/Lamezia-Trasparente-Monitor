export type Fonte = { label: string; url: string };
export type Rimando = { label: string; href: string };

type Scheda = {
  id: string;
  title: string;
  text: string;
  image: string;
  alt: string;
  sources: Fonte[];
  links?: Rimando[];
};
export type Giorno = Scheda & { when: string };
export type Piatto = Scheda & { italian: string };
export type Canto = Scheda;

// Le voci del Vocabolario e le poesie restano nelle rispettive raccolte.
const voce = (id: string, lemma: string): Rimando => ({
  label: "«" + lemma + "» nel Vocabolario",
  href: "/vocabolario/?voce=" + id,
});
const poesia = (id: string, title: string): Rimando => ({
  label: "Leggi «" + title + "»",
  href: "/poesie/?testo=" + id,
});
const evento = (id: string, label: string): Rimando => ({
  label,
  href: "/vivere-lamezia/?evento=" + id,
});

const immacolata: Fonte = {
  label: "Francesco Ielà, il Lametino, 8 dicembre 2025",
  url: "https://www.lametino.it/ultimora/l-immacolata-a-lamezia-alle-origini-della-festa-religiosa-che-apre-i-riti-del-natale.html",
};
const tavole: Fonte = {
  label: "Francesco Ielà, il Lametino, 24 dicembre 2018",
  url: "https://www.lametino.it/cultura/il-natale-tra-arte-e-tradizione-sulle-tavole-dei-lametini.html",
};
const pietanze: Fonte = {
  label: "LameziaTerme.it, 24 dicembre 2018",
  url: "https://www.lameziaterme.it/vigilia-di-natale-quando-il-cenone-era-fatto-da-nove-pietanze/",
};
const dolci: Fonte = {
  label: "Gianna Maione, italiani.it, 26 dicembre 2018",
  url: "https://www.italiani.it/dolci-che-troviamo-a-natale-sulle-tavole-dei-lametini/",
};
const strina: Fonte = {
  label: "Martina Falvo, italiani.it, 28 dicembre 2018",
  url: "https://www.italiani.it/la-strina-calabrese-canti-e-tavolate/",
};

const auguri: Fonte = {
  label: "Lamezia Oggi, 31 dicembre 2015",
  url: "https://www.lameziaoggi.it/regione/2015/12/31/capodanno-in-calabria-tra-strina-e-falo/",
};
const fiorentino: Fonte = {
  label: "Gianna Maione, italiani.it, 24 dicembre 2018",
  url: "https://www.italiani.it/francesco-fiorentino-filosofo-canti-natalizi/",
};

/** Data dell’ultimo controllo editoriale delle fonti. */
export const checked = "2026-12-23";

export const giorni: Giorno[] = [
  {
    id: "immacolata",
    when: "8 dicembre",
    title: "Si prepara il presepe",
    text: "Per Nicastro, Sambiase e Sant’Eufemia il Natale cominciava qui. Grandi e bambini si alzavano presto per la prima messa, e in casa si montavano il presepe e gli addobbi. In alcune cucine, alla vigilia della festa, si friggono ancora le grispelle.",
    image: "presepe",
    alt: "Un presepe nella grotta, con la stella sul tetto",
    sources: [immacolata],
    links: [voce("grispelli", "grispèlli")],
  },
  {
    id: "lucia",
    when: "13 dicembre",
    title: "Le porte aperte di Santa Lucia",
    text: "Il rione di Nicastro che porta il suo nome aspettava la santa come si aspetta il Natale. Fuori le bancarelle e i giochi, dentro le grispelle, e la porta aperta a chi passava. Poi la statua faceva il giro delle strade, portata a spalla. Chi lo raccontava nel 2018 parlava di vent’anni prima. La statua, in legno, è di un maestro napoletano del Settecento.",
    image: "lucia",
    alt: "Sei candele accese su una tovaglia ricamata",
    sources: [
      {
        label: "Anna Colistra, italiani.it, 13 dicembre 2018",
        url: "https://www.italiani.it/santa-lucia-una-festa-antica-molto-sentita-nel-centro-storico-di-lamezia/",
      },
    ],
    links: [
      {
        label: "Nel Calendario civico",
        href: "/calendario-civico/?giorno=12-13&storia=santa-lucia",
      },
    ],
  },
  {
    id: "novena",
    when: "Dal 16 dicembre",
    title: "La sveglia della novena",
    text: "A Sambiase, quando era ancora buio, dall’imbocco della vinella arrivava un fischio. «Risbigghjiati!» Serviva a svegliare Franciscuzzo Mantello, l’organista, e a fischiare era l’uomo che in chiesa azionava i mantici. All’organo le ninne di Natale si alternavano a zampognare improvvisate, ogni volta diverse. Lo ricorda Francesco Gaspare La Scala, che da ragazzino ci andava con la madre.",
    image: "novena",
    alt: "La gente davanti alla chiesa illuminata, sotto la neve",
    sources: [
      {
        label: "Francesco Gaspare La Scala, Sambiase.com",
        url: "https://www.sambiase.com/index.php?Itemid=28&catid=71&id=255:franciscuzzo-mantello-l-organista-dal-tocco-ineffabile&option=com_content&view=article",
      },
    ],
    links: [
      voce("nuvena", "nuvèna"),
      poesia("natale-borelli", "Quandu vinia Natali"),
    ],
  },
  {
    id: "vigilia",
    when: "24 dicembre",
    title: "Nove pietanze di magro",
    text: "Un racconto lametino ne conta nove, e le grispelle arrivano per prime. Dopo vengono la pasta con le sarde, il baccalà, il capitone, i broccoli e i cavolfiori ripassati in padella. Pesce che costava poco e verdure, eppure per molte famiglie quella tavola era un sacrificio. Si finiva con la frutta secca, la pignolata e i liquori fatti in casa.",
    image: "vigilia",
    alt: "Un piatto di pasta con le sarde e la mollica",
    sources: [pietanze, tavole],
    links: [
      voce("vijilia", "vijilia"),
      poesia("vigilia", "A Vijilia i Natali"),
    ],
  },
  {
    id: "natale",
    when: "25 dicembre",
    title: "Il pranzo della pasta chjina",
    text: "Finita la cena di pesce, torna il maiale. Pasta chjina vuol dire pasta ripiena, e nella teglia ci vanno uova, soppressata, provola e carne tritata. A fine pranzo le arance e i mandarini profumano la tavola, vicino al torrone e alla pignolata.",
    image: "chjina",
    alt: "Una teglia di pasta al forno con una porzione sollevata",
    sources: [tavole],
    links: [voce("natali", "natàli")],
  },
  {
    id: "stefano",
    when: "26 dicembre",
    title: "Betlemme nei vicoli di Sambiase",
    text: "A Santo Stefano e all’Epifania il centro storico diventa un presepe vivente. Si cammina tra i pastori e le botteghe dei vecchi mestieri, fino alle comari e alle filatrici. L’edizione 2026-2027 riporta la pacchiana, il costume tradizionale di Sambiase. A preparare tutto sono i volontari della parrocchia.",
    image: "pacchiane",
    alt: "Due donne in costume tradizionale, con lo scialle e la gonna rossa",
    sources: [
      {
        label: "il Lametino, 14 dicembre 2026",
        url: "https://www.lametino.it/eventi/lamezia-torna-il-presepe-vivente-nel-centro-storico-di-sambiase-protagonista-il-tradizionale-costume-della-pacchiana.html",
      },
    ],
    links: [evento("adoremus-26", "Orari e luogo")],
  },
  {
    id: "capodanno",
    when: "31 dicembre",
    title: "La notte della fhocara",
    text: "A Natale e a Capodanno si accendeva un fuoco a ogni incrocio, e ci si restava intorno fino a tardi, con qualsiasi freddo. I vicini facevano a gara a chi portava più legna. Nei paesi dell’entroterra l’usanza resiste. In città c’è stata la Focara di Natale, sul piazzale della chiesa del Redentore. La quarta edizione era in programma il 30 dicembre 2023.",
    image: "focara",
    alt: "La gente intorno a un grande falò accanto a una chiesa",
    sources: [
      auguri,
      {
        label: "il Lametino, 28 dicembre 2023",
        url: "https://www.lametino.it/ultimora/in-calabria-rivive-la-tradizione-del-presepe-vivente-i-piccoli-borghi-si-vestono-di-magia.html",
      },
    ],
    links: [voce("capadannu", "capadànnu")],
  },
  {
    id: "epifania",
    when: "6 gennaio",
    title: "Arrivano i Magi",
    text: "La sera prima si friggono le ultime grispelle. Il 6 i Magi entrano nel presepe vivente di Sambiase, e con loro finisce anche il tempo della strina. Per questo giorno Francesco Fiorentino, filosofo sambiasino, avrebbe scritto un canto sull’omaggio dei Magi.",
    image: "magi",
    alt: "I tre Re Magi sui cammelli seguono la stella",
    sources: [
      immacolata,
      {
        label: "il Lametino, il presepe vivente del 2018",
        url: "https://www.lametino.it/ultimora/lamezia-torna-la-magia-del-presepe-vivente-nel-centro-storico-di-sambiase.html",
      },
      strina,
      fiorentino,
    ],
    links: [evento("adoremus-6", "Orari e luogo")],
  },
];

export const piatti: Piatto[] = [
  {
    id: "grispelle",
    title: "Grispelli",
    italian: "grispelle",
    text: "I giornali lametini le chiamano regine della tavola. Salate con le alici o la sarda, dolci sotto lo zucchero, aprono la cena della Vigilia. Qualcuno le frigge anche prima dell’Immacolata e dell’Epifania.",
    image: "grispelle",
    alt: "Un piatto di grispelle, alcune con la sarda e altre con lo zucchero",
    sources: [pietanze, tavole],
    links: [voce("grispelli", "grispèlli")],
  },
  {
    id: "crocette",
    title: "Crucetti",
    italian: "crocette di fichi",
    text: "I fichi si seccano d’estate, al sole, sui graticci di canna. A Natale se ne incrociano quattro, con noci o mandorle e scorza di mandarino, e si infornano. Lo zucchero e la cannella si mettono quando sono ancora calde.",
    image: "crocette",
    alt: "Tre crocette di fichi secchi su una teglia",
    sources: [dolci, tavole],
    links: [voce("crucetti", "crucètti")],
  },
  {
    id: "pignolata",
    title: "Pignulata",
    italian: "pignolata",
    text: "Palline di pasta fritta tenute insieme dal miele, con i confettini colorati sopra. La farina si prende a occhio. Fare i rotolini di pasta era il divertimento dei bambini.",
    image: "pignolata",
    alt: "Una piramide di pignolata con il miele e i confettini",
    sources: [dolci, tavole],
    links: [voce("pignulata", "pignulata")],
  },
  {
    id: "turdilli",
    title: "Turdilli",
    italian: "dolci al vino",
    text: "Farina, vino rosso, sale e un filo d’olio, cioè quello che in casa c’era sempre. I pezzetti si rigano sulla forchetta, si friggono e si ripassano nel vino cotto. A Sambiase lo si preparava durante la vendemmia.",
    image: "turdilli",
    alt: "Una ciotola di turdilli rigati, con il vino cotto",
    sources: [dolci],
  },
  {
    id: "pastilli",
    title: "Pastilli",
    italian: "castagne secche e sbucciate",
    text: "Nella poesia di Antonella Muraca i pastilli arrivano in tavola la sera della Vigilia, insieme ai cachi maturi.",
    image: "pastilli",
    alt: "Una ciotola di castagne secche con un kaki maturo sullo sfondo",
    sources: [
      {
        label: "Antonella Muraca, LameziaTerme.it, 24 dicembre 2020",
        url: "https://www.lameziaterme.it/a-vijilia-i-natali/",
      },
      {
        label: "Michele De Luca, Tropea e Dintorni.it, dicembre 2012, p. 11",
        url: "https://www.tropeaedintorni.it/FotoVarie/2012_12.pdf#page=11",
      },
    ],
    links: [voce("pastilli", "pastìlli"), poesia("vigilia", "A Vijilia i Natali")],
  },
  {
    id: "turduni",
    title: "Turduni",
    italian: "castagne a collana",
    text: "Castagne secche che diventano collane. Si ammorbidiscono nell’acqua, si affumicano e si legano con un filo.",
    image: "turduni",
    alt: "Collane di castagne appese a una trave",
    sources: [tavole],
  },
  {
    id: "torrone",
    title: "Turruni",
    italian: "torrone",
    text: "Mandorle tostate, ripassate nel miele o nello zucchero. Lo chiamano torrone di ferro.",
    image: "torrone",
    alt: "Pezzi di torrone alle mandorle su un tagliere",
    sources: [tavole, dolci],
  },
];

export const canti: Canto[] = [
  {
    id: "strina",
    title: "La strina",
    text: "«Fhàmmi la strina chi mi soli fhara», cioè fammi il regalo che mi fai di solito. Si cantava davanti alla porta, perché il capofamiglia aprisse. Se apriva, l’augurio era per tutta la casa, e i cantori ripartivano con formaggio, vino, uova e salumi nelle viartule, le loro sacche. Se restava chiuso, partiva una strofa di sdegno. Il tempo lo battevano i murtali, i mortai del sale, e per strada molti si univano al corteo.",
    image: "strina",
    alt: "Quattro suonatori cantano davanti a una porta che si apre",
    sources: [strina, auguri],
    links: [voce("strina-canto", "strina")],
  },
  {
    id: "zampogna",
    title: "La zampogna",
    text: "Accompagna le novene, i presepi e anche la strina. Nel 2023, per aprire il presepe vivente di Sambiase, erano attesi due zampognari di Davoli, di famiglie che suonano da generazioni. Il programma si chiudeva con «Tu scendi dalle stelle», da cantare tutti insieme.",
    image: "zampognari",
    alt: "Due suonatori di zampogna e ciaramella",
    sources: [
      {
        label: "il Lametino, 23 dicembre 2023",
        url: "https://www.lametino.it/ultimora/lamezia-il-canto-degli-zampognari-per-l-apertura-del-presepe-vivente-a-sambiase-il-26-dicembre.html",
      },
      strina,
    ],
    links: [voce("zampogni", "zampògni")],
  },
];

export const pastorali = {
  title: "Le pastorali del filosofo",
  text: "Alcuni canti che a Natale si sentono nelle chiese della città sono attribuiti a Francesco Fiorentino, il filosofo nato a Sambiase nel 1834. Li avrebbe scritti da ragazzo per la famiglia, da cantare in casa al pianoforte o alla spinetta. C’è quello per la novena, quello per l’Epifania e una ninna a Gesù Bambino. Nell’articolo citato c’è la foto di due testi.",
  source: fiorentino,
};

/**
 * Testo originale scritto con IA per questa pagina, in endecasillabi.
 * Non è un canto della tradizione e la pagina lo dichiara.
 */
export const versi = {
  title: "La strina dei tre portoni",
  intro:
    "Nicastro, Sambiase e Sant’Eufemia bussano insieme, come facevano i cantori della strina.",
  notice:
    "Versi nuovi, scritti con IA per questa pagina. Non è un canto della tradizione.",
  image: "portoni",
  alt: "Tre portoni su una strada innevata. Quello al centro è socchiuso e lascia uscire la luce.",
  stanzas: [
    [
      "Apri la porta, siamo tre paesi,",
      "veniamo a piedi, col fiato che gela.",
      "Abbiamo i nasi rossi, i lumi accesi",
      "e per cantare basta una candela.",
    ],
    [
      "Nicastro scende piano dal castello,",
      "Sambiase porta in braccio il vino cotto,",
      "Sant’Eufemia, col sale sul cappello,",
      "aspetta un treno e prende ogni fagotto.",
    ],
    [
      "Dentro si sente friggere. Grispelle!",
      "L’odore arriva prima del saluto.",
      "La pignolata è un mucchietto di stelle",
      "e il gatto, sotto il tavolo, sta muto.",
    ],
    [
      "Metti una sedia in più, che non si sa",
      "chi bussa tardi, chi è rimasto solo.",
      "Stanotte una vinella è la città",
      "e la fhocara le fa da lenzuolo.",
    ],
    [
      "E se non apri, attento, la cantiamo",
      "la strofa brutta, quella dei tirchioni.",
      "Ma tu già ridi, e noi già ti sentiamo",
      "aprire, uno per uno, i tre portoni.",
    ],
    [
      "Buon Natale a chi parte e a chi ritorna,",
      "a chi la strina non l’ha mai sentita.",
      "La notte è lunga, e intanto che raggiorna",
      "si canta ancora, in cima alla salita.",
    ],
  ],
  words: [
    { label: "strina", href: "/vocabolario/?voce=strina-canto" },
    { label: "vinella", href: "/vocabolario/?voce=vinella" },
    { label: "grispèlli", href: "/vocabolario/?voce=grispelli" },
    { label: "pignulata", href: "/vocabolario/?voce=pignulata" },
  ],
};

/** Poesie già pubblicate nella raccolta del sito, nell’ordine di lettura. */
export const poeti = ["natale-borelli", "vigilia", "ninna-bambiniallu"];
