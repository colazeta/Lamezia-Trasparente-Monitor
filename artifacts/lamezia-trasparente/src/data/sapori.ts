// Raccolta redazionale, non un censimento. Vedi docs/sapori-del-lametino.md.
export type FoodSource = { label: string; url: string };

export type Recipe = {
  /** Indirizzo permanente: /sapori/?ricetta=id */
  id: string;
  name: string;
  /** Che cos’è, in italiano. */
  what: string;
  /** Quando si fa e chi la fa. */
  story: string[];
  serves?: string;
  ingredients: string[];
  steps: string[];
  note?: string;
  /** Voci del Vocabolario. */
  words?: string[];
  sources: FoodSource[];
};

const sapori = (path: string): FoodSource => ({
  label: "Sapori del Lametino",
  url: "https://www.saporidellametino.it/it/articles/" + path,
});
const cucinaItaliana: FoodSource = {
  label: "La Cucina Italiana, 28 agosto 2016",
  url: "https://www.lacucinaitaliana.it/news/trend/tra-olive-ammaccate-marro-e-osso-di-prosciutto-i-sapori-della-cucina-lamentina/",
};
const immacolata: FoodSource = {
  label: "Maria Scaramuzzino, italiani.it, 7 dicembre 2021",
  url: "https://www.italiani.it/la-vigilia-dell-immacolata-quella-di-una-volta-atmosfera-d-altri-tempi/",
};
const menu: FoodSource = {
  label: "il Lametino, 3 aprile 2017",
  url: "https://www.lametino.it/ultimora/menu-tipico-lametino-decretati-i-piatti-della-tradizione.html",
};

