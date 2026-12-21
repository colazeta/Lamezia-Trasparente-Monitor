export const zones = {
  zangarona: {
    name: "Zangarona",
    lat: 38.97097,
    lon: 16.34299,
    atlas: "loc:07916010014",
  },
  nicastro: {
    name: "Nicastro",
    lat: 38.98167,
    lon: 16.32385,
    atlas: "quartiere:nicastro",
  },
  sambiase: {
    name: "Sambiase · Caronte",
    lat: 38.97405,
    lon: 16.25987,
    atlas: "loc:07916010004",
  },
  eufemia: {
    name: "Piana e golfo di Sant’Eufemia",
    lat: 38.93929,
    lon: 16.23398,
    atlas: "loc:07916010012",
  },
};
export type Zone = keyof typeof zones;
const storico = "https://www.lameziastorica.it/";
export const stories: {
  id: string;
  zone: Zone;
  place: string;
  title: string;
  genre: string;
  story: string;
  context: {
    heading: string;
    paragraphs: [string, string];
    credit: string;
    url: string;
  };
  credit: string;
  url: string;
}[] = [
  {
    id: "anello",
    zone: "zangarona",
    place: "Cave di marmo nero",
    title: "L’anello delle Fate delle Grutte",
    genre: "Leggenda",
    story:
      "A mezzogiorno le fate ballavano sotto gli alberi. Un giorno una di loro perse un anello. Un contadino lo raccolse e lo regalò alla fidanzata. Alle nozze, per paura di essere scoperto, evitò di lasciare alle fate il consueto posto vuoto a tavola. L’offesa gli costò una jestima, una maledizione destinata a durare finché l’anello non fosse tornato alla sua padrona.",
    context: {
      heading: "Per chi era il posto vuoto?",
      paragraphs: [
        "Nei boschi di Zangarona, borgo di origine arbëreshe, si estraeva il marmo nero. La Diocesi ricorda che dalla cava vicina al paese proveniva anche la pietra della nicchia dietro l’altare di Santa Maria delle Grazie. Felicia Villella colloca la dimora delle fate proprio in una delle cave, senza indicarne l’ingresso.",
        "Nel suo racconto, lasciare una sedia libera al banchetto equivale a invitare le fate. Il contadino ha paura che le fate scoprano a chi ha dato l’anello. Per tenerle lontane fa apparecchiare la tavola senza quel posto. È questo gesto di esclusione a provocare la jestima, la maledizione.",
      ],
      credit: "Diocesi di Lamezia Terme · Santa Maria delle Grazie a Zangarona",
      url: "https://www.diocesidilameziaterme.it/pianopoli/maria-ss-delle-grazie-e-s-giuseppe-in-zangarona",
    },
    credit: "Felicia Villella · LameziaTerme.it",
    url: "https://www.lameziaterme.it/grotta-fate-leggenda-zangarona/",
  },
  {
    id: "canne",
    zone: "nicastro",
    place: "Torrente Canne e castello",
    title: "Le fate del Canne",
    genre: "Leggenda",
    story:
      "Sulle rive del Canne le fate aspettavano il buio. Uscivano dalle grotte, si aggiravano fra le rovine del castello e scendevano nei vicoli di Nicastro. Poi tornavano lungo l’acqua in cerca di miele, bacche e fiori.",
    context: {
      heading: "Quando San Teodoro si addormenta",
      paragraphs: [
        "Di notte le fate attraversano tre luoghi di Nicastro. Parte dalle cavità lungo il torrente, passa fra le case del rione San Teodoro e sale fino ai ruderi del castello. A Zangarona le fate danzano in pieno sole. Qui aspettano che il quartiere si addormenti.",
        "Vincenzo Villella lega la fioritura dei racconti sul castello al terremoto del 1638 e ricorda la raccolta di don Pietro Bonacci. Fra quelle mura, di notte, si muoverebbe anche una chioccia con dodici pulcini d’oro. Una maga fa la guardia e tiene lontano chi tenta di avvicinarsi. È un’altra leggenda dello stesso luogo.",
      ],
      credit: "Vincenzo Villella · Il castello di Nicastro",
      url: "https://www.lameziastorica.it/castello-mito.html",
    },
    credit: "Museo digitale dell’olio · La strada dell’olio, tappa 2",
    url: "https://museodigitaleolio.it/it/wp-content/uploads/sites/2/2023/11/LASTRA1.pdf",
  },
  {
    id: "ingrid",
    zone: "nicastro",
    place: "Castello normanno-svevo",
    title: "Ingrid e Gerlando",
    genre: "Leggenda",
    story:
      "Di notte, intorno alle mura, si sentirebbero gli zoccoli di un cavallo. È Gerlando che cerca Ingrid. Nella leggenda la ragazza, cresciuta alla corte di Federico II, si innamora del suo paggio. Le guardie lo costringono a fuggire nel bosco. A lei rimane una stanza chiusa nel castello.",
    context: {
      heading: "La porta aperta e la stanza chiusa",
      paragraphs: [
        "Nella versione riportata da Vincenzo Villella è Ingrid ad avvertire Gerlando del pericolo. Il paggio trova aperta la porta principale, fugge a cavallo e sparisce nel bosco sopra la fortezza. I soldati tornano senza di lui. Da allora, di Gerlando resta un suono, quello degli zoccoli intorno alle mura.",
        "La leggenda colloca Ingrid nella stessa stanza in cui Federico II avrebbe rinchiuso il figlio Enrico. La memoria della prigionia di Enrico dà alla vicenda amorosa un luogo preciso nella fantasia di chi la racconta. In tempi recenti Francesco Polopoli, Maurizio Carnevali e Francesca Prestia hanno portato la storia nelle scuole come fiaba musicale.",
      ],
      credit: "Vincenzo Villella · Il castello di Nicastro",
      url: "https://www.lameziastorica.it/castello-mito.html",
    },
    credit: "Italiani.it · Ingrid e Gerlando",
    url: "https://www.italiani.it/ingrid-e-gerlando-un-amore-da-leggenda-nellantico-castello-di-nicastro/",
  },
  {
    id: "caronte",
    zone: "sambiase",
    place: "Sorgenti termali",
    title: "La signora della sorgente",
    genre: "Interpretazione",
    story:
      "L’acqua calda che affiora a Caronte suggerisce a Vincenzo Villella il volto di una dea. La stessa signora che fa germogliare i campi può inaridirli. L’autore ipotizza un antico culto della Madre Terra presso la sorgente. L’esistenza di un tempio resta un’ipotesi.",
    context: {
      heading: "Il calore che viene dalla terra",
      paragraphs: [
        "Nella sua descrizione di Sambiase, il Comune riprende una pagina dello storico Gabriele Barrio. Accanto al miele, all’olio e al vino del territorio, Barrio ricorda i bagni di acqua calda e sulfurea. La sorgente compare così fra le cose per cui il paese era conosciuto.",
        "Vincenzo Villella si chiede come chi viveva di agricoltura potesse spiegare quell’acqua che usciva già calda dalla roccia. Immagina una divinità capace di far prosperare il bestiame e di rendere sterili i campi. È la sua interpretazione del paesaggio. La presenza dei bagni, da sola, non dimostra l’esistenza di un santuario preistorico.",
      ],
      credit: "Città di Lamezia Terme · Sambiase nella descrizione di Barrio",
      url: "https://www.comune.lamezia-terme.cz.it/it/page/sambiase",
    },
    credit: "Vincenzo Villella · La fonte sacra di Caronte",
    url: storico + "caronte.html",
  },
  {
    id: "ligea",
    zone: "eufemia",
    place: "Terina e foce dell’Ocinaro",
    title: "L’ultima riva di Ligea",
    genre: "Mito antico",
    story:
      "Il Tirreno porta a riva il corpo della sirena Ligea. I marinai le scavano una tomba nella sabbia e il fiume Ocinaro ne lava il sepolcro. Nell’Alexandra attribuita a Licofrone la scena si svolge presso Terina. La posizione della tomba appartiene al mito.",
    context: {
      heading: "La riva della sirena e le strade di Terina",
      paragraphs: [
        "Nel passo dell’Alexandra riportato da LameziaTerme.it, l’Ocinaro è insieme un corso d’acqua e una divinità dalle corna sulla fronte. Dopo che i marinai hanno sepolto Ligea, è il fiume a prendersi cura di lei. La scena lega la sirena a un punto d’incontro fra acqua dolce e mare.",
        "Per cercare la città di Terina gli archeologi hanno seguito altri indizi. Nel 1865, in contrada Terravecchia, vennero alla luce alcuni gioielli. Le indagini sistematiche avviate nel 1997 a Sant’Eufemia Vetere hanno poi rivelato strade parallele e resti di abitazioni. Sono tracce della città antica. Il sepolcro di Ligea resta nel racconto poetico.",
      ],
      credit: "Città di Lamezia Terme · Area archeologica di Terina",
      url: "https://www.comune.lamezia-terme.cz.it/it/page/area-archeologica-di-terina",
    },
    credit: "LameziaTerme.it · Altre Sirene, con il passo dell’Alexandra",
    url: "https://www.lameziaterme.it/altre-sirene-quelle-del-mito-a-lamezia/",
  },
  {
    id: "lamo",
    zone: "eufemia",
    place: "Paludi della piana",
    title: "Lamo, il dio della palude",
    genre: "Leggenda",
    story:
      "Nella versione riferita da Vincenzo Villella, dalle paludi emerge una figura avvolta in una pelle di lupo. È Lamo, che trascina le ragazze nel mondo dei morti. Il racconto dà un volto alla paura della malaria nella piana di Sant’Eufemia.",
    context: {
      heading: "La piana prima della bonifica",
      paragraphs: [
        "Per immaginare il paesaggio di Lamo occorre tornare alla piana prima delle grandi opere di bonifica degli anni Trenta. Nella leggenda la paura di ammalarsi prende la forma di un rapitore. La pelle di lupo è il particolare che permette di riconoscerlo quando emerge dalla palude.",
        "Villella accosta Lamo a Lamia, figura femminile del mito greco che perde i propri figli. Nella versione lametina cambiano il protagonista e il pericolo che incarna. L’autore propone anche un legame fra Lamo, l’antico nome del fiume Amato e il nome della città. Questa etimologia resta una congettura.",
      ],
      credit: "Città di Lamezia Terme · Sant’Eufemia e la bonifica della piana",
      url: "https://comune.lamezia-terme.cz.it/it/page/sant-eufemia-lamezia",
    },
    credit: "Vincenzo Villella · Lamo",
    url: storico + "lamo.html",
  },
  {
    id: "portosalvo",
    zone: "eufemia",
    place: "Sant’Eufemia Marina e Porto Salvo",
    title: "La stella nella tempesta",
    genre: "Tradizione devozionale",
    story:
      "Il veliero è già in vista dell’approdo quando il mare si alza. Franceschino Gregoraci scorge una stella che illumina il volto di Maria e promette di dedicarle una chiesa se riuscirà a toccare terra. Alla promessa mantenuta la tradizione fa risalire l’origine della chiesa di Porto Salvo.",
    context: {
      heading: "Il mare nelle immagini del santuario",
      paragraphs: [
        "Antonio Zaffina, citato dalla Diocesi, colloca il veliero di ritorno da Napoli davanti a Sant’Eufemia Marina, fra le foci del Piscirò e del Bagni. La costa è già in vista. È proprio la distanza così breve fra la nave e la salvezza a rendere drammatica la promessa di Gregoraci.",
        "La prima testimonianza della chiesa indicata da Zaffina è una relazione del vescovo Domenico Angeletti del 1726. Vi compare una chiesa rurale fuori dalle mura. La storia del voto è tramandata dalla devozione popolare. Chi entra in chiesa può ritrovarne i motivi nelle immagini della Vergine fra le nubi, delle stelle e del mare in burrasca.",
      ],
      credit: "Diocesi di Lamezia Terme · Santuario di Maria SS. di Portosalvo",
      url: "https://www.diocesidilameziaterme.it/santuari/santuario-maria-ss-di-portosalvo",
    },
    credit:
      "Vincenzo Villella · Maria SS. di Porto Salvo, dal racconto di Zaffina",
    url: storico + "portosalvo.html",
  },
  {
    id: "scheria",
    zone: "eufemia",
    place: "Istmo fra i due golfi",
    title: "Scheria era qui?",
    genre: "Interpretazione",
    story:
      "Ulisse racconta le sue peregrinazioni alla corte di Alcinoo, re dei Feaci. Dove si trovava la loro terra? I fratelli Wolf hanno proposto di riconoscerla nell’istmo fra Sant’Eufemia e Squillace. È una lettura moderna della geografia dell’Odissea, tuttora discussa.",
    context: {
      heading: "Da un mare all’altro, passando per Tiriolo",
      paragraphs: [
        "Nella ricostruzione di Armin Wolf, Ulisse arriva sulla costa tirrenica alla foce dell’Amato. Qui incontra Nausicaa. Il viaggio prosegue via terra fino a Tiriolo, dove Wolf immagina la reggia di Alcinoo. Per ripartire verso Itaca l’eroe raggiunge il versante ionico, nei pressi di Roccelletta.",
        "Il dettaglio decisivo per questa lettura è la breve distanza fra i due golfi. L’approdo e la partenza avverrebbero su coste diverse. Wolf prova a far coincidere le indicazioni di rotta del poema con la geografia calabrese. Già nell’antichità esisteva però un’altra tradizione, che riconosceva la terra dei Feaci a Corcira, l’odierna Corfù.",
      ],
      credit: "Squillace.org · Il percorso di Ulisse secondo Armin Wolf",
      url: "https://www.squillace.org/squillace-ricorda-armin-wolf-studioso-che-lego-ulisse-alla-calabria/",
    },
    credit: "Vincenzo Villella · Scheria, la terra dei Feaci",
    url: storico + "scheria.html",
  },
];
