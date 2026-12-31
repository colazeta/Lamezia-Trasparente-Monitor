export type PoetSource = { label: string; url: string };

export type Poet = {
  /** La firma, come compare nelle pubblicazioni e nel Vocabolario. */
  name: string;
  years?: string;
  /** Il mestiere, prima di tutto: quasi nessuno di loro viveva di versi. */
  trade: string;
  life: string[];
  books?: string[];
  sources: PoetSource[];
  /** Una scheda del Vocabolario, per chi non ha versi in dialetto nella raccolta. */
  reading?: { label: string; href: string };
};

const sambiase = (id: string): PoetSource => ({
  label: "Sambiase.com · L’angolo della poesia",
  url:
    "https://www.sambiase.com/index.php?option=com_content&view=article&id=" +
    id +
    "&catid=57&Itemid=24",
});

// Vita e opere vengono dalle fonti elencate. Chi ha una firma senza notizie
// biografiche verificate non compare qui: la pagina mostra soltanto i versi.
export const poets: Poet[] = [
  {
    name: "Franco Costabile",
    years: "1924–1965",
    trade: "Insegnante",
    life: [
      "Nacque il 27 agosto 1924 in contrada Miraglia. Era piccolo quando il padre lasciò la famiglia per la Tunisia. Nel 1930 la madre andò a cercarlo fin lì, con il bambino, e tornò senza di lui.",
      "A Roma fu allievo di Giuseppe Ungaretti, che gli rimase amico e scrisse i versi incisi sulla sua tomba. Insegnò nei licei e negli istituti tecnici. Scriveva in italiano di chi parte e di chi resta. Morì a Roma nel 1965.",
      "Il 29 dicembre 2024 in piazza 5 Dicembre è stata inaugurata una statua di Maurizio Carnevali, il Poeta seminatore. L’ha pagata Alfredo Costabile, partito ragazzo per il Canada.",
    ],
    books: [
      "Via degli ulivi, 1950",
      "La rosa nel bicchiere, 1961",
      "Il canto dei nuovi emigranti, 1964",
    ],
    reading: {
      label: "La rosa nel bicchiere, parola per parola",
      href: "/vocabolario/?testo=rosa-costabile",
    },
    sources: [
      { label: "Wikipedia · Franco Costabile", url: "https://it.wikipedia.org/wiki/Franco_Costabile" },
      {
        label: "il Lametino · Il Poeta seminatore, 31 dicembre 2024",
        url: "https://www.lametino.it/ultimora/lamezia-concluse-le-giornate-costabiliane-e-inaugurato-monumento-il-poeta-seminatore.html",
      },
    ],
  },
  {
    name: "Salvatore Borelli",
    years: "1930–2004",
    trade: "Muratore, poi messo notificatore",
    life: [
      "Il padre Giovannino era capomastro. A Carnevale recitava per strada le storie di Cornalivari. Salvatore cominciò a lavorare come lui, da muratore, e poi fu assunto in Comune come messo notificatore.",
      "Suonava la chitarra alle feste e gli amici lo chiamavano Murolo. Nel 1983 la Pro Loco lo premiò, e tre anni dopo uscì il primo libro. Dal 2018 gli è intitolata una piazza a Savutano.",
    ],
    books: [
      "Duci e amaru, 1986",
      "Cumu nu suannu, 1995",
      "Quandu canta lla cicala, 2005, postumo",
    ],
    sources: [
      sambiase("101:borelli-salvatore"),
      { label: "Wikipedia · Salvatore Borelli", url: "https://it.wikipedia.org/wiki/Salvatore_Borelli" },
    ],
  },
  {
    name: "Dario Galli",
    years: "1914–1977",
    trade: "Impiegato al Banco di Napoli",
    life: [
      "Figlio di un maestro elementare, cominciò a scrivere in Spagna, dove era sottotenente, per nostalgia di casa. Dopo la guerra insegnò educazione fisica al liceo e poi trovò posto in banca.",
      "Collaborò a Calabria Letteraria e fondò l’accademia Neocastrum.",
    ],
    books: ["Allu cantu d’a vrascera, 1962"],
    sources: [
      { label: "Wikipedia · Dario Galli", url: "https://it.wikipedia.org/wiki/Dario_Galli_(poeta)" },
      { label: "Italiani.it · Dario Galli", url: "https://www.italiani.it/dario-galli-poeta-lametino-del-novecento/" },
    ],
  },
  {
    name: "Antonio Agatone",
    years: "nato nel 1953",
    trade: "Operaio alla Leyland-Innocenti di Milano",
    life: [
      "Nacque il 13 aprile 1953 nel rione Cafaldo. Emigrò a Milano per lavorare in fabbrica. Passò sei anni in cassa integrazione, poi si licenziò.",
      "Nelle poesie torna ai vicoli, ai giochi di strada e alla vendemmia di quando era bambino. Morì giovane. Le ripubblicarono gli amici.",
    ],
    books: ["Fhorza ’Guala, 1992, con altri autori"],
    sources: [sambiase("98:antonio-agatone")],
  },
  {
    name: "Aurelio d’Ippolito",
    years: "nato nel 1916",
    trade: "Geometra, direttore di cantieri",
    life: [
      "Nacque il 13 giugno 1916. Combatté nella seconda guerra mondiale. Per oltre trent’anni progettò case e diresse cantieri. Fu direttore dell’ufficio tecnico e vicesindaco di Sambiase.",
      "Scriveva nel dialetto dei rioni antichi.",
    ],
    books: ["’A vita è ’na passata"],
    sources: [sambiase("99:dippolito-aurelio")],
  },
  {
    name: "Cesare Teodoro Mercuri",
    trade: "Geometra del Comune e scultore di radici",
    life: [
      "È nato a Soriano Calabro ed è cresciuto a Serra San Bruno. Arrivò a Lamezia con la famiglia all’inizio degli anni Sessanta. Nel tempo libero scolpisce radici di ogni specie. Alla poesia è arrivato dopo. Firma mecete.",
    ],
    books: ["Càntu ppi’ ttìa Vèrgini Marìa!"],
    sources: [
      {
        label: "Corriere di Lamezia · Intervista di Marco Foti, 29 agosto 2025",
        url: "https://www.corrieredilamezia.it/ilpunto/2025_08_29/il-punto-di-marco-foti-la-poesia-incontra-il-territorio-il-dialettofono-e-lingegnere-lamezia-termi-bbona-pinzata-mala-ndirizzata_55196/",
      },
    ],
  },
];