// Dosi delle fonti, passaggi riscritti. Dove la fonte tace, la nota lo dice.
export const recipes: Recipe[] = [
  {
    id: "fragune",
    name: "Fragùne",
    what: "Focacce ripiene di Pasqua",
    story: [
      "Si preparavano fra il giovedì e il venerdì santo. Si mangiavano il sabato, appena suonava il Gloria e finiva l’astinenza.",
      "Sono di casa soprattutto a Feroleto Antico. C’è chi nel ripieno mette anche la salsiccia.",
    ],
    ingredients: [
      "800 g di farina",
      "2 albumi e 1 uovo intero, per la pasta",
      "resimuglia o strutto, sciolti in un po’ d’acqua",
      "300 g di ricotta di pecora",
      "300 g di patate lesse",
      "300 g di pecorino grattugiato",
      "2 tuorli e 1 uovo intero, per il ripieno",
      "sale",
    ],
    steps: [
      "Impasta la farina con gli albumi, l’uovo, il sale e la resimuglia sciolta nell’acqua.",
      "Stendi la sfoglia e ritaglia dei dischi. Si chiamano setti.",
      "Schiaccia le patate e mescolale con la ricotta, il pecorino, i tuorli e l’uovo.",
      "Metti il ripieno sui setti.",
      "Inforna a forno già caldo, finché la pasta diventa rossiccia.",
    ],
    note: "La fonte non indica la temperatura né i minuti di forno.",
    words: ["fragune"],
    sources: [sapori("21/i-fraguni-una-ricetta-tipica-del-lametino.html")],
  },
  {
    id: "muzzunata",
    name: "Muzzunata",
    what: "Granita di mandorle con la brioche",
    story: [
      "Si comincia a mangiarla a fine marzo, inzuppandoci la brioche col tuppo. A renderla famosa in città fu il pasticcere Luigi Federico, per tutti Giginuzzu.",
    ],
    ingredients: [
      "120 g di mandorle pelate",
      "5 mandorle amare, se vuoi",
      "240 g di zucchero",
      "1 misurino d’acqua",
      "800 g di ghiaccio a cubetti",
      "brioche col tuppo",
    ],
    steps: [
      "Frulla lo zucchero fino a farlo diventare polvere.",
      "Aggiungi le mandorle e frulla ancora.",
      "Versa l’acqua e lavora il composto per mezzo minuto.",
      "Unisci il ghiaccio e frulla per un minuto, staccando la granita dai bordi.",
      "Servila subito con la brioche.",
    ],
    note: "Le mandorle amare sono tossiche oltre poche unità. Non aumentare la dose e lasciale fuori se la mangiano bambini.",
    sources: [
      sapori("22/muzzunata-la-granita-alle-mandorle-con-brioche.html"),
      {
        label: "Giulia De Sensi, il Lametino, 24 dicembre 2022",
        url: "https://www.lametino.it/ultimora/lamezia-viaggio-fra-le-botteghe-artigiane-e-gli-antichi-mestieri-storia-e-memoria-della-citta.html",
      },
    ],
  },
  {
    id: "grispelle",
    name: "Grispèlli",
    what: "Frittelle di patate con l’acciuga",
    story: [
      "Si friggono la sera prima dell’Immacolata e la Vigilia di Natale. Aprono la cena, con l’acciuga o ricoperte di zucchero.",
      "A luglio 2026, alla sagra della parrocchia del Carmine, le ha preparate il gruppo Santa Teresina di Piano Luppino.",
    ],
    ingredients: [
      "500 g di farina 00",
      "250 g di patate lesse",
      "5 g di lievito di birra fresco",
      "circa 220 ml d’acqua tiepida",
      "10 g di sale",
      "filetti di acciuga sott’olio",
      "olio per friggere",
    ],
    steps: [
      "Lessa le patate con la buccia, pelale e schiacciale.",
      "Aggiungi la farina. Sciogli il lievito in poca acqua e versalo al centro.",
      "Unisci il resto dell’acqua un po’ per volta, poi il sale. L’impasto deve restare molle e appiccicoso.",
      "Lavoralo con il cucchiaio finché diventa elastico. Lascialo lievitare al caldo per circa cinque ore.",
      "Con le mani unte prendi un po’ di pasta, allargala, metti dentro l’acciuga e richiudi.",
      "Friggi in olio abbondante, poche per volta, e mangiale calde.",
    ],
    words: ["grispelli"],
    sources: [
      {
        label: "Ornella Scofano, Ricette che Passione, 8 dicembre 2020",
        url: "https://blog.giallozafferano.it/ricettechepassione/crispelli-cu-alici-ricetta-calabrese/",
      },
      immacolata,
      {
        label: "il Lametino, 17 luglio 2026",
        url: "https://www.lametino.it/ultimora/lamezia-la-tradizione-unisce-la-comunita-alla-parrocchia-madonna-del-carmine-la-sagra-degli-antichi-sapori.html",
      },
    ],
  },
  {
    id: "vrasciole",
    name: "Vrasciole",
    what: "Polpette fritte della domenica",
    story: [
      "Per farle servivano pane, uova, carne e olio per friggere. Molte famiglie non li avevano tutti insieme, e per questo le polpette volevano dire festa.",
    ],
    serves: "12 persone",
    ingredients: [
      "1 kg di pane raffermo",
      "800 g di carne tritata, metà vitello e metà maiale",
      "200 g di grana",
      "100 g di pecorino",
      "2 uova",
      "prezzemolo",
      "mezzo bicchiere di olio extravergine",
      "olio per friggere",
    ],
    steps: [
      "Tieni il pane a bagno per due ore, poi strizzalo e sbriciolalo.",
      "Impastalo con la carne, le uova, i formaggi, il prezzemolo e il mezzo bicchiere d’olio.",
      "Fai polpette tonde o un po’ allungate.",
      "Friggile in olio abbondante finché sono scure da tutti i lati e cotte dentro.",
      "Scolale sulla carta e portale in tavola calde.",
    ],
    sources: [
      {
        label: "Maria Scaramuzzino, italiani.it, 16 maggio 2020",
        url: "https://www.italiani.it/polpette-fritte-l-antipasto-gourmet-della-cucina-lametina/",
      },
    ],
  },
  {
    id: "olive-ammaccate",
    name: "Alivi ammaccati",
    what: "Olive verdi schiacciate",
    story: [
      "Si portavano in campagna per il pranzo della vendemmia, con il pane fatto in casa e le sarde salate.",
    ],
    ingredients: [
      "500 g di olive verdi",
      "una decina di peperoncini",
      "aglio",
      "semi di finocchio selvatico",
      "olio extravergine d’oliva",
    ],
    steps: [
      "Schiaccia le olive una per una.",
      "Tienile qualche giorno in acqua fredda.",
      "Scolale e condiscile con i peperoncini a pezzi, l’aglio, il finocchio e l’olio.",
      "Mettile in un vaso, premi un poco e conservale al fresco.",
    ],
    words: ["ammaccati", "alivi"],
    sources: [
      sapori("25/olive-ammaccate-delizia-della-cucina-lametina.html"),
      cucinaItaliana,
    ],
  },
  {
    id: "olive-infornate",
    name: "Olive nere infornate",
    what: "Asciugate in forno, con origano",
    story: [
      "Vogliono dieci giorni di pazienza e un forno appena tiepido.",
    ],
    ingredients: ["olive nere", "sale", "peperoncino secco", "origano"],
    steps: [
      "Fai quattro tagli a ogni oliva e mettile in acqua fredda.",
      "Cambia l’acqua tre volte al giorno per dieci giorni.",
      "Scolale, salale e asciugale in forno a 60–70 gradi per una mezz’ora, finché si raggrinziscono.",
      "Condiscile con peperoncino sbriciolato e origano, in un vaso chiuso.",
      "Tienile in frigorifero almeno un giorno prima di mangiarle.",
    ],
    words: ["alivi"],
    sources: [sapori("27/olive-nere-infornate-la-bonta-servita-a-tavola.html")],
  },
  {
    id: "pipi-patati",
    name: "Pipi e patati",
    what: "Peperoni, patate e melanzane",
    story: [
      "La versione di sempre è fritta, un ortaggio per volta. Questa è quella al forno, ripassata nella salsa. È buona anche fredda, con il pane.",
    ],
    serves: "6–8 persone",
    ingredients: [
      "600 g di peperoni",
      "600 g di melanzane",
      "600 g di patate",
      "2 cipolle rosse",
      "200 g di pomodorini",
      "2 filetti di alici",
      "1 spicchio d’aglio",
      "capperi dissalati, basilico e origano",
      "olio extravergine d’oliva",
    ],
    steps: [
      "Taglia i peperoni a listarelle, le melanzane a tocchi, le patate a spicchi e le cipolle a fette.",
      "Disponi le verdure in teglie separate, le melanzane con le cipolle. Condisci con olio e sale.",
      "Inforna a 170 gradi per 45 minuti. Accendi il grill nell’ultimo quarto d’ora.",
      "Sciogli le alici nell’olio con l’aglio e i capperi. Aggiungi i pomodorini pelati e cuoci finché si forma una salsa.",
      "Unisci le verdure, il basilico e l’origano, e mescola piano per non rompere le patate.",
    ],
    words: ["patati"],
    sources: [
      {
        label: "Maria Scaramuzzino, italiani.it, 3 luglio 2020",
        url: "https://www.italiani.it/cucina-tipica-patati-e-pipi-il-piatto-unico-che-piace-a-tutti/",
      },
    ],
  },
  {
    id: "osso-prosciutto",
    name: "Minestra con l’osso di prosciutto",
    what: "Fagioli, patate e l’osso che avanzava",
    story: [
      "Quando il prosciutto finiva restava l’osso, con un po’ di carne attaccata. Si metteva in pentola e dava sapore ai fagioli.",
    ],
    ingredients: [
      "1 osso di prosciutto",
      "500 g di fagioli",
      "500 g di patate",
      "1 cipolla",
      "peperoncino e basilico",
      "olio extravergine d’oliva",
    ],
    steps: [
      "Copri l’osso d’acqua e fallo bollire per almeno due ore.",
      "In una casseruola soffriggi la cipolla a fette.",
      "Aggiungi i fagioli, le patate a dadini, un litro d’acqua, il peperoncino e il basilico.",
      "Cuoci per circa due ore. Ogni tanto versa un mestolo del brodo dell’osso.",
      "Servi con un filo d’olio.",
    ],
    note: "Si mangia anche con la pasta. La fonte non ne dà la dose. Se usi fagioli secchi, tienili a bagno la notte.",
    words: ["suraca"],
    sources: [cucinaItaliana],
  },
  {
    id: "marro",
    name: "Marro",
    what: "Involtino di interiora d’agnello allo spiedo",
    story: [
      "Dell’agnello non si buttava niente. Le interiora si lavavano a lungo, si chiudevano nella reticella e si legavano con le budella.",
    ],
    ingredients: [
      "1 kg di interiora e frattaglie d’agnello o di capretto",
      "la reticella e le budella dell’agnello",
      "aceto",
      "prezzemolo",
      "sale e pepe nero",
    ],
    steps: [
      "Taglia a pezzetti le interiora e lavale più volte.",
      "Ammorbidisci la reticella in acqua e aceto, asciugala e stendila.",
      "Condisci le interiora con prezzemolo, sale e pepe. Mettile sulla reticella e arrotola.",
      "Lega l’involtino tutto intorno con le budella, ben stretto.",
      "Cuocilo allo spiedo a fuoco lento, meglio sulla brace di legna, per circa un’ora, finché è cotto anche al centro.",
    ],
    sources: [cucinaItaliana],
  },
  {
    id: "scirubbetta",
    name: "Scirubbetta",
    what: "Neve e vino cotto",
    story: [
      "Non serviva la neve appena caduta ma quella rimasta a terra, indurita dal gelo della notte.",
      "Il nome viene dall’arabo sharba, bibita, come sorbetto e sciroppo.",
    ],
    ingredients: ["neve pulita e compatta", "vino cotto o miele di fichi"],
    steps: [
      "Raccogli la neve dove nessuno è passato, scartando lo strato di sopra.",
      "Versa il vino cotto o il miele di fichi e mescola in fretta.",
      "Mangiala subito.",
    ],
    note: "Si fa a occhio. Oggi molti usano il ghiaccio tritato.",
    words: ["scirubbetta"],
    sources: [
      {
        label: "Felicia Villella, LameziaTerme.it, 17 gennaio 2021",
        url: "https://www.lameziaterme.it/scirubetta-gelato-calabrese-neve/",
      },
    ],
  },
];

