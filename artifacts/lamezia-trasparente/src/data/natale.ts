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

/** Data dell’ultimo controllo editoriale delle fonti. */
export const checked = "2026-12-23";

export const giorni: Giorno[] = [
  {
    id: "immacolata",
    when: "8 dicembre",
    title: "Si prepara il presepe",
    text: "A Nicastro, a Sambiase e a Sant’Eufemia l’Immacolata era il giorno del presepe e degli addobbi. Ci si alzava di buon mattino per la prima messa. In alcune case, alla vigilia, si preparano ancora le grispelle.",
    image: "presepe",
    alt: "Un presepe nella grotta, con la stella sul tetto",
    sources: [immacolata],
    links: [voce("grispelli", "grispèlli")],
  },
  {
    id: "lucia",
    when: "13 dicembre",
    title: "Le porte aperte di Santa Lucia",
    text: "A Nicastro il rione di Santa Lucia faceva festa per tutto il giorno. C’erano le bancarelle, i giochi dei bambini, le candele. Le case restavano aperte e si offriva quello che c’era. Poi la statua usciva in processione, portata a spalla. Nel 2018 questa festa era già il ricordo di vent’anni prima.",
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
    title: "La novena del mattino",
    text: "Nove giorni di preghiera prima del Natale. A Sambiase c’era chi si fermava all’imbocco della vinella per svegliare l’organista, con un fischio e un «risbigghjiati». Nei versi di Salvatore Borelli si va in chiesa infagottati per il freddo, e il passo degli zoccoli sembra una musica.",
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
    text: "Una cena ricca fatta di cose povere. Si comincia con le grispelle, poi la pasta con le sarde, il baccalà, il capitone, i broccoli e i cavolfiori ripassati in padella. Si chiude con la frutta secca, le crocette e la pignolata. Il numero nove viene dal racconto raccolto da LameziaTerme.it.",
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
    text: "Dopo il pesce della Vigilia torna la carne di maiale. Il piatto della festa è la pasta al forno, ripiena di uova, soppressata, provola e carne tritata. A fine pranzo restano in tavola le arance, i mandarini e i dolci.",
    image: "chjina",
    alt: "Una teglia di pasta al forno con una porzione sollevata",
    sources: [tavole],
    links: [voce("natali", "natàli")],
  },
  {
    id: "stefano",
    when: "26 dicembre",
    title: "Betlemme nei vicoli di Sambiase",
    text: "La sera di Santo Stefano il centro storico diventa un presepe vivente, tra i pastori e le botteghe dei vecchi mestieri. Lo allestiscono i volontari della parrocchia. Per l’edizione 2026-2027 è annunciato il ritorno della pacchiana, il costume tradizionale delle donne.",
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
    text: "A Natale e a Capodanno si accendevano i falò agli incroci delle strade, e tra vicini si faceva a gara per la legna. Nei paesi dell’entroterra l’usanza resiste. A Lamezia è tornata con la Focara di Natale davanti alla chiesa del Redentore, che nel 2023 annunciava la quarta edizione.",
    image: "focara",
    alt: "La gente intorno a un grande falò accanto a una chiesa",
    sources: [
      {
        label: "Lamezia Oggi, 31 dicembre 2015",
        url: "https://www.lameziaoggi.it/regione/2015/12/31/capodanno-in-calabria-tra-strina-e-falo/",
      },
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
    text: "La sera prima si friggono le ultime grispelle. Poi i Magi entrano nel presepe vivente di Sambiase e la strina si canta per l’ultima volta.",
    image: "magi",
    alt: "I tre Re Magi sui cammelli seguono la stella",
    sources: [
      immacolata,
      {
        label: "il Lametino, il presepe vivente del 2018",
        url: "https://www.lametino.it/ultimora/lamezia-torna-la-magia-del-presepe-vivente-nel-centro-storico-di-sambiase.html",
      },
      strina,
    ],
    links: [evento("adoremus-6", "Orari e luogo")],
  },
];

export const piatti: Piatto[] = [
  {
    id: "grispelle",
    title: "Grispelli",
    italian: "grispelle",
    text: "Frittelle salate, con le alici o la sarda, oppure dolci e coperte di zucchero. Aprono la cena della Vigilia.",
    image: "grispelle",
    alt: "Un piatto di grispelle, alcune con la sarda e altre con lo zucchero",
    sources: [pietanze, tavole],
    links: [voce("grispelli", "grispèlli")],
  },
  {
    id: "crocette",
    title: "Crucetti",
    italian: "crocette di fichi",
    text: "Quattro fichi secchi messi a croce, con noci o mandorle e scorza di mandarino. Passano in forno, poi nello zucchero e nella cannella.",
    image: "crocette",
    alt: "Tre crocette di fichi secchi su una teglia",
    sources: [dolci, tavole],
    links: [voce("crucetti", "crucètti")],
  },
  {
    id: "pignolata",
    title: "Pignulata",
    italian: "pignolata",
    text: "Palline di pasta fritte, tenute insieme dal miele e colorate con i diavolini. A tagliare la pasta aiutavano i bambini.",
    image: "pignolata",
    alt: "Una piramide di pignolata con il miele e i confettini",
    sources: [dolci, tavole],
    links: [voce("pignulata", "pignulata")],
  },
  {
    id: "turdilli",
    title: "Turdilli",
    italian: "dolci al vino",
    text: "Farina, vino rosso e olio. I pezzetti si rigano sulla forchetta, si friggono e si ripassano nel vino cotto.",
    image: "turdilli",
    alt: "Una ciotola di turdilli rigati, con il vino cotto",
    sources: [dolci],
  },
  {
    id: "turduni",
    title: "Turduni",
    italian: "castagne a collana",
    text: "Castagne secche ammorbidite nell’acqua, affumicate e legate con un filo.",
    image: "turduni",
    alt: "Collane di castagne appese a una trave",
    sources: [tavole],
  },
  {
    id: "torrone",
    title: "Turruni",
    italian: "torrone",
    text: "Mandorle con lo zucchero o con il miele. C’è chi lo chiama torrone di ferro.",
    image: "torrone",
    alt: "Pezzi di torrone alle mandorle su un tagliere",
    sources: [tavole, dolci],
  },
];

export const canti: Canto[] = [
  {
    id: "strina",
    title: "La strina",
    text: "Dalla Vigilia all’Epifania un gruppo di sonaturi e cantaturi andava di casa in casa. Davanti alla porta si chiedeva al capofamiglia di aprire, poi si cantava l’augurio per tutti. In cambio c’erano formaggio, vino, uova e salumi, da portare via nelle viartule. A chi non apriva toccava una strofa di sdegno. Il tempo lo batteva il murtali, il mortaio del sale.",
    image: "strina",
    alt: "Quattro suonatori cantano davanti a una porta che si apre",
    sources: [strina],
    links: [voce("strina-canto", "strina")],
  },
  {
    id: "zampogna",
    title: "La zampogna",
    text: "Accompagna le novene, i presepi e anche la strina. Per il presepe vivente di Sambiase del 2023 erano attesi due zampognari di Davoli, di famiglie che se la tramandano da generazioni.",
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
  text: "Alcuni canti di Natale che si sentono nelle chiese della città sono attribuiti a Francesco Fiorentino, il filosofo nato a Sambiase nel 1834. Li scrisse da ragazzo, per la famiglia. C’è quello per la novena, quello per l’Epifania e una ninna nanna a Gesù Bambino.",
  source: {
    label: "Gianna Maione, italiani.it, 24 dicembre 2018",
    url: "https://www.italiani.it/francesco-fiorentino-filosofo-canti-natalizi/",
  } satisfies Fonte,
  poem: poesia("ninna-bambiniallu", "Ninna allu Bambiniallu"),
};
