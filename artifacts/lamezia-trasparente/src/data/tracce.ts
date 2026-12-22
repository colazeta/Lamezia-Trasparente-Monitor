// Editorial selection, not a complete census. See docs/tracce-del-lametino.md.
export type Source = { label: string; url: string };

/** A place or an object to look at, or a name to listen to when `heard`. */
export type Sight = {
  title: string;
  text: string;
  heard?: true;
  /** Place id in the Atlante territoriale. */
  atlas?: string;
  sources: Source[];
};

/** A place name still in use, with the meaning proposed by the source. */
export type PlaceName = { name: string; meaning: string; atlas: string };

/** `voce` is the entry id in the Vocabolario, which holds the citations. */
export type Word = { voce: string; lemma: string; italian: string };

export type Period = {
  id: string;
  name: string;
  years: string;
  note?: string;
  sights: Sight[];
  names?: { items: PlaceName[]; source: Source };
  words: Word[];
};

const repertoire: Source = {
  label: "Repertorio lametino",
  url: "https://www.sambiase.com/documenti/dialettus.pdf",
};
const castle: Source = {
  label: "FAI",
  url: "https://fondoambiente.it/luoghi/castello-svevo-normanno",
};
const catalogue: Source = {
  label: "Beni culturali",
  url: "https://sigecweb.beniculturali.it/sigec/item/print/ICCD15391860",
};
const survey: Source = {
  label: "Rivista Layers",
  url: "https://ojs.unica.it/index.php/layers/article/download/3473/3446",
};
const stateArchive: Source = {
  label: "Archivio di Stato",
  url: "https://www.movio.beniculturali.it/ascz/cartografiaarchiviodistatocatanzaro/it/67/paesaggio-agrario",
};
const cathedral: Source = {
  label: "Regione Calabria",
  url: "https://calabriastraordinaria.it/luoghi/cattedrale-dei-santi-pietro-e-paolo-lamezia-terme",
};
const curinga: Source = {
  label: "Italia.it",
  url: "https://www.italia.it/it/calabria/catanzaro/curinga",
};
const lamezia: Source = {
  label: "Italia.it",
  url: "https://www.italia.it/it/calabria/lamezia-terme",
};
const landing: Source = {
  label: "Weapons and Warfare",
  url: "https://weaponsandwarfare.com/?p=3810",
};
const castleId = "edificio:castello-normanno-svevo";
const oldTown = "quartiere:nicastro";
const eufemia = "loc:07916010012";
const caronte = "loc:07916010004";