export type Occasion = {
  id: string;
  title: string;
  text: string;
  /** Voci del Vocabolario: nome dialettale e traduzione vengono da lì. */
  words: string[];
  recipes?: string[];
  source?: FoodSource;
};

export const occasions: Occasion[] = [
  {
    id: "bracciante",
    title: "Il pranzo del bracciante",
    text: "Pane, olive e sarde avvolti in una tovaglietta. Il fagotto si legava allo zappone. Si chiamava stiavuccu.",
    words: ["stiavuccu", "pani", "alivi", "sardi"],
    recipes: ["olive-ammaccate"],
  },
  {
    id: "vendemmia",
    title: "La vendemmia",
    text: "A metà giornata ci si fermava. Ognuno metteva in mezzo quello che aveva portato da casa.",
    words: ["baccala", "fhrittata", "sardi", "ammaccati", "pumaduari", "fhurmaggiu"],
  },
  {
    id: "mare",
    title: "Una giornata al mare",
    text: "Negli anni Cinquanta ci si andava con l’asino e la sciarretta, il carretto, con il pranzo già pronto. Il melone si metteva in fresco vicino alla bottiglia.",
    words: ["pasta-chjina", "vrasoli", "capaccualli", "miluni"],
  },
  {
    id: "vigilie",
    title: "Le vigilie",
    text: "Le pietanze erano nove o tredici, tutte senza carne. Dopo le grispelle arrivavano la pasta con le sarde e la mollica, il baccalà e le anguille.",
    words: ["grispelli", "mullica", "angilli", "pastilli", "crucetti", "pignulata"],
    recipes: ["grispelle"],
    source: immacolata,
  },
  {
    id: "maiale",
    title: "Il maiale",
    text: "Con le parti che non diventavano salume si facevano le frìttuli. Il resto si insaccava e si appendeva a stagionare.",
    words: ["frittuli", "suprissata", "fhazizza"],
    recipes: ["osso-prosciutto"],
  },
  {
    id: "pasqua",
    title: "Pasqua",
    text: "Nella cuzzupa l’uovo va intero, con il guscio, e cuoce insieme alla pasta.",
    words: ["cuzzupa", "fragune"],
    recipes: ["fragune"],
  },
  {
    id: "san-francesco",
    title: "La ciciarata di Maida",
    text: "Per san Francesco di Paola, a mezzanotte, i cucinieri accendono il fuoco sotto le caldaie dei ceci. Il giorno dopo la pasta e ceci è di tutti, come quando i frati davano da mangiare a chi bussava.",
    words: [],
    source: {
      label: "Maria Scaramuzzino, italiani.it, 28 marzo 2023",
      url: "https://www.italiani.it/la-ciciarata-di-maida-antica-usanza-in-onore-di-san-francesco-di-paola/",
    },
  },
];

