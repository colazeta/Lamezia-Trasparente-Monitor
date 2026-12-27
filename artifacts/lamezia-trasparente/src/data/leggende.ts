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
  word?: { id: string; label: string };
  story: [string, string, ...string[]];
  onward: { id: string; lead: string };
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
    word: { id: "jestima", label: "jestima" },
    zone: "zangarona",
    place: "Cave di marmo nero",
    title: "L’anello delle Fate delle Grutte",
    genre: "Leggenda",
    story: [
      "A quelle nozze, a Zangarona, c’era un posto per ciascun invitato. Tanti invitati, altrettante sedie. Ed era proprio questo il guaio.",
      "Tutto era cominciato nei boschi sopra il paese, dove un contadino aveva trovato un anello. Sotto quegli alberi, a mezzogiorno, venivano a ballare le Fate delle Grutte. Abitavano nelle cave di marmo nero e si lasciavano vedere volentieri. A chi le trattava bene, si diceva, portavano fortuna.",
      "Una di loro aveva perso l’anello durante il ballo. Il contadino, invece di restituirglielo, lo regalò alla donna che amava. Poi, per paura che si scoprisse la cosa, si affrettò a sposarla.",
      "Ora, a Zangarona, quando si preparava la tavola per le nozze, si usava lasciare un posto vuoto. Era così che si invitavano le fate. E lo sposo, che fra tutte le ospiti ne temeva una in particolare, quel posto non lo fece preparare.",
      "Le fate se ne accorsero. Lanciarono una jestima sull’anello e su chiunque lo tenesse con sé. Perciò, se un giorno fra quelle pietre vedi luccicare qualcosa, ricorda come finisce la storia. La jestima si scioglierà solo quando l’anello tornerà al dito della fata che lo perse.",
    ],
    onward: {
      id: "canne",
      lead: "A Zangarona si balla a mezzogiorno. A Nicastro, per incontrare le fate, bisogna aspettare che il rione si addormenti.",
    },
    context: {
      heading: "Le Grutte e il marmo nero",
      paragraphs: [
        "Nei boschi di Zangarona, borgo di origine arbëreshe, si estraeva il marmo nero. La Diocesi ricorda che da una cava vicina al paese proveniva anche la pietra della nicchia dietro l’altare di Santa Maria delle Grazie. Felicia Villella colloca la dimora delle fate in una delle cave, senza indicarne l’ingresso.",
        "Jestima è la parola dialettale che Villella usa per la maledizione. Nella sua versione, a scatenarla è l’offesa ricevuta al banchetto. Il posto vuoto a tavola è un particolare di questa testimonianza. Quanto fosse diffusa l’usanza resta da documentare.",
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
    story: [
      "Aspetta che a San Teodoro si spenga l’ultima luce. Dal vicolo, anche dove le case nascondono il torrente, puoi ancora seguire il Canne a orecchio.",
      "È a quest’ora, raccontano a Nicastro, che lungo le sponde cominciano a svuotarsi le grotte. Una dopo l’altra ne escono le fate. Per ritrovarle bisogna alzare lo sguardo, fin dove il castello si staglia sopra il rione.",
      "Si aggirano fra i ruderi, poi si infilano negli stessi vicoli che gli abitanti hanno appena lasciato per andare a dormire. A seguirle fin qui, verrebbe da pensare che la loro meta fosse il castello.",
      "Ma la strada delle fate fa un giro. Le riporta giù, lungo il Canne. Ed è sulle rive, nel buio, che si fermano a raccogliere quello per cui sono uscite di casa. Fiori, bacche e miele.",
    ],
    onward: {
      id: "veterana",
      lead: "Dal Canne alza gli occhi al castello. Poi voltati verso il colle di fronte.",
    },
    context: {
      heading: "Le altre notti di San Teodoro",
      paragraphs: [
        "Le grotte lungo il Canne ricorrono sia nel racconto riportato da Vincenzo Villella sia nell’itinerario del Museo digitale dell’olio. Per distinguere queste fate da quelle di Zangarona basta guardare l’ora. Le une escono quando il rione dorme, le altre si mostrano in pieno sole.",
        "Villella lega la fioritura dei racconti sul castello al terremoto del 1638 e ricorda la raccolta di don Pietro Bonacci. Fra quelle mura, di notte, si muoverebbe anche una chioccia con dodici pulcini d’oro. Una maga fa la guardia e tiene lontano chi tenta di avvicinarsi.",
      ],
      credit: "Vincenzo Villella · Il castello di Nicastro",
      url: "https://www.lameziastorica.it/castello-mito.html",
    },
    credit: "Museo digitale dell’olio · La strada dell’olio, tappa 2",
    url: "https://museodigitaleolio.it/it/wp-content/uploads/sites/2/2023/11/LASTRA1.pdf",
  },
  {
    id: "veterana",
    zone: "nicastro",
    place: "Chiesa della Veterana",
    title: "Il colle di fronte al castello",
    genre: "Leggenda di fondazione",
    word: { id: "cucchiarelle", label: "cucchiarelle" },
    story: [
      "Per raccontare come nacque la Veterana, a Nicastro si comincia dall’altra parte della valle. Si entra nel castello.",
      "Qui, secondo la leggenda, abitava una figlia di Federico II. Una notte le apparve in sogno la Madonna delle Grazie. Voleva una chiesa e aveva già scelto dove farla costruire.",
      "Alla ragazza, una volta sveglia, sarebbe bastato affacciarsi. Il punto che la Madonna le aveva indicato era sul colle di fronte.",
      "Oggi puoi fare il percorso al contrario. Mettiti davanti alla Veterana e cerca con lo sguardo il castello. È da lassù che, nel racconto, qualcuno vide per la prima volta una chiesa dove ancora non c’era.",
    ],
    onward: {
      id: "ingrid",
      lead: "Torniamo al castello. Stavolta, nel buio, si sente il passo di un cavallo.",
    },
    context: {
      heading: "Perché la chiamano anche chiesa delle Cucchiarelle?",
      paragraphs: [
        "Il sogno è il racconto che spiega la scelta del colle. La data del 1240 appartiene alla versione raccolta dal FAI. Da sola, la leggenda non permette di datare la costruzione.",
        "L’altro nome della chiesa viene da un gesto di Pasqua. Prima di entrare, i fedeli toccano le piccole lamine appese alla porta. La loro forma ricorda i cucchiai di legno della cucina. La tradizione le lega a una concessione di indulgenze di Paolo III del 1542.",
      ],
      credit: "Meraviglie di Calabria · Il Museo diocesano e le Cucchiarelle",
      url: "https://www.meravigliedicalabria.it/museo-diocesano-di-lamezia-terme-storie-di-memoria-e-bellezza/",
    },
    credit: "FAI · I Luoghi del Cuore, Chiesa della Veterana",
    url: "https://fondoambiente.it/luoghi/chiesa-della-veterana/1000?ldc=",
  },
  {
    id: "ingrid",
    zone: "nicastro",
    place: "Castello normanno-svevo",
    title: "Ingrid e Gerlando",
    genre: "Leggenda",
    story: [
      "Di notte, sotto il castello di Nicastro, c’è chi giura di sentire un cavallo. A chi appartenga, in paese, lo sanno. Eppure l’ultima volta che qualcuno vide il cavaliere, lo vide fuggire.",
      "Si chiamava Gerlando. Era un paggio alla corte di Federico II. L’imperatore gli aveva affidato il servizio di Ingrid, una trovatella che aveva cresciuto come una figlia. I due si erano innamorati.",
      "Quando Federico lo venne a sapere, minacciò di morte il ragazzo. Fu Ingrid ad avvertirlo. Quella notte, per una fortuna che nessuno dei due avrebbe potuto prevedere, la porta principale del castello era aperta.",
      "Gerlando saltò a cavallo e raggiunse il bosco sopra la fortezza. I soldati mandati a riprenderlo tornarono a mani vuote. Per Ingrid, rimasta a corte, si chiuse invece la porta di una stanza.",
      "Di Gerlando nessuno seppe più nulla. Poi, attorno alle mura, si tornò a sentire quel rumore. Dicono che sia il paggio, che da allora gira intorno al castello in cerca di Ingrid.",
    ],
    onward: {
      id: "caronte",
      lead: "Lasciamo il bosco di Nicastro per le sorgenti di Sambiase. Qui il primo indizio si sente sulla pelle.",
    },
    context: {
      heading: "La stanza di Enrico",
      paragraphs: [
        "Nel racconto di Vincenzo Villella, la stanza destinata a Ingrid è quella in cui Federico II avrebbe già rinchiuso il figlio Enrico. La memoria della prigionia di Enrico entra così nella leggenda. La fonte non permette di identificare il vano fra le rovine.",
        "La storia ha trovato anche un’altra voce. Francesco Polopoli, Maurizio Carnevali e Francesca Prestia ne hanno tratto una fiaba musicale presentata nelle scuole, come racconta Italiani.it.",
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
    story: [
      "Immagina di avvicinare la mano all’acqua nel punto in cui affiora dalla roccia, a Caronte. Ti aspetti il freddo di una sorgente di montagna. Invece l’acqua è già calda.",
      "Da dove viene quel calore? Vincenzo Villella prova a guardare la sorgente con gli occhi di chi, per vivere, aspettava che il grano spuntasse e che le bestie avessero piccoli.",
      "Nella sua ricostruzione, chi si avvicinava all’acqua poteva riconoscervi il calore di un corpo. Quello della terra stessa, immaginata come una madre. Villella le dà un nome antico, Potnia, la Signora.",
      "Dalla Signora dipendeva la fortuna di un raccolto. Poteva riempire di spighe un campo e di animali un recinto. E l’anno dopo, su quella stessa terra, poteva lasciare il contadino ad aspettare invano. È così che, nella lettura di Villella, alla gratitudine per l’acqua si accompagna un poco di paura.",
    ],
    onward: {
      id: "ligea",
      lead: "Dalla sorgente scendiamo al mare. Alla foce di un altro corso d’acqua ci aspetta una sirena.",
    },
    context: {
      heading: "Il calore che viene dalla terra",
      paragraphs: [
        "Nella sua descrizione di Sambiase, il Comune riprende una pagina dello storico Gabriele Barrio. Accanto al miele, all’olio e al vino del territorio, Barrio ricorda i bagni di acqua calda e sulfurea. La sorgente compare così fra le cose per cui il paese era conosciuto.",
        "Villella si spinge a immaginare un luogo di culto ricavato in una delle grotte di Caronte. È un’ipotesi dell’autore. La testimonianza di Barrio riguarda le acque termali e non offre riscontri sull’esistenza di un santuario preistorico.",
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
    story: [
      "Nella storia di Ulisse le sirene restano indietro, mentre la nave si allontana. Per ritrovare Ligea bisogna lasciare che la nave vada e restare con loro.",
      "Secondo una versione del mito, quando capirono che il loro canto non era riuscito a trattenere il navigante, le sirene si gettarono in mare. Le correnti del Tirreno le separarono.",
      "Partenope arrivò sulla costa dove sarebbe sorta Napoli. Leucosia fu portata verso il lido di Posidonia, l’odierna Paestum. Ligea andò più lontano, fino alla spiaggia di Terina, nel golfo che oggi chiamiamo di Sant’Eufemia.",
      "Lì alcuni marinai trovarono il suo corpo. Scelsero per lei un tratto di sabbia vicino alla foce dell’Ocinaro e la seppellirono.",
      "A questo punto del racconto i marinai possono riprendere il mare. A vegliare su Ligea rimane il fiume. Il mare ha portato Ligea fin qui. Ora è l’acqua dolce dell’Ocinaro a lavarne il sepolcro.",
    ],
    onward: {
      id: "lamo",
      lead: "Voltiamo le spalle alla spiaggia. Dove l’acqua ristagnava nella piana, si raccontava di una figura avvolta in una pelle di lupo.",
    },
    context: {
      heading: "La riva della sirena e le strade di Terina",
      paragraphs: [
        "Il finale sulla spiaggia viene dall’Alexandra, poema attribuito a Licofrone. Nel passo ripreso da LameziaTerme.it l’Ocinaro ha una fronte ornata di corna. È insieme il fiume e la divinità che lo abita. La tomba della sirena appartiene alla geografia del mito.",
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
    story: [
      "Per cercare Lamo, prova a togliere dalla piana di Sant’Eufemia le strade e i canali della bonifica. Lascia che l’acqua si allarghi nei punti più bassi e che il confine fra terra e palude diventi difficile da vedere.",
      "È da quel confine che, nella leggenda raccolta da Vincenzo Villella, si fa avanti una figura. A distinguerla è la pelle di lupo che le copre il corpo.",
      "Lo chiamano Lamo. Viene dal mondo dei morti, sale sulla terra per rapire le ragazze e le trascina con sé nel Tartaro. Per placarlo, dice il racconto, ogni anno gli abitanti devono offrirgli una vita umana.",
      "E l’anno dopo? L’anno dopo la palude è ancora lì. Anche la paura che qualcuno si ammali e muoia ritorna. A quella paura, nella piana, la leggenda ha dato un nome e una pelle di lupo.",
    ],
    onward: {
      id: "nube",
      lead: "Nella stessa piana un viaggiatore del Seicento racconta di aver visto sparire un paese.",
    },
    context: {
      heading: "La piana prima della bonifica",
      paragraphs: [
        "Il Comune di Lamezia Terme ricorda come la bonifica degli anni Trenta abbia trasformato la piana di Sant’Eufemia. Il legame fra Lamo e la malaria si trova nel racconto riportato da Vincenzo Villella. Il sacrificio annuale è un motivo della leggenda, privo qui di riscontri storici.",
        "Villella accosta Lamo a Lamia, figura femminile del mito greco che perde i propri figli. Nella versione lametina cambiano il protagonista e il pericolo che incarna. L’autore propone anche un legame fra Lamo, l’antico nome del fiume Amato e il nome della città. Questa etimologia resta una congettura.",
      ],
      credit: "Città di Lamezia Terme · Sant’Eufemia e la bonifica della piana",
      url: "https://comune.lamezia-terme.cz.it/it/page/sant-eufemia-lamezia",
    },
    credit: "Vincenzo Villella · Lamo",
    url: storico + "lamo.html",
  },
  {
    id: "nube",
    zone: "eufemia",
    place: "Piana di Sant’Eufemia e abbazia di Santa Maria",
    title: "La nube sopra Sant’Eufemia",
    genre: "Racconto di viaggio",
    story: [
      "Quando la terra smise di tremare, Athanasius Kircher e i suoi compagni lasciarono la presa sugli arbusti. Durante la scossa, racconta il gesuita, si erano aggrappati a quel che avevano trovato per restare in piedi.",
      "Era la domenica delle Palme del 1638. Il gruppo si preparava a riprendere il viaggio. Sant’Eufemia era già in vista.",
      "Kircher tornò a guardare in quella direzione. Il cielo era sereno, eppure una nube scura copriva proprio l’abitato. I viaggiatori aspettarono che si diradasse.",
      "Quando la nube passò, Kircher scrive di aver visto un lago dove prima distingueva le case. Cercò qualcuno a cui chiedere cosa fosse accaduto. Non vide nessuno a cui rivolgere la domanda.",
    ],
    onward: {
      id: "portosalvo",
      lead: "Ora guardiamo la piana dal mare, con gli occhi di un uomo che non riesce a raggiungerla.",
    },
    context: {
      heading: "Che cosa resta dell’abbazia",
      paragraphs: [
        "Galli, Muto e Peronace riportano il passo del Mundus Subterraneus e collocano la scena il 28 marzo, dopo le scosse del sabato. Il lago è ciò che Kircher riferisce di aver visto a distanza. Il racconto non basta a tracciarne i confini o a stabilire quali edifici fossero sommersi.",
        "Per ritrovare la chiesa dell’abbazia si può partire dal pavimento. Gli scavi nel presbiterio hanno messo in luce un mosaico normanno. Il Museo archeologico lametino conserva frammenti di pavimentazione, marmi e intonaci dipinti provenienti dal complesso.",
      ],
      credit: "Comune di Lamezia Terme · Museo archeologico lametino, sezione medievale",
      url: "https://www.comune.lamezia-terme.cz.it/it/page/museo-archeologico-lametino",
    },
    credit: "Athanasius Kircher · Mundus Subterraneus, citato da Galli, Muto e Peronace, p. 4",
    url: "https://bgo.ogs.it/sites/default/files/pdf/bgo00500_Galli.pdf#page=4",
  },
  {
    id: "portosalvo",
    zone: "eufemia",
    place: "Sant’Eufemia Marina e Porto Salvo",
    title: "La stella nella tempesta",
    genre: "Tradizione devozionale",
    story: [
      "Dal veliero si vedeva già la banchina di Sant’Eufemia Marina. Dopo il viaggio da Napoli, a Franceschino Gregoraci restava da percorrere soltanto l’ultimo tratto di mare, fra le foci del Piscirò e del Bagni.",
      "Fu lì che li sorprese la tempesta. I marinai provarono più volte a portare la nave all’approdo. Ogni volta il mare li respingeva. Intanto scendeva la sera e fra poco, dalla nave, sarebbe stato difficile perfino distinguere la costa.",
      "Gregoraci alzò gli occhi. Vide una stella e, nel chiarore che faceva fra le nubi, il volto di una donna. Vi riconobbe la Madonna.",
      "Fece un voto. Se fosse riuscito a mettere piede a terra, avrebbe fatto costruire una chiesa in suo onore.",
      "La storia che si tramanda al santuario dice che Gregoraci si salvò e mantenne la promessa. Di quell’ultimo tratto di mare, così breve a guardarlo dalla nave, sarebbe rimasto il ricordo nel nome della chiesa. Porto Salvo.",
    ],
    onward: {
      id: "scheria",
      lead: "Un’altra tempesta, un’altra spiaggia. E se sulla costa di Sant’Eufemia fosse approdato anche Ulisse?",
    },
    context: {
      heading: "Il mare nelle immagini del santuario",
      paragraphs: [
        "Fra le diverse storie sulla nascita della chiesa, Antonio Zaffina tramanda quella del veliero. La Diocesi e Vincenzo Villella riprendono entrambi la sua ricostruzione. Il 15 settembre 1989 la chiesa è diventata santuario diocesano, dopo quelli di Conflenti e Dipodi.",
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
    story: [
      "Un uomo si trascina a riva dopo un naufragio. La tempesta gli ha portato via la zattera che si era costruito per lasciare l’isola di Calipso. Dopo sette anni passati a desiderare il ritorno a casa, è di nuovo a terra e non sa nemmeno dove si trovi.",
      "L’uomo è Ulisse. La giovane che lo accoglie si chiama Nausicaa ed è la figlia di Alcinoo, re dei Feaci. Alla corte di suo padre, finalmente al sicuro, Ulisse racconterà il viaggio che lo ha portato fin lì. Saranno poi i marinai di Alcinoo a ricondurlo a Itaca.",
      "Fin qui siamo nell’Odissea. Adesso prova a rifare il viaggio con una carta della Calabria davanti, come ha fatto lo storico Armin Wolf.",
      "Metti il dito sulla foce dell’Amato, dove Wolf immagina l’incontro con Nausicaa. Risali verso Tiriolo, il luogo che propone per la reggia. Da qui, per rimettere Ulisse in mare, da che parte scenderesti?",
      "Wolf prosegue verso est, fino a Roccelletta. L’eroe sarebbe arrivato dal Tirreno e ripartito dallo Ionio. Per passare da un mare all’altro gli sarebbe bastato attraversare l’istmo.",
    ],
    onward: {
      id: "anello",
      lead: "Per ricominciare il viaggio, saliamo dalla piana fino a Zangarona. Ci hanno invitati a un matrimonio.",
    },
    context: {
      heading: "Dove cercare la terra dei Feaci?",
      paragraphs: [
        "Armin e Hans Wolf hanno provato a ricostruire il viaggio di Ulisse a partire dalle indicazioni di rotta del poema. Nella lettura calabrese è decisiva la breve distanza fra i golfi di Sant’Eufemia e Squillace. I luoghi che abbiamo attraversato sulla carta sono le loro proposte di identificazione.",
        "Un’altra tradizione, già antica, collocava i Feaci a Corcira, l’odierna Corfù. Vincenzo Villella ricorda che gli abitanti avevano dedicato un santuario ad Alcinoo e dato il suo nome a un porto. La questione della localizzazione di Scheria rimane aperta.",
      ],
      credit: "Squillace.org · Il percorso di Ulisse secondo Armin Wolf",
      url: "https://www.squillace.org/squillace-ricorda-armin-wolf-studioso-che-lego-ulisse-alla-calabria/",
    },
    credit: "Vincenzo Villella · Scheria, la terra dei Feaci",
    url: storico + "scheria.html",
  },
];