/** From the surface down: the most recent period comes first. */
export const periods: Period[] = [
  {
    id: "borbone",
    name: "Borbone",
    years: "1734–1860",
    sights: [
      {
        title: "I boschi dei conventi",
        text: "Dopo il terremoto del 1783 la Cassa Sacra incamerò i beni di molti ordini religiosi. Una pianta del 1795 disegna il bosco tolto ai Riformati di Nicastro.",
        sources: [
          stateArchive,
          {
            label: "Cassa Sacra",
            url: "https://movio.beniculturali.it/ascz/cartografiaarchiviodistatocatanzaro/it/42/cattedrali-e-chiese",
          },
        ],
      },
      {
        title: "Il lago Imbutillo",
        text: "Una carta del 1834 mostra il lago che si voleva bonificare nella marina di Acconia, fra l’Amato e l’Angitola.",
        sources: [stateArchive],
      },
      {
        title: "Mitoio nel 1844",
        text: "Il rilievo del bosco conta castagni, cerri, querce ed elci. Il nome è molto più antico e lo ritrovi fra i bizantini.",
        atlas: "loc:07916020032",
        sources: [stateArchive],
      },
    ],
    words: [],
  },
  {
    id: "francesi",
    name: "Francesi",
    years: "1799 e 1806–1815",
    sights: [
      {
        title: "Sambiase diventa comune",
        text: "Era un casale di Nicastro. Il generale Championnet lo riconobbe comune nel 1799, e nel 1811 diventò capoluogo di circondario.",
        atlas: "quartiere:sambiase",
        heard: true,
        sources: [
          {
            label: "Archivi SIUSA",
            url: "https://siusa-archivi.cultura.gov.it/cgi-bin/siusa/pagina.pl?TipoPag=prodente&Chiave=33355",
          },
        ],
      },
      {
        title: "Il bastione in prima linea",
        text: "Il 1º luglio 1806 gli inglesi sbarcarono nel golfo per combattere i francesi. Si schierarono fra Sant’Eufemia e il mare, attorno al Bastione di Malta.",
        atlas: "loc:07916026603",
        sources: [landing],
      },
      {
        title: "Un quartiere di Londra",
        text: "Tre giorni dopo gli inglesi vinsero nella piana di Maida. Da quella battaglia viene il nome di Maida Vale.",
        heard: true,
        sources: [
          {
            label: "British Battles",
            url: "https://britishbattles.com/battle-of-maida",
          },
          landing,
        ],
      },
    ],
    words: [],
  },
  {
    id: "spagnoli",
    name: "Aragonesi e spagnoli",
    years: "1442–1707",
    sights: [
      {
        title: "Bastione di Malta",
        text: "Una torre costiera del 1550 circa, voluta dal viceré Pedro de Toledo contro gli attacchi dal mare. È nello stemma della città.",
        atlas: "loc:07916026603",
        sources: [
          {
            label: "FAI",
            url: "https://fondoambiente.it/luoghi/bastione-di-malta",
          },
        ],
      },
      {
        title: "Il campanile della cattedrale",
        text: "La cattedrale fu ricostruita dal 1640, dopo il terremoto. Il campanile è ancora quello: cerca la meridiana e il disco di pietra con i numeri romani.",
        atlas: oldTown,
        sources: [cathedral],
      },
      {
        title: "Gli appunti di Campanella",
        text: "Il filosofo studiò a Nicastro fra il 1585 e il 1587. Nella Casa del Libro Antico ci sono volumi con le sue note a margine.",
        atlas: oldTown,
        sources: [
          {
            label: "V. Zaffino",
            url: "https://www.degruyterbrill.com/document/doi/10.1515/9783111560229-011/pdf",
          },
          lamezia,
        ],
      },
      {
        title: "Zangarona",
        text: "Gli albanesi arrivarono nel Quattrocento come profughi, non come dominatori. In chiesa si recita ancora il Padre Nostro in arbëreshë.",
        atlas: "loc:07916010014",
        sources: [
          { label: "FAI", url: "https://fondoambiente.it/luoghi/zangarona" },
        ],
      },
    ],
    words: [
      { voce: "scampari", lemma: "scampàri", italian: "spiovere" },
      { voce: "ammurzari", lemma: "ammurzari", italian: "fare merenda" },
      { voce: "atturrari", lemma: "atturrari", italian: "tostare" },
      { voce: "vrasa", lemma: "vrasa", italian: "brace" },
      { voce: "tuselli", lemma: "tusèlli", italian: "baldacchini" },
    ],
  },
  {
    id: "angioini",
    name: "Angioini",
    years: "1266–1442",
    sights: [
      {
        title: "Le torri rotonde del castello",
        text: "Fra l’età angioina e quella dei viceré il castello fu adattato alle armi da fuoco. Le quattro torri cilindriche appartengono a questi rifacimenti.",
        atlas: castleId,
        sources: [castle],
      },
      {
        title: "La Giudecca",
        text: "Dal Duecento al Cinquecento una comunità ebraica visse al Timpone, sotto il castello. L’acqua del Barisco e del Canne muoveva i mulini e serviva a conciare e tingere.",
        atlas: oldTown,
        sources: [
          {
            label: "Regione Calabria",
            url: "https://calabriastraordinaria.it/idee-di-viaggio/lebraismo-in-calabria-tra-fede-arte-e-tradizione",
          },
        ],
      },
    ],
    note: "Le parole francesi possono essere normanne, angioine o più recenti.",
    words: [
      { voce: "vinella", lemma: "vinella", italian: "vicolo" },
      { voce: "vucciria", lemma: "vuccirìa", italian: "macelleria" },
      { voce: "accattari", lemma: "accattari", italian: "comprare" },
      { voce: "buffetta", lemma: "buffetta", italian: "tavolo" },
      { voce: "spergia", lemma: "spèrgia", italian: "albicocca" },
    ],
  },
  {
    id: "svevi",
    name: "Svevi",
    years: "1194–1266",
    sights: [
      {
        title: "La torre a cinque lati",
        text: "Federico II ampliò il castello e vi aggiunse il mastio. La pianta a pentagono si riconosce ancora.",
        atlas: castleId,
        sources: [castle],
      },
      {
        title: "La prigione di Enrico",
        text: "Nel castello Federico II fece rinchiudere il figlio, che aveva congiurato contro di lui.",
        atlas: castleId,
        sources: [catalogue],
      },
      {
        title: "Il falco di Federico",
        text: "La statua è moderna, ma segui lo sguardo. L’imperatore ha un falco sul braccio destro ed è rivolto verso il castello.",
        atlas: oldTown,
        sources: [lamezia],
      },
      {
        title: "Pitizzanni",
        text: "Un nome per metà greco e per metà germanico, da un luogo umido e avvallato. Un elenco di termini locali lo dà come molto probabilmente nato in età sveva.",
        heard: true,
        sources: [repertoire],
      },
    ],
    note: "La fonte dà queste parole come germaniche, senza indicare un’epoca.",
    words: [
      { voce: "cruaccu", lemma: "crùaccu", italian: "uncino" },
      { voce: "ganga", lemma: "ganga", italian: "guancia" },
      { voce: "fhauda", lemma: "fhàuda", italian: "lembo dell’abito" },
    ],
  },
  {
    id: "normanni",
    name: "Normanni",
    years: "1057–1194",
    sights: [
      {
        title: "Abbazia di Santa Maria",
        text: "Roberto il Guiscardo la fondò dove sorgeva un monastero bizantino. Nei muri senza intonaco si vedono pietre e mattoni presi da Terina, la città greca.",
        atlas: eufemia,
        sources: [
          {
            label: "Regione Calabria",
            url: "https://calabriastraordinaria.it/luoghi/abbazia-benedettina-di-santeufemia-lamezia-terme",
          },
        ],
      },
      {
        title: "Quattro colonne fuori posto",
        text: "Sono incastrate nella facciata di San Giovanni Battista, a Sant’Eufemia Vetere. Vengono dall’abbazia.",
        atlas: eufemia,
        sources: [survey],
      },
      {
        title: "Castello di Nicastro",
        text: "I normanni fortificarono la collina nella seconda metà dell’XI secolo, probabilmente sopra una difesa bizantina.",
        atlas: castleId,
        sources: [castle],
      },
      {
        title: "Santi Pietro e Paolo",
        text: "Nel 1100 la contessa Eremburga, nipote del Guiscardo, dedicò a loro la cattedrale. L’edificio crollò nel 1638. La dedica è rimasta.",
        atlas: oldTown,
        heard: true,
        sources: [cathedral],
      },
    ],
    words: [],
  },
  {
    id: "arabi",
    name: "Arabi",
    years: "IX–XI secolo",
    note: "Nelle fonti consultate non c’è un dominio stabile sul Lametino. Restano le parole, alcune forse arrivate attraverso altre lingue.",
    sights: [],
    words: [
      { voce: "giarra", lemma: "giàrra", italian: "giara da olio" },
      {
        voce: "cibbia",
        lemma: "cìbbia",
        italian: "vasca per l’irrigazione",
      },
      { voce: "catusu", lemma: "catùsu", italian: "canale di scolo" },
      { voce: "caciuaffulu", lemma: "caciùaffulu", italian: "carciofo" },
      {
        voce: "giurgiulena",
        lemma: "giurgiulèna",
        italian: "dolce di sesamo e miele",
      },
      {
        voce: "scirubbetta",
        lemma: "scirubbetta",
        italian: "sorbetto di neve e vino cotto",
      },
      { voce: "tavutu", lemma: "tavutu", italian: "bara" },
    ],
  },
  {
    id: "bizantini",
    name: "Bizantini",
    years: "VI–XI secolo",
    sights: [
      {
        title: "Nicastro, castello nuovo",
        text: "In età bizantina la città si chiamava Neocastron, che in greco vuol dire proprio questo.",
        atlas: oldTown,
        heard: true,
        sources: [catalogue],
      },
      {
        title: "Sambiase, San Biagio",
        text: "Il nome del paese viene dal santo e dalla chiesa che gli era dedicata.",
        atlas: "quartiere:sambiase",
        heard: true,
        sources: [
          {
            label: "Comune",
            url: "https://www.comune.lamezia-terme.cz.it/it/vivere/753646",
          },
        ],
      },
      {
        title: "Caronte, quaranta",
        text: "Il nome delle terme sembra nascere dai Quaranta Martiri, più che dal traghettatore. Dentro il complesso termale restano un pezzo di facciata e tratti di muro della loro chiesa.",
        atlas: caronte,
        sources: [
          {
            label: "Beni abbandonati",
            url: "https://beniabbandonati.cultura.gov.it/beni/chiesa-dei-santi-quaranta-martiri/",
          },
          {
            label: "Città Nuova",
            url: "https://www.cittanuova.it/la-scoperta-dellacqua-calda/",
          },
        ],
      },
      {
        title: "La gurna",
        text: "Si chiama così la vasca naturale all’aperto delle terme. La parola viene forse dal greco e indicava una pietra scavata.",
        atlas: caronte,
        heard: true,
        sources: [lamezia, repertoire],
      },
      {
        title: "Sant’Elia Vecchio, a Curinga",
        text: "Un eremo dell’XI secolo vicino al grande platano. Un’iscrizione fa pensare a una fondazione bizantina.",
        sources: [
          curinga,
          {
            label: "A. Magnelli",
            url: "https://flore.unifi.it/handle/2158/1238238",
          },
        ],
      },
    ],
    note: "I nomi e le parole greche possono essere bizantini o più antichi.",
    names: {
      items: [
        {
          name: "Mitoio",
          meaning: "podere di un convento",
          atlas: "loc:07916020032",
        },
        {
          name: "Bucolia",
          meaning: "mandria di buoi",
          atlas: "loc:07916020006",
        },
        { name: "Carrà", meaning: "bosco di cerri", atlas: "loc:07916030006" },
        { name: "Caria", meaning: "albero di noce", atlas: "loc:07916026613" },
        { name: "Vonio", meaning: "altura", atlas: "loc:07916026651" },
      ],
      source: repertoire,
    },
    words: [
      { voce: "catuaju", lemma: "catúaju", italian: "sottoscala" },
      { voce: "grasta", lemma: "grasta", italian: "vaso da fiori" },
      { voce: "ncignari", lemma: "'ncignari", italian: "inaugurare" },
      { voce: "strumbulu", lemma: "strùmbulu", italian: "trottola" },
      { voce: "ciaramiru", lemma: "ciaramíru", italian: "tegola" },
      { voce: "scifhu", lemma: "scifhu", italian: "truogolo" },
    ],
  },
  {
    id: "romani",
    name: "Romani",
    years: "III sec. a.C. – V sec. d.C.",
    sights: [
      {
        title: "Un sarcofago per fonte battesimale",
        text: "È nella chiesa di San Giovanni Battista, a Sant’Eufemia Vetere, e risale al III secolo. Sulla fronte un putto regge due festoni con due Meduse.",
        atlas: eufemia,
        sources: [survey],
      },
      {
        title: "Un mosaico davanti al Carmine",
        text: "A Sambiase, nel piazzale della chiesa, gli scavi hanno trovato un pavimento romano con figure geometriche nere su fondo bianco.",
        atlas: "quartiere:sambiase",
        sources: [survey],
      },
      {
        title: "Aquae Angae",
        text: "Una stazione sulla strada per Reggio, segnata in un’antica carta. C’è chi la riconosce nelle terme di Caronte e chi la cerca più a valle, verso Bosco Amatello.",
        atlas: caronte,
        sources: [survey],
      },
      {
        title: "Le terme di Acconia",
        text: "Facevano parte di una grande villa, nel territorio di Curinga. I muri sono ancora in piedi quasi per intero.",
        sources: [curinga],
      },
    ],
    words: [
      { voce: "trappitu", lemma: "trappitu", italian: "frantoio" },
      { voce: "crivu", lemma: "crivu", italian: "crivello" },
      { voce: "antura", lemma: "antùra", italian: "poco fa" },
      {
        voce: "abbacari",
        lemma: "abbacàri",
        italian: "avere tempo libero",
      },
      {
        voce: "strina-dono",
        lemma: "strina",
        italian: "strenna, dono augurale",
      },
    ],
  },
  {
    id: "brettii",
    name: "Brettii",
    years: "IV–III sec. a.C.",
    sights: [
      {
        title: "La prima città a cadere",
        text: "Secondo Diodoro, Terina fu la prima città greca conquistata dai Brettii, intorno al 356 a.C.",
        atlas: eufemia,
        heard: true,
        sources: [
          {
            label: "W. Smith",
            url: "https://www.gtp.gr/destinations/terina",
          },
        ],
      },
      {
        title: "Le tombe di San Sidero",
        text: "Scavate nel 2010, hanno riti funebri diversi l’uno accanto all’altro. Per gli archeologi è il segno di greci e brettii che vivevano insieme.",
        sources: [survey],
      },
    ],
    words: [],
  },
  {
    id: "greci",
    name: "Greci",
    years: "VI–III sec. a.C.",
    sights: [
      {
        title: "Terina",
        text: "Una colonia di Crotone. A Iardini di Renda gli scavi hanno riportato alla luce strade parallele larghe 6,30 metri, case e un ampio cortile.",
        atlas: eufemia,
        sources: [survey],
      },
      {
        title: "La firma del damiurgo",
        text: "Un frammento di bronzo trovato nel 2002 porta la firma del magistrato della città. È dell’inizio del V secolo a.C.",
        atlas: eufemia,
        sources: [survey],
      },
      {
        title: "Le monete di Bosco Amatello",
        text: "Un gruzzolo di 147 monete d’argento, messo insieme intorno al 400 a.C. e ritrovato nel 1949. Ventisette erano di Terina.",
        atlas: "loc:07916020004",
        sources: [survey],
      },
      {
        title: "Il tesoro di Sant’Eufemia",
        text: "Un diadema, collane e un anello realizzati fra il 330 e il 300 a.C. Ritrovati nel 1865, oggi sono al British Museum.",
        sources: [
          {
            label: "Ministero della Cultura",
            url: "https://cultura.gov.it/evento/tutte-le-cose-si-compiono-al-museo-archeologico-lametino",
          },
        ],
      },
      {
        title: "Zinnavo",
        text: "Nel nome del torrente c’è chi riconosce l’Ocinaro, il fiume legato a Terina e alla sirena Ligea.",
        atlas: "loc:07916026652",
        heard: true,
        sources: [repertoire],
      },
    ],
    words: [],
  },
  {
    id: "origini",
    name: "Prima dei greci",
    years: "Età protostorica",
    sights: [
      {
        title: "Il nome di Lamezia",
        text: "La città è nata nel 1968, ma il nome viene dai Lametìnoi, la prima comunità attestata qui. Lo stesso nome risuona nel fiume Amato, detto anche Lamato.",
        heard: true,
        sources: [lamezia, catalogue],
      },
    ],
    words: [],
  },
];