/** I piatti scelti da dodicimila persone nella primavera del 2017. */
export const votedMenu = {
  text: "Nel 2017 dodicimila persone votarono i piatti del Menù Tipico Lametino. Vinsero questi cinque.",
  dishes: [
    "Pasta e fagioli",
    "Pasta al ferretto con la carne di capra",
    "Pasta con le sarde e la mollica",
    "Baccalà fritto con le olive",
    "Melanzane ripiene di carne e salame",
  ],
  source: menu,
};

export type Product = {
  id: string;
  name: string;
  text: string;
  source: FoodSource;
  /** Identificativi dell’Atlante per i comuni nominati dal disciplinare. */
  places?: string[];
  /** Titolo del disciplinare, quando la fonte lo apre. */
  specification?: string;
};

export const products: Product[] = [
  {
    id: "aglio",
    name: "Aglio rosa di Nicastro",
    text: "Dall’ottobre 2026 è Presidio Slow Food. Si pianta fra novembre e gennaio e si raccoglie fra maggio e giugno, tutto a mano. La treccia ha diciotto teste, una e mezza per ogni mese dell’anno. Alla fiera dei santi Pietro e Paolo si vendeva già sotto i Borbone.",
    source: {
      label: "Slow Food, 20 ottobre 2026",
      url: "https://www.slowfood.it/comunicati-stampa/laglio-rosa-di-nicastro-e-un-nuovo-presidio-slow-food/",
    },
  },
  {
    id: "caprino",
    name: "Caprino nicastrese",
    text: "Latte crudo di capra Nicastrese. Il caglio di capretto lo fanno i pastori. La crosta porta il segno dei canestri di giunco.",
    source: {
      label: "Scheda ONAF",
      url: "https://www.onaf.it/uploads/public/19676_caprino-nicastrese.pdf",
    },
  },
  {
    id: "pane",
    name: "Pane di Capizzaglie",
    text: "Nel quartiere dei forni il lievito madre si chiama levatina e passava di madre in figlia. Il pane caduto a terra si raccoglie e si bacia.",
    source: sapori("7/un-quartiere-e-un-pane-capizzaglie-di-lamezia-terme.html"),
  },
  {
    id: "olio",
    name: "Olio Lametia DOP",
    text: "Almeno il 90% di olive Carolea, raccolte entro il 15 gennaio.",
    source: {
      label: "Gazzetta Ufficiale",
      url: "https://www.gazzettaufficiale.it/eli/gu/2026/07/30/175/sg/pdf",
    },
    places: ["comune:079160"],
    specification: "Disciplinare dell’Olio Lametia DOP",
  },
  {
    id: "vino",
    name: "Vino Lamezia DOC",
    text: "Bianco, rosso e rosato da nove comuni, tra cui Lamezia Terme.",
    source: {
      label: "Disciplinare, copia AIS",
      url: "https://aisitalia.it/Disciplinari/Calabria/Lamezia.pdf",
    },
    places: ["comune:079160"],
    specification: "Disciplinare del vino Lamezia DOC",
  },
  {
    id: "clementine",
    name: "Clementine di Calabria IGP",
    text: "Si raccolgono da ottobre a febbraio, anche nella piana.",
    source: {
      label: "ARSAC",
      url: "https://www.arsacweb.it/wp-content/uploads/2023/09/Opuscolo-DOP-IGP-PAT_web.pdf",
    },
  },
];

export const recipeHref = (id: string) => "/sapori/?ricetta=" + id;
