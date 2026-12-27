// Editorial selection, not a complete census. See docs/tracce-del-lametino.md.
import type { PlaceId } from "./tracceLuoghi";

export type Source = { label: string; url: string; locator?: string };

/** A page of this site that tells more about the same subject. */
export type Related = {
  kind: "leggenda" | "calendario" | "vocabolario" | "comune";
  label: string;
  href: string;
};

export const plainThemes = [
  "Città",
  "Sepolture e scambi",
  "Vie e approdi",
  "Campagne",
] as const;
export type PlainTheme = (typeof plainThemes)[number];

/** A place or an object to look at, or a name to listen to when `heard`. */
export type Sight = {
  /** Pairs for comparison, declared once. No inference of identity or succession. */
  compare?: string[];
  /** Editorial grouping across overlapping periods, not a geographical boundary. */
  plain?: PlainTheme;
  /** Classification of this evidence only. A site may be known without coordinates. */
  site?: {
    id: string;
    name: string;
    kind: string;
    dating: string;
    confidence: "attestato" | "ipotizzato" | "discusso" | "memoria locale";
    settlement: boolean;
  };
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

const repertorio = (number: number): Source => ({
  label: "Mancuso e Taliano Grasso · scheda " + number,
  locator: "scheda-" + number,
  url: "https://www.sambiase.com/index.php?Itemid=11&catid=70&id=139%3Asiti-archeologici-nellaria-del-lametino&option=com_content&view=article",
});
const mastroianni: Source = {
  label: "D. Mastroianni · Layers 4, pp. 39–57",
  url: "https://www.academia.edu/41009625/Indagini_preliminari_di_aerofotointepretazione_archeologica_nella_piana_settentrionale_di_Lamezia_Terme_CZ_Terina_e_il_suo_territorio_pp_39_57",
};
const introduzioneStorica: Source = {
  label: "G. De Sensi Sestito · Introduzione storica, p. 29",
  url: "https://www.costajonicaweb.it/wp-content/uploads/2024/04/allegato-alla-Lettera-a-Tito-n.-532-BENI-CULTURALI-IDENTITARI-CZ-KR-VV.pdf#page=20",
};
const scavoTerina: Source = {
  label: "Soprintendenza · Iardini di Renda, relazione di scavo",
  url: "https://www.beniculturalicalabria.it/echoweb/echofiles/allegati/25_10_relazionedecrittiva_scavo_B.pdf#page=2",
};
const quartiere: Source = {
  label: "Comune · Area archeologica di Terina",
  url: "https://comune.lamezia-terme.cz.it/it/vivere/area-archeologica-di-terina",
};
const viabilita: Source = {
  label: "F. Ansioso e altri · GEOmedia 2 (2017), p. 17",
  url: "https://mediageo.it/ojs/index.php/GEOmedia/article/download/1435/1308/6138#page=4",
};
const orsi: Source = {
  label: "P. Orsi · Alla ricerca di Terina, trascrizione",
  url: "https://www.inviaggioincalabria.it/alla-ricerca-di-terina-di-paolo-orsi/",
};
const diocesi: Source = {
  label: "Diocesi di Lamezia Terme · Storia e cronotassi",
  url: "https://www.diocesidilameziaterme.it/diocesi-storia-e-cronotassi",
};
const scavoCastello: Source = {
  label: "Comune · Scavi al castello di Nicastro",
  url: "https://www.comune.lamezia-terme.cz.it/it/page/scavi-castello-normanno",
};
const borgoSambiase: Source = {
  label: "Comune · Sambiase",
  url: "https://comune.lamezia-terme.cz.it/it/page/sambiase",
};
const strano: Source = {
  label: "G. Strano · L’area dell’istmo lametino, pp. 129–133",
  url: "https://www.academia.edu/114105992/L_AREA_DELL_ISTMO_LAMETINO_IN_ET%C3%80_BIZANTINA_SECOLI_VII_XI_CROCEVIA_DI_POPOLI_E_DI_CULTURE",
};
const torre: Source = {
  label: "C. Torre · La Passio, p. 19",
  url: "https://www.tabedizioni.it/web/content/book/81/preview_file/la-passio-dei-santi-senatore-viatore-cassiodoro-e-dominata-226.pdf#page=11",
};
const museoLametino: Source = {
  label: "Comune · Museo archeologico lametino",
  url: "https://www.comune.lamezia-terme.cz.it/it/page/museo-archeologico-lametino",
};
const memoriaTrigna: Source = {
  label: "Memoria della famiglia La Ferla",
  url: "https://www.agriturismotrigna.it/la-storia/",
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
        id: "scuola-trigna",
        title: "Una scuola tra le risaie",
        text: "La famiglia La Ferla racconta che a Trigna vivevano abbastanza famiglie da aprire una scuola. Nella stessa aula studiavano bambini di classi diverse. La testimonianza riguarda il nucleo agricolo, senza individuare l’edificio.",
        place: "trigna",
        site: {
          id: "trigna",
          name: "Trigna",
          kind: "Nucleo agricolo",
          dating: "Novecento",
          confidence: "memoria locale",
          settlement: true,
        },
        sources: [memoriaTrigna],
      },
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
        site: {
          id: "eufemia-nuova",
          name: "Sant’Eufemia Lamezia",
          kind: "Villaggio di bonifica",
          dating: "Anni Trenta",
          confidence: "attestato",
          settlement: true,
        },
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
        place: "trigna",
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
          memoriaTrigna,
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
            label:
              "il Lametino · Le testimonianze raccolte da Marialisa Palermo",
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
            label:
              "Lamezia Multiservizi · Via Salvatore Miceli nei percorsi degli autobus",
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
        site: {
          id: "sambiase",
          name: "Sambiase",
          kind: "Casale e comune",
          dating: "1799 e 1811",
          confidence: "attestato",
          settlement: true,
        },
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
        site: {
          id: "zangarona",
          name: "Zangarona",
          kind: "Comunità arbëreshe",
          dating: "XV secolo",
          confidence: "attestato",
          settlement: true,
        },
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
        site: {
          id: "vena",
          name: "Vena di Maida",
          kind: "Comunità arbëreshe · dintorni",
          dating: "Seconda metà del XV secolo",
          confidence: "ipotizzato",
          settlement: true,
        },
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
        id: "quaranta-monete",
        title: "Monete nella chiesa dei Quaranta",
        text: "Tra gli oggetti provenienti dalla chiesa il Museo archeologico lametino elenca anche monete angioine. Il ritrovamento lascia aperta la questione di chi occupasse il complesso in quel periodo.",
        place: "quaranta",
        site: {
          id: "quaranta",
          name: "Santi Quaranta",
          kind: "Monete",
          dating: "Età angioina",
          confidence: "attestato",
          settlement: false,
        },
        sources: [museoLametino],
      },
      {
        id: "torri-castello",
        title: "Le torri rotonde del castello",
        text: "Fra l’età angioina e quella dei viceré il castello fu adattato alle armi da fuoco. Le quattro torri cilindriche appartengono a questi rifacimenti.",
        place: "castello",
        sources: [castle],
      },
      {
        id: "giudecca",
        site: {
          id: "timpone",
          name: "Timpone",
          kind: "Rione della Giudecca",
          dating: "XIII–XVI secolo",
          confidence: "attestato",
          settlement: true,
        },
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
    years: "Metà XI secolo – 1194",
    sights: [
      {
        id: "porto-san-senatore",
        title: "Due ipotesi per un porto",
        text: "Il diploma di Roberto il Guiscardo per Sant’Eufemia menziona il porto di San Senatore. Cristina Torre riporta due possibili identificazioni, alla foce del Bagni o presso lo scalo medievale di Sant’Eufemia.",
        site: {
          id: "porto-san-senatore",
          name: "San Senatore",
          kind: "Approdo",
          dating: "1062",
          confidence: "discusso",
          settlement: false,
        },
        sources: [torre, strano],
      },
      {
        id: "porto-fico",
        title: "Il secondo porto dell’abbazia",
        text: "Nel diploma per l’abbazia il Fico compare accanto a San Senatore, alle terre tra l’Amato e il torrente di Maida e alle foreste del litorale. Non ne conosciamo qui la posizione esatta.",
        site: {
          id: "porto-fico",
          name: "Porto del Fico",
          kind: "Approdo",
          dating: "1062",
          confidence: "attestato",
          settlement: false,
        },
        sources: [strano],
      },
      {
        id: "chiesa-ermia",
        title: "L’abside di Sant’Ermia",
        text: "Sul pendio del monte Mitoio il repertorio segnala una piccola chiesa con una sola navata e un’abside del XII secolo. Sulla mappa è indicata la località moderna.",
        place: "sant-ermia",
        site: {
          id: "sant-ermia",
          name: "Sant’Ermia",
          kind: "Chiesa",
          dating: "XII secolo",
          confidence: "attestato",
          settlement: false,
        },
        sources: [repertorio(48)],
      },
      {
        id: "abbazia-santa-maria",
        site: {
          id: "abbazia",
          name: "Sant’Eufemia",
          kind: "Abbazia",
          dating: "Età normanna",
          confidence: "attestato",
          settlement: true,
        },
        title: "Abbazia di Santa Maria",
        text: "La fondazione benedettina di Roberto il Guiscardo seguì il monastero greco di Sant’Eufemia. Nei muri senza intonaco si vedono pietre e mattoni presi da Terina, la città greca.",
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
        site: {
          id: "castello",
          name: "Castello di Nicastro",
          kind: "Fortificazione",
          dating: "Seconda metà dell’XI secolo",
          confidence: "attestato",
          settlement: false,
        },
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
        site: {
          id: "san-teodoro",
          name: "San Teodoro",
          kind: "Borgo fortificato",
          dating: "Età normanna",
          confidence: "attestato",
          settlement: true,
        },
        title: "Rione San Teodoro",
        text: "È il nucleo più antico di Nicastro. Crebbe attorno al castello e ne conserva l’aspetto fortificato.",
        place: "san-teodoro",
        sources: [catalogue],
      },
      {
        id: "pietro-paolo",
        title: "Santi Pietro e Paolo",
        text: "La cattedrale di oggi è dedicata ai santi Pietro e Paolo. La diocesi ricorda per la chiesa medievale di Eremburga il titolo di San Pietro in Vincoli. Il punto indica l’edificio attuale.",
        heard: true,
        place: "cattedrale",
        related: [
          {
            kind: "calendario",
            label: "29 giugno",
            href: "/calendario-civico/?storia=patroni",
          },
        ],
        sources: [cathedral, diocesi],
      },
      {
        id: "eufemia-grantmesnil",
        title: "L’arrivo dei benedettini",
        text: "Nel 1062 Roberto il Guiscardo affidò Sant’Eufemia a Robert de Grantmesnil. Il passaggio ai benedettini fece dell’abbazia un centro del rito latino. Nella diocesi di Nicastro il cambiamento avvenne più tardi.",
        site: {
          id: "abbazia",
          name: "Sant’Eufemia",
          kind: "Passaggio ai benedettini",
          dating: "1062",
          confidence: "attestato",
          settlement: false,
        },
        place: "abbazia",
        sources: [diocesi],
        compare: [
          "eufemia-greca",
          "abbazia-santa-maria",
          "porto-fico",
          "porto-san-senatore",
        ],
      },
      {
        id: "nicastro-enrico",
        title: "Il tempo del vescovo Enrico",
        text: "La diocesi colloca il passaggio al rito latino durante l’episcopato di Enrico. La contessa Eremburga fece costruire la nuova cattedrale di San Pietro in Vincoli, dove fu sepolta nel 1101.",
        site: {
          id: "neokastron",
          name: "Neókastron, territorio diocesano",
          kind: "Storia della diocesi",
          dating: "1094–1124",
          confidence: "attestato",
          settlement: false,
        },
        sources: [diocesi],
        compare: ["neokastron-diocesi", "pietro-paolo", "eufemia-grantmesnil"],
      },
      {
        id: "nicastro-rupe",
        title: "Il torrione appoggiato sulla roccia",
        text: "Gli scavi sui due versanti del torrione hanno riportato alla luce il banco di roccia su cui si appoggia la fortificazione. Le fasi costruttive documentate partono dall’età normanna. Resta da dimostrare la presenza di una struttura bizantina precedente.",
        site: {
          id: "castello",
          name: "Castello di Nicastro",
          kind: "Arroccamento",
          dating: "Fase normanna",
          confidence: "attestato",
          settlement: false,
        },
        place: "castello",
        sources: [scavoCastello],
        compare: ["castello-nicastro", "san-teodoro", "mastio"],
      },
      {
        id: "nicastro-scala",
        title: "La scala nascosta nel muro",
        text: "Una scala di pietra permetteva di salire sulla rupe del castello. In età angioina un grande muro di sostegno coprì l’accesso originario. Lo scavo permette di riconoscere entrambi gli interventi.",
        site: {
          id: "castello",
          name: "Castello di Nicastro",
          kind: "Accesso alla rupe",
          dating: "Accesso anteriore alla sistemazione angioina",
          confidence: "attestato",
          settlement: false,
        },
        place: "castello",
        sources: [scavoCastello],
        compare: ["nicastro-rupe", "torri-castello"],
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
        id: "san-costantino",
        title: "Una vigna, un campo, un pascolo",
        text: "Il Brébion, inventario della metropolia di Reggio, elenca i beni del monastero di San Costantino. Lo colloca nel territorio ecclesiastico di Neokastron, più ampio della città. La sua sede precisa resta incerta.",
        site: {
          id: "san-costantino",
          name: "San Costantino",
          kind: "Monastero",
          dating: "Prima metà dell’XI sec.",
          confidence: "attestato",
          settlement: true,
        },
        sources: [strano],
      },
      {
        id: "eufemia-greca",
        title: "Sant’Eufemia prima dei Normanni",
        text: "L’inventario bizantino di Reggio registra un monastero greco di Sant’Eufemia. Il punto orienta verso la successiva abbazia benedettina. La pianta del complesso più antico resta da ricostruire.",
        place: "abbazia",
        site: {
          id: "abbazia",
          name: "Sant’Eufemia",
          kind: "Monastero",
          dating: "Prima metà dell’XI sec.",
          confidence: "attestato",
          settlement: true,
        },
        sources: [strano],
      },
      {
        id: "quaranta-inventario",
        title: "I Quaranta nell’inventario di Reggio",
        text: "Il Brébion nomina il monastero tra i beni ecclesiastici di Neokastron. Una bottiglia del VI–VII secolo rinvenuta nella chiesa documenta un reperto più antico, senza datare la fondazione.",
        place: "quaranta",
        site: {
          id: "quaranta",
          name: "Santi Quaranta",
          kind: "Monastero",
          dating: "Prima metà dell’XI sec.",
          confidence: "attestato",
          settlement: true,
        },
        sources: [strano, museoLametino],
      },
      {
        id: "neocastron",
        title: "Nicastro, castello nuovo",
        text: "In età bizantina la città si chiamava Neocastron, che in greco vuol dire proprio questo.",
        heard: true,
        sources: [catalogue],
      },
      {
        id: "san-biagio",
        compare: ["sambiase-comune"],
        title: "Sambiase, San Biagio",
        text: "Il Comune riconduce il nome di Sambiase al cenobio di San Biagio. La derivazione del nome non basta per datare le prime case.",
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
          borgoSambiase,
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
      {
        id: "piana-sedimenti",
        title: "Quando i sedimenti coprirono le rovine",
        text: "Nella ricostruzione di Russo Ermolli e colleghi, i sedimenti portati dai corsi d’acqua coprirono sia i resti di Terina sia la villa romana di Acconia. I due depositi non provano che gli abitanti abbiano lasciato questi luoghi nello stesso momento.",
        site: {
          id: "costa-piana",
          name: "Litorale della piana di Sant’Eufemia",
          kind: "Trasformazione del paesaggio",
          dating: "Tarda antichità e alto Medioevo",
          confidence: "ipotizzato",
          settlement: false,
        },
        sources: [
          {
            label:
              "E. Russo Ermolli e altri · Quaternary International 483, § 5.4",
            locator: "sezione-5-4",
            url: "https://www.researchgate.net/publication/328929254_An_8300-yr_record_of_environmental_and_cultural_changes_in_the_Sant%27Eufemia_Plain_Calabria_Italy",
          },
        ],
        compare: ["terina-piene", "terme-acconia", "piana-costa"],
      },
      {
        id: "neokastron-diocesi",
        title: "Nicastro tra le diocesi di Reggio",
        text: "Le disposizioni di Leone VI elencano Neókastron fra le diocesi dipendenti da Reggio. È una traccia dell’organizzazione ecclesiastica del territorio. Non ci dice quando sorse il primo abitato né dove si trovasse la sua cinta.",
        site: {
          id: "neokastron",
          name: "Neókastron, territorio diocesano",
          kind: "Diocesi",
          dating: "Regno di Leone VI, 886–912",
          confidence: "attestato",
          settlement: false,
        },
        sources: [diocesi],
        compare: [
          "neocastron",
          "san-costantino",
          "quaranta-inventario",
          "eufemia-greca",
        ],
      },
      {
        id: "torri-diocesi",
        title: "Che cosa sappiamo di Torri?",
        text: "Documenti ecclesiastici del VII secolo menzionano una diocesi latina di Torri. La diocesi di Lamezia considera incerto il passaggio da Torri a Nicastro. Anche l’identificazione con la stazione romana di Ad Turres resta da provare.",
        site: {
          id: "torri-diocesi",
          name: "Torri, sede diocesana",
          kind: "Sede ecclesiastica",
          dating: "VII secolo",
          confidence: "discusso",
          settlement: false,
        },
        sources: [diocesi, borgoSambiase],
        compare: ["neokastron-diocesi", "ad-turres"],
      },
      {
        id: "terre-costantino",
        title: "Le terre affidate al monastero",
        text: "L’inventario di Reggio attribuisce al metropolita Leone la donazione di San Costantino. Con il monastero elenca una vigna, un campo, prati, pascoli, alberi e terre incolte. Non descrive confini che permettano di disegnare le singole proprietà.",
        site: {
          id: "san-costantino",
          name: "San Costantino",
          kind: "Patrimonio fondiario",
          dating: "Inventario della prima metà dell’XI secolo",
          confidence: "attestato",
          settlement: false,
        },
        sources: [strano],
        compare: ["san-costantino"],
      },
      {
        id: "quaranta-sebaste",
        title: "Da Sebaste alle terme di Caronte",
        text: "Il nome del monastero presso le terme conserva il culto orientale dei quaranta martiri di Sebaste. Strano distingue questa tradizione dal racconto dei santi Senatore, Viatore, Cassiodoro e Dominata, che vi si intreccia.",
        site: {
          id: "quaranta",
          name: "Santi Quaranta",
          kind: "Culto monastico",
          dating: "Monastero attestato nell’XI secolo",
          confidence: "attestato",
          settlement: false,
        },
        place: "quaranta",
        sources: [strano],
        compare: ["quaranta-inventario", "caronte", "quaranta-monete"],
      },
      {
        id: "sambiase-prime-case",
        title: "Le case attorno a San Biagio",
        text: "La storia comunale colloca le prime abitazioni di Sambiase presso un piccolo monastero. Cita anche la visita del vescovo Pace alla chiesa nel 1769. Fra l’origine proposta e quella testimonianza rimane un intervallo da documentare.",
        site: {
          id: "sambiase",
          name: "Sambiase",
          kind: "Ipotesi sul nucleo abitato",
          dating: "Origine medievale proposta, secolo incerto",
          confidence: "ipotizzato",
          settlement: true,
        },
        place: "sambiase",
        sources: [borgoSambiase],
        compare: ["san-biagio"],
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
        id: "villa-palazzo",
        plain: "Campagne",
        title: "Una villa con ambienti termali a Palazzo",
        text: "Pavimenti rialzati, laterizi e tessere di mosaico indicano un edificio termale. A sud di Carrà sono emerse anche tracce di una fattoria ellenistica. Non sappiamo se l’occupazione fu continua.",
        site: {
          id: "palazzo",
          name: "Palazzo",
          kind: "Villa rurale",
          dating: "Età romana",
          confidence: "attestato",
          settlement: true,
        },
        sources: [repertorio(38), mastroianni],
      },
      {
        id: "palazzi",
        plain: "Campagne",
        title: "Palazzi, vicino a San Sidero",
        text: "Paolo Orsi raccolse segnalazioni di ruderi in questa contrada. La scheda archeologica avverte che non erano più visibili. La villa di Palazzo si trova in un’altra contrada, a sud di Carrà.",
        site: {
          id: "palazzi",
          name: "Palazzi",
          kind: "Ruderi",
          dating: "Età romana e alto Medioevo",
          confidence: "attestato",
          settlement: false,
        },
        sources: [repertorio(37), orsi],
      },
      {
        id: "paracocchio",
        plain: "Campagne",
        title: "Muri e ceramiche a Paracocchio",
        text: "Vicino a Palazzi si segnalano murature e ceramiche. La datazione attraversa due epoche. I materiali da soli non precisano a cosa servissero gli edifici.",
        site: {
          id: "paracocchio",
          name: "Paracocchio",
          kind: "Resti di strutture",
          dating: "Età romana e alto Medioevo",
          confidence: "attestato",
          settlement: false,
        },
        sources: [repertorio(39), orsi],
      },
      {
        id: "zuppello",
        plain: "Campagne",
        title: "Zuppello, i pavimenti lungo il Cantagalli",
        text: "Orsi scrive «Zupello» e ricorda di aver visto una colonna. Gli studi riportano pavimenti a spina di pesce e in cocciopesto. L’ipotesi di una villa successiva a una fattoria ellenistica resta aperta.",
        site: {
          id: "zuppello",
          name: "Zuppello",
          kind: "Possibile villa rurale",
          dating: "Età romana imperiale",
          confidence: "ipotizzato",
          settlement: true,
        },
        sources: [repertorio(52), orsi, mastroianni],
      },
      {
        id: "carra-bollo",
        plain: "Campagne",
        title: "Una tegola con il bollo",
        text: "Una tegola di Carrà porta il bollo Q-LAR-COS-IMP-ITER. La scheda la data al I secolo a.C. Per localizzare la fornace che lo produsse servirebbero altre prove.",
        place: "carra",
        site: {
          id: "carra",
          name: "Carrà",
          kind: "Laterizio",
          dating: "I sec. a.C.",
          confidence: "attestato",
          settlement: false,
        },
        sources: [repertorio(32), mastroianni],
      },
      {
        id: "sidero-laterizi",
        plain: "Campagne",
        title: "San Sidero, villa o fornaci?",
        text: "Una delle strutture in mattoni aveva pianta circolare. La scheda di Stefania Mancuso propone una villa. Davide Mastroianni suggerisce invece delle fornaci. La funzione resta discussa.",
        place: "san-sidero",
        site: {
          id: "san-sidero",
          name: "San Sidero",
          kind: "Strutture in laterizio",
          dating: "Età romana",
          confidence: "discusso",
          settlement: false,
        },
        sources: [repertorio(47), mastroianni, orsi],
      },
      {
        id: "sarcofago",
        site: {
          id: "san-giovanni",
          name: "San Giovanni Battista",
          kind: "Sarcofago riutilizzato",
          dating: "III sec. d.C.",
          confidence: "attestato",
          settlement: false,
        },
        plain: "Sepolture e scambi",
        title: "Un sarcofago per fonte battesimale",
        text: "È nella chiesa di San Giovanni Battista, a Sant’Eufemia Vetere, e risale al III secolo. Sulla fronte un putto regge due festoni con due Meduse.",
        place: "san-giovanni",
        sources: [survey],
      },
      {
        id: "mosaico-carmine",
        plain: "Città",
        site: {
          id: "carmine",
          name: "Carmine, Sambiase",
          kind: "Edificio residenziale",
          dating: "Età romana",
          confidence: "attestato",
          settlement: true,
        },
        title: "Un mosaico davanti al Carmine",
        text: "A Sambiase, nel piazzale della chiesa, gli scavi hanno trovato un pavimento romano con figure geometriche nere su fondo bianco.",
        place: "carmine",
        sources: [survey, repertorio(33)],
      },
      {
        id: "aquae-angae",
        plain: "Vie e approdi",
        title: "Aquae Angae, una stazione da localizzare",
        text: "La Tabula Peutingeriana indica una sosta sulla strada per Reggio. Fra le localizzazioni proposte per Aquae Ange ci sono le terme di Caronte e Terravecchia. Mastroianni la cerca più a valle, fra Bosco Amatello e Angillito.",
        site: {
          id: "aquae-angae",
          name: "Aquae Angae",
          kind: "Stazione viaria",
          dating: "Età romana",
          confidence: "discusso",
          settlement: false,
        },
        sources: [mastroianni, viabilita],
      },
      {
        id: "terme-acconia",
        plain: "Campagne",
        site: {
          id: "acconia",
          name: "Acconia di Curinga",
          kind: "Villa con terme · dintorni",
          dating: "Età romana",
          confidence: "attestato",
          settlement: true,
        },
        title: "Le terme di Acconia",
        text: "Facevano parte di una grande villa, nel territorio di Curinga. I muri sono ancora in piedi quasi per intero.",
        place: "acconia",
        sources: [curinga],
      },
      {
        id: "via-cona-bagni",
        plain: "Vie e approdi",
        title: "Dalla Cona di San Mazzeo alla piana",
        text: "Nella ricostruzione di Mastroianni la via da Capua a Reggio, detta Annia o Popilia, scendeva dal valico della Cona lungo il Bagni. Nella piana incontrava la via costiera e quella che attraversava l’istmo da Scolacium.",
        site: {
          id: "cona-bagni",
          name: "Cona di San Mazzeo e valle del Bagni",
          kind: "Tracciato viario",
          dating: "Età romana",
          confidence: "ipotizzato",
          settlement: false,
        },
        sources: [mastroianni],
      },
      {
        id: "via-amatello",
        plain: "Vie e approdi",
        title: "Un indizio nelle foto aeree del 1975",
        text: "Sulla destra del Bagni, Mastroianni riconosce nelle fotografie dell’Istituto Geografico Militare un possibile tratto della via Annia. Da Bosco Amatello la traccia piega verso Il Feudo e si perde a Montesanto.",
        site: {
          id: "amatello-montesanto",
          name: "Bosco Amatello, Il Feudo e Montesanto",
          kind: "Tracciato viario",
          dating: "Età romana",
          confidence: "ipotizzato",
          settlement: false,
        },
        sources: [mastroianni],
      },
      {
        id: "ad-turres",
        plain: "Vie e approdi",
        title: "Ad Turres e la strada dello Ionio",
        text: "Francesca Ansioso e colleghi propongono di cercare la stazione presso Turrazzo, sulla sinistra dell’Amato. Qui sarebbe arrivata la strada che attraversava l’istmo da Scolacium.",
        site: {
          id: "ad-turres",
          name: "Ad Turres",
          kind: "Stazione viaria",
          dating: "Età romana",
          confidence: "ipotizzato",
          settlement: false,
        },
        sources: [viabilita],
      },
      {
        id: "piana-costa",
        plain: "Vie e approdi",
        title: "Una costa che avanzava",
        text: "Il modello di Russo Ermolli e colleghi stima che in età greco-romana la costa sia avanzata verso il mare di circa 500 metri rispetto alla fase precedente. A sud della piana, un lago costiero si trasformò in palude. La misura non indica la distanza dalla spiaggia di oggi.",
        site: {
          id: "costa-piana",
          name: "Litorale della piana di Sant’Eufemia",
          kind: "Ricostruzione del paesaggio",
          dating: "Età greca e romana",
          confidence: "ipotizzato",
          settlement: false,
        },
        sources: [
          {
            label:
              "E. Russo Ermolli e altri · Quaternary International 483, § 5.3, fig. 8",
            url: "https://www.researchgate.net/publication/328929254_An_8300-yr_record_of_environmental_and_cultural_changes_in_the_Sant%27Eufemia_Plain_Calabria_Italy",
          },
        ],
      },
      {
        id: "acconia-frigidarium",
        plain: "Campagne",
        title: "Il bagno freddo della villa",
        text: "Il frigidarium era l’ambiente più grande delle terme di Acconia. Due absidi semicircolari chiudevano l’aula di circa ottanta metri quadrati. A nord, una porta stretta conduceva in un locale di servizio.",
        place: "acconia",
        site: {
          id: "acconia",
          name: "Acconia di Curinga",
          kind: "Ambiente termale · dintorni",
          dating: "Età romana",
          confidence: "attestato",
          settlement: false,
        },
        sources: [
          {
            label:
              "C. Raimondo · Terme di Curinga, relazione archeologica, § 1.2",
            url: "https://www.beniculturalicalabria.it/echoweb/echofiles/allegati/25_Curinga_relazioneArcheologica.pdf",
          },
        ],
      },
      {
        id: "pian-delle-vigne",
        plain: "Campagne",
        title: "Il magazzino e i torchi di Falerna",
        text: "A Pian delle Vigne gli archeologi hanno scavato parte del settore produttivo di una villa. Accanto a un grande magazzino quadrangolare c’era l’area dei torchi per la produzione di vino e olio.",
        site: {
          id: "pian-delle-vigne",
          name: "Pian delle Vigne, Falerna",
          kind: "Villa rurale · dintorni",
          dating: "Età romana",
          confidence: "attestato",
          settlement: true,
        },
        sources: [
          {
            label: "ArcheoBand · Villa romana di Pian delle Vigne",
            url: "https://www.archeoband.it/i-luoghi-2/",
          },
        ],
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
        plain: "Città",
        site: {
          id: "terina",
          name: "Terina",
          kind: "Polis",
          dating: "IV sec. a.C., data discussa",
          confidence: "discusso",
          settlement: true,
        },
        title: "Quando i Brettii conquistarono Terina",
        text: "William Smith colloca la conquista poco dopo il 356 a.C. Giovanna De Sensi Sestito distingue la formazione dei Brettii dalla presa delle città greche e propone per Terina una data successiva al 347/346 a.C.",
        heard: true,
        place: "terina",
        sources: [
          {
            label:
              "G. De Sensi Sestito · Caulonia e Terina, pp. 181–182, nota 276",
            url: "https://www.academia.edu/127852425/Caulonia_e_Terina_problemi_storici_fra_analogie_e_differenze_in_Gli_altri_Achei_Kaulonia_e_Terina_contesti_e_nuovi_apporti",
          },
          {
            label: "W. Smith",
            url: "https://www.gtp.gr/destinations/terina",
          },
        ],
      },
      {
        id: "tombe-san-sidero",
        plain: "Sepolture e scambi",
        site: {
          id: "san-sidero",
          name: "San Sidero",
          kind: "Necropoli",
          dating: "Età greca e brettia",
          confidence: "attestato",
          settlement: false,
        },
        title: "Le tombe di San Sidero",
        text: "Nella stessa area si incontrano riti funerari diversi. Mastroianni vi legge un indizio di integrazione fra Greci e Brettii. Il rito da solo non rivela l’origine di chi fu sepolto.",
        place: "san-sidero",
        sources: [survey],
      },
      {
        id: "sidero-lipari",
        plain: "Sepolture e scambi",
        title: "Da Lipari a San Sidero",
        text: "Nel 2010, durante i lavori per il metanodotto, è emersa una tomba con copertura a doppio spiovente e lettere greche. Le analisi della pietra hanno ricondotto le lastre a Lipari. Il tragitto del carico resta ignoto.",
        place: "san-sidero",
        site: {
          id: "san-sidero",
          name: "San Sidero",
          kind: "Sepoltura a cassa di pietra",
          dating: "III sec. a.C.",
          confidence: "attestato",
          settlement: false,
        },
        sources: [mastroianni],
      },
    ],
    words: [],
  },
  {
    id: "greci",
    name: "Greci",
    note: "L’età ellenistica si sovrappone alla presenza brettia. La datazione di una fattoria non rivela l’origine dei suoi abitanti.",
    years: "VI–III sec. a.C.",
    sights: [
      {
        id: "moscarello",
        plain: "Sepolture e scambi",
        title: "I due vasi di Moscarello",
        text: "In una tomba coperta da tegole a doppio spiovente si trovavano un vaso attico a figure nere, in frammenti, e un secondo vaso a vernice nera. Da sola, la tomba non definisce una necropoli.",
        site: {
          id: "moscarello",
          name: "Moscarello",
          kind: "Sepoltura",
          dating: "Secondo quarto del V sec. a.C.",
          confidence: "attestato",
          settlement: false,
        },
        sources: [repertorio(36)],
      },
      {
        id: "elemosina-necropoli",
        plain: "Sepolture e scambi",
        title: "Dove finiva l’abitato di Terina?",
        text: "Nella ricostruzione di Davide Mastroianni, Elemosina è una delle possibili aree funerarie intorno a Terina. La proposta aiuta a leggere il rapporto fra case e tombe. Il perimetro resta da verificare.",
        site: {
          id: "elemosina",
          name: "Elemosina",
          kind: "Necropoli",
          dating: "Età greca, cronologia da precisare",
          confidence: "ipotizzato",
          settlement: false,
        },
        sources: [mastroianni],
      },
      {
        id: "terina-greca",
        plain: "Città",
        site: {
          id: "terina",
          name: "Terina",
          kind: "Polis",
          dating: "Età greca",
          confidence: "attestato",
          settlement: true,
        },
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
        sources: [survey, quartiere],
      },
      {
        id: "damiurgo",
        site: {
          id: "terina",
          name: "Terina",
          kind: "Iscrizione su bronzo",
          dating: "V sec. a.C., datazione discussa",
          confidence: "attestato",
          settlement: false,
        },
        plain: "Città",
        title: "Il damiurgo sulla tavoletta",
        text: "Una tavoletta di bronzo trovata nel 2002 menziona il damiurgo, una carica pubblica presente anche a Crotone. Mastroianni data il frammento all’inizio del V secolo a.C., la scheda del Museo archeologico lametino alla metà dello stesso secolo.",
        place: "terina",
        sources: [survey, museoLametino, quartiere],
      },
      {
        id: "monete-amatello",
        site: {
          id: "amatello",
          name: "Bosco Amatello",
          kind: "Ripostiglio monetale",
          dating: "Intorno al 400 a.C.",
          confidence: "attestato",
          settlement: false,
        },
        plain: "Sepolture e scambi",
        title: "Le monete di Bosco Amatello",
        text: "Un gruzzolo di 147 monete d’argento, messo insieme intorno al 400 a.C. e ritrovato nel 1949. Ventisette erano di Terina.",
        place: "amatello",
        sources: [survey],
      },
      {
        id: "tesoro",
        site: {
          id: "terravecchia",
          name: "Terravecchia",
          kind: "Oreficeria",
          dating: "330–300 a.C.",
          confidence: "attestato",
          settlement: false,
        },
        plain: "Sepolture e scambi",
        title: "Il tesoro di Sant’Eufemia",
        text: "Un diadema, collane e un anello realizzati fra il 330 e il 300 a.C. Ritrovati nel 1865, oggi sono al British Museum.",
        sources: [
          {
            label: "Ministero della Cultura",
            url: "https://cultura.gov.it/evento/tutte-le-cose-si-compiono-al-museo-archeologico-lametino",
          },
          repertorio(51),
        ],
      },
      {
        id: "ocinaro",
        site: {
          id: "zinnavo",
          name: "Zinnavo",
          kind: "Identificazione del corso d’acqua",
          dating: "Età greca",
          confidence: "ipotizzato",
          settlement: false,
        },
        plain: "Vie e approdi",
        title: "Zinnavo e l’antico Ocinaro",
        text: "Nel nome del torrente c’è chi riconosce l’Ocinaro, il fiume legato a Terina e alla sirena Ligea.",
        heard: true,
        place: "zinnavo",
        sources: [repertoire],
      },
      {
        id: "terina-lametinoi",
        plain: "Città",
        title: "I Lametînoi e i due nomi di Terina",
        text: "Sulle monete compaiono due forme del nome della città, Terína e Téreina. Giovanna De Sensi Sestito vi legge un possibile indizio di convivenza fra i coloni di Crotone e i Lametînoi, la comunità enotria del territorio. Resta aperta la questione di come avvenne l’incontro.",
        place: "terina",
        site: {
          id: "terina",
          name: "Terina",
          kind: "Interpretazione delle legende monetali",
          dating: "Prima età della colonia",
          confidence: "ipotizzato",
          settlement: false,
        },
        sources: [introduzioneStorica],
      },
      {
        id: "terina-vicoli",
        plain: "Città",
        title: "Fra una casa e l’altra, poco più di un metro",
        text: "Due strade larghe 6,30 metri delimitano il settore scavato a Iardini di Renda. Fra le case restano passaggi di circa 1,10 metri. Nelle fondamenta si alternano ciottoli scuri di fiume e blocchetti chiari.",
        place: "terina",
        site: {
          id: "terina",
          name: "Terina",
          kind: "Quartiere abitativo",
          dating: "IV–III sec. a.C.",
          confidence: "attestato",
          settlement: false,
        },
        sources: [scavoTerina, quartiere],
      },
      {
        id: "terina-canalette",
        plain: "Città",
        title: "Dove finiva l’acqua dei tetti?",
        text: "Nel 2016 gli archeologi hanno individuato quattro nuclei di abitazioni. In uno le stanze si disponevano intorno a un cortile. Due canalette in pietra raccoglievano la pioggia dalle gronde.",
        place: "terina",
        site: {
          id: "terina",
          name: "Terina",
          kind: "Drenaggio delle case",
          dating: "IV–III sec. a.C.",
          confidence: "attestato",
          settlement: false,
        },
        sources: [mastroianni, quartiere],
      },
      {
        id: "terina-piene",
        plain: "Città",
        title: "Le piene sopra le strade",
        text: "Le alluvioni del Piscirò e dello Spilinga hanno lasciato tracce soprattutto nello strato che si formò quando le strade caddero in disuso. Questo deposito da solo non spiega perché gli abitanti se ne andarono.",
        place: "terina",
        site: {
          id: "terina",
          name: "Terina",
          kind: "Depositi alluvionali",
          dating: "Abbandono delle strade del quartiere, data incerta",
          confidence: "attestato",
          settlement: false,
        },
        sources: [scavoTerina],
      },
      {
        id: "terina-anthropiskos",
        plain: "Città",
        title: "Il nome di Anthropiskos",
        text: "Una sferetta di bronzo di appena 14 millimetri, trovata a Terina nel 2016, conserva il nome di Anthropiskos e quello del padre. De Sensi Sestito la interpreta come una tessera per partecipare alla scelta di chi avrebbe ricoperto una carica pubblica.",
        place: "terina",
        site: {
          id: "terina",
          name: "Terina",
          kind: "Iscrizione su bronzo",
          dating: "V sec. a.C.",
          confidence: "attestato",
          settlement: false,
        },
        sources: [
          {
            label:
              "G. De Sensi Sestito · La tessera di Anthropiskos, pp. 33–36 e 41–43",
            url: "https://www.editricesapienza.it/sites/default/files/5555_Munus_Laetitiae_Part_1_0.pdf#page=43",
          },
        ],
      },
      {
        id: "cerzeto-tombe",
        plain: "Sepolture e scambi",
        title: "Un vaso campano sulle alture di Gizzeria",
        text: "Dal terrazzo di Celsito, detto anche Cerzeto, si guarda verso Iardini di Renda. Una tomba coperta di tegole conteneva un’idria a figure rosse, un vaso per l’acqua di produzione campana. In altre sepolture si trovarono statuette di terracotta.",
        site: {
          id: "cerzeto",
          name: "Celsito o Cerzeto, Gizzeria",
          kind: "Sepolture · dintorni",
          dating: "Primo quarto del IV sec. a.C. per l’idria",
          confidence: "attestato",
          settlement: false,
        },
        sources: [repertorio(27)],
      },
      {
        id: "cerzeto-monete",
        plain: "Sepolture e scambi",
        title: "Sessanta monete in un vasetto",
        text: "A Cerzeto un vasetto d’argilla custodiva due monete d’argento e 58 di bronzo. Vi sono emissioni di Crotone, Messana e Reggio. Il repertorio descrive il deposito separatamente dalle tombe.",
        site: {
          id: "cerzeto",
          name: "Celsito o Cerzeto, Gizzeria",
          kind: "Ripostiglio monetale · dintorni",
          dating: "Inizio del IV sec. a.C.",
          confidence: "attestato",
          settlement: false,
        },
        sources: [repertorio(27)],
      },
      {
        id: "serrone-monete",
        plain: "Sepolture e scambi",
        title: "A Serrone le monete di cinque città",
        text: "Vicino alla stazione di Curinga si rinvenne un deposito di circa trecento monete. Fra gli esemplari conservati si riconoscono le emissioni di Sibari, Crotone, Metaponto, Caulonia e Taranto.",
        site: {
          id: "serrone",
          name: "Serrone, Curinga",
          kind: "Ripostiglio monetale · dintorni",
          dating: "Circa 480 a.C.",
          confidence: "attestato",
          settlement: false,
        },
        sources: [repertorio(22)],
      },
      {
        id: "ormeggi-terina",
        plain: "Vie e approdi",
        title: "Dove poteva approdare una nave?",
        text: "Per De Sensi Sestito, le lagune della piana e le foci dell’Amato, del Bagni e dello Zinnavo offrivano più possibilità di ormeggio. Restano da localizzare gli approdi usati da Terina e da verificare eventuali strutture portuali.",
        site: {
          id: "lagune-terina",
          name: "Lagune e foci della piana di Sant’Eufemia",
          kind: "Possibili approdi",
          dating: "Età greca",
          confidence: "ipotizzato",
          settlement: false,
        },
        sources: [introduzioneStorica],
      },
      {
        id: "palazzo-fattoria",
        plain: "Campagne",
        title: "La campagna a sud di Carrà",
        text: "A Palazzo sono segnalate tracce di una fattoria ellenistica. Nella stessa contrada si trovano resti di una villa romana. La sequenza lascia aperta la questione di quanto tempo separi le due occupazioni.",
        site: {
          id: "palazzo",
          name: "Palazzo",
          kind: "Fattoria",
          dating: "Età ellenistica",
          confidence: "attestato",
          settlement: true,
        },
        sources: [repertorio(38)],
      },
      {
        id: "zuppello-fattoria",
        plain: "Campagne",
        title: "Una fattoria fra il Cantagalli e il Bagni",
        text: "A Zuppello il repertorio distingue tracce di una fattoria e di tombe ellenistiche. L’ipotesi che una villa romana sia sorta proprio sopra la fattoria richiede altre verifiche.",
        site: {
          id: "zuppello",
          name: "Zuppello",
          kind: "Fattoria",
          dating: "Età ellenistica",
          confidence: "attestato",
          settlement: true,
        },
        sources: [repertorio(52)],
      },
      {
        id: "sidero-fattoria",
        plain: "Campagne",
        title: "Ceramiche sulle pendici di San Sidero",
        text: "Sopra Sant’Eufemia Vetere i frammenti di ceramica e i resti di strutture suggeriscono la presenza di una fattoria. È una lettura distinta da quella delle costruzioni in mattoni di epoca romana.",
        place: "san-sidero",
        site: {
          id: "san-sidero",
          name: "San Sidero",
          kind: "Possibile fattoria",
          dating: "Età ellenistica",
          confidence: "ipotizzato",
          settlement: true,
        },
        sources: [repertorio(47)],
      },
      {
        id: "balzano-fattoria",
        plain: "Campagne",
        title: "Fra il Pesipe e il Cottola",
        text: "Su un terrazzo di Balzano, a Maida, gli studiosi hanno raccolto frammenti di ceramica che potrebbero provenire da una fattoria ellenistica. L’area ha restituito anche materiali funerari romani.",
        site: {
          id: "balzano",
          name: "Balzano, Maida",
          kind: "Possibile fattoria · dintorni",
          dating: "Età ellenistica",
          confidence: "ipotizzato",
          settlement: true,
        },
        sources: [repertorio(53)],
      },
    ],
    words: [],
  },
  {
    id: "origini",
    name: "Prima dei greci",
    years: "Preistoria e protostoria",
    sights: [
      {
        id: "san-pietro-neolitico",
        title: "I coltivatori di San Pietro Lametino",
        text: "Il Museo archeologico lametino collega gli strumenti in pietra a comunità di agricoltori. Il punto indica la località odierna. Ignoriamo dove sorgessero le case.",
        place: "san-pietro-lametino",
        site: {
          id: "san-pietro-lametino",
          name: "San Pietro Lametino",
          kind: "Presenza agricola",
          dating: "Neolitico",
          confidence: "attestato",
          settlement: false,
        },
        sources: [museoLametino],
      },
      {
        id: "burrone-colonnello",
        title: "Due epoche nella stessa grotta",
        text: "Sul monte Sant’Elia si sono trovati frammenti di ceramica neolitica e greca. Fra i due ritrovamenti rimane un intervallo di millenni.",
        site: {
          id: "burrone-colonnello",
          name: "Grotta del Burrone del Colonnello",
          kind: "Grotta",
          dating: "Neolitico ed età greca",
          confidence: "attestato",
          settlement: false,
        },
        sources: [repertorio(42)],
      },
      {
        id: "grotta-manichelli",
        title: "Tre fasi nella grotta di Manichelli",
        text: "Sul monte Sant’Elia i frammenti più antichi di questa grotta risalgono al Bronzo finale. Altri frammenti appartengono a due fasi successive, ellenistica e romana.",
        site: {
          id: "grotta-manichelli",
          name: "Grotta di Manichelli",
          kind: "Grotta",
          dating: "Bronzo finale, età ellenistica e romana",
          confidence: "attestato",
          settlement: false,
        },
        sources: [repertorio(44)],
      },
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
