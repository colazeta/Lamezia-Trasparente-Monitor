import type { PlaceId } from "./tracceLuoghi";

export type LegendSource = { label: string; url: string };

export type Story = {
  /** Indirizzo permanente. Non rinominare: altre pagine e i preferiti puntano qui. */
  id: string;
  title: string;
  genre:
    | "Leggenda"
    | "Mito antico"
    | "Racconto di viaggio"
    | "Tradizione devozionale"
    | "Ipotesi di uno studioso";
  place: string;
  /** Il punto nella mappa di Tracce, quando il luogo del racconto esiste. */
  point?: PlaceId;
  /** Chi l’ha raccolta o scritta. È la riga che accompagna il titolo. */
  teller: string;
  /** Il racconto, senza aggiunte di scena. */
  story: string[];
  /** Persone, lavoro e resti che si possono verificare. */
  behind: { heading: string; paragraphs: string[] };
  /** Chiave della fotografia in calendario.json. Solo se mostra il luogo. */
  photo?: string;
  word?: { id: string; label: string };
  sources: LegendSource[];
};

const castello: LegendSource = {
  label: "Vincenzo Villella · Il castello di Nicastro",
  url: "https://www.lameziastorica.it/castello-mito.html",
};

export const stories: Story[] = [
  {
    id: "anello",
    title: "L’anello delle Fate delle Grutte",
    genre: "Leggenda",
    place: "Zangarona",
    point: "zangarona",
    teller: "Raccontata da Felicia Villella",
    word: { id: "jestima", label: "jestima" },
    story: [
      "Le Fate delle Grutte abitavano nelle cave di marmo nero sopra Zangarona. Ogni giorno, a mezzogiorno, uscivano a ballare sotto gli alberi. A chi le trattava bene portavano ricchezza.",
      "Durante un ballo una di loro perse l’anello. Lo trovò un contadino, che invece di renderlo lo regalò all’innamorata. Per paura di essere scoperto organizzò in fretta il matrimonio.",
      "A Zangarona, al pranzo di nozze, si lasciava un posto vuoto. Era l’invito per le fate. Il contadino non lo lasciò.",
      "Le fate lanciarono una jestima, una maledizione, sull’anello e su chi lo porta. Finirà quando l’anello tornerà al dito della fata.",
    ],
    behind: {
      heading: "Gli scalpellini di Zangarona",
      paragraphs: [
        "Le cave esistono. Nel bosco restano blocchi già sbozzati, pronti per gli edifici di Nicastro e mai portati a valle. Con quel marmo nero furono fatti l’altare maggiore e una nicchia della chiesa di Maria Santissima delle Grazie.",
        "Zangarona fu fondata da profughi albanesi alla fine del Quattrocento. Nel Seicento padre Giovanni Fiore vi contava cento famiglie e ne lodava il marmo verde.",
      ],
    },
    sources: [
      {
        label: "Felicia Villella · LameziaTerme.it, 2021",
        url: "https://www.lameziaterme.it/grotta-fate-leggenda-zangarona/",
      },
      {
        label: "Diocesi di Lamezia Terme · La chiesa di Zangarona",
        url: "https://www.diocesidilameziaterme.it/pianopoli/maria-ss-delle-grazie-e-s-giuseppe-in-zangarona",
      },
    ],
  },
  {
    id: "canne",
    title: "Le fate del Canne",
    genre: "Leggenda",
    place: "Torrente Canne e castello",
    point: "mulino",
    teller: "Raccolta da don Pietro Bonacci",
    photo: "veduta",
    story: [
      "Quando San Teodoro dorme, le fate escono dalle grotte sulle sponde del Canne. Girano fra i ruderi del castello e nei vicoli, poi seguono il torrente e raccolgono fiori, bacche e miele.",
      "Nel castello, le stesse notti, una chioccia e dodici pulcini d’oro cercano da mangiare. Una maga li sorveglia e non lascia avvicinare nessuno.",
    ],
    behind: {
      heading: "Il mulino di mastro Natale",
      paragraphs: [
        "Don Pietro Bonacci mise insieme questi racconti nel suo libro su San Teodoro. Vincenzo Villella li collega al terremoto del 1638, che abbatté il castello e uccise il principe Cesare d’Aquino.",
        "Sul Canne si macinava il grano. Nel 2014 Fabio Aiello, ingegnere, trovò fra i rovi il rudere di un mulino. Lo ha ricostruito con la moglie Anna Filardo e con il suocero, il muratore mastro Natale. Quasi settemila ore di lavoro, con i materiali portati in carriola lungo la mulattiera. Oggi le macine girano di nuovo e il mulino si chiama delle Fate.",
      ],
    },
    sources: [
      castello,
      {
        label: "Letizia Palmisano · EconomiaCircolare.com, 2026",
        url: "https://economiacircolare.com/antico-mulino-delle-fate-calabria/",
      },
      {
        label: "Museo digitale dell’olio · La strada dell’olio, tappa 2",
        url: "https://museodigitaleolio.it/it/wp-content/uploads/sites/2/2023/11/LASTRA1.pdf",
      },
    ],
  },
  {
    id: "veterana",
    title: "Il colle di fronte al castello",
    genre: "Leggenda",
    place: "Chiesa della Veterana",
    point: "veterana",
    teller: "Versione raccolta dal FAI",
    word: { id: "cucchiarelle", label: "cucchiarelle" },
    story: [
      "Una figlia di Federico II abitava nel castello. Una notte sognò la Madonna delle Grazie, che le chiese una chiesa sul colle di fronte.",
      "La chiesa della Veterana sarebbe nata così, nel 1240.",
    ],
    behind: {
      heading: "Le cucchiarelle sulla porta",
      paragraphs: [
        "La data appartiene al racconto e non basta a datare l’edificio. Dopo il terremoto del 1638 era la chiesa più antica rimasta a Nicastro. Oggi si vedono la facciata e un muro.",
        "Nel 1898 G. Pardi vide alla Veterana pergamene appese a supporti di latta simili a cucchiai. Per questo la chiamano anche chiesa delle Cucchiarelle. A Pasqua i fedeli le toccano prima di entrare.",
      ],
    },
    sources: [
      {
        label: "FAI · I Luoghi del Cuore",
        url: "https://fondoambiente.it/luoghi/chiesa-della-veterana/1000?ldc=",
      },
      {
        label: "Meraviglie di Calabria · Il Museo diocesano e le cucchiarelle",
        url: "https://www.meravigliedicalabria.it/museo-diocesano-di-lamezia-terme-storie-di-memoria-e-bellezza/",
      },
    ],
  },
  {
    id: "ingrid",
    title: "Ingrid e Gerlando",
    genre: "Leggenda",
    place: "Castello di Nicastro",
    point: "castello",
    teller: "Raccolta da don Pietro Bonacci",
    photo: "veduta",
    story: [
      "Nel 1245 Federico II viveva nel castello con la corte. Aveva adottato una trovatella e l’aveva chiamata Ingrid. Gerlando, un paggio, fu messo al suo servizio e se ne innamorò.",
      "L’imperatore lo minacciò di morte. Ingrid lo avvertì. Quella notte la porta principale era rimasta aperta. Gerlando prese un cavallo, uscì e si nascose nel bosco sopra il castello. I soldati non lo trovarono.",
      "Ingrid fu chiusa nella stanza dove era stato prigioniero Enrico, il figlio ribelle dell’imperatore.",
      "Di notte, attorno ai ruderi, c’è chi dice di sentire gli zoccoli. Sarebbe Gerlando che la cerca.",
    ],
    behind: {
      heading: "Un prigioniero vero",
      paragraphs: [
        "La prigionia di Enrico a Nicastro è un fatto storico. Ingrid e Gerlando sono personaggi del racconto.",
        "Francesco Polopoli, Maurizio Carnevali e Francesca Prestia ne hanno fatto una fiaba musicale per le scuole.",
      ],
    },
    sources: [
      castello,
      {
        label: "Italiani.it · Ingrid e Gerlando",
        url: "https://www.italiani.it/ingrid-e-gerlando-un-amore-da-leggenda-nellantico-castello-di-nicastro/",
      },
    ],
  },
  {
    id: "caronte",
    title: "La signora della sorgente",
    genre: "Ipotesi di uno studioso",
    place: "Terme di Caronte",
    point: "terme-caronte",
    teller: "Proposta da Vincenzo Villella",
    story: [
      "Secondo Vincenzo Villella, nella preistoria la sorgente calda di Caronte era un luogo sacro. Il calore che esce dalla roccia sarebbe stato letto come il segno della Potnia, la Signora. Da lei dipendevano il raccolto e gli animali.",
      "Villella immagina un santuario in una delle grotte vicine. Non ci sono ritrovamenti che lo confermino.",
    ],
    behind: {
      heading: "I manici nella grotta",
      paragraphs: [
        "Le grotte sopra Caronte furono frequentate già nella preistoria. Una è detta delle Manichelle per i tanti manici di vaso che vi sono stati trovati. Alcuni sono nelle vetrine del Museo archeologico lametino.",
        "Nel Cinquecento Gabriele Barrio elencava i bagni caldi fra le cose per cui Sambiase era conosciuta, insieme al miele, all’olio e al vino.",
      ],
    },
    sources: [
      {
        label: "Vincenzo Villella · La fonte sacra di Caronte",
        url: "https://www.lameziastorica.it/caronte.html",
      },
      {
        label: "Felicia Villella · L’arte dei pignatari, con le grotte di Caronte",
        url: "https://www.lameziaterme.it/usi-e-costumi-locali-larte-dei-pignatari-di-nicastro/",
      },
      {
        label: "Comune di Lamezia Terme · La descrizione di Barrio",
        url: "https://www.comune.lamezia-terme.cz.it/it/page/sambiase",
      },
    ],
  },
  {
    id: "ligea",
    title: "L’ultima riva di Ligea",
    genre: "Mito antico",
    place: "Terina e la foce dell’Ocinaro",
    point: "terina",
    teller: "Dall’Alessandra, attribuita a Licofrone",
    photo: "mare",
    story: [
      "Le sirene non riuscirono a fermare Ulisse con il canto e si gettarono in mare. Le correnti portarono Partenope dove poi sorse Napoli, Leucosia verso Posidonia e Ligea fino a Terina, nel golfo di Sant’Eufemia.",
      "I marinai trovarono il corpo sulla spiaggia e lo seppellirono vicino alla foce dell’Ocinaro. Il fiume bagna la tomba.",
    ],
    behind: {
      heading: "La città che gli scavi hanno trovato",
      paragraphs: [
        "La tomba esiste solo nel poema. Terina invece è stata trovata. Nel 1865 vennero fuori i gioielli di contrada Terravecchia. Dal 1997 gli archeologi hanno riportato alla luce strade e case a Sant’Eufemia Vetere.",
      ],
    },
    sources: [
      {
        label: "LameziaTerme.it · Il passo dell’Alessandra",
        url: "https://www.lameziaterme.it/altre-sirene-quelle-del-mito-a-lamezia/",
      },
      {
        label: "Comune di Lamezia Terme · Area archeologica di Terina",
        url: "https://www.comune.lamezia-terme.cz.it/it/page/area-archeologica-di-terina",
      },
    ],
  },
  {
    id: "lamo",
    title: "Lamo, il dio della palude",
    genre: "Leggenda",
    place: "Le paludi della piana",
    teller: "Raccolta da Vincenzo Villella",
    photo: "space",
    story: [
      "Lamo viene dal mondo dei morti e porta addosso una pelle di lupo. Sale nella piana di Sant’Eufemia, rapisce le ragazze e le trascina nel Tartaro.",
      "Per calmarlo, ogni anno gli abitanti gli offrono una vita.",
    ],
    behind: {
      heading: "La malaria e chi venne a bonificare",
      paragraphs: [
        "Per Villella Lamo dà un volto alla malaria, che per secoli rese pericoloso vivere nella piana. Il sacrificio è un motivo del racconto, senza riscontri storici.",
        "Le paludi furono prosciugate negli anni Trenta. Nell’autunno del 1931 arrivarono dal Polesine nove famiglie, sessanta persone. La terra promessa non fu assegnata e nel 1935 un gruppo ripartì per l’agro pontino.",
      ],
    },
    sources: [
      {
        label: "Vincenzo Villella · Lamo",
        url: "https://www.lameziastorica.it/lamo.html",
      },
      {
        label: "Giuseppe Masi · La bonifica, ICSAIC 2016",
        url: "https://www.icsaicstoria.it/wp-content/uploads/2018/03/Masi_Bonifica_icsaic.pdf",
      },
    ],
  },
  {
    id: "nube",
    title: "La nube sopra Sant’Eufemia",
    genre: "Racconto di viaggio",
    place: "Abbazia di Santa Maria",
    point: "abbazia",
    teller: "Scritta da Athanasius Kircher",
    photo: "ab1",
    story: [
      "Il 28 marzo 1638, domenica delle Palme, il gesuita Athanasius Kircher era in viaggio con alcuni compagni. Sant’Eufemia era già in vista quando una scossa li costrinse ad aggrapparsi agli arbusti.",
      "Il cielo era sereno, ma sul paese c’era una nube scura. Quando si alzò, scrive Kircher, al posto delle case si vedeva un lago. Cercarono qualcuno a cui chiedere e non trovarono nessuno.",
    ],
    behind: {
      heading: "Che cosa resta dell’abbazia",
      paragraphs: [
        "Il terremoto del 27 marzo aveva distrutto l’abbazia benedettina. I muri sono ancora in piedi, senza intonaco, e vi si riconoscono pietre e mattoni presi dalle rovine di Terina.",
        "Nella chiesa gli scavi hanno trovato un pavimento a mosaico di età normanna. Il Museo archeologico lametino ne conserva i frammenti con marmi e intonaci dipinti.",
      ],
    },
    sources: [
      {
        label: "Galli, Muto e Peronace · Il passo di Kircher, p. 4",
        url: "https://bgo.ogs.it/sites/default/files/pdf/bgo00500_Galli.pdf#page=4",
      },
      {
        label: "Comune di Lamezia Terme · Museo archeologico lametino",
        url: "https://www.comune.lamezia-terme.cz.it/it/page/museo-archeologico-lametino",
      },
    ],
  },
  {
    id: "portosalvo",
    title: "Il voto di Franceschino Gregoraci",
    genre: "Tradizione devozionale",
    place: "Santuario di Porto Salvo",
    teller: "Tramandata da Antonio Zaffina",
    photo: "mare",
    story: [
      "Franceschino Gregoraci tornava da Napoli su un veliero. Davanti a Sant’Eufemia Marina, fra le foci del Piscirò e del Bagni, li prese una tempesta. I marinai provarono più volte ad accostare e il mare li respinse.",
      "Scendeva la sera. Gregoraci vide una stella fra le nubi e nella luce riconobbe la Madonna. Promise una chiesa se fosse arrivato a terra.",
      "Arrivò e la fece costruire.",
    ],
    behind: {
      heading: "Una chiesa fuori dalle mura",
      paragraphs: [
        "La prima notizia sicura è del 1726. Il vescovo Domenico Angeletti la cita in una relazione come chiesa rurale fuori dalle mura. Dal 15 settembre 1989 è santuario diocesano.",
        "Dentro si ritrovano le figure del racconto, con la Vergine fra le nubi, le stelle e il mare in tempesta.",
      ],
    },
    sources: [
      {
        label: "Vincenzo Villella · Maria SS. di Porto Salvo",
        url: "https://www.lameziastorica.it/portosalvo.html",
      },
      {
        label: "Diocesi di Lamezia Terme · Il santuario",
        url: "https://www.diocesidilameziaterme.it/santuari/santuario-maria-ss-di-portosalvo",
      },
    ],
  },
  {
    id: "scheria",
    title: "Scheria, la terra dei Feaci",
    genre: "Ipotesi di uno studioso",
    place: "L’istmo fra i due mari",
    teller: "Proposta da Armin Wolf",
    photo: "space",
    story: [
      "Nell’Odissea Ulisse naufraga sulla terra dei Feaci. Lo accoglie Nausicaa, figlia del re Alcinoo. I marinai del re lo riportano poi a Itaca.",
      "Armin e Hans Wolf hanno seguito le rotte del poema sulla carta. Mettono l’incontro con Nausicaa alla foce dell’Amato, la reggia a Tiriolo e la partenza a Roccelletta, sull’altro mare. In mezzo ci sono pochi chilometri di istmo.",
    ],
    behind: {
      heading: "L’altra candidata è Corfù",
      paragraphs: [
        "Già gli antichi mettevano i Feaci a Corcira, l’odierna Corfù. Vincenzo Villella ricorda che lì c’erano un santuario e un porto dedicati ad Alcinoo.",
      ],
    },
    sources: [
      {
        label: "Vincenzo Villella · Scheria, la terra dei Feaci",
        url: "https://www.lameziastorica.it/scheria.html",
      },
      {
        label: "Squillace.org · Il percorso secondo Armin Wolf",
        url: "https://www.squillace.org/squillace-ricorda-armin-wolf-studioso-che-lego-ulisse-alla-calabria/",
      },
    ],
  },
];
