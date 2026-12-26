// Editorial selection, not a complete census. See docs/tracce-del-lametino.md.
import type { PlaceId } from "./tracceLuoghi";

export type Source = { label: string; url: string };

/** A page of this site that tells more about the same subject. */
export type Related = {
  kind: "leggenda" | "calendario" | "vocabolario" | "comune";
  label: string;
  href: string;
};

/** A place or an object to look at, or a name to listen to when `heard`. */
export type Sight = {
  /** Permanent anchor. Do not rename: other sections link here. */
  id: string;
  title: string;
  text: string;
  heard?: true;
  place?: PlaceId;
  related?: Related[];
  sources: Source[];
};

/** A place name still in use, with the meaning proposed by the source. */
export type PlaceName = { name: string; meaning: string; place: PlaceId };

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

/** From the surface down: the most recent period comes first. */
const reclamation: Source = {
  label: "G. Masi, ICSAIC",
  url: "https://www.icsaicstoria.it/wp-content/uploads/2018/03/Masi_Bonifica_icsaic.pdf",
};

export const periods: Period[] = [
  {
    id: "novecento",
    name: "Novecento",
    years: "Dalla chiesa di Vetere alla ferrovia nella piana",
    sights: [
      {
        id: "pastelli-malta",
        title: "Da Sant’Eufemia Vetere a Malta, a pastello",
        text: "Nel 1900 il vescovo Valensise raccontò come fece confrontare le reliquie attribuite a sant’Eufemia. A Malta mandò i disegni.",
        place: "san-giovanni",
        sources: [
          {
            label: "Vincenzo Villella · Le reliquie di S. Eufemia",
            url: "https://www.lameziastorica.it/reliquie.html",
          },
        ],
      },
      {
        id: "otto-strade",
        title: "Un paese a otto strade",
        text: "Con la bonifica nasce un villaggio accanto alla stazione. Otto strade convergono su una pianta ottagonale. Nel 1936 diventa il comune di Sant’Eufemia Lamezia.",
        place: "eufemia-nuova",
        related: [
          {
            kind: "calendario",
            label: "8 aprile 1935",
            href: "/calendario-civico/?storia=santa-eufemia",
          },
        ],
        sources: [reclamation],
      },
      {
        id: "polesine",
        title: "I coloni del Polesine",
        text: "Nell’autunno del 1931 arrivano nove famiglie, sessanta persone. La terra promessa non viene assegnata. Nel 1935 un gruppo riparte per l’agro pontino.",
        place: "eufemia-nuova",
        sources: [reclamation],
      },
      {
        id: "trigna-riso",
        title: "Da Trigna al Vercellese e ritorno",
        text: "Da Trigna partiva il riso da seme per il Vercellese. In direzione opposta viaggiavano le mondine.",
        related: [
          {
            kind: "vocabolario",
            label: "papararo",
            href: "/vocabolario/?voce=papararo",
          },
        ],
        sources: [
          {
            label: "Vincenzo Villella · La risicoltura nella piana lametina",
            url: "https://www.lameziastorica.it/risicoltura.html",
          },
          {
            label: "Memoria della famiglia La Ferla",
            url: "https://www.agriturismotrigna.it/la-storia/",
          },
        ],
      },
      {
        id: "lapide-eufemia",
        title: "La sera del 13 agosto 1943",
        text: "A Sant’Eufemia Lamezia una lapide davanti all’ex municipio ricorda le vittime del bombardamento che colpì la stazione e le case.",
        place: "eufemia-nuova",
        sources: [
          {
            label: "il Lametino · La commemorazione del 25 aprile 2013",
            url: "https://www.lametino.it/ultimora/lamezia-citta-ricorda-25-aprile-e-dedica-ricordo-a-morti-bombardamento-1943.html",
          },
          {
            label: "il Lametino · Le testimonianze raccolte da Marialisa Palermo",
            url: "https://www.lametino.it/ultimora/studentessa-lametina-si-laurea-in-lettere-con-una-tesi-dedicata-ai-bombardamenti-di-sant-eufemia.html",
          },
        ],
      },
      {
        id: "vaporiera",
        title: "La locomotiva di via Calleri",
        text: "Dal 1988 la vaporiera 740 287 ricorda il lavoro dei ferrovieri. Al restauro hanno partecipato i volontari del Dopolavoro Ferroviario.",
        place: "eufemia-nuova",
        sources: [
          {
            label: "Ferrovie in Calabria",
            url: "https://www.ferrovieincalabria.it/lamezia-terme-ristrutturazione-740-287/",
          },
        ],
      },
      {
        id: "portabagagli",
        title: "Il carrello di ’U zzu Peppi",
        text: "Per cinquant’anni Giuseppe La Gamba ha portato le valigie dai binari all’uscita. Poi le valigie hanno messo le ruote.",
        place: "eufemia-nuova",
        related: [
          {
            kind: "vocabolario",
            label: "zzu",
            href: "/vocabolario/?voce=zzu",
          },
        ],
        sources: [
          {
            label: "il Lametino · La targa del 2016",
            url: "https://www.lametino.it/cultura/stazione-centrale-di-lamezia-celebra-i-50-anni-di-servizio-di-zzu-peppi-la-gamba.html",
          },
          {
            label: "Ettore Benforte · Il ricordo",
            url: "https://www.lametino.it/ultimora/il-ricordo-di-giuseppe-la-gamba-l-ultimo-portabagagli-della-stazione-di-lamezia.html",
          },
        ],
      },
      {
        id: "zuccherificio",
        title: "Lo zuccherificio",
        text: "Sorge intorno agli anni Trenta per lavorare le barbabietole. Chiude negli anni Sessanta. Italia Nostra ne ha chiesto la tutela.",
        place: "zuccherificio",
        related: [
          {
            kind: "comune",
            label: "l’area dell’ex Zuccherificio",
            href: "/temi/?luogo=edificio%3Aex-zuccherificio",
          },
        ],
        sources: [
          {
            label: "Italia Nostra",
            url: "https://www.italianostra.org/wp-content/uploads/zuccherificio.pdf",
          },
        ],
      },
    ],
    words: [],
  },
  {
    id: "borbone",
    name: "Borbone",
    years: "1734–1860",
    sights: [
      {
        id: "contrada-miceli",
        title: "Santu Miceli",
        heard: true,
        text: "Giovanna De Sensi riconosce nei catasti di Nicastro e Sambiase il nome della contrada, legato a san Michele.",
        related: [
          {
            kind: "vocabolario",
            label: "Santu Miceli",
            href: "/vocabolario/?voce=santu-miceli",
          },
        ],
        sources: [
          {
            label: "Dora Coscarelli · Le diverse ricostruzioni del toponimo",
            url: "https://www.lametino.it/ultimora/lamezia-quella-via-salvatore-miceli-che-in-realta-non-esiste-ecco-la-vera-storia-della-strada-dedicata-a-una-chiesetta-del-600.html",
          },
          {
            label: "Lamezia Multiservizi · Via Salvatore Miceli nei percorsi degli autobus",
            url: "https://www.lameziamultiservizi.it/trasporti/orari-e-linee/",
          },
        ],
      },
      {
        id: "pignatari-nicastro",
        title: "I vasai di Nicastro",
        text: "Secondo Felicia Villella, il catasto onciario del 1746 registra a Nicastro dieci pignatari e un ceramicaro.",
        related: [
          {
            kind: "vocabolario",
            label: "vozza",
            href: "/vocabolario/?voce=vozza",
          },
        ],
        sources: [
          {
            label: "Felicia Villella · L’arte dei pignatari di Nicastro",
            url: "https://www.lameziaterme.it/usi-e-costumi-locali-larte-dei-pignatari-di-nicastro/",
          },
        ],
      },
      {
        id: "boschi-conventi",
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
        id: "lago-imbutillo",
        title: "Il lago Imbutillo",
        text: "Una carta del 1834 mostra il lago che si voleva bonificare nella marina di Acconia, fra l’Amato e l’Angitola.",
        sources: [stateArchive],
      },
      {
        id: "mitoio-1844",
        title: "Mitoio nel 1844",
        text: "Il rilievo del bosco conta castagni, cerri, querce ed elci. Il nome è molto più antico e lo ritrovi fra i bizantini.",
        place: "mitoio",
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
        id: "sambiase-comune",
        title: "Sambiase diventa comune",
        text: "Era un casale di Nicastro. Il generale Championnet lo riconobbe comune nel 1799, e nel 1811 diventò capoluogo di circondario.",
        heard: true,
        place: "sambiase",
        sources: [
          {
            label: "Archivi SIUSA",
            url: "https://siusa-archivi.cultura.gov.it/cgi-bin/siusa/pagina.pl?TipoPag=prodente&Chiave=33355",
          },
        ],
      },
      {
        id: "bastione-1806",
        title: "Il bastione in prima linea",
        text: "Il 1º luglio 1806 gli inglesi sbarcarono nel golfo per combattere i francesi. Si schierarono fra Sant’Eufemia e il mare, attorno al Bastione di Malta.",
        place: "bastione",
        sources: [landing],
      },
      {
        id: "maida-vale",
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
      {
        id: "santa-caterina",
        title: "Una caserma in chiesa",
        text: "Nel 1806 i francesi occupano Santa Caterina, accanto alla cattedrale, e ne fanno una caserma. La confraternita la riottiene nel 1822.",
        place: "santa-caterina",
        sources: [
          {
            label: "Beni culturali",
            url: "https://sigecweb.beniculturali.it/sigec/item/print/ICCD14441291",
          },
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
        id: "bastione-malta",
        title: "Bastione di Malta",
        text: "Una torre costiera del 1550 circa, voluta dal viceré Pedro de Toledo contro gli attacchi dal mare. È nello stemma della città.",
        place: "bastione",
        sources: [
          {
            label: "FAI",
            url: "https://fondoambiente.it/luoghi/bastione-di-malta",
          },
        ],
      },
      {
        id: "campanile",
        title: "Il campanile della cattedrale",
        text: "La cattedrale fu ricostruita dal 1640, dopo il terremoto. Il campanile è ancora quello: cerca la meridiana e il disco di pietra con i numeri romani.",
        place: "cattedrale",
        sources: [cathedral],
      },
      {
        id: "campanella",
        title: "Gli appunti di Campanella",
        text: "Il filosofo studiò a Nicastro fra il 1585 e il 1587. Nella Casa del Libro Antico ci sono volumi con le sue note a margine.",
        place: "libro",
        related: [
          {
            kind: "calendario",
            label: "«Campanella diffusa»",
            href: "/calendario-civico/?storia=olivetti-sbl-2026",
          },
        ],
        sources: [
          {
            label: "V. Zaffino",
            url: "https://www.degruyterbrill.com/document/doi/10.1515/9783111560229-011/pdf",
          },
          {
            label: "Comune",
            url: "https://comune.lamezia-terme.cz.it/it/vivere/702719",
          },
          lamezia,
        ],
      },
      {
        id: "san-domenico",
        title: "San Domenico",
        text: "L’antico convento dei domenicani accompagna la città da circa cinque secoli. Dal 2010 ospita il Museo archeologico, con i reperti di Terina.",
        place: "san-domenico",
        related: [
          {
            kind: "calendario",
            label: "il museo riapre",
            href: "/calendario-civico/?storia=museo",
          },
        ],
        sources: [
          {
            label: "Ministero della Cultura",
            url: "https://cultura.gov.it/luogo/museo-archeologico-lametino",
          },
        ],
      },
      {
        id: "sant-antonio",
        title: "Sant’Antonio",
        text: "I Cappuccini costruiscono il convento nel 1545. Dopo il terremoto del 1638 lo rifanno più grande. La statua che va ancora in processione è del 1685.",
        place: "sant-antonio",
        sources: [
          {
            label: "Beni culturali",
            url: "https://sigecweb.beniculturali.it/sigec/item/print/ICCD16594328",
          },
        ],
      },
      {
        id: "minimi",
        title: "Il convento dei Minimi",
        text: "Nasce a Sambiase nel Cinquecento. Il terremoto del 1638 lo distrusse in parte e i cittadini lo rimisero in piedi con le loro offerte.",
        place: "minimi",
        related: [
          {
            kind: "calendario",
            label: "la processione di San Francesco",
            href: "/calendario-civico/?storia=francesco",
          },
        ],
        sources: [
          {
            label: "Beni culturali",
            url: "https://sigecweb.beniculturali.it/sigec/item/print/ICCD15977549",
          },
        ],
      },
      {
        id: "mulino",
        title: "Il Mulino delle Fate",
        text: "Un mulino ad acqua sul torrente Canne, che risalirebbe al Seicento. Era un rudere da oltre un secolo. Restaurato, la sua ruota gira di nuovo.",
        place: "mulino",
        related: [
          {
            kind: "leggenda",
            label: "Le fate del Canne",
            href: "/leggende/?storia=canne",
          },
          {
            kind: "calendario",
            label: "Annibale risponde al Mulino",
            href: "/calendario-civico/?storia=annibale-al-mulino-2025",
          },
        ],
        sources: [
          {
            label: "Meraviglie di Calabria",
            url: "https://www.meravigliedicalabria.it/un-posto-da-favola-a-lamezia-terme-allantico-mulino-delle-fate-un-riconoscimento-unesco/",
          },
        ],
      },
      {
        id: "zangarona",
        title: "Zangarona",
        text: "Gli albanesi arrivarono nel Quattrocento come profughi, non come dominatori. In chiesa si recita ancora il Padre Nostro in arbëreshë.",
        place: "zangarona",
        related: [
          {
            kind: "leggenda",
            label: "L’anello delle Fate",
            href: "/leggende/?storia=anello",
          },
        ],
        sources: [
          { label: "FAI", url: "https://fondoambiente.it/luoghi/zangarona" },
        ],
      },
      {
        id: "ogliastro",
        title: "La torre dell’Ogliastro",
        text: "A Capo Suvero, sul mare di Gizzeria. Faceva parte della stessa difesa del Bastione di Malta. Il terremoto del 1638 uccise il torriere e il suo aiutante.",
        place: "ogliastro",
        sources: [
          {
            label: "Regione Calabria",
            url: "https://calabriastraordinaria.it/luoghi/torre-di-capo-suvero-gizzeria",
          },
        ],
      },
      {
        id: "mezza-praia",
        title: "La torre di Mezza Praia",
        text: "Una torre rotonda del Cinquecento, sulla costa di Curinga. Avvistava chi arrivava dal mare.",
        place: "mezza-praia",
        sources: [
          {
            label: "e-borghi",
            url: "https://www.e-borghi.com/en/what-to-see/mezza-praias-tower-in-curinga",
          },
        ],
      },
      {
        id: "vena",
        title: "Vena di Maida",
        text: "Come Zangarona, è un paese di albanesi. Alcune fonti lo dicono fondato nella seconda metà del Quattrocento.",
        place: "vena",
        sources: [
          {
            label: "I Calabresi",
            url: "https://www.icalabresi.it/archivio/vena-di-maida-il-paese-delle-porte-arbereshe/",
          },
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
        id: "torri-castello",
        title: "Le torri rotonde del castello",
        text: "Fra l’età angioina e quella dei viceré il castello fu adattato alle armi da fuoco. Le quattro torri cilindriche appartengono a questi rifacimenti.",
        place: "castello",
        sources: [castle],
      },
      {
        id: "giudecca",
        title: "La Giudecca",
        text: "Dal Duecento al Cinquecento una comunità ebraica visse al Timpone, sotto il castello. L’acqua del Barisco e del Canne muoveva i mulini e serviva a conciare e tingere.",
        place: "timpone",
        sources: [
          {
            label: "Regione Calabria",
            url: "https://calabriastraordinaria.it/idee-di-viaggio/lebraismo-in-calabria-tra-fede-arte-e-tradizione",
          },
        ],
      },
      {
        id: "santa-maria-maggiore",
        title: "San Francesco",
        text: "La chiesa dei francescani, oggi Santa Maria Maggiore. Secondo padre Fiore fu costruita nel 1400. Nel 1867 passò al Comune con il convento.",
        place: "santa-maria-maggiore",
        sources: [
          {
            label: "Beni culturali",
            url: "https://sigecweb.beniculturali.it/sigec/item/print/ICCD14441371",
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
        id: "mastio",
        title: "La torre a cinque lati",
        text: "Federico II ampliò il castello e vi aggiunse il mastio. La pianta a pentagono si riconosce ancora.",
        place: "castello",
        sources: [castle],
      },
      {
        id: "enrico",
        title: "La prigione di Enrico",
        text: "Nel castello Federico II fece rinchiudere il figlio, che aveva congiurato contro di lui.",
        place: "castello",
        related: [
          {
            kind: "leggenda",
            label: "Ingrid e Gerlando",
            href: "/leggende/?storia=ingrid",
          },
        ],
        sources: [catalogue],
      },
      {
        id: "falco",
        title: "Il falco di Federico",
        text: "La statua è moderna, ma segui lo sguardo. L’imperatore ha un falco sul braccio destro ed è rivolto verso il castello.",
        place: "federico",
        sources: [lamezia],
      },
      {
        id: "pitizzanni",
        title: "Pitizzanni",
        text: "Un nome per metà greco e per metà germanico, da un luogo umido e avvallato. Un elenco di termini locali lo dà come molto probabilmente nato in età sveva.",
        heard: true,
        sources: [repertoire],
      },
      {
        id: "veterana",
        title: "La Veterana",
        text: "La leggenda la lega a una figlia di Federico II, che sognò la Madonna. Dopo il 1638 era la chiesa più antica di Nicastro. Restano la facciata e un muro.",
        place: "veterana",
        related: [
          {
            kind: "leggenda",
            label: "Il colle di fronte al castello",
            href: "/leggende/?storia=veterana",
          },
        ],
        sources: [
          {
            label: "Beni culturali",
            url: "https://sigecweb.beniculturali.it/sigec/item/print/ICCD14441360",
          },
        ],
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
        id: "abbazia-santa-maria",
        title: "Abbazia di Santa Maria",
        text: "Roberto il Guiscardo la fondò dove sorgeva un monastero bizantino. Nei muri senza intonaco si vedono pietre e mattoni presi da Terina, la città greca.",
        place: "abbazia",
        related: [
          {
            kind: "calendario",
            label: "27 marzo 1638",
            href: "/calendario-civico/?storia=abbazia",
          },
          {
            kind: "leggenda",
            label: "La nube sopra Sant’Eufemia",
            href: "/leggende/?storia=nube",
          },
        ],
        sources: [
          {
            label: "Regione Calabria",
            url: "https://calabriastraordinaria.it/luoghi/abbazia-benedettina-di-santeufemia-lamezia-terme",
          },
        ],
      },
      {
        id: "colonne",
        title: "Quattro colonne fuori posto",
        text: "Sono incastrate nella facciata di San Giovanni Battista, a Sant’Eufemia Vetere. Vengono dall’abbazia.",
        place: "san-giovanni",
        sources: [survey],
      },
      {
        id: "castello-nicastro",
        title: "Castello di Nicastro",
        text: "I normanni fortificarono la collina nella seconda metà dell’XI secolo, probabilmente sopra una difesa bizantina.",
        place: "castello",
        related: [
          {
            kind: "leggenda",
            label: "Le fate del Canne",
            href: "/leggende/?storia=canne",
          },
          {
            kind: "comune",
            label: "contratti, programma e Consiglio",
            href: "/temi/?luogo=edificio%3Acastello-normanno-svevo",
          },
        ],
        sources: [castle],
      },
      {
        id: "san-teodoro",
        title: "Rione San Teodoro",
        text: "È il nucleo più antico di Nicastro. Crebbe attorno al castello e ne conserva l’aspetto fortificato.",
        place: "san-teodoro",
        sources: [catalogue],
      },
      {
        id: "pietro-paolo",
        title: "Santi Pietro e Paolo",
        text: "Nel 1100 la contessa Eremburga, nipote del Guiscardo, dedicò a loro la cattedrale. L’edificio crollò nel 1638. La dedica è rimasta.",
        heard: true,
        place: "cattedrale",
        related: [
          {
            kind: "calendario",
            label: "29 giugno",
            href: "/calendario-civico/?storia=patroni",
          },
        ],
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
        id: "neocastron",
        title: "Nicastro, castello nuovo",
        text: "In età bizantina la città si chiamava Neocastron, che in greco vuol dire proprio questo.",
        heard: true,
        sources: [catalogue],
      },
      {
        id: "san-biagio",
        title: "Sambiase, San Biagio",
        text: "Il nome del paese viene dal santo e dalla chiesa che gli era dedicata.",
        heard: true,
        place: "sambiase",
        related: [
          {
            kind: "calendario",
            label: "la fiera di San Biagio",
            href: "/calendario-civico/?storia=fiera-san-biagio",
          },
        ],
        sources: [
          {
            label: "Comune",
            url: "https://www.comune.lamezia-terme.cz.it/it/vivere/753646",
          },
        ],
      },
      {
        id: "caronte",
        title: "Caronte, quaranta",
        text: "Il nome delle terme sembra nascere dai Quaranta Martiri, più che dal traghettatore. Dentro il complesso termale restano un pezzo di facciata e tratti di muro della loro chiesa.",
        place: "terme-caronte",
        related: [
          {
            kind: "leggenda",
            label: "La signora della sorgente",
            href: "/leggende/?storia=caronte",
          },
        ],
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
        id: "gurna",
        title: "La gurna",
        text: "Si chiama così la vasca naturale all’aperto delle terme. La parola viene forse dal greco e indicava una pietra scavata.",
        heard: true,
        place: "terme-caronte",
        related: [
          {
            kind: "vocabolario",
            label: "gurna",
            href: "/vocabolario/?voce=gurna",
          },
        ],
        sources: [lamezia, repertoire],
      },
      {
        id: "quaranta-martiri",
        title: "L’abbazia nel bosco",
        text: "I ruderi legati ai Quaranta Martiri sono a Mitoio, che in greco era il podere di un convento. Nel 2015 un’associazione li ha raggiunti per fotografarli.",
        place: "quaranta",
        sources: [
          {
            label: "il Lametino",
            url: "https://www.lametino.it/Cultura/lamezia-alla-riscoperta-dell-abbazia-dei-quaranta-martiri.html",
          },
        ],
      },
      {
        id: "sant-elia-vecchio",
        title: "Sant’Elia Vecchio, a Curinga",
        text: "Un eremo dell’XI secolo vicino al grande platano. Un’iscrizione fa pensare a una fondazione bizantina.",
        place: "sant-elia",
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
          place: "mitoio",
        },
        {
          name: "Bucolia",
          meaning: "mandria di buoi",
          place: "bucolia",
        },
        { name: "Carrà", meaning: "bosco di cerri", place: "carra" },
        { name: "Caria", meaning: "albero di noce", place: "caria" },
        { name: "Vonio", meaning: "altura", place: "vonio" },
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
        id: "sarcofago",
        title: "Un sarcofago per fonte battesimale",
        text: "È nella chiesa di San Giovanni Battista, a Sant’Eufemia Vetere, e risale al III secolo. Sulla fronte un putto regge due festoni con due Meduse.",
        place: "san-giovanni",
        sources: [survey],
      },
      {
        id: "mosaico-carmine",
        title: "Un mosaico davanti al Carmine",
        text: "A Sambiase, nel piazzale della chiesa, gli scavi hanno trovato un pavimento romano con figure geometriche nere su fondo bianco.",
        place: "carmine",
        sources: [survey],
      },
      {
        id: "aquae-angae",
        title: "Aquae Angae",
        text: "Una stazione sulla strada per Reggio, segnata in un’antica carta. C’è chi la riconosce nelle terme di Caronte e chi la cerca più a valle, verso Bosco Amatello.",
        place: "terme-caronte",
        sources: [survey],
      },
      {
        id: "terme-acconia",
        title: "Le terme di Acconia",
        text: "Facevano parte di una grande villa, nel territorio di Curinga. I muri sono ancora in piedi quasi per intero.",
        place: "acconia",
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
        id: "terina-brettii",
        title: "La prima città a cadere",
        text: "Secondo Diodoro, Terina fu la prima città greca conquistata dai Brettii, intorno al 356 a.C.",
        heard: true,
        place: "terina",
        sources: [
          {
            label: "W. Smith",
            url: "https://www.gtp.gr/destinations/terina",
          },
        ],
      },
      {
        id: "tombe-san-sidero",
        title: "Le tombe di San Sidero",
        text: "Scavate nel 2010, hanno riti funebri diversi l’uno accanto all’altro. Per gli archeologi è il segno di greci e brettii che vivevano insieme.",
        place: "san-sidero",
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
        id: "terina-greca",
        title: "Terina",
        text: "Una colonia di Crotone. A Iardini di Renda gli scavi hanno riportato alla luce strade parallele larghe 6,30 metri, case e un ampio cortile.",
        place: "terina",
        related: [
          {
            kind: "leggenda",
            label: "L’ultima riva di Ligea",
            href: "/leggende/?storia=ligea",
          },
        ],
        sources: [survey],
      },
      {
        id: "damiurgo",
        title: "La firma del damiurgo",
        text: "Un frammento di bronzo trovato nel 2002 porta la firma del magistrato della città. È dell’inizio del V secolo a.C.",
        place: "terina",
        sources: [survey],
      },
      {
        id: "monete-amatello",
        title: "Le monete di Bosco Amatello",
        text: "Un gruzzolo di 147 monete d’argento, messo insieme intorno al 400 a.C. e ritrovato nel 1949. Ventisette erano di Terina.",
        place: "amatello",
        sources: [survey],
      },
      {
        id: "tesoro",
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
        id: "ocinaro",
        title: "Zinnavo",
        text: "Nel nome del torrente c’è chi riconosce l’Ocinaro, il fiume legato a Terina e alla sirena Ligea.",
        heard: true,
        place: "zinnavo",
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
        id: "nome-lamezia",
        title: "Il nome di Lamezia",
        text: "La città è nata nel 1968, ma il nome viene dai Lametìnoi, la prima comunità attestata qui. Lo stesso nome risuona nel fiume Amato, detto anche Lamato.",
        heard: true,
        related: [
          {
            kind: "calendario",
            label: "4 gennaio 1968",
            href: "/calendario-civico/?storia=tre-comuni",
          },
        ],
        sources: [lamezia, catalogue],
      },
    ],
    words: [],
  },
];

export const traces = periods.flatMap((period) =>
  period.sights.map((sight) => ({ period, sight })),
);
export const traceHref = (id: string) => "/tracce/#" + id;

/** The traces that point to a page of this site, for the links back. */
export const tracesLinkedTo = (href: string) =>
  traces.filter(({ sight }) => sight.related?.some((r) => r.href === href));

export const periodOfWord = (voce: string) =>
  periods.find((p) => p.words.some((w) => w.voce === voce));

/** Everything found in a place, from the most recent period to the oldest. */
export const tracesIn = (place: PlaceId) =>
  periods.flatMap((period) => [
    ...period.sights
      .filter((s) => s.place === place)
      .map((s) => ({
        period,
        id: s.id,
        title: s.title,
        heard: s.heard,
        related: s.related ?? [],
      })),
    ...(period.names?.items ?? [])
      .filter((n) => n.place === place)
      .map((n) => ({
        period,
        id: period.id,
        title: "Il nome, «" + n.meaning + "»",
        heard: true as const,
        related: [],
      })),
  ]);
