export type Worker = {
  id: string;
  /** Il nome di chi lavorava. Se non ce l’ha lasciato nessuno, il mestiere. */
  name: string;
  trade: string;
  text: string;
  /** Fotografia vera, solo se riguarda il lavoro o il luogo raccontato. */
  photo?: string;
  link?: { label: string; href: string };
  source: { label: string; url: string };
};

const botteghe = {
  label: "Giulia De Sensi, il Lametino, 24 dicembre 2022",
  url: "https://www.lametino.it/ultimora/lamezia-viaggio-fra-le-botteghe-artigiane-e-gli-antichi-mestieri-storia-e-memoria-della-citta.html",
};
const edilizia = {
  label: "Natale Proto e Francesco Cicione, Sambiase.com",
  url: "https://www.sambiase.com/index.php?Itemid=16&catid=75&id=188%3Al-edilizia-di-tradizione-rurale-nella-conformazione-delle-aree-urbane-lametine&option=com_content&view=article",
};

// Persone raccontate dalla stampa locale, da studiosi e da chi le ha conosciute.
// Riassunti nostri. Regole di scelta in docs/memorie.md.
export const workers: Worker[] = [
  {
    id: "mercato-1943",
    name: "Le donne del mercato",
    trade: "Venditrici, 1943",
    text: "È il 22 settembre 1943. Vendono fichi d’India da una cesta e da una cassa, in mezzo alla strada. Gli inglesi sono sbarcati in Calabria da meno di tre settimane. La didascalia parla delle infermiere militari in piedi davanti a loro. Di chi vende nessuno ha scritto il nome.",
    photo: "infermiere",
    link: { label: "Il 22 settembre nel Calendario", href: "/calendario-civico/?giorno=09-22&storia=fichi-india" },
    source: {
      label: "Imperial War Museums, TR 1401, su Wikimedia Commons",
      url: "https://commons.wikimedia.org/wiki/File:British_Army_Nursing_Sisters_in_Italy,_22_September_1943_TR1401.jpg",
    },
  },
  {
    id: "la-gamba",
    name: "Giuseppe La Gamba",
    trade: "Portabagagli alla stazione",
    text: "Tutti lo chiamavano ’U zzu Peppi. Per cinquant’anni portò le valigie dai binari all’uscita. Sul cappello c’era scritto il suo mestiere. Negli ultimi tempi aspettava a lungo un cliente: con i trolley, spiegava, ognuno si portava il bagaglio da solo.",
    photo: "station",
    link: { label: "La traccia della stazione", href: "/tracce/#portabagagli" },
    source: {
      label: "Ettore Benforte, il Lametino, 5 maggio 2022",
      url: "https://www.lametino.it/ultimora/il-ricordo-di-giuseppe-la-gamba-l-ultimo-portabagagli-della-stazione-di-lamezia.html",
    },
  },
  {
    id: "vendemmiatori",
    name: "I vendemmiatori",
    trade: "Braccianti a giornata",
    text: "A settembre arrivavano in treno e aspettavano l’ingaggio sui gradini del monumento a Francesco Fiorentino. Qualcuno ci passava la notte. Sul corso il Comune spargeva ghiaia, perché le bestie cariche d’uva non scivolassero. Finito il lavoro si ballava in piazza con l’organetto, poi si riprendeva il treno.",
    photo: "sambiase",
    link: { label: "Le parole della vendemmia", href: "/vocabolario/?testo=piazza-vendemmia" },
    source: {
      label: "Enrico Borrello, Sambiase, ed. 1988, pp. 382–384",
      url: "https://www.sambiase.com/index.php?Itemid=16&catid=75&id=154:la-vendemmia-a-sambiase&option=com_content&view=article",
    },
  },
  {
    id: "mastro-natale",
    name: "Mastro Natale",
    trade: "Muratore",
    text: "Nel 2014 il genero, Fabio Aiello, trovò nel bosco i resti di un mulino ad acqua. Mastro Natale lo aiutò a rimetterlo in piedi. Quasi settemila ore di lavoro a mano, con la carriola su e giù per la mulattiera. Adesso le macine lavorano trenta chili all’ora.",
    photo: "veduta",
    link: { label: "Le fate del Canne", href: "/leggende/?storia=canne" },
    source: {
      label: "Letizia Palmisano, EconomiaCircolare.com, 6 aprile 2026",
      url: "https://economiacircolare.com/antico-mulino-delle-fate-calabria/",
    },
  },
  {
    id: "pignatari",
    name: "Giampà, Fusto e Catanzaro",
    trade: "Pignatari",
    text: "Sono le ultime tre famiglie che hanno lavorato l’argilla in città, fino agli anni Ottanta. Facevano pignate per cuocere accanto al fuoco e vozze per tenere fresca l’acqua. In piazza Sacchi si vendevano per terra. Lo chiamavano ’u mercatu di vozzi.",
    link: { label: "Vozza, nel Vocabolario", href: "/vocabolario/?voce=vozza" },
    source: {
      label: "Felicia Villella, LameziaTerme.it, 29 agosto 2021",
      url: "https://www.lameziaterme.it/usi-e-costumi-locali-larte-dei-pignatari-di-nicastro/",
    },
  },
  {
    id: "cannistra",
    name: "Giovannina Cannistrà",
    trade: "Orafa, dal 1898",
    text: "Cominciò lei, nel 1898. La prima bottega era in piazza Mercato Vecchio. Al banco sono venuti dopo Nicola Rocca, Aldo ed Eugenio, che da ragazzo faceva il garzone dopo la scuola.",
    source: botteghe,
  },
  {
    id: "garzoni",
    name: "I garzoni dei muratori",
    trade: "Ragazzi di cantiere",
    text: "Le facciate delle case vecchie hanno file di schegge scure e pezzi di tegola, messi uno per uno. Li mettevano i garzoni, con il mastro che guardava. Si chiamava civatura, come dare da mangiare ai pulcini.",
    photo: "sambiase",
    link: { label: "La civatura, nel Vocabolario", href: "/vocabolario/?testo=muro-garzoni" },
    source: edilizia,
  },
  {
    id: "castagnaro",
    name: "Giuseppe e Tommaso Barba Castagnaro",
    trade: "Calzolai",
    text: "Giuseppe cominciò nel 1958. Poi emigrò, in Svizzera e a Milano, e nel 1977 tornò a lavorare con il figlio Tommaso. Tommaso adatta le scarpe a chi ha i piedi malati: un centimetro in più, una suola diversa.",
    source: botteghe,
  },
  {
    id: "donne-lino",
    name: "Le donne dei campi",
    trade: "Filatrici e raccoglitrici",
    text: "Filavano il lino con la conocchia e il fuso e raccoglievano le olive. Con i residui dell’olio facevano il sapone. A cena la famiglia mangiava da un piatto solo.",
    link: { label: "Le parole dei campi", href: "/vocabolario/?testo=campi-sambiase" },
    source: {
      label: "Giuseppe Ruberto, Sambiase.com",
      url: "https://www.sambiase.com/index.php?Itemid=15&catid=53&id=65%3Aricerca-e-testimonianza-nella-sambiase-di-ieri&option=com_content&view=article",
    },
  },
  {
    id: "benitu",
    name: "Mastru Benitu",
    trade: "Lattoniere",
    text: "Imparò da ragazzino, come apprendista, perché gli piaceva lavorare con le mani. Nella bottega di via Capitano Manfredi teneva appesi imbuti, latte e piccoli attrezzi fatti da lui. Nel 2022 era l’ultimo lattoniere rimasto.",
    source: botteghe,
  },
  {
    id: "mantello",
    name: "Franciscuzzo Mantello",
    trade: "Organista",
    text: "Suonava alla novena di Natale, prima dell’alba. A svegliarlo era il fischio dell’uomo che azionava i mantici. Fra una ninna e l’altra improvvisava le zampognare, ogni volta diverse.",
    link: { label: "La novena, in Natale", href: "/natale/#novena" },
    source: {
      label: "Francesco Gaspare La Scala, Sambiase.com",
      url: "https://www.sambiase.com/index.php?Itemid=28&catid=71&id=255:franciscuzzo-mantello-l-organista-dal-tocco-ineffabile&option=com_content&view=article",
    },
  },
  {
    id: "coloni",
    name: "Nove famiglie del Polesine",
    trade: "Coloni della bonifica",
    text: "Arrivarono nell’autunno del 1931, sessanta persone. Avevano promesso loro la terra. Lavorarono alla bonifica della piana e la terra non fu assegnata. Nel 1935 una parte ripartì per l’agro pontino.",
    photo: "space",
    link: { label: "La traccia della bonifica", href: "/tracce/#polesine" },
    source: {
      label: "Giuseppe Masi, ICSAIC, 2016",
      url: "https://www.icsaicstoria.it/wp-content/uploads/2018/03/Masi_Bonifica_icsaic.pdf",
    },
  },
  {
    id: "trigna",
    name: "Le famiglie di Trigna",
    trade: "Lavoratori delle risaie",
    text: "Vivevano dove lavoravano, ed erano tante. Per i figli si aprì una scuola con una sola aula, dove i grandi stavano con i piccoli. Il sabato si ballava sull’aia.",
    link: { label: "La scuola fra le risaie", href: "/tracce/#scuola-trigna" },
    source: {
      label: "Memoria della famiglia La Ferla",
      url: "https://www.agriturismotrigna.it/la-storia/",
    },
  },
  {
    id: "ferrovieri",
    name: "I volontari del Dopolavoro",
    trade: "Ferrovieri",
    text: "Hanno restaurato da volontari la locomotiva a vapore 740 287. Dal 1988 sta in via Calleri e ricorda chi ha lavorato sui treni.",
    link: { label: "La traccia della locomotiva", href: "/tracce/#vaporiera" },
    source: {
      label: "Ferrovie in Calabria",
      url: "https://www.ferrovieincalabria.it/lamezia-terme-ristrutturazione-740-287/",
    },
  },
];
