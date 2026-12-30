import { spoglio } from "./vocabolario-spoglio";

// One entry per sense. The exact spelling and geographical scope belong to the citation.
export const checked = "2026-12-30";
export const localities = {
  nicastro: { name: "Nicastro", atlas: "quartiere:nicastro" },
  sambiase: { name: "Sambiase", atlas: "quartiere:sambiase" },
  eufemia: { name: "Sant’Eufemia", atlas: "loc:07916010011" },
};
export type Locality = keyof typeof localities;
export type Area = Locality | "lametino";

const newspaper = "https://www.lameziaterme.it/";
export const sources = {
  pardi98: {
    "author": "G. Pardi",
    "title": "Alcune costumanze e tradizioni di Nicastro",
    "publication": "La Calabria, anno X, n. 5, Monteleone di Calabria, giugno 1898, pp. 33–35",
    "url": "https://anticabibliotecacoriglianorossano.it/wp-content/uploads/2020/04/La-Calabria-rivista-di-letteratura-popolare.-Annate-dal-1896.pdf"
  },
  persico17: {
    "author": "Annamaria Persico",
    "title": "Le pacchiane lametine, bellezza e fierezza delle donne con la coda",
    "publication": "Reportage online, 31 gennaio 2017",
    "url": "https://www.reportageonline.it/le-pacchiane-lametine-bellezza-e-fierezza-delle-donne-con-la-coda/"
  },
  annus19: {
    "author": "Annus del Lametino",
    "title": "La pacchiana lametina, costume femminile della Calabria",
    "publication": "Annus del Lametino, 13 febbraio 2019",
    "url": "https://www.annusdellametino.it/it/articles/27/la-pacchiana-lametina-costume-femminile-della-calabria.html"
  },
  davoliAbito: {
    "author": "Francesco Davoli, presentato da Francesco Polopoli",
    "title": "La Pacchiana · una foto, una foto in poesia, ed una fotografia linguistica",
    "publication": "LameziaTerme.it, 10 ottobre 2018 · data dell’articolo",
    "url": "https://www.lameziaterme.it/la-pacchiana-una-foto-una-foto-in-poesia-ed-una-fotografia-linguistica/"
  },
  polAmici: {
    author: "Francesco Polopoli",
    title: "L’amico che saluta da lontano · due massime lametine",
    publication: "LameziaTerme.it, 8 agosto 2020 · titolo redazionale",
    url: "https://www.lameziaterme.it/amicu-ti-po-bidari-quandhai-e-ti-salut-e-ciantu-miglia-i-via/",
  },
  lumini1890: {
    author: "Apollo Lumini (raccoglitore)",
    title: "Studi calabresi · Il Natale nei canti popolari calabresi",
    publication: "Cosenza, L. Aprea, 1890, pp. 106–107",
    url: "https://www.anticabibliotecacoriglianorossano.it/wp-content/uploads/2018/12/Lumini-Apollo.-Studi-calabresi_-Le-sacre-rappresentazioni.-Il-natale-nei-canti-popolari-.-Le-reputatrici.pdf",
  },
  mercuriPoeta: {"author": "Cesare Teodoro Mercuri", "title": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta", "publication": "Corriere di Lamezia", "url": "https://www.corrieredilamezia.it/ilpunto/2025_08_29/il-punto-di-marco-foti-la-poesia-incontra-il-territorio-il-dialettofono-e-lingegnere-lamezia-termi-bbona-pinzata-mala-ndirizzata_55196/"},
  agatone: {"author": "Antonio Agatone", "title": "Poesie di Antonio Agatone", "publication": "Sambiase.com", "url": "https://www.sambiase.com/index.php?Itemid=24&catid=57%3Al-angolo-della-poesia&id=98%3Aantonio-agatone&option=com_content&view=article"},
  ippolito: {"author": "Aurelio d’Ippolito", "title": "‘A vita è ‘na passata", "publication": "Sambiase.com", "url": "https://www.sambiase.com/index.php?Itemid=24&catid=57&id=99%3Adippolito-aurelio&option=com_content&view=article"},

  viaMiceli: {
    author: "Dora Coscarelli",
    title: "Lamezia, quella via Salvatore Miceli che in realtà non esiste",
    publication: "il Lametino, 10 luglio 2020 · intervista ad Antonio Vescio e confronto fra ricostruzioni storiche",
    url: "https://www.lametino.it/ultimora/lamezia-quella-via-salvatore-miceli-che-in-realta-non-esiste-ecco-la-vera-storia-della-strada-dedicata-a-una-chiesetta-del-600.html",
  },
  vola: {
    author: "Francesco Polopoli",
    title: "Qualche cantilena lametina. L’asino vola, solo per gioco, però!",
    publication: "LameziaTerme.it",
    url: "https://www.lameziaterme.it/qualche-cantilena-lametina-asino-vola-solo-gioco-pero/",
  },
  nascondino: {
    author: "Francesco Polopoli",
    title: "Il gioco del nascondino, ovvero l’Ammucciatella",
    publication: "LameziaTerme.it",
    url: "https://www.lameziaterme.it/gioco-nascondino-ammucciatella/",
  },
  papanella: {
    author: "Francesco Polopoli",
    title: "Papanella e cucinella",
    publication: "LameziaTerme.it · Dialettando",
    url: "https://www.lameziaterme.it/papanella-e-cucinella/",
  },
  carrioli: {
    author: "Francesco Gaspare La Scala, presentato da Francesco Polopoli",
    title: "I carrioli a pallini. Giochi di una volta",
    publication: "LameziaTerme.it",
    url: "https://www.lameziaterme.it/carrioli-a-pallini-giochi-di-una-volta/",
  },
  giocoVescio: {
    author: "Ferdinando T. M. Vescio",
    title: "'U juacu d'u strumbulu",
    publication: "Storicittà, gennaio 1994, n. 22, p. 27 · trascrizione su Sambiase.com",
    url: "https://www.sambiase.com/index.php?Itemid=16&catid=75&id=74%3Ai-giochi-di-una-volta-u-juacu-du-strumbulu&option=com_content&view=article",
  },
  edilizia: {
    author: "Natale Proto e Francesco Cicione",
    title: "L’edilizia di tradizione rurale nella conformazione delle aree urbane lametine",
    publication: "Sambiase.com · Nicastro e Sambiase",
    url: "https://www.sambiase.com/index.php?Itemid=16&catid=75&id=188%3Al-edilizia-di-tradizione-rurale-nella-conformazione-delle-aree-urbane-lametine&option=com_content&view=article",
  },
  zullu: {
    author: "Francesco Gaspare Lascala",
    title: "Alla ricerca dei termini spariti",
    publication: "Sambiase.com",
    url: "https://www.sambiase.com/index.php?Itemid=16&catid=75&id=225%3Aalla-ricerca-dei-termini-spariti&option=com_content&view=article",
  },
  vagli: {
    author: "Ferdinando T.M. Vescio di Martirano",
    title: "Gli antichi «Vagli» di Sambiase",
    publication: "Sambiase.com",
    url: "https://www.sambiase.com/index.php?Itemid=15&catid=53&id=51%3Agli-antichi-vagli-di-sambiase&option=com_content&view=article",
  },
  trigna: {
    author: "Famiglia La Ferla",
    title: "La storia",
    publication: "Agriturismo Trigna · memoria familiare",
    url: "https://www.agriturismotrigna.it/la-storia/",
  },
  mosca: {
    author: "Francesco Polopoli",
    title: "Noioso come una mosca",
    publication: "LameziaTerme.it",
    url: "https://www.lameziaterme.it/noioso-come-una-mosca/",
  },
  precauzione: {
    author: "Francesco Polopoli",
    title: "A barriquerta. Che strana parola!",
    publication: "LameziaTerme.it, 16 febbraio 2020",
    url: "https://www.lameziaterme.it/barriquerta-che-strana-parola/",
  },
  portabagagli: {
    author: "Ettore Benforte · presentazione della redazione",
    title: "Il ricordo di Giuseppe La Gamba, l’ultimo portabagagli della stazione di Lamezia",
    publication: "il Lametino, 5 maggio 2022",
    url: "https://www.lametino.it/ultimora/il-ricordo-di-giuseppe-la-gamba-l-ultimo-portabagagli-della-stazione-di-lamezia.html",
  },
  vendemmiaBorrello: {
    author: "Enrico Borrello",
    title: "La vendemmia a Sambiase",
    publication: "Sambiase.com · da Sambiase. Storia della città e del suo territorio, edizione integrata 1988, pp. 382–384",
    url: "https://www.sambiase.com/index.php?Itemid=16&catid=75&id=154:la-vendemmia-a-sambiase&option=com_content&view=article",
  },
  uova: {
    author: "Francesco Polopoli",
    title: "Pàrica ciàmpa ova",
    publication: "LameziaTerme.it · Dialettando, 28 luglio 2020",
    url: newspaper + "parica-ciampa-ova/",
  },
  cicca: {
    author: "Francesco Polopoli",
    title: "«Non valere una cicca» · come dirlo in dialetto…",
    publication: "LameziaTerme.it · Dialettando",
    url: newspaper + "non-valere-una-cicca-come-dirlo-in-dialetto/",
  },
  grutte: {
    author: "Felicia Villella",
    title: "La grotta delle fate · la leggenda di Zangarona",
    publication: "LameziaTerme.it, 21 febbraio 2021",
    url: newspaper + "grotta-fate-leggenda-zangarona/",
  },
  veterana: {
    author: "Meraviglie di Calabria",
    title: "Museo Diocesano di Lamezia Terme, storie di memoria e bellezza",
    publication: "Meraviglie di Calabria · La memoria e la bellezza",
    url: "https://www.meravigliedicalabria.it/museo-diocesano-di-lamezia-terme-storie-di-memoria-e-bellezza/",
  },
  ninnaScala: {
    author: "Francesco Gaspare La Scala",
    title: "Ninna allu Bambiniallu · Versi natalizi sambiasini",
    publication: "Sambiase.com, testo datato 18 dicembre 2018",
    url: "https://www.sambiase.com/index.php?Itemid=24&catid=57%3Al-angolo-della-poesia&id=273%3Afrancesco-la-scala&option=com_content&view=article",
  },
  ieri: {
    author: "Giuseppe Ruberto (a cura di)",
    title: "Ricerca e testimonianza nella Sambiase di ieri",
    publication: "Sambiase.com",
    url: "https://www.sambiase.com/index.php?Itemid=15&catid=53&id=65%3Aricerca-e-testimonianza-nella-sambiase-di-ieri&option=com_content&view=article",
  },
  cuzzupa: {
    author: "Francesco Polopoli",
    title: "La Cuzzùpa",
    publication: "LameziaTerme.it",
    url: newspaper + "la-cuzzupa/",
  },
  nodari: {
    author: "Rosalba Nodari",
    title:
      "L’italiano degli adolescenti. Aspirazione delle occlusive sorde in Calabria e percezione della varietà locale",
    publication: "Scuola Normale Superiore, 2015/2016",
    url: "https://ricerca.sns.it/retrieve/e3aacdfe-ad1e-4c98-e053-3705fe0acb7e/Nodari-PhD-Lettere-definitivo.pdf",
  },
  festa: {
    author: "Gaia Materazzo",
    title:
      "Una festa a distanza. Il caso di Sant’Antonio da Padova a Lamezia Terme (Nicastro)",
    publication: "Il Sileno Edizioni, 2022",
    url: "https://www.ilsileno.it/edizioni/wp-content/uploads/2022/09/Materazzo_Il-Sileno.pdf",
  },
  riti: {
    author: "Giuseppe Ruberto",
    title: "Riti e tradizioni funerarie a Sambiase",
    publication: "Sambiase.com",
    url: "https://www.sambiase.com/index.php?id=52:riti&option=com_content&view=article",
  },
  termini: {
    author: "Sambiase.com",
    title: "Termini dialettali del territorio lametino",
    publication:
      "dialettus.pdf, elenco senza firma visibile. Titolo descrittivo",
    url: "https://www.sambiase.com/documenti/dialettus.pdf",
  },
  einaudi: {
    author: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    title: "Progetto Scuola e Territorio · Proverbi e modi di dire lametini",
    publication: "Presentazione su SlideServe, trascrizione delle diapositive",
    url: "https://www.slideserve.com/tashar/progetto-scuola-e-territorio-proverbi-e-modi-di-dire-lametini-powerpoint-ppt-presentation",
  },
  proverbi: {
    author: "Il blog del Marchese",
    title: "Cumu dicia Mammama! Proverbi lametini di Luisa De Fazio",
    publication: "Recensione con due citazioni e fotografia delle pp. 14–15 della raccolta",
    url: "https://www.ilblogdelmarchese.com/cumu-dicia-mammama-proverbi-lametini-di-luisa-de-fazio/",
  },
  rime: {
    author: "Francesco Polopoli",
    title: "Filastrocche elementari…",
    publication: "LameziaTerme.it, 20 agosto 2020",
    url: newspaper + "filastrocche-elementari/",
  },
  pigna: {
    author: "Francesco Polopoli",
    title: "Pigna e Pignate",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "pigna-e-pignate/",
  },
  pignatta: {
    author: "Treccani",
    title: "Pignatta",
    publication: "Vocabolario della lingua italiana",
    url: "https://www.treccani.it/vocabolario/pignatta/",
  },
  ceramica: {
    author: "Felicia Villella",
    title: "Usi e costumi locali. L’arte dei pignatari di Nicastro",
    publication: "LameziaTerme.it",
    url: newspaper + "usi-e-costumi-locali-larte-dei-pignatari-di-nicastro/",
  },
  argilla: {
    author: "Francesco Polopoli",
    title:
      "Recipienti e Deterrenti. Quando l’argilla impastava la vita delle genti",
    publication: "LameziaTerme.it, 21 ottobre 2018",
    url: newspaper + "recipienti-deterrenti-argilla-genti/",
  },
  praja: {
    author: "Francesco Domenico Mete",
    title: "Cumu jiamu alla praja navota",
    publication: "LameziaTerme.it, 21 luglio 2019",
    url: newspaper + "cumu-jiamu-alla-praja-navota/",
  },
  cola: {
    author: "Francesco Domenico Mete",
    title: "Cola e lu viscuvu. Strumbelli 'i 'na vota alla vrasera",
    publication: "LameziaTerme.it, 8 settembre 2019",
    url: newspaper + "cola-e-lu-viscuvu-strumbelli-i-na-vota-alla-vrasera/",
  },
  vindigna: {
    author: "Antonietta Muraca",
    title: "‘A vindigna",
    publication: "LameziaTerme.it, 4 ottobre 2020",
    url: newspaper + "a-vindigna/",
  },
  trottola: {
    author: "Francesco La Scala, a cura di Francesco Polopoli",
    title:
      "Ancora sugli strumbuli… Una radiocronaca letteraria più una riflessione etimologica",
    publication: "LameziaTerme.it",
    url:
      newspaper + "strumbuli-radiocronaca-letteraria-riflessione-etimologica/",
  },
  pasqua: {
    author: "Matteo Scalise",
    title: "La Pasqua nel Comprensorio Lametino",
    publication: "Il Reventino, Blabla…Storia!",
    url: "https://www.ilreventino.it/blabla-storia-la-pasqua-nel-comprensorio-lametino/?noamp=mobile",
  },
  organista: {
    author: "Francesco Gaspare La Scala",
    title: "Franciscuzzo Mantello, l’organista dal tocco ineffabile",
    publication: "Sambiase.com",
    url: "https://www.sambiase.com/index.php?Itemid=28&catid=71&id=255:franciscuzzo-mantello-l-organista-dal-tocco-ineffabile&option=com_content&view=article",
  },
  misteri: {
    author: "il Lametino",
    title: "Lamezia, rinnovata la tradizionale processione dei Misteri",
    publication: "Cronaca del Venerdì santo a Sambiase",
    url: "https://www.lametino.it/cultura/lamezia-rinnovata-la-tradizionale-processione-dei-misteri.html",
  },
  canti: {
    author: "Sambiase.com",
    title: "Alcuni dei canti popolari religiosi",
    publication:
      "Tradizioni, usi, costumi · testi della tradizione orale sambiasina",
    url: "https://www.sambiase.com/index.php?Itemid=15&catid=53&id=57%3Aalcuni-dei-canti-popolari-religiosi&option=com_content&view=article",
  },
  davoli: {
    author: "Franco Davoli",
    title: "Si cci piansu",
    publication:
      "Rime dialettali · Sambiase.com, con prefazione di Urbano Giorgio Caporale",
    url: "https://www.sambiase.com/index.php?Itemid=24&catid=57&id=103%3Adavoli-francesco&option=com_content&view=article",
  },
  galli: {
    author: "Dario Galli",
    title: "Dario Galli – Dialetto nicastrese",
    publication:
      "Trascrizione su Dialetto Conflentese, 29 marzo 2010 · da confrontare con l’edizione a stampa",
    url: "https://dialettoconflentese.blogspot.com/2010/03/",
  },
  bella: {
    author: "Antonietta Muraca",
    title: "M’arricuardu a fhesta da Bella",
    publication: "LameziaTerme.it",
    url: newspaper + "lamezia-marricuardu-a-fhesta-da-bella/",
  },
  costa: {
    author: "Francesco Polopoli",
    title: "Qualche nome proverbiale: dalla Bella di Nicastro fino a Sambiase",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "qualche-nome-proverbiale-bella-nicastro-fino-sambiase/",
  },
  costabile: {
    author: "Franco Costabile",
    title: "La rosa nel bicchiere",
    publication:
      "Associazione Premio Franco Costabile · Piccola antologia delle poesie",
    url: "https://www.omaggioafrancocostabile.it/calabritudine-e-poesia-in-franco-costabile-antonio-iacopetta-piccola-antologia-delle-poesie/rosa-bicchiere/",
  },
  toponimo: {
    author: "Wikipedia in italiano",
    title: "Sant’Eufemia Lamezia",
    publication: "Voce collaborativa, grafia da verificare su una fonte locale",
    url: "https://it.wikipedia.org/wiki/Sant%27Eufemia_Lamezia",
  },
  citta: {
    author: "Wikipedia in italiano",
    title: "Lamezia Terme",
    publication: "Voce collaborativa, grafia da verificare su una fonte locale",
    url: "https://it.wikipedia.org/wiki/Lamezia_Terme",
  },
  bore: {
    author: "Salvatore Borelli",
    title: "Quandu vinia Natali",
    publication: "Sambiase.com, profilo del poeta e raccolta di poesie",
    url: "https://www.sambiase.com/index.php?Itemid=24&catid=57&id=101%3Aborelli-salvatore&option=com_content&view=article",
  },
  boreSaveru: {
    author: "Salvatore Borelli",
    title: "Ha turnatu ’u zzu Saveru",
    publication:
      "Duci e Amaru, Rubbettino, 1986 · trascrizione su Sambiase.com",
    url: "https://www.sambiase.com/index.php?Itemid=24&catid=57&id=101%3Aborelli-salvatore&option=com_content&view=article",
  },
  mamma: {
    author: "Antonietta Muraca",
    title: "Mammà",
    publication: "LameziaTerme.it, 10 maggio 2020",
    url: newspaper + "mamma/",
  },
  lascala: {
    author: "Francesco Gaspare La Scala",
    title: "U carrualu d’u Vuascu · Micro Dramma Sambiasino",
    publication: "Sambiase.com, 2 agosto 2019",
    url: "https://www.sambiase.com/index.php?Itemid=24&catid=57%3Al-angolo-della-poesia&id=273%3Afrancesco-la-scala&option=com_content&view=article",
  },
  zamp: {
    author: "Redazione di InfoOggi",
    title:
      "Lamezia Terme. Incontro all’Uniter sulla zampogna nella tradizione popolare calabrese",
    publication: "InfoOggi, 19 dicembre 2019",
    url: "https://www.infooggi.it/articolo/incontro-alluniter-sulla-zampogna-nella-tradizione-popolare-calabrese/118027/amp",
  },
  trestr: {
    author: "Treccani",
    title: "Strenna",
    publication: "Vocabolario della lingua italiana",
    url: "https://www.treccani.it/vocabolario/strenna/",
  },
  vij: {
    author: "Antonella Muraca",
    title: "A Vijilia i Natali",
    publication: "LameziaTerme.it, 24 dicembre 2020 · firma in calce",
    url: newspaper + "a-vijilia-i-natali/",
  },
  mosciarelle: {
    author: "Michele De Luca",
    title: "La lavorazione delle mosciarelle",
    publication: "Tropea e Dintorni.it, n. 58, dicembre 2012",
    url: "https://www.tropeaedintorni.it/FotoVarie/2012_12.pdf",
  },
  deblasi: {
    author: "Nicola De Blasi e Francesco Montuori",
    title: "Storia di parole tra la Sicilia e Napoli",
    publication: "Archivio dell’Università di Napoli Federico II, 2012",
    url: "https://www.iris.unina.it/retrieve/e268a72d-3c21-4c8f-e053-1705fe0a812c/2012_DeBlasi_Montuori_Storia%20di%20parole.pdf",
  },
  sesto: {
    author: "Santo Sesto",
    title: "Santo Sesto · estratto sul significato dei proverbi",
    publication:
      "Quaderni Lametini, n. 7, novembre 1986 · estratto su Sambiase.com",
    url: "https://www.sambiase.com/index.php?Itemid=155&catid=61%3Ale-note-a-latere&id=264%3Asanto-sesto&option=com_content&view=article",
  },
  sesto86: {
    author: "Santo Sesto",
    title: "I proverbi a Sambiase · estratto sul significato dei proverbi",
    publication: "Quaderni Lametini, n. 7, novembre 1986 · trascrizione web dell’estratto",
    url: "https://www.sambiase.com/index.php?Itemid=28&catid=61&id=264:santo-sesto&option=com_content&view=article",
  },
  scene: {
    author: "Santo Sesto",
    title: "I proverbi a Sambiase · Scene di vita",
    publication:
      "Raccolta attribuita a Sesto dalla pagina di presentazione su Sambiase.com",
    url: "https://www.sambiase.com/documenti/proverbi.pdf",
  },
  congedi: {
    author: "Francesco Polopoli",
    title: "Come mandare «al diavolo!» nel dialetto lametino",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "come-mandare-diavolo-dialetto-lametino/",
  },
  pasquale: {
    author: "Francesco Polopoli",
    title: "Casa Vianello, stile lametino!",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "casa-vianello-stile-lametino/",
  },
  trii: {
    author: "Francesco Polopoli",
    title: "Il numero tre nei nostri modi di dire",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "il-numero-tre-nei-nostri-modi-di-dire/",
  },
  anim: {
    author: "Francesco Polopoli",
    title:
      "Il dialetto lametino. Modi di dire, con animali simpatici all’appello!",
    publication: "LameziaTerme.it, Dialettando",
    url:
      newspaper +
      "dialetto-lametino-modi-di-dire-con-animali-simpatici-appello/",
  },
  lupo: {
    author: "Francesco Polopoli",
    title: "Il lupo e la gru. Fa…volando in dialetto, sempre!",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "lupo-gru-favolando-dialetto-sempre/",
  },
  corvo: {
    author: "Francesco Polopoli",
    title: "Il corvo e la volpe. Fedro la(me)tino",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "corvo-volpe-fedro-lametino/",
  },
  rana: {
    author: "Francesco Polopoli",
    title: "La rana scoppiata e il bue. Favola la(me)tina…",
    publication: "LameziaTerme.it, Dialettando",
    url: newspaper + "rana-scoppiata-bue-favola-lametina/",
  },
};

type Source = keyof typeof sources;
export type Reference = { source: Source; locator: string; page?: number };
export type Form = Reference & {
  spelling: string;
  // Disambiguate works reproduced in the same source.
  readingId?: string;
  area: Area;
  kind: "Glossa" | "Testimonianza" | "Testo" | "Repertorio" | "Da verificare";
  detail?:
    | "Variante locale"
    | "Maiuscole della fonte"
    | "Con articolo"
    | "Grafia senza accenti"
    | "Grafia senza accento"
    | "Grafia con accento"
    | "Altra grafia"
    | "Nel verso, dopo cogli"
    | "Plurale"
    | "Plurale nel nome del mercato"
    | "Plurale nel racconto"
    | "Altra forma al plurale"
    | "Presente"
    | "Passato remoto"
    | "Gerundio"
    | "Imperfetto"
    | "Singolare"
    | "Plurale sostantivato"
    | "Nell’invocazione a san Nicola";
};
type Origin = Reference & {
  status: "Analisi linguistica" | "Ipotesi" | "Confronto italiano";
  language: string;
  term: string;
  note?: string;
};
export type Entry = {
  id: string;
  lemma: string;
  category: string;
  italian: string;
  definition: string;
  forms: Form[];
  origins?: Origin[];
  compare?: string;
  placeNamed?: Locality;
};
export type Reading = Reference & {
  id: string;
  title: string;
  byline: string;
  meaning: string;
} & (
    | {
        genre: "Proverbio" | "Detto" | "Modo di dire";
        area: Area;
        words: string[];
        excerpt: string;
        saying: {
          topic: "A tavola" | "Relazioni" | "Tempo" | "Lavoro" | "Battute" | "Animali";
          translation: string;
          // Editorial illustration, never a second attestation.
          example: string;
        };
      }
    | {
        saying?: never;
        genre:
          | "Poesia"
          | "Filastrocca"
          | "Canto popolare"
          | "Canto d’autore"
          | "Favola"
          | "Racconto"
          | "Memoria";
        area: Area;
        excerpt?: string;
        words: string[];
      }
    | {
        saying?: never;
        genre: "Poesia in italiano";
        area: null;
        excerpt?: never;
        // Exact Italian token by dictionary sense. No dialect attestations.
        parallels: Record<string, string>;
      }
  );

// A locality describes the scope claimed by a source, never the author's address.
function attested(
  spelling: string,
  area: Area,
  source: Source,
  locator: string,
  detail?: Form["detail"],
): Form {
  return { spelling, area, source, locator, kind: "Testo", detail };
}
// Infinitives and glosses supplied by a commentator outside the cited passage.
function gloss(...args: Parameters<typeof attested>): Form {
  return { ...attested(...args), kind: "Glossa" };
}
function work(
  spelling: string,
  area: Area,
  source: Source,
  locator: string,
  readingId: string,
  detail?: Form["detail"],
): Form {
  return { ...attested(spelling, area, source, locator, detail), readingId };
}
function reported(
  spelling: string,
  area: Area,
  page: number,
  detail?: Form["detail"],
): Form {
  return {
    spelling,
    area,
    source: "nodari",
    page,
    locator: "Questionario, p. " + page,
    kind: "Testimonianza",
    detail,
  };
}
function cianflone(
  spelling: string,
  page: number,
  note: number,
  detail?: Form["detail"],
): Form {
  return {
    ...attested(
      spelling,
      "nicastro",
      "festa",
      "T. Cianflone, 1923 · p. " + page + ", nota " + note,
      detail,
    ),
    page,
  };
}
function listed(
  spelling: string,
  section: string,
  detail?: Form["detail"],
): Form {
  return {
    spelling,
    area: "lametino",
    source: "termini",
    locator: "Sezione " + section + ", voce «" + spelling + "»",
    kind: "Repertorio",
    detail,
  };
}
function hypothesis(
  language: string,
  term: string,
  ref: Reference,
  note?: string,
): Origin {
  return {
    language,
    term,
    source: ref.source,
    locator: ref.locator,
    page: ref.page,
    status: "Ipotesi",
    note,
  };
}

export const entries: Entry[] = [
  {
    id: "citrola",
    lemma: "citròla",
    category: "nome plurale",
    italian: "cetrioli",
    definition:
      "Gli ortaggi di cui si invita l’interlocutore a tagliare i germogli.",
    forms: [
      work(
        "citròla",
        "lametino",
        "congedi",
        "Primo capoverso, cetrioli",
        "cetrioli",
      ),
    ],
  },
  {
    id: "sparaci",
    lemma: "spàraci",
    category: "nome plurale",
    italian: "asparagi",
    definition:
      "I germogli da andare a cercare nella finta commissione con cui si congeda un seccatore.",
    forms: [
      work(
        "spàraci",
        "lametino",
        "congedi",
        "Primo capoverso, asparagi",
        "asparagi",
      ),
    ],
  },
  {
    id: "stacci",
    lemma: "stacci",
    category: "nome plurale",
    italian: "piastrelle",
    definition:
      "I pezzi usati nel gioco infantile evocato per prendere in giro un adulto.",
    forms: [
      {"spelling": "stacci", "area": "lametino", "source": "congedi", "locator": "Secondo capoverso, gioco delle piastrelle", "kind": "Testo", "readingId": "piastrelle"},
      {"spelling": "stacci", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 14 della trascrizione", "kind": "Testo", "readingId": "juachi"},
    ],
  },
  {
    id: "dumani",
    lemma: "dumàni",
    category: "avverbio",
    italian: "domani",
    definition:
      "Il giorno dopo quello in cui si parla. Per mastro Pasquale è il giorno, sempre rinviato, del digiuno.",
    forms: [
      {"spelling": "dumàni", "area": "lametino", "source": "pasquale", "locator": "Prima esclamazione, il digiuno", "kind": "Testo", "readingId": "digiuno"},
      {"spelling": "dumani", "area": "lametino", "source": "einaudi", "locator": "Scuola e territorio, diapositiva 16, formula 2 nella trascrizione", "kind": "Testo", "readingId": "oggi-domani"},
      {"spelling": "dumani", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, detto 33 contando dall’alto", "kind": "Testo", "readingId": "uovo-oggi", "page": 4},
    ],
  },
  {
    id: "mbutta",
    lemma: "mbutta",
    category: "imperativo",
    italian: "spingi",
    definition:
      "L’ordine rivolto a Maria mentre Pasquale tira dalla parte opposta.",
    forms: [
      work(
        "mbutta",
        "lametino",
        "pasquale",
        "Seconda esclamazione, trasporto di un peso",
        "tira-spingi",
      ),
    ],
  },
  {
    id: "mmanicu",
    lemma: "mmànicu",
    category: "nome",
    italian: "manico",
    definition:
      "La parte dell’uncino che si impugna. Qui completa il ritratto scherzoso di un terzetto.",
    forms: [
      work(
        "mmànicu",
        "lametino",
        "trii",
        "Il trio e il manico dell’uncino",
        "trio-guai",
      ),
    ],
  },
  {
    id: "arienti",
    lemma: "Ariènti",
    category: "nome",
    italian: "Oriente",
    definition:
      "Il punto cardinale evocato nell’appellativo scherzoso per tre persone inseparabili.",
    forms: [
      work(
        "Ariènti",
        "lametino",
        "trii",
        "Il gruppo dei tre dell’Oriente",
        "trio-oriente",
      ),
    ],
  },
  {
    id: "atu",
    lemma: "atu",
    category: "aggettivo",
    italian: "alto",
    definition:
      "Per dire «alto» Rosalba Nodari ha raccolto due forme. Nella seconda, dopo la a, si sente una u.",
    forms: [
      reported("atu", "nicastro", 170),
      reported("autu", "sambiase", 170, "Variante locale"),
    ],
    origins: [
      {
        language: "Latino",
        term: "altu(m)",
        status: "Analisi linguistica",
        source: "nodari",
        page: 129,
        locator: "§ 7.2.2, p. 129 e commento a p. 170",
        note: "Nodari collega la differenza al modo in cui si è trasformata la l davanti alla t. In autu ne resta una traccia.",
      },
    ],
  },
  {
    id: "ninnu",
    lemma: "ninnu",
    category: "aggettivo",
    italian: "piccolo",
    definition:
      "È la parola con cui una persona intervistata dice «piccolo». Nella stessa risposta ne cita anche un’altra.",
    forms: [
      reported("NINNU", "nicastro", 185, "Maiuscole della fonte"),
      attested(
        "nninni",
        "lametino",
        "bella",
        "Tavolata di grandi e piccoli",
        "Plurale sostantivato",
      ),
    ],
    compare: "picirillo",
  },
  {
    id: "picirillo",
    lemma: "picirillo",
    category: "aggettivo",
    italian: "piccolo",
    definition:
      "Nel questionario compare picirillo. Un canto sambiasino usa piccirillu per Francesco da bambino. Le due grafie, da sole, non dicono come pronunciassero la parola i singoli parlanti.",
    forms: [
      reported("picirillo", "sambiase", 185),
      attested(
        "piccirillu",
        "sambiase",
        "canti",
        "Canto biografico, infanzia del santo",
        "Altra grafia",
      ),
      {"spelling":"piccirilli","area":"sambiase","source":"lumini1890","page":125,"locator":"Canto IX, p. 107, v. 23 · piccolini","kind":"Testo","readingId":"lumini-ix"},
    ],
    compare: "ninnu",
  },
  {
    id: "funilla",
    lemma: "funilla",
    category: "imperativo",
    italian: "finiscila",
    definition:
      "Invito a smettere. Nel questionario di Nodari le due forme si distinguono per la r in furnila e la doppia l in funilla.",
    forms: [
      reported("funilla", "nicastro", 184),
      reported("furnila", "sambiase", 184, "Variante locale"),
    ],
  },
  {
    id: "mulingiana",
    lemma: "mulingiana",
    category: "nome femminile",
    italian: "melanzana",
    definition:
      "L’ortaggio. In un ricordo delle gite al mare le melanzane ripiene fanno parte del pranzo che le famiglie preparavano la sera prima.",
    forms: [
      reported("mulingiana", "sambiase", 184),
      attested(
        "mulingiani",
        "lametino",
        "praja",
        "Preparazione del pranzo",
        "Plurale",
      ),
    ],
  },
  {
    id: "miadicu",
    lemma: "miadicu",
    category: "nome maschile",
    italian: "medico",
    definition:
      "Nel proverbio tramandato dalla famiglia di Luisa De Fazio è il dottore che riflette così a lungo da arrivare tardi.",
    forms: [
      {"spelling": "miadicu", "area": "nicastro", "source": "proverbi", "locator": "Proverbio di apertura", "kind": "Testo"},
      {"spelling": "miadicu", "area": "sambiase", "source": "scene", "locator": "Salute, p. 6, voce 10 dall’alto", "kind": "Testo", "readingId": "sapere-esperienza", "page": 6},
    ],
  },
  {
    id: "tuselli",
    lemma: "tusèlli",
    category: "nome plurale",
    italian: "baldacchini",
    definition:
      "Coperture allestite in occasione del passaggio della statua di sant’Antonio. Cianflone le nomina insieme ai tavoli ornati di rose.",
    forms: [cianflone("tusèlli", 66, 99)],
    origins: [hypothesis("Spagnolo", "dosel", cianflone("tusèlli", 66, 99))],
  },
  {
    id: "buffetta",
    lemma: "buffetta",
    category: "nome femminile",
    italian: "tavolo",
    definition:
      "Piano su cui si mangia o si scrive. A Nicastro i tavoli preparati davanti alle case durante la processione servivano ad appoggiare la statua del santo.",
    forms: [
      listed("buffetta", "francese"),
      cianflone("buffetti", 66, 100, "Plurale"),
    ],
    origins: [
      hypothesis(
        "Francese",
        "buffet",
        cianflone("buffetti", 66, 100),
        "La nota al testo richiama il mobile usato come credenza.",
      ),
    ],
  },
  {
    id: "panarella",
    lemma: "panarella",
    category: "nome plurale",
    italian: "cestini",
    definition:
      "Piccoli panieri che contenevano i premi di un gioco durante la festa di sant’Antonio. Nei versi compaiono accanto alla banda e alla fiaccolata.",
    forms: [cianflone("panarella", 67, 106)],
  },
  {
    id: "cunzari",
    lemma: "cunzari",
    category: "verbo",
    italian: "sistemare, aggiustare",
    definition:
      "Mettere le cose in ordine. Nei versi sulla festa si tratta dei preparativi da portare a termine in ogni angolo della città.",
    forms: [cianflone("cunzari", 67, 102)],
  },
  {
    id: "cusiri",
    lemma: "cusiri",
    category: "verbo",
    italian: "cucire",
    definition:
      "Unire con ago e filo. Una giovane elenca ciò che sa fare, dal cucito alla stiratura alla cucina.",
    forms: [cianflone("cusiri", 67, 110)],
  },
  {
    id: "a-murra",
    lemma: "a murra",
    category: "locuzione",
    italian: "in gran numero",
    definition:
      "Si usa per una grande quantità. Nella preghiera in versi dà la misura dei miracoli attribuiti a sant’Antonio.",
    forms: [cianflone("a murra", 67, 108)],
    origins: [
      hypothesis(
        "Greco",
        "mòra",
        cianflone("a murra", 67, 108),
        "La nota richiama il nome di un reparto militare spartano. L’accostamento riguarda murra.",
      ),
    ],
  },
  {
    id: "puliaju",
    lemma: "puliaju",
    category: "nome maschile",
    italian: "menta selvatica",
    definition:
      "Una piccola menta. In chiusura dell’invocazione il poeta paragona i propri versi a un’erba che cresce spontanea.",
    forms: [cianflone("puliaju", 68, 118)],
    origins: [hypothesis("Latino", "puleium", cianflone("puliaju", 68, 118))],
  },
  {
    id: "cantinera",
    lemma: "cantinera",
    category: "nome femminile",
    italian: "ostessa",
    definition:
      "La donna che gestisce un’osteria e vende vino. È uno dei personaggi che si rivolgono al santo nella poesia nicastrese.",
    forms: [cianflone("cantinera", 68, 114)],
  },
  {
    id: "cuansulu",
    lemma: "cùansulu",
    category: "nome maschile",
    italian: "pasto offerto alla famiglia in lutto",
    definition:
      "Parenti e amici portavano da mangiare nella casa colpita da un lutto. Ruberto ricorda anche l’usanza di tenere spento il focolare.",
    forms: [
      attested(
        "ù cùansulu",
        "sambiase",
        "riti",
        "Offerta del cibo il giorno della morte",
        "Con articolo",
      ),
      attested(
        "u cuansulu",
        "sambiase",
        "riti",
        "Passaggio sul banchetto funebre",
        "Grafia senza accenti",
      ),
    ],
  },
  {
    id: "ciangia",
    lemma: "ciangia",
    category: "verbo, imperfetto",
    italian: "piangeva",
    definition:
      "Salvatore Borelli usa il verbo nel titolo e nell’ultimo verso della poesia ambientata al cimitero.",
    forms: [
      attested("ciangia", "sambiase", "riti", "Titolo della poesia di Borelli"),
      attested(
        "ciangìa",
        "sambiase",
        "riti",
        "Ultimo verso della poesia",
        "Grafia con accento",
      ),
    ],
  },
  {
    id: "juarnu",
    lemma: "jùarnu",
    category: "nome maschile",
    italian: "giorno",
    definition:
      "Nella poesia di Borelli conta la distanza di un giorno tra la visita al cimitero e la commemorazione dei defunti.",
    forms: [
      {"spelling": "jùarnu", "area": "sambiase", "source": "riti", "locator": "Borelli, prima strofa", "kind": "Testo"},
      {"spelling": "iuarnu", "area": "sambiase", "source": "canti", "locator": "Canto biografico, incontro con i due giovani", "kind": "Testo", "detail": "Altra grafia"},
      {"spelling": "jùarnu", "area": "lametino", "source": "davoli", "locator": "U patruni, ultima strofa", "kind": "Testo"},
      {"spelling": "juarnu", "area": "lametino", "source": "bella", "locator": "Inizio della processione", "kind": "Testo", "detail": "Grafia senza accento"},
      {"spelling": "jiuarnu", "area": "lametino", "source": "bella", "locator": "Dopo il ballo in piazza", "kind": "Testo", "detail": "Altra grafia"},
      {"spelling": "jùarni", "area": "sambiase", "source": "riti", "locator": "Borelli, risposta della donna", "kind": "Testo", "detail": "Plurale"},
      {"spelling": "juarnu", "area": "lametino", "source": "cola", "locator": "Paga del servitore", "kind": "Testo", "detail": "Grafia senza accento"},
      {"spelling": "juarni", "area": "lametino", "source": "cola", "locator": "Racconto della prima settimana", "kind": "Testo", "detail": "Plurale"},
      {"spelling": "jùarnu", "area": "sambiase", "source": "bore", "locator": "Quandu vinia Natali · v. 22", "kind": "Testo"},
      {"spelling": "juarnu", "area": "sambiase", "source": "scene", "locator": "Scene di vita · p. 1, detto 44 dall’alto", "kind": "Testo", "readingId": "giorno-gallo", "page": 1},
      {"spelling": "jùarnu", "area": "lametino", "source": "lupo", "locator": "Riscrittura · inizio del racconto", "kind": "Testo"},
      {"spelling": "ghjiuarnu", "area": "lametino", "source": "mamma", "locator": "v. 25", "kind": "Testo", "readingId": "mamma-muraca"},
      {"spelling": "jùarni", "area": "sambiase", "source": "boreSaveru", "locator": "vv. 7 e 13", "kind": "Testo", "detail": "Plurale", "readingId": "saveru-borelli"},
      {"spelling": "jùarnu", "area": "lametino", "source": "rana", "locator": "Riscrittura · inizio del racconto", "kind": "Testo"},
      {"spelling": "juarni", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, detto 25 contando dall’alto", "page": 4, "kind": "Testo", "readingId": "candelora-inverno"},
      {"spelling": "jùarnu", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 60 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"},
      {"spelling": "jùarni", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 47 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "juarnu", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 4 della trascrizione", "kind": "Testo", "readingId": "ligea"},
      {"spelling": "jùarnu", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 19 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"},
    ],
  },
  {
    id: "juri",
    lemma: "jùri",
    category: "nome plurale",
    italian: "fiori",
    definition:
      "Borelli parla di fiori artificiali, Muraca di quelli sugli altarini. Nella filastrocca della pioggia li raccoglie la Madonna. Il rosario sambiasino li colloca nell’orto del santo.",
    forms: [
      {"spelling": "jùri", "area": "sambiase", "source": "riti", "locator": "Borelli, elenco dei fiori", "kind": "Testo"},
      {"spelling": "jiuri", "area": "sambiase", "source": "canti", "locator": "Rosario, seconda decade", "kind": "Testo", "detail": "Altra grafia"},
      {"spelling": "jùri", "area": "lametino", "source": "davoli", "locator": "U patruni, terza strofa", "kind": "Testo"},
      {"spelling": "jiuri", "area": "lametino", "source": "bella", "locator": "Preparazione degli altarini", "kind": "Testo", "detail": "Altra grafia"},
      {"spelling": "jjùri", "area": "lametino", "source": "rime", "locator": "Filastrocca della pioggia", "kind": "Testo", "detail": "Nel verso, dopo cogli"},
      {"spelling": "juri", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 3 della trascrizione", "kind": "Testo", "readingId": "ligea"},
      {"spelling": "juri", "area": "nicastro", "source": "festa", "locator": "‘A prighiera d’u Sindicu a Sant’Antoni · p. 75 · riga 48 della trascrizione", "kind": "Testo", "readingId": "africano", "page": 75},
      {"spelling": "juri", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 23 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"},
      {"spelling":"xiuri","area":"sambiase","source":"lumini1890","page":125,"locator":"Canto IX, p. 107, v. 25","kind":"Testo","readingId":"lumini-ix"},
      {
        "spelling": "jùri",
        "area": "sambiase",
        "source": "sesto86",
        "locator": "Estratto HTML, righe 217–221; spiegazione in prosa",
        "kind": "Testo",
        "readingId": "sesto86-vicina"
      }
    ],
  },
  {
    id: "fragune",
    lemma: "fragùne",
    category: "nome plurale",
    italian: "focacce ripiene",
    definition:
      "Nella poesia una donna ricorda quelle preparate dalla madre. La descrizione delle tradizioni pasquali del Lametino cita un ripieno di ricotta, salsiccia e formaggio. Borelli ricorda i fhragùni anche tra i doni di Natale.",
    forms: [
      attested("fragùne", "sambiase", "riti", "Borelli, lamento della donna"),
      attested(
        "Fraguni",
        "lametino",
        "pasqua",
        "Cibi di Pasqua",
        "Altra forma al plurale",
      ),
      attested(
        "fhragùni",
        "sambiase",
        "bore",
        "Quandu vinia Natali · v. 23, cibi ricevuti",
      ),
    ],
  },
  {
    id: "vinella",
    lemma: "vinella",
    category: "nome femminile",
    italian: "vicolo",
    definition:
      "Una strada stretta tra le case. Nel ricordo della novena di Natale è all’imbocco della vinella che si ferma chi deve svegliare l’organista.",
    forms: [
      {"spelling": "vinella", "area": "sambiase", "source": "organista", "locator": "Inizio del ricordo sulla novena", "kind": "Testo"},
      {"spelling": "vinella", "area": "lametino", "source": "termini", "locator": "Sezione francese, voce «vinella»", "kind": "Repertorio"},
      {"spelling": "vinella", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 14 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "vinélla", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 5 della trascrizione", "kind": "Testo", "readingId": "juachi"},
      {"spelling": "vinelli", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 10 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"},
    ],
    origins: [hypothesis("Francese", "venelle", listed("vinella", "francese"))],
  },
  {
    id: "risbigghjiati",
    lemma: "risbigghjiati",
    category: "imperativo",
    italian: "svegliati",
    definition:
      "Richiamo del mattino rivolto all’organista per la prima messa della novena. La fonte ricorda anche il fischio che accompagnava la chiamata.",
    forms: [
      attested(
        "Risbigghjiati",
        "sambiase",
        "organista",
        "Chiamata nella vinella",
      ),
    ],
  },
  {
    id: "vozza",
    lemma: "vozza",
    category: "nome femminile",
    italian: "brocca di terracotta",
    definition:
      "Recipiente panciuto a due manici e imboccatura stretta. Serviva a tenere fresca l’acqua anche nelle giornate di lavoro in vigna.",
    forms: [
      attested("vozza", "lametino", "ceramica", "Descrizione del vasellame"),
      attested(
        "vozzi",
        "nicastro",
        "ceramica",
        "Nome del mercato di piazza Sacchi",
        "Plurale nel nome del mercato",
      ),
      attested("vozza", "lametino", "vindigna", "Pausa per il pranzo"),
      attested("vozzi", "lametino", "pigna", "Filastrocca iniziale", "Plurale"),
    ],
  },
  {
    id: "cutrumbulu",
    lemma: "cutrumbulu",
    category: "nome maschile",
    italian: "recipiente di terracotta per l’acqua",
    definition:
      "Si riconosce per le due aperture e per il manico ad anello. Polopoli lo illustra accanto alla vozza.",
    forms: [
      attested(
        "cutrumbulu",
        "lametino",
        "argilla",
        "Descrizione e fotografia del recipiente",
      ),
    ],
  },
  {
    id: "pignata",
    lemma: "pignata",
    category: "nome femminile",
    italian: "pignatta, pentola di terracotta",
    definition:
      "Recipiente per la cottura dei cibi. Ritorna in un proverbio dove il cucchiaio, che gira dentro la pentola, è il solo a conoscerne i guai.",
    forms: [
      {"spelling": "pignàti", "area": "sambiase", "source": "boreSaveru", "locator": "v. 48", "kind": "Testo", "detail": "Plurale", "readingId": "saveru-borelli"},
      {"spelling": "pignata", "area": "lametino", "source": "pigna", "locator": "Proverbio del cucchiaio", "kind": "Testo"},
      {"spelling": "pignata", "area": "lametino", "source": "termini", "locator": "Sezione spagnola, voce «pignata»", "kind": "Repertorio"},
      {"spelling": "pignata", "area": "sambiase", "source": "scene", "locator": "Scene di vita · p. 1, detto 16 dall’alto", "kind": "Testo", "page": 1, "readingId": "pentola-fredda"},
      {"spelling": "pignata", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, detto 10 contando dall’alto", "kind": "Testo", "readingId": "pioggia-marina", "page": 4},
    ],
    origins: [
      hypothesis(
        "Latino",
        "pineata",
        { source: "pigna", locator: "Conclusione sulla forma del coperchio" },
        "Polopoli sottintende olla e richiama la forma di una pigna.",
      ),
      hypothesis(
        "Spagnolo",
        "pinata",
        listed("pignata", "spagnola"),
        "Grafia del repertorio. La direzione del prestito resta da verificare.",
      ),
      {
        language: "Italiano",
        term: "pigna",
        source: "pignatta",
        locator: "Etimologia di pignatta",
        status: "Confronto italiano",
        note: "Treccani propone con cautela una somiglianza di forma. La voce riguarda l’italiano pignatta.",
      },
    ],
  },
  {
    id: "cucchjara",
    lemma: "cucchjara",
    category: "nome femminile",
    italian: "cucchiaio da cucina",
    definition:
      "L’utensile per rimescolare il contenuto della pentola rappresenta nel proverbio chi conosce i fatti da vicino. Pardi traduce il plurale cocchiare con «cucchiai» nel nome di una festa. Le lamine dette cucchiarelle ricordano la forma dell’utensile.",
    origins: [{"language":"Latino","term":"cochliarium","status":"Ipotesi","source":"pardi98","page":124,"locator":"P. 35, col. 1, parentesi dopo la descrizione delle lamine","note":"Pardi propone questo etimo per la forma cocchiare. È la spiegazione storica dell’autore. Resta da verificare la storia delle altre grafie."}],
    forms: [
      attested("cucchjara", "lametino", "pigna", "Proverbio del cucchiaio"),
      {"spelling":"cocchiare","area":"nicastro","source":"pardi98","locator":"P. 35, col. 1, nome della festa e glossa «cucchiai»","page":124,"kind":"Testo","readingId":"pardi-nicastro","detail":"Plurale"},
    ],
  },
  {
    id: "tiasti",
    lemma: "tìasti",
    category: "nome plurale",
    italian: "tegami di terracotta",
    definition:
      "Recipienti di diverse misure usati per cuocere i legumi, in particolare i fagioli.",
    forms: [
      attested(
        "tìasti",
        "lametino",
        "pigna",
        "Ricordo delle cucine domestiche",
      ),
    ],
  },
  {
    id: "strumbulu",
    lemma: "strùmbulu",
    category: "nome maschile",
    italian: "trottola",
    definition:
      "Giocattolo che ruota su una punta. Nel racconto della Miraglia due bambini portano le trottole alla forgia per far montare i chiodi.",
    forms: [
      {"spelling": "strùmbulu", "area": "lametino", "source": "termini", "locator": "Sezione greca, voce «strùmbulu»", "kind": "Repertorio"},
      {"spelling": "strumbulu", "area": "lametino", "source": "trottola", "locator": "La sfida tra i bambini", "kind": "Testo", "detail": "Grafia senza accento"},
      {"spelling": "strumbula", "area": "lametino", "source": "trottola", "locator": "Il dono della fiera", "kind": "Testo", "detail": "Plurale nel racconto"},
      {"spelling": "strumbulu", "area": "sambiase", "source": "giocoVescio", "locator": "Prima descrizione del gioco", "kind": "Testo", "readingId": "fiera-trottole", "detail": "Grafia senza accento"},
      {"spelling": "strùmbuli", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 3 della trascrizione", "kind": "Testo", "readingId": "juachi"},
    ],
    origins: [
      hypothesis(
        "Greco",
        "στρόβιλος · stróbilos",
        { source: "trottola", locator: "Nota etimologica, dopo il racconto" },
        "Gli autori richiamano il nome greco della trottola e l’idea del girare.",
      ),
    ],
  },
  {
    id: "streuzu",
    lemma: "streuzu",
    category: "aggettivo",
    italian: "storto",
    definition:
      "Può descrivere gli occhi, ma anche un ragionamento che non fila. La Scala lo usa per raccontare lo sguardo di Fhilici.",
    forms: [
      attested("streuzu", "lametino", "trottola", "Nota sullo sguardo"),
      attested(
        "streuzi",
        "lametino",
        "trottola",
        "Ritratto iniziale di Fhilici",
        "Plurale",
      ),
    ],
    origins: [
      hypothesis(
        "Greco",
        "στρεβλός · streblós",
        { source: "trottola", locator: "Commento alla voce streuzu" },
        "La fonte propone un nesso con l’idea di qualcosa di curvo o storto.",
      ),
    ],
  },
  {
    id: "stranghjiari",
    lemma: "stranghjíari",
    category: "verbo",
    italian: "stiracchiarsi",
    definition:
      "Allungare il corpo per sgranchirsi, come fa il cane che accompagna il bambino nel racconto.",
    forms: [
      attested(
        "stranghjíari",
        "lametino",
        "trottola",
        "Spiegazione del verbo in chiusura",
      ),
      attested(
        "stranghjiava",
        "lametino",
        "trottola",
        "Il cane di Fhilici",
        "Imperfetto",
      ),
    ],
    origins: [
      hypothesis(
        "Greco",
        "στραγγός",
        { source: "trottola", locator: "Ultima nota linguistica" },
        "L’autore suggerisce un legame con la torsione del corpo.",
      ),
    ],
  },
  {
    id: "viartula",
    lemma: "vìartula",
    category: "nome femminile",
    italian: "bisaccia",
    definition:
      "La sacca in cui un misterioso vecchio porterebbe via i bambini irrequieti. Compare in una formula scherzosa per farli stare buoni.",
    forms: [attested("vìartula", "lametino", "rime", "Prima filastrocca")],
  },
  {
    id: "chjovi",
    lemma: "chjòvi",
    category: "verbo, presente",
    italian: "piove",
    definition:
      "Si ripete all’inizio della cantilena che i bambini recitavano quando cadeva la pioggia con il sole.",
    forms: [
      {"spelling": "Chjòvi", "area": "lametino", "source": "rime", "locator": "Terza filastrocca", "kind": "Testo"},
      {"spelling": "chjovi", "area": "lametino", "source": "pigna", "locator": "Proverbio sulla pioggia", "kind": "Testo", "detail": "Grafia senza accento"},
      {"spelling": "chjovi", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, detto 10 contando dall’alto", "page": 4, "kind": "Testo", "readingId": "pioggia-marina"},
      {"spelling": "chiovi", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, detto 25 contando dall’alto", "kind": "Testo", "readingId": "candelora-inverno", "page": 4},
      {"spelling": "chjiovi", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, incipit «Quandu chjiovi dda»", "kind": "Testo", "readingId": "pioggia-montagna", "page": 4},
    ],
  },
  {
    id: "suli",
    lemma: "suli",
    category: "nome maschile",
    italian: "sole",
    definition:
      "Nella cantilena è ancora in cielo quando comincia a piovere. Fa rima con la parola che indica i fiori.",
    forms: [
      {"spelling": "suli", "area": "lametino", "source": "rime", "locator": "Terza filastrocca", "kind": "Testo"},
      {"spelling": "suli", "area": "sambiase", "source": "scene", "locator": "Scene di vita · p. 1, detto 38 dall’alto", "kind": "Testo", "readingId": "calore", "page": 1},
      {"spelling": "shuli", "area": "sambiase", "source": "lascala", "locator": "Prima scena serale", "kind": "Testo", "detail": "Altra grafia", "readingId": "carrualu-lascala"},
      {"spelling": "suli", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, detto 37 contando dall’alto", "kind": "Testo", "readingId": "sole-tutti", "page": 1},
      {"spelling": "Suli", "area": "lametino", "source": "einaudi", "locator": "Scuola e territorio, diapositiva 9, formula 1 nella trascrizione", "kind": "Testo", "readingId": "sole-finestrelle"},
      {"spelling": "suli", "area": "sambiase", "source": "agatone", "locator": "Misteru · riga 11 della trascrizione", "kind": "Testo", "readingId": "misteru"},
      {"spelling": "shuli", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 1 della trascrizione", "kind": "Testo", "readingId": "ligea"},
      {"spelling": "suli", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 36 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"},
    ],
  },
  {
    id: "fhurniciallu",
    lemma: "fhurnicìallu",
    category: "nome maschile",
    italian: "fornetto",
    definition:
      "Nella filastrocca di spiaggia è il piccolo forno di sabbia umida che si modella attorno al pugno e si cerca di lasciare in piedi sfilando la mano.",
    forms: [attested("Fhurnicìallu", "lametino", "rime", "Quarta filastrocca")],
  },
  {
    id: "paniciallu",
    lemma: "panicìallu",
    category: "nome maschile",
    italian: "piccolo pane",
    definition:
      "La pagnottina immaginaria che i bambini chiedono di poter cuocere nel forno di sabbia.",
    forms: [attested("panicìallu", "lametino", "rime", "Quarta filastrocca")],
  },
  {
    id: "papuzziallu",
    lemma: "papuzzìallu",
    category: "nome maschile",
    italian: "coccinella",
    definition:
      "Il piccolo insetto al quale i bambini si rivolgevano prima che spiccasse il volo dalla punta di un dito.",
    forms: [
      attested(
        "Papuzzìallu",
        "lametino",
        "rime",
        "Cantilena portafortuna",
        "Nell’invocazione a san Nicola",
      ),
    ],
  },
  {
    id: "praja",
    lemma: "praja",
    category: "nome femminile",
    italian: "spiaggia",
    definition:
      "La meta delle gite estive che, nel ricordo di Mete, cominciavano dopo la festa della Madonna del Carmine.",
    forms: [
      {"spelling": "praja", "area": "lametino", "source": "praja", "locator": "Titolo e inizio del racconto", "kind": "Testo"},
      {"spelling": "praja", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 1 della trascrizione", "kind": "Testo", "readingId": "ligea"},
    ],
  },
  {
    id: "ciambra",
    lemma: "ciàmbra",
    category: "nome femminile",
    italian: "riparo da spiaggia",
    definition:
      "Capanna improvvisata per ripararsi dal sole o cambiarsi. Nel racconto si costruisce con le stanghe del carro e qualche lenzuolo.",
    forms: [
      listed("ciàmbra", "francese"),
      attested(
        "ciambra",
        "lametino",
        "praja",
        "Arrivo alla spiaggia",
        "Grafia senza accento",
      ),
    ],
    origins: [hypothesis("Francese", "chambre", listed("ciàmbra", "francese"))],
  },
  {
    id: "sciarretta",
    lemma: "sciarretta",
    category: "nome femminile",
    italian: "carretta",
    definition:
      "Piccolo carro a trazione animale. Con lo stesso mezzo si portavano al mare passeggeri, stoviglie e provviste.",
    forms: [
      work("sciarrètti", "sambiase", "boreSaveru", "v. 27", "saveru-borelli", "Plurale"),
      listed("sciarretta", "francese"),
      attested(
        "sciarrette",
        "lametino",
        "praja",
        "Mezzi di trasporto",
        "Plurale",
      ),
    ],
    origins: [
      hypothesis(
        "Francese",
        "charrette",
        listed("sciarretta", "francese"),
        "Anche Mete indica un prestito dal francese.",
      ),
    ],
  },
  {
    id: "pasta-chjina",
    lemma: "pasta chjina",
    category: "locuzione nominale",
    italian: "pasta ripiena",
    definition:
      "Preparazione delle feste che si poteva portare anche al mare. Due fonti la scrivono con gruppi di lettere diversi.",
    forms: [
      attested(
        "pasta chjina",
        "lametino",
        "praja",
        "Piatti preparati per il viaggio",
      ),
      attested(
        "pasta chiina",
        "lametino",
        "pasqua",
        "Cibi delle Palme e di Pasqua",
        "Altra grafia",
      ),
    ],
  },
  {
    id: "ciucciu",
    lemma: "ciucciu",
    category: "nome maschile",
    italian: "asino",
    definition:
      "Tira il carro nella memoria delle gite al mare. Nella storia di Cola è l’animale che il servitore dovrebbe nutrire con la sua paga.",
    forms: [
      {"spelling": "ciucciu", "area": "lametino", "source": "praja", "locator": "Arrivo al mare", "kind": "Testo"},
      {"spelling": "ciucciu", "area": "lametino", "source": "cola", "locator": "Patto fra il vescovo e il servitore", "kind": "Testo"},
      {"spelling": "ciucciu", "area": "lametino", "source": "vindigna", "locator": "Arrivo dei parenti", "kind": "Testo"},
      {"spelling": "ciucciu", "area": "sambiase", "source": "scene", "locator": "Scene di vita · p. 1, detto 9 dall’alto", "kind": "Testo", "page": 1, "readingId": "turno-asino"},
      {"spelling": "ciucci", "area": "lametino", "source": "anim", "locator": "Modi di dire · la lite degli asini", "kind": "Testo", "detail": "Plurale", "readingId": "barili"},
      {"spelling": "ciùcci", "area": "sambiase", "source": "boreSaveru", "locator": "v. 26", "kind": "Testo", "detail": "Plurale", "readingId": "saveru-borelli"},
      {"spelling": "ciucciu", "area": "lametino", "source": "vola", "locator": "Chiusura · la frase sull’asino", "kind": "Testo", "readingId": "asino-vola"},
      {"spelling": "ciucciu", "area": "sambiase", "source": "scene", "locator": "Varie, p. 5, voce 14 dall’alto", "kind": "Testo", "readingId": "erba-maggio", "page": 5},
      {"spelling": "ciucciu", "area": "sambiase", "source": "scene", "locator": "Varie, p. 5, voce 15 dall’alto", "kind": "Testo", "readingId": "bue-asino", "page": 5},
      {"spelling": "ciucci", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 19 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "ciucciu", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 40 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"},
    ],
  },
  {
    id: "vinu",
    lemma: "vinu",
    category: "nome maschile",
    italian: "vino",
    definition:
      "La bevanda che la filastrocca dei mestieri associa a Sambiase. Compare anche fra le provviste del pranzo in vigna.",
    forms: [
      {"spelling": "vinu", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, incipit «Ppi llu pani»", "page": 1, "kind": "Testo", "readingId": "pane-vino-vicino"},
      {"spelling": "vinu", "area": "lametino", "source": "pigna", "locator": "Ultimo segmento della filastrocca", "kind": "Testo"},
      {"spelling": "vinu", "area": "lametino", "source": "vindigna", "locator": "Pausa per il pranzo", "kind": "Testo"},
      {"spelling": "vinu", "area": "lametino", "source": "praja", "locator": "Bevande tenute al fresco", "kind": "Testo"},
      {"spelling": "vinu", "area": "nicastro", "source": "festa", "locator": "Cianflone, 1923 · p. 68, la cantiniera", "kind": "Testo", "readingId": "santo", "page": 68},
      {"spelling": "Vinu", "area": "sambiase", "source": "scene", "locator": "Scene di vita · p. 1, detto 32 dall’alto", "kind": "Testo", "readingId": "olio-vino", "page": 1},
      {"spelling": "vinu", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, detto 18 contando dall’alto", "kind": "Testo", "readingId": "vino-pompiere", "page": 1},
      {"spelling": "vìnu", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 38 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"},
      {"spelling": "vinu", "area": "nicastro", "source": "festa", "locator": "Una preghiera per le vigne · p. 65 · riga 6 della trascrizione", "kind": "Testo", "readingId": "vigne-nicastro", "page": 65},
    ],
  },
  {
    id: "jiascariallu",
    lemma: "jiascariallu",
    category: "nome maschile",
    italian: "fiaschetto",
    definition:
      "Piccolo recipiente per il vino. Compare sia nel pranzo dei vendemmiatori sia nel ricordo di una gita al mare, dove lo si tiene al fresco.",
    forms: [
      attested("jiascariallu", "lametino", "vindigna", "Pasto in vigna"),
      attested("jiascariallu", "lametino", "praja", "Ultimo paragrafo"),
    ],
  },
  {
    id: "vindigna",
    lemma: "vindigna",
    category: "nome femminile",
    italian: "vendemmia",
    definition:
      "La raccolta dell’uva. Nei versi di Antonietta Muraca è un lavoro di famiglia che comincia all’alba e passa dalla vigna alla cantina.",
    forms: [
      {"spelling": "vindigna", "area": "lametino", "source": "vindigna", "locator": "Titolo e seconda riga", "kind": "Testo"},
      {"spelling": "vindìgna", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 6 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
    ],
  },
  {
    id: "rappu",
    lemma: "rappu",
    category: "nome maschile",
    italian: "grappolo",
    definition:
      "L’insieme degli acini attaccati al raspo. Nella poesia i grappoli d’uva scura sono ancora appesi, pronti per essere colti.",
    forms: [
      listed("rappu", "francese"),
      attested(
        "rappi",
        "lametino",
        "vindigna",
        "Inizio della poesia",
        "Plurale",
      ),
    ],
  },
  {
    id: "viscuvu",
    lemma: "viscuvu",
    category: "nome maschile",
    italian: "vescovo",
    definition:
      "Nel racconto popolare è il padrone avaro che Cola riesce a raggirare.",
    forms: [
      attested("viscuvu", "lametino", "cola", "Titolo e apertura del racconto"),
    ],
  },
  {
    id: "liattu",
    lemma: "lìattu",
    category: "nome maschile",
    italian: "letto",
    definition:
      "Compare in una buonanotte scherzosa e, senza accento scritto, nel finale del racconto di Cola.",
    forms: [
      attested("lìattu", "lametino", "rime", "Seconda filastrocca"),
      attested(
        "liattu",
        "lametino",
        "cola",
        "Ultimo paragrafo",
        "Grafia senza accento",
      ),
      {"spelling":"liattu","area":"sambiase","source":"scene","locator":"Salute, p. 6, detto 8 contando dall’alto","page":6,"kind":"Testo","readingId":"tavola-letto"},
    ],
  },
  {
    id: "mistiari",
    lemma: "Mistiari",
    category: "nome plurale",
    italian: "Misteri della Passione",
    definition:
      "Il nome accompagna la processione del Venerdì santo a Sambiase. Le statue portate per le vie del quartiere raffigurano scene della Passione di Cristo.",
    forms: [
      attested(
        "I Mistiari",
        "sambiase",
        "misteri",
        "Nome della processione, primo paragrafo",
        "Con articolo",
      ),
      attested(
        "Mistiari",
        "sambiase",
        "pasqua",
        "Riti del Venerdì santo a Sambiase",
      ),
    ],
  },
  {
    id: "jiasa",
    lemma: "jiasa",
    category: "nome femminile",
    italian: "chiesa",
    definition:
      "Il rosario sambiasino si apre in chiesa. Nella poesia di Muraca, la piazza davanti all’edificio è un luogo d’incontro prima della messa.",
    forms: [
      {"spelling": "jiasa", "area": "sambiase", "source": "canti", "locator": "Rosario, invocazione sui grani grossi", "kind": "Testo"},
      {"spelling": "gghjìasa", "area": "lametino", "source": "davoli", "locator": "U patruni, prima strofa", "kind": "Testo", "detail": "Altra grafia"},
      {"spelling": "gghjiasa", "area": "lametino", "source": "bella", "locator": "Piazza e uscita dalla messa", "kind": "Testo", "detail": "Grafia senza accento"},
      {"spelling": "gghiasa", "area": "nicastro", "source": "festa", "locator": "Cianflone, 1923 · p. 66, la chiesa esposta a nord", "kind": "Testo", "detail": "Variante locale", "readingId": "santo", "page": 66},
      {"spelling": "Gghiasa", "area": "nicastro", "source": "festa", "locator": "U Ceriu · p. 71, arrivo in chiesa", "kind": "Testo", "readingId": "cerio", "page": 71},
      {"spelling": "gghjìasa", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 53 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"},
    ],
  },
  {
    id: "giardiniari",
    lemma: "giardinìari",
    category: "nome maschile",
    italian: "giardiniere",
    definition:
      "Nel rosario il santo è raffigurato come un giardiniere che scende nell’orto a seminare.",
    forms: [
      attested(
        "giardinìari",
        "sambiase",
        "canti",
        "Rosario, inizio della seconda decade",
      ),
    ],
  },
  {
    id: "uartu",
    lemma: "uartu",
    category: "nome maschile",
    italian: "orto",
    definition:
      "Lo spazio coltivato dove il santo semina rose e altri fiori. Nel canto la parola segue la preposizione articolata.",
    forms: [
      attested(
        "uartu",
        "sambiase",
        "canti",
        "Rosario, seconda decade, nella forma all’uartu",
      ),
      work(
        "ùartu",
        "sambiase",
        "boreSaveru",
        "v. 16",
        "saveru-borelli",
        "Grafia con accento",
      ),
    ],
  },
  {
    id: "cummiantu",
    lemma: "cummìantu",
    category: "nome maschile",
    italian: "convento",
    definition:
      "Nel canto su san Francesco è la casa dei frati a Milazzo, meta del viaggio prima dell’incontro con il marinaio.",
    forms: [
      attested(
        "cummìantu",
        "sambiase",
        "canti",
        "Canto biografico, partenza per Milazzo",
      ),
    ],
  },
  {
    id: "dinari",
    lemma: "dinàri",
    category: "nome plurale",
    italian: "soldi",
    definition:
      "Il marinaio chiede un pagamento per il passaggio in barca. La parola ritorna senza accento scritto quando il santo suggerisce di comprare candele.",
    forms: [
      {"spelling": "dinari", "area": "sambiase", "source": "scene", "locator": "Varie, p. 5, incipit «Paci e beni»", "page": 5, "kind": "Testo", "readingId": "pace-salute"},
      {"spelling": "dinàri", "area": "sambiase", "source": "canti", "locator": "Canto biografico, risposta del marinaio", "kind": "Testo"},
      {"spelling": "dinari", "area": "sambiase", "source": "canti", "locator": "Canto biografico, acquisto delle candele", "kind": "Testo", "detail": "Grafia senza accento"},
      {"spelling": "dinàri", "area": "lametino", "source": "sesto", "locator": "Prestiti e vizi, proverbio e spiegazione", "kind": "Testo", "readingId": "prestiti-vizi"},
      {"spelling": "dinari", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, incipit «Veni Natali e»", "kind": "Testo", "readingId": "natale-pipa", "page": 4},
      {"spelling": "dinaru", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 51 della trascrizione", "kind": "Testo", "readingId": "vita-passata"},
      {"spelling": "dinari", "area": "nicastro", "source": "festa", "locator": "Una preghiera per le vigne · p. 65 · riga 11 della trascrizione", "kind": "Testo", "readingId": "vigne-nicastro", "page": 65},
      {"spelling":"dinari","source":"scene","area":"sambiase","page":4,"locator":"Amicizia, p. 4, detto 8 contando dall’alto","kind":"Testo","readingId":"comprare-giustizia"},
    ],
  },
  {
    id: "candili",
    lemma: "candili",
    category: "nome plurale",
    italian: "candele",
    definition:
      "Nella poesia di Borelli illuminano le tombe. Nel racconto cantato dei miracoli di san Francesco un giovane è invitato a comprarle.",
    forms: [
      attested(
        "candili",
        "sambiase",
        "riti",
        "Borelli, elenco dei lumi e dei fiori",
      ),
      attested(
        "candili",
        "sambiase",
        "canti",
        "Canto biografico, consiglio al giovane",
      ),
    ],
  },
  {
    id: "fhesta",
    lemma: "fhesta",
    category: "nome femminile",
    italian: "festa",
    definition:
      "Nella memoria di Muraca la festa della Bella comprende la messa, la processione e il ballo in piazza. La stessa parola indica anche la gioia di ritrovarsi.",
    forms: [
      {"spelling": "fhesta", "area": "lametino", "source": "bella", "locator": "Titolo, apertura e ritorno della statua", "kind": "Testo"},
      {"spelling": "festa", "area": "lametino", "source": "vij", "locator": "A Vijilia i Natali · v. 1", "kind": "Testo"},
      {"spelling": "festa", "area": "nicastro", "source": "festa", "locator": "‘A prighiera d’u Sindicu a Sant’Antoni · p. 75 · riga 50 della trascrizione", "kind": "Testo", "readingId": "africano", "page": 75},
      {"spelling":"festa","area":"sambiase","source":"lumini1890","page":125,"locator":"Canto IX, p. 107, v. 26","kind":"Testo","readingId":"lumini-ix"},
    ],
  },
  {
    id: "chjiazza",
    lemma: "chjiazza",
    category: "nome femminile",
    italian: "piazza",
    definition:
      "Lo spazio davanti alla chiesa dove si incontrano i parenti. Alla fine della festa si riempie di gente per la tarantella.",
    forms: [
      {"spelling": "chjazza", "area": "lametino", "source": "trii", "locator": "Il gruppo che si incontra in piazza", "kind": "Testo", "detail": "Altra grafia", "readingId": "trio-piazza"},
      {"spelling": "chjiazza", "area": "lametino", "source": "bella", "locator": "Fontanella e ballo finale", "kind": "Testo"},
      {"spelling": "chiazza", "area": "nicastro", "source": "festa", "locator": "‘A prighiera d’u Sindicu a Sant’Antoni · p. 75 · riga 34 della trascrizione", "kind": "Testo", "readingId": "africano", "page": 75},
    ],
  },
  {
    id: "prucissioni",
    lemma: "prucissioni",
    category: "nome femminile",
    italian: "processione",
    definition:
      "Il corteo che accompagna la statua della Madonna per le vie del paese sul far della sera.",
    forms: [
      attested(
        "prucissioni",
        "lametino",
        "bella",
        "Passaggio dal pranzo al corteo",
      ),
    ],
  },
  {
    id: "organettu",
    lemma: "organettu",
    category: "nome maschile",
    italian: "organetto",
    definition:
      "Lo strumento che accompagna la tarantella in piazza alla fine della festa della Bella.",
    forms: [attested("organettu", "lametino", "bella", "Tarantella in piazza")],
  },
  {
    id: "guagliuni",
    lemma: "guagliùni",
    category: "nome plurale",
    italian: "ragazzi",
    definition:
      "Nel canto di Davoli sono i ragazzi partiti per emigrare, che la loro terra vorrebbe riabbracciare ormai anziani.",
    forms: [
      {"spelling": "guagliùni", "area": "lametino", "source": "davoli", "locator": "Saluti, strofa sui capelli bianchi", "kind": "Testo"},
      {"spelling": "guagghjiuni", "area": "lametino", "source": "bella", "locator": "Fazzolettoni e abiti del ballo", "kind": "Testo", "detail": "Altra grafia"},
      {"spelling": "guagliùni", "area": "sambiase", "source": "boreSaveru", "locator": "v. 15", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "guagghiuni", "area": "nicastro", "source": "festa", "locator": "U Ceriu · p. 70, prima strofa", "kind": "Testo", "readingId": "cerio", "page": 70},
      {"spelling": "guagliuni", "area": "sambiase", "source": "scene", "locator": "Consigli, p. 2, detto 26 contando dall’alto", "kind": "Testo", "readingId": "compagnia-pulci", "page": 2},
      {"spelling": "guagliuni", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 47 della trascrizione", "kind": "Testo", "readingId": "vita-passata"},
    ],
  },
  {
    id: "lluntani",
    lemma: "lluntàni",
    category: "aggettivo plurale",
    italian: "lontani",
    definition:
      "Nel ritornello il saluto della Calabria raggiunge anche chi vive lontano dalla terra in cui è nato.",
    forms: [
      attested("lluntàni", "lametino", "davoli", "Saluti, primo ritornello"),
    ],
  },
  {
    id: "fhatigaturi",
    lemma: "fhatigatùri",
    category: "nome maschile",
    italian: "lavoratore",
    definition:
      "Davoli attribuisce al patrono il lavoro incessante della preghiera. Nel canto dedicato a chi è emigrato usa la stessa forma al plurale per i lavoratori partiti da giovani.",
    forms: [
      {
        ...attested(
          "fhatigatùri",
          "lametino",
          "davoli",
          "U patruni, ultima strofa",
          "Singolare",
        ),
        readingId: "patrono-davoli",
      },
      {
        ...attested(
          "fhatigatùri",
          "lametino",
          "davoli",
          "Saluti, strofa sui lavoratori emigrati",
          "Plurale",
        ),
        readingId: "saluti-davoli",
      },
    ],
  },
  {
    id: "cori",
    lemma: "cori",
    category: "nome maschile",
    italian: "cuore",
    definition:
      "Per Galli è la sede del dolore per una partenza. Davoli dà un cuore alla Calabria, che vi custodisce il ricordo di chi è andato via.",
    forms: [
      {"spelling": "cori", "area": "nicastro", "source": "galli", "locator": "Prima strofa, secondo verso", "kind": "Testo"},
      {"spelling": "cori", "area": "lametino", "source": "davoli", "locator": "Saluti, prima strofa e ritornello", "kind": "Testo"},
      {"spelling": "cori", "area": "sambiase", "source": "scene", "locator": "Scene di vita · p. 1, detto 19 dall’alto", "kind": "Testo", "page": 1},
      {"spelling": "cori", "area": "lametino", "source": "mamma", "locator": "v. 15", "kind": "Testo", "readingId": "mamma-muraca"},
      {"spelling": "cori", "area": "nicastro", "source": "proverbi", "locator": "Cumu dicia Mammama!, p. 14, proverbio 6 dall’alto · fotografia nella recensione", "kind": "Testo", "readingId": "occhio-cuore"},
      {"spelling": "cori", "area": "sambiase", "source": "agatone", "locator": "Misteru · riga 2 della trascrizione", "kind": "Testo", "readingId": "misteru"},
      {"spelling": "cori", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 11 della trascrizione", "kind": "Testo", "readingId": "ritrattu"},
      {"spelling": "cori", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 3 della trascrizione", "kind": "Testo", "readingId": "ligea"},
      {"spelling": "cori", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 66 · riga 25 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 66},
    ],
  },
  {
    id: "uacchji",
    lemma: "ùacchji",
    category: "nome plurale",
    italian: "occhi",
    definition:
      "Nella seconda strofa tornano alla memoria gli occhi chiari della persona amata e le mani che si stringevano.",
    forms: [
      {"spelling": "ùacchji", "area": "nicastro", "source": "galli", "locator": "Seconda strofa, secondo verso", "kind": "Testo"},
      {"spelling": "uacchji", "area": "sambiase", "source": "scene", "locator": "Varie, p. 5, voce 7 dall’alto", "page": 5, "kind": "Testo", "readingId": "quattro-occhi"},
      {"spelling": "Uacchju", "area": "nicastro", "source": "proverbi", "locator": "Cumu dicia Mammama!, p. 14, proverbio 6 dall’alto · fotografia nella recensione", "kind": "Testo", "readingId": "occhio-cuore"},
      {"spelling": "uacchji", "area": "sambiase", "source": "scene", "locator": "Salute, p. 6, incipit «L'uacchji se toccanu»", "kind": "Testo", "readingId": "occhi-gomiti", "page": 6},
      {"spelling": "ùacchi", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 7 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "uacchi", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 39 della trascrizione", "kind": "Testo", "readingId": "ritrattu"},
      {"spelling": "uacchji", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 4 della trascrizione", "kind": "Testo", "readingId": "ligea"},
      {"spelling": "uacchi", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 70 · riga 9 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 70},
      {"spelling": "uacchji", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 48 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"},
      {"spelling":"uacchi","area":"sambiase","source":"scene","locator":"Varie, p. 5, detto 40 contando dall’alto","page":5,"kind":"Testo","readingId":"occhi-guardare"},
    ],
  },
  {
    id: "tiagnu",
    lemma: "tìagnu",
    category: "verbo · prima persona singolare",
    italian: "ho",
    definition:
      "Nella poesia attribuita a Galli esprime un dolore che chi parla porta dentro di sé.",
    forms: [
      attested("tìagnu", "nicastro", "galli", "Prima strofa, secondo verso"),
    ],
  },
  {
    id: "ricuardi",
    lemma: "ricùardi",
    category: "nome plurale",
    italian: "ricordi",
    definition:
      "Sono i momenti trascorsi insieme, ora dolorosi. La voce si riferisce al sostantivo alla fine della strofa. La stessa grafia compare prima come verbo.",
    forms: [
      {"spelling": "ricùardi", "area": "nicastro", "source": "galli", "locator": "Seconda strofa, ultimo verso", "kind": "Testo"},
      {"spelling": "ricordi", "area": "sambiase", "source": "agatone", "locator": "Misteru · riga 18 della trascrizione", "kind": "Testo", "readingId": "misteru"},
      {"spelling": "ricuardi", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 17 della trascrizione", "kind": "Testo", "readingId": "ritrattu"},
    ],
  },
  {
    id: "ti-ndi-ricuardi",
    lemma: "Ti 'ndi ricùardi",
    category: "locuzione verbale",
    italian: "te ne ricordi",
    definition:
      "La domanda introduce una scena del passato condivisa con la persona a cui si rivolge il poeta. Qui ricùardi è un verbo.",
    forms: [
      attested(
        "Ti 'ndi ricùardi",
        "nicastro",
        "galli",
        "Seconda strofa, primo verso",
      ),
    ],
  },
  {
    id: "mi-siarvu",
    lemma: "mi sìarvu",
    category: "locuzione verbale",
    italian: "mi servo",
    definition:
      "Chi parla si riserva la prima scelta. Nel detto attribuito a Giovanni Costa gli amici vengono invitati solo se avanza qualcosa.",
    forms: [
      attested(
        "mi sìarvu",
        "sambiase",
        "costa",
        "Detto di Giovanni Costa, primo verso",
      ),
    ],
  },
  {
    id: "ppua",
    lemma: "ppùa",
    category: "avverbio",
    italian: "poi",
    definition:
      "Indica ciò che avviene in un secondo momento. Segna il turno degli amici nel detto e l’arrivo al chiosco nel ricordo della festa.",
    forms: [
      {"spelling": "ppùa", "area": "sambiase", "source": "costa", "locator": "Detto di Giovanni Costa, secondo verso", "kind": "Testo"},
      {"spelling": "pua", "area": "lametino", "source": "bella", "locator": "Arrivo al chiosco", "kind": "Testo", "detail": "Altra grafia"},
      {"spelling": "ppua", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, detto 35 contando dall’alto", "kind": "Testo", "readingId": "serpe-pietra", "page": 1},
      {"spelling": "pua", "area": "sambiase", "source": "scene", "locator": "Consigli, p. 2, detto 1 contando dall’alto", "kind": "Testo", "readingId": "pentimento-tardi", "page": 2},
      {"spelling": "pua", "area": "sambiase", "source": "scene", "locator": "Consigli, p. 2, detto 3 contando dall’alto", "kind": "Testo", "readingId": "prima-pensa", "page": 2},
      {"spelling": "pua", "area": "sambiase", "source": "scene", "locator": "Varie, p. 5, voce 14 dall’alto", "kind": "Testo", "readingId": "erba-maggio", "page": 5},
      {"spelling": "pùa", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 48 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"},
      {"spelling": "pua", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 70 · riga 10 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 70},
    ],
  },
  {
    id: "mbitu",
    lemma: "‘mbìtu",
    category: "verbo · prima persona singolare",
    italian: "invito",
    definition:
      "Nel secondo verso chi parla promette di invitare gli amici a una condizione. Polopoli rende il verbo in italiano con il futuro «inviterò».",
    forms: [
      attested(
        "‘mbìtu",
        "sambiase",
        "costa",
        "Detto di Giovanni Costa, secondo verso",
      ),
    ],
  },
  {
    id: "nicastru",
    lemma: "Nicastru",
    category: "nome di luogo",
    italian: "Nicastro",
    placeNamed: "nicastro",
    definition:
      "Nome di Nicastro nella poesia dedicata a sant’Antonio e nella filastrocca che collega la città alle terraglie.",
    forms: [
      {"spelling": "Nicastru", "area": "nicastro", "source": "festa", "locator": "Cianflone, invocazione finale, p. 68", "kind": "Testo", "page": 68, "readingId": "santo"},
      {"spelling": "Nicastru", "area": "lametino", "source": "pigna", "locator": "Filastrocca iniziale", "kind": "Testo"},
      {"spelling": "Nnicàstru", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 48 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"},
      {"spelling": "Nicastru", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 72 · riga 64 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 72},
    ],
  },
  {
    id: "sambiasi",
    lemma: "Sambiasi",
    category: "nome di luogo",
    italian: "Sambiase",
    placeNamed: "sambiase",
    definition:
      "Nome di Sambiase nella filastrocca che passa in rassegna i mestieri e i prodotti delle città. Il luogo è citato per il suo vino.",
    forms: [
      {"spelling": "Sambiasi", "area": "lametino", "source": "pigna", "locator": "Filastrocca iniziale", "kind": "Testo"},
      {"spelling": "Sambiàsi", "area": "lametino", "source": "davoli", "locator": "U patruni ‘i Sambiasi, dalla prima all’ultima strofa", "kind": "Testo", "readingId": "patrono-davoli"},
      {"spelling": "Sambìasi", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 35 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"},
      {"spelling": "Sambiasi", "area": "sambiase", "source": "agatone", "locator": "Misteru · riga 4 della trascrizione", "kind": "Testo", "readingId": "misteru"},
    ],
  },
  {
    id: "santafhemia",
    lemma: "Santafhémia",
    category: "nome di luogo",
    italian: "Sant’Eufemia Lamezia",
    placeNamed: "eufemia",
    definition:
      "Due pagine della stessa enciclopedia riportano il nome con e senza accento. Manca la testimonianza di chi la usa.",
    forms: [
      {
        spelling: "Santafhémia",
        area: "lametino",
        source: "toponimo",
        kind: "Da verificare",
        locator: "Incipit della voce",
      },
      {
        spelling: "Santafhemia",
        area: "lametino",
        source: "citta",
        kind: "Da verificare",
        locator: "Cenni storici su Sant’Eufemia",
        detail: "Grafia senza accento",
      },
    ],
  },
  {
    id: "risulu",
    lemma: "risulu",
    category: "aggettivo",
    italian: "sorridente",
    definition:
      "A chi ha aspettato la festa per un anno, il volto del santo appare di nuovo sereno, col sorriso sulle labbra.",
    forms: [
      {
        ...attested(
          "risulu",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 66, nota 94",
        ),
        readingId: "santo",
        page: 66,
      },
    ],
  },
  {
    id: "strata",
    lemma: "strata",
    category: "nome femminile",
    italian: "strada",
    definition:
      "Nella poesia di Cianflone è la via da cui si sparano i fuochi. In quella di Borelli, al plurale, sono le strade che la gente percorre per la novena.",
    forms: [
      {"spelling": "stràti", "area": "sambiase", "source": "boreSaveru", "locator": "v. 46", "kind": "Testo", "detail": "Plurale", "readingId": "saveru-borelli"},
      {"spelling": "strata", "area": "nicastro", "source": "festa", "locator": "Cianflone, 1923 · p. 67, fuochi al giruni", "kind": "Testo", "readingId": "santo", "page": 67},
      {"spelling": "strati", "area": "nicastro", "source": "festa", "locator": "Cianflone, 1923 · p. 66, nota 95", "kind": "Testo", "detail": "Plurale", "readingId": "santo", "page": 66},
      {"spelling": "strati", "area": "sambiase", "source": "bore", "locator": "Quandu vinia Natali · v. 5", "kind": "Testo", "detail": "Plurale"},
      {"spelling": "strata", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 12 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "strati", "area": "lametino", "source": "davoli", "locator": "U patruni ‘i Sambiasi · riga 6 della trascrizione", "kind": "Testo", "readingId": "patrono-davoli"},
      {"spelling": "strata", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 10 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"},
      {"spelling":"strata","area":"sambiase","source":"davoliAbito","locator":"Poesia sulla pacchiana, v. 25","kind":"Testo","readingId":"davoli-vestizione"},
    ],
  },
  {
    id: "scazuni",
    lemma: "scazuni",
    category: "appellativo",
    italian: "scalzo",
    definition:
      "È il nome affettuoso con cui la folla acclama sant’Antonio. La nota alla poesia lo spiega con i piedi nudi della statua del santuario di Nicastro.",
    forms: [
      {
        ...attested(
          "Scazuni",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 66, nota 97",
        ),
        readingId: "santo",
        page: 66,
      },
    ],
  },
  {
    id: "carcassi",
    lemma: "carcassi",
    category: "nome plurale",
    italian: "impalcature per i fuochi d’artificio",
    definition:
      "Sono le strutture che reggono i botti. Nel racconto della festa si ammirano per la loro imponenza.",
    forms: [
      {
        ...attested(
          "carcassi",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 67, nota 104",
        ),
        readingId: "santo",
        page: 67,
      },
    ],
  },
  {
    id: "quintina",
    lemma: "quintina",
    category: "nome femminile",
    italian: "cinquina al lotto",
    definition:
      "La combinazione dei cinque numeri che escono sulla stessa ruota del lotto. Figura tra i desideri affidati al santo.",
    forms: [
      {
        ...attested(
          "quintina",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 67, nota 109",
        ),
        readingId: "santo",
        page: 67,
      },
    ],
  },
  {
    id: "spicuni",
    lemma: "spicuni",
    category: "nome, uso figurato",
    italian: "donna non sposata",
    definition:
      "L’immagine è quella della pannocchia di granoturco. Nei versi una ragazza teme che le venga dato questo soprannome spregiativo se rimarrà senza marito.",
    forms: [
      {
        ...attested(
          "spicuni",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 68, nota 111",
        ),
        readingId: "santo",
        page: 68,
      },
    ],
  },
  {
    id: "arrasa",
    lemma: "arrasa",
    category: "verbo, imperativo",
    italian: "allontana, libera",
    definition:
      "La richiesta rivolta al santo è di tenere lontani dalla città tutti i mali.",
    forms: [
      {
        ...attested(
          "Arrasa",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 68, nota 117",
        ),
        readingId: "santo",
        page: 68,
      },
    ],
  },
  {
    id: "cunsigghiu-cumunali",
    lemma: "cunsigghiu cumunali",
    category: "locuzione nominale",
    italian: "consiglio comunale",
    definition:
      "L’assemblea degli eletti del Comune. Nella satira del 1923 gli autori della supplica ne chiedono lo scioglimento al santo.",
    forms: [
      {
        ...attested(
          "Cunsigghiu Cumunali",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, richiesta di scioglimento",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "bilanciu-cumunali",
    lemma: "bilanciu cumunali",
    category: "locuzione nominale",
    italian: "bilancio comunale",
    definition:
      "Il documento che raccoglie entrate e spese del Comune. Il poeta lo usa anche per indicare il denaro a disposizione della città.",
    forms: [
      {
        ...attested(
          "Bilanciu Cumunali",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, passo sulle spese",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "giunta-cumunali",
    lemma: "giunta cumunali",
    category: "locuzione nominale",
    italian: "giunta comunale",
    definition:
      "L’organo che riunisce sindaco e assessori. La strofa lo nomina alla fine dell’invocazione al santo.",
    forms: [
      {
        ...attested(
          "Giunta Cumunali",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, ultima strofa della pagina",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "sindicu",
    lemma: "sindicu",
    category: "nome maschile",
    italian: "sindaco",
    definition:
      "La persona a capo dell’amministrazione comunale. Si legge Sindicu nella satira sulle tasse del 1923 e Sindacu nei versi sul cero del 1925, entrambi pubblicati a Nicastro.",
    forms: [
      { spelling: "sindacu", area: "sambiase", source: "scene", locator: "Varie, p. 5, incipit «E' miagliu fissa»", page: 5, kind: "Testo", readingId: "sciocco-sindaco" },
      {
        ...attested(
          "Sindicu",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, verso sulla fuga",
        ),
        readingId: "tasse",
        page: 69,
      },
      {
        ...attested(
          "Sindacu",
          "nicastro",
          "festa",
          "U Ceriu · p. 70, arrivo del sindaco",
          "Altra grafia",
        ),
        readingId: "cerio",
        page: 70,
      },
    ],
  },
  {
    id: "assissori",
    lemma: "assissori",
    category: "nome plurale",
    italian: "assessori",
    definition:
      "Le persone che affiancano il sindaco nella giunta. La supplica le nomina subito dopo di lui.",
    forms: [
      {"spelling": "assissori", "area": "nicastro", "source": "festa", "locator": "Satira sulle tasse · p. 69, verso successivo alla nota 120", "kind": "Testo", "readingId": "tasse", "page": 69},
      {"spelling": "assissuri", "area": "nicastro", "source": "festa", "locator": "‘A prighiera d’u Sindicu a Sant’Antoni · p. 74 · riga 14 della trascrizione", "kind": "Testo", "readingId": "africano", "page": 74},
    ],
  },
  {
    id: "sciugghiri",
    lemma: "sciugghiri",
    category: "verbo",
    italian: "sciogliere",
    definition:
      "Nel linguaggio della satira politica significa porre fine al mandato di un’assemblea.",
    forms: [
      {
        ...attested(
          "sciugghiri",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, nota 119",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "assicutari",
    lemma: "assicutari",
    category: "verbo",
    italian: "mandare via",
    definition:
      "Nel passo sugli assessori è l’azione di cacciare qualcuno dal posto che occupa.",
    forms: [
      {
        ...attested(
          "assicutari",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, nota 121",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "fuijri",
    lemma: "fuijri",
    category: "verbo",
    italian: "fuggire",
    definition:
      "Andarsene in fretta. Nei versi si immagina chi debba essere il primo a scappare.",
    forms: [
      {
        ...attested(
          "fuijri",
          "nicastro",
          "festa",
          "Satira sulle tasse · p. 69, nota 120",
        ),
        readingId: "tasse",
        page: 69,
      },
    ],
  },
  {
    id: "cumuni",
    lemma: "cumuni",
    category: "nome maschile",
    italian: "comune, municipio",
    definition:
      "Nel racconto della processione indica l’istituzione cittadina e, per estensione, le persone che la rappresentano nel corteo.",
    forms: [
      {"spelling": "Cumuni", "area": "nicastro", "source": "festa", "locator": "U Ceriu · p. 70, prima strofa", "kind": "Testo", "readingId": "cerio", "page": 70},
      {"spelling": "cumuni", "area": "nicastro", "source": "festa", "locator": "‘A prighiera d’u Sindicu a Sant’Antoni · p. 74 · riga 19 della trascrizione", "kind": "Testo", "readingId": "africano", "page": 74},
    ],
  },
  {
    id: "ceriu",
    lemma: "ceriu",
    category: "nome maschile",
    italian: "cero votivo",
    definition:
      "La grande candela offerta a sant’Antonio per la festa. Dà il nome a tutta la composizione satirica.",
    forms: [
      {
        ...attested(
          "Ceriu",
          "nicastro",
          "festa",
          "U Ceriu · p. 70, titolo e strofa sull’offerta",
        ),
        readingId: "cerio",
        page: 70,
      },
    ],
  },
  {
    id: "sponza",
    lemma: "sponza",
    category: "nome femminile",
    italian: "aspersorio",
    definition:
      "Letteralmente una spugna. Qui è ciò che si usa per spruzzare l’acqua benedetta durante la benedizione.",
    forms: [
      {
        ...attested("sponza", "nicastro", "festa", "U Ceriu · p. 71, nota 128"),
        readingId: "cerio",
        page: 71,
      },
    ],
  },
  {
    id: "mbrema",
    lemma: "mbrema",
    category: "nome",
    italian: "simbolo, emblema",
    definition:
      "Un segno che si porta addosso per essere riconosciuti. Nei versi il personaggio racconta di averne indossato un altro.",
    forms: [
      {
        ...attested("mbrema", "nicastro", "festa", "U Ceriu · p. 71, nota 129"),
        readingId: "cerio",
        page: 71,
      },
    ],
  },
  {
    id: "dicembri",
    lemma: "dicèmbri",
    category: "nome maschile",
    italian: "dicembre",
    definition:
      "Il mese con cui comincia il ricordo di Borelli. L’aria sembra già profumata, ancora prima che si vedano i fiori.",
    forms: [
      attested("dicèmbri", "sambiase", "bore", "Quandu vinia Natali · v. 1"),
    ],
  },
  {
    id: "natali",
    lemma: "natàli",
    category: "nome della festa",
    italian: "Natale",
    definition:
      "La festa della Natività. Nelle poesie di Borelli e Muraca l’attesa si misura con i suoni delle strade e con la preparazione della cena.",
    forms: [
      {"spelling": "natali", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, incipit «Veni Natali e»", "page": 4, "kind": "Testo", "readingId": "natale-pipa"},
      {"spelling": "Natàli", "area": "sambiase", "source": "bore", "locator": "Quandu vinia Natali · v. 4", "kind": "Testo"},
      {"spelling": "Natali", "area": "lametino", "source": "vij", "locator": "A Vijilia i Natali · titolo e v. 24", "kind": "Testo", "detail": "Grafia senza accento"},
      {"spelling": "Natali", "area": "lametino", "source": "einaudi", "locator": "Scuola e territorio, diapositiva 4, formula 1 nella trascrizione", "kind": "Testo", "readingId": "natale-freddo"},
      {"spelling": "Natali", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 32 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"},
    ],
  },
  {
    id: "nuvena",
    lemma: "nuvèna",
    category: "nome femminile",
    italian: "novena",
    definition:
      "La serie di preghiere nei nove giorni che precedono una festa. Qui ci si va infagottati per il freddo, in attesa del Natale.",
    forms: [
      attested("nuvèna", "sambiase", "bore", "Quandu vinia Natali · v. 6"),
      attested(
        "nuvèni",
        "sambiase",
        "bore",
        "Quandu vinia Natali · v. 12",
        "Plurale",
      ),
    ],
  },
  {
    id: "zzocculi",
    lemma: "zzòcculi",
    category: "nome plurale",
    italian: "zoccoli",
    definition:
      "Calzature dal passo rumoroso. A chi ascolta la gente che va a pregare, il loro battere sembra una musica.",
    forms: [
      attested("zzòcculi", "sambiase", "bore", "Quandu vinia Natali · v. 8"),
    ],
  },
  {
    id: "tappini",
    lemma: "tappini",
    category: "nome plurale",
    italian: "pantofole, ciabatte",
    definition:
      "Calzature leggere che Borelli fa sentire per strada insieme agli zoccoli di chi va alla novena.",
    forms: [
      attested("tappini", "sambiase", "bore", "Quandu vinia Natali · v. 8"),
    ],
  },
  {
    id: "sirinati",
    lemma: "sirinàti",
    category: "nome plurale",
    italian: "serenate",
    definition:
      "Canti eseguiti per qualcuno davanti alla sua casa. Il poeta li ricorda insieme alle novene e alle strine.",
    forms: [
      attested("sirinàti", "sambiase", "bore", "Quandu vinia Natali · v. 12"),
    ],
  },
  {
    id: "strina-canto",
    lemma: "strina",
    category: "nome femminile",
    italian: "canto augurale",
    definition:
      "Nel periodo fra Natale e Capodanno si cantava di casa in casa. Borelli ricorda gli strumenti, le voci e il momento in cui si aspettava che il portone si aprisse.",
    forms: [
      attested("strina", "sambiase", "bore", "Quandu vinia Natali · v. 14"),
      attested(
        "strìni",
        "sambiase",
        "bore",
        "Quandu vinia Natali · v. 12",
        "Plurale",
      ),
      {
        spelling: "Strina",
        area: "nicastro",
        source: "zamp",
        locator:
          "Cronaca del concerto all’Uniter · nome della versione nicastrese, senza trascrizione del canto",
        kind: "Testimonianza",
      },
    ],
  },
  {
    id: "zampogni",
    lemma: "zampògni",
    category: "nome plurale",
    italian: "zampogne",
    definition:
      "Strumenti a fiato con una sacca d’aria. Nel ricordo di Borelli accompagnano le voci della strina.",
    forms: [
      attested("zampògni", "sambiase", "bore", "Quandu vinia Natali · v. 15"),
    ],
  },
  {
    id: "capadannu",
    lemma: "capadànnu",
    category: "nome della festa",
    italian: "Capodanno",
    definition:
      "Il primo giorno dell’anno. Nel ritornello degli auguri la festa è nominata insieme al Natale.",
    forms: [
      attested("Capadànnu", "sambiase", "bore", "Quandu vinia Natali · v. 18"),
    ],
  },
  {
    id: "sgrusciu",
    lemma: "sgrùsciu",
    category: "nome maschile",
    italian: "rumore",
    definition:
      "Il suono improvviso che richiama l’attenzione. Per chi canta davanti alla casa è il rumore della maniglia del portone.",
    forms: [
      attested("sgrùsciu", "sambiase", "bore", "Quandu vinia Natali · v. 19"),
    ],
  },
  {
    id: "grispelli",
    lemma: "grispèlli",
    category: "nome plurale",
    italian: "grispelle, frittelle",
    definition:
      "Frittelle che si preparano per le feste. Borelli le aspetta davanti alla porta dopo il canto, Muraca le annuncia pronte per tutti la sera della vigilia.",
    forms: [
      attested(
        "grispèlli",
        "sambiase",
        "bore",
        "Quandu vinia Natali · vv. 20 e 23",
      ),
      attested(
        "grispelli",
        "lametino",
        "vij",
        "A Vijilia i Natali · v. 6",
        "Grafia senza accento",
      ),
    ],
  },
  {
    id: "crucetti",
    lemma: "crucètti",
    category: "nome plurale",
    italian: "crocette di fichi secchi",
    definition:
      "Fichi aperti e disposti a croce. Nella poesia sulla vigilia arrivano in tavola dopo un passaggio in forno.",
    forms: [
      attested("crucètti", "sambiase", "bore", "Quandu vinia Natali · v. 24"),
      attested(
        "crucetti",
        "lametino",
        "vij",
        "A Vijilia i Natali · v. 18",
        "Grafia senza accento",
      ),
    ],
  },
  {
    id: "mianduli",
    lemma: "mianduli",
    category: "nome plurale",
    italian: "mandorle",
    definition:
      "I frutti del mandorlo che compaiono fra le cose buone da sgranocchiare dopo il giro delle case.",
    forms: [
      attested("mianduli", "sambiase", "bore", "Quandu vinia Natali · v. 24"),
    ],
  },
  {
    id: "fhari-gabbu",
    lemma: "fhàri gàbbu",
    category: "locuzione verbale",
    italian: "prendere in giro",
    definition:
      "Borelli chiede a chi lo ascolta di non ridere di lui se confessa di preferire il Natale di una volta.",
    forms: [
      attested(
        "fhàri gàbbu",
        "sambiase",
        "bore",
        "Quandu vinia Natali · v. 27",
      ),
    ],
  },
  {
    id: "strina-dono",
    lemma: "strina",
    category: "nome femminile",
    italian: "strenna, dono augurale",
    definition:
      "Il regalo offerto come buon augurio per le feste. Il repertorio lo registra in questa accezione. A chi cantava la strina si offrivano anche cibi preparati in casa.",
    forms: [
      { ...listed("strina", "latina"), page: 5 },
      attested(
        "strina",
        "sambiase",
        "bore",
        "Quandu vinia Natali · v. 17, richiesta del dono nel ritornello",
      ),
    ],
    origins: [
      hypothesis(
        "Latino",
        "strena",
        {
          source: "termini",
          locator: "Sezione latina, voce «strina»",
          page: 5,
        },
        "Proposta del repertorio per il dono augurale.",
      ),
      {
        status: "Confronto italiano",
        language: "Latino",
        term: "strēna",
        source: "trestr",
        locator: "Etimologia di «strenna»",
        note: "Treccani ricostruisce l’origine del nome italiano del dono. Il passaggio dal dono al nome del canto richiede uno studio distinto.",
      },
    ],
  },
  {
    id: "vijilia",
    lemma: "vijilia",
    category: "nome femminile",
    italian: "vigilia",
    definition:
      "La sera che precede una festa. Nel titolo di Muraca è la sera del 24 dicembre, con la cena in famiglia.",
    forms: [
      attested("Vijilia", "lametino", "vij", "A Vijilia i Natali · titolo"),
    ],
  },
  {
    id: "adduru",
    lemma: "adduru",
    category: "nome maschile",
    italian: "odore, profumo",
    definition:
      "L’odore che si spande per la casa. Nel ricordo della Vigilia si riconosce quello dei cibi che friggono.",
    forms: [
      {"spelling": "addùru", "area": "sambiase", "source": "boreSaveru", "locator": "v. 47", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "adduru", "area": "lametino", "source": "vij", "locator": "A Vijilia i Natali · v. 5", "kind": "Testo"},
      {"spelling": "addùru", "area": "lametino", "source": "sesto", "locator": "Vicinato, terzo proverbio e spiegazione", "kind": "Testo", "readingId": "vicino-prospero"},
      {"spelling": "adduru", "area": "lametino", "source": "bella", "locator": "M’arricuardu a fhesta da Bella · riga 17 della trascrizione", "kind": "Testo", "readingId": "festa-bella"},
    ],
  },
  {
    id: "mullica",
    lemma: "mullica",
    category: "nome femminile",
    italian: "mollica di pane",
    definition:
      "La parte interna del pane, qui usata come ingrediente insieme alle sarde in padella.",
    forms: [
      attested("mullica", "lametino", "vij", "A Vijilia i Natali · v. 7"),
    ],
  },
  {
    id: "fhrissura",
    lemma: "fhrissura",
    category: "nome femminile",
    italian: "padella",
    definition:
      "Recipiente basso per friggere. Nella poesia ci vanno sarde e mollica. In un proverbio basta strofinarcisi contro per sporcarsi.",
    forms: [
      attested("fhrissura", "lametino", "vij", "A Vijilia i Natali · v. 7"),
      {
        ...attested(
          "frissura",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 24 dall’alto",
        ),
        readingId: "padella",
        page: 1,
      },
    ],
  },
  {
    id: "angilli",
    lemma: "angilli",
    category: "nome plurale",
    italian: "anguille",
    definition:
      "I pesci che nella cena descritta da Muraca si preparano impanati, insieme al baccalà.",
    forms: [
      attested("angilli", "lametino", "vij", "A Vijilia i Natali · v. 9"),
    ],
  },
  {
    id: "alivi",
    lemma: "alivi",
    category: "nome plurale",
    italian: "olive",
    definition:
      "Frutti dell’olivo. Alla cena della Vigilia arrivano essiccati, al pranzo della vendemmia si mangiano schiacciati.",
    forms: [
      attested("alivi", "lametino", "vij", "A Vijilia i Natali · v. 10"),
      attested(
        "alivi",
        "lametino",
        "vindigna",
        "A vindigna · pranzo, olive schiacciate",
      ),
      work(
        "alivi",
        "sambiase",
        "lascala",
        "Prima scena serale",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "fhinuacchj",
    lemma: "fhinuacchj",
    category: "nome plurale",
    italian: "finocchi",
    definition:
      "Gli ortaggi serviti tagliati a pezzi, accanto alle arance e alla frutta secca.",
    forms: [
      {"spelling": "Fhinuacchj", "area": "lametino", "source": "vij", "locator": "A Vijilia i Natali · v. 11", "kind": "Testo"},
      {"spelling": "fhinuacchjiu", "area": "sambiase", "source": "lascala", "locator": "Prima scena serale", "kind": "Testo", "detail": "Singolare", "readingId": "carrualu-lascala"},
      {"spelling": "fhinùacchj", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 17 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"},
    ],
  },
  {
    id: "arangi",
    lemma: "arangi",
    category: "nome plurale",
    italian: "arance",
    definition:
      "Gli agrumi che compaiono a tavola tra i finocchi e la frutta secca.",
    forms: [
      attested("arangi", "lametino", "vij", "A Vijilia i Natali · v. 11"),
    ],
  },
  {
    id: "pastilli",
    lemma: "pastìlli",
    category: "nome plurale",
    italian: "castagne secche e sbucciate",
    definition:
      "A Serrastretta le castagne si asciugavano sui graticci delle pastillére, piccoli essiccatoi nei castagneti o in paese.",
    forms: [
      {
        ...gloss(
          "pastìlli",
          "lametino",
          "mosciarelle",
          "Prima colonna, forme locali · Lamezia Terme",
        ),
        page: 11,
      },
      attested(
        "pastilli",
        "lametino",
        "vij",
        "A Vijilia i Natali · v. 12",
        "Grafia senza accento",
      ),
    ],
  },
  {
    id: "ciciaru",
    lemma: "cìciaru",
    category: "nome maschile",
    italian: "cece, ceci",
    definition:
      "Il repertorio registra il singolare. Il plurale si trova nella poesia sulla Vigilia, tra noci e mandarini.",
    forms: [
      { ...listed("cìciaru", "latina"), page: 3 },
      attested(
        "Ciciari",
        "lametino",
        "vij",
        "A Vijilia i Natali · v. 13",
        "Plurale",
      ),
    ],
    origins: [
      hypothesis(
        "Latino",
        "cicer",
        {
          source: "termini",
          locator: "Sezione latina, voce «cìciaru»",
          page: 3,
        },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "ariganu",
    lemma: "ariganu",
    category: "nome maschile",
    italian: "origano",
    definition:
      "L’erba aromatica con cui si condiscono i lupini durante la cena della Vigilia.",
    forms: [
      attested("ariganu", "lametino", "vij", "A Vijilia i Natali · v. 14"),
    ],
  },
  {
    id: "cuallu",
    lemma: "cuallu",
    category: "nome maschile",
    italian: "collo",
    definition:
      "La parte del corpo che sostiene la testa. Nella poesia vi si porta una collana di dolci. Nella favola è il lungo collo della gru a salvare il lupo.",
    forms: [
      attested("cuallu", "lametino", "vij", "A Vijilia i Natali · v. 15"),
      attested(
        "cùallu",
        "lametino",
        "lupo",
        "Riscrittura · intervento della gru",
        "Grafia con accento",
      ),
    ],
  },
  {
    id: "pignulata",
    lemma: "pignulata",
    category: "nome femminile",
    italian: "pignolata",
    definition:
      "Dolce delle feste che nella poesia compare a tavola alla fine della cena, prima di uscire per la messa.",
    forms: [
      attested("pignulata", "lametino", "vij", "A Vijilia i Natali · v. 20"),
    ],
  },
  {
    id: "missa",
    lemma: "missa",
    category: "nome femminile",
    italian: "messa",
    definition:
      "La celebrazione religiosa a cui si va insieme quando la campana interrompe le chiacchiere della sera.",
    forms: [
      {"spelling": "missa", "area": "lametino", "source": "vij", "locator": "A Vijilia i Natali · v. 23", "kind": "Testo"},
      {"spelling": "missa", "area": "nicastro", "source": "proverbi", "locator": "Cumu dicia Mammama!, p. 14, proverbio 12 dall’alto · fotografia nella recensione", "kind": "Testo", "readingId": "soldi-messa"},
      {"spelling": "missa", "area": "lametino", "source": "bella", "locator": "M’arricuardu a fhesta da Bella · riga 10 della trascrizione", "kind": "Testo", "readingId": "festa-bella"},
    ],
  },
  {
    id: "menzannotti",
    lemma: "menzannotti",
    category: "nome femminile",
    italian: "mezzanotte",
    definition:
      "L’ora in cui finisce la Vigilia e comincia il giorno di Natale.",
    forms: [
      attested("menzannotti", "lametino", "vij", "A Vijilia i Natali · v. 24"),
      { spelling: "menzannotti", area: "nicastro", source: "proverbi", locator: "Cumu dicia Mammama!, p. 15, proverbio 2 dall’alto · fotografia nella recensione", kind: "Testo", readingId: "buio-mezzanotte" },
    ],
  },
  {
    id: "mbambiniallu",
    lemma: "mbambiniallu",
    category: "nome maschile",
    italian: "Bambinello",
    definition:
      "Un modo affettuoso di chiamare Gesù appena nato, nella scena della stalla con Maria e Giuseppe.",
    forms: [
      {"spelling": "mbambiniallu", "area": "lametino", "source": "vij", "locator": "A Vijilia i Natali · v. 25", "kind": "Testo"},
      {"spelling": "Bambiniallu", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 13 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"},
      {"spelling":"Bambiniallu","area":"sambiase","source":"lumini1890","page":124,"locator":"Canto IX, p. 106, v. 1","kind":"Testo","readingId":"lumini-ix"},
    ],
  },
  {
    id: "tavutu",
    lemma: "tavutu",
    category: "nome maschile",
    italian: "bara",
    definition:
      "Le casse funebri che Ruberto descrive in apertura, dalle più semplici a quelle intagliate e foderate.",
    forms: [
      { ...listed("tavutu", "araba"), page: 6 },
      attested(
        "tavuti",
        "sambiase",
        "riti",
        "Ruberto, paragrafo sulle sepolture",
        "Plurale",
      ),
    ],
    origins: [
      hypothesis(
        "Arabo",
        "tābūt",
        {
          source: "deblasi",
          locator: "Discussione di tabuto e tavuto, pp. 168–169",
          page: 7,
        },
        "Per la famiglia di tavuto gli studiosi discutono una possibile mediazione galloromanza o iberoromanza. Il percorso fino a Sambiase resta da accertare.",
      ),
    ],
  },
  {
    id: "scasari",
    lemma: "scasari",
    category: "verbo",
    italian: "morire, spirare",
    definition:
      "Nel racconto delle credenze sul trapasso l’anima lascia il corpo come si lascia una casa. Si dice di chi fatica a esalare l’ultimo respiro.",
    forms: [
      attested(
        "scasari",
        "sambiase",
        "riti",
        "Ruberto, passo sulla lunga agonia, nota 2",
      ),
    ],
  },
  {
    id: "lumera",
    lemma: "lumera",
    category: "nome femminile",
    italian: "lucerna a olio",
    definition:
      "La lampada che si reggeva in mano. Ruberto la ricorda nel racconto dei divieti popolari legati al fuoco e alla luce.",
    forms: [
      attested("lumera", "sambiase", "riti", "Ruberto, paragrafo sui tabù"),
      { spelling: "lumera", area: "nicastro", source: "proverbi", locator: "Cumu dicia Mammama!, p. 14, proverbio 9 dall’alto · fotografia nella recensione", kind: "Testo", readingId: "lume-uguali" },
    ],
  },
  {
    id: "migere",
    lemma: "migere",
    category: "nome plurale",
    italian: "prefiche, lamentatrici",
    definition:
      "Donne che durante il lutto ricordavano a voce alta i meriti di chi era morto. Per questo compito si poteva ricevere un compenso.",
    forms: [
      attested(
        "migere",
        "sambiase",
        "riti",
        "Ruberto, passo sul pianto rituale, nota 4",
      ),
    ],
  },
  {
    id: "maccaturu",
    lemma: "maccaturu",
    category: "nome maschile",
    italian: "fazzoletto",
    definition:
      "Fazzoletto di stoffa. Fa parte dell’abito e copre le spalle. In un racconto funebre si lega al capo del defunto per tenere ferma la mandibola.",
    forms: [
      attested(
        "ù maccaturu",
        "sambiase",
        "riti",
        "Ruberto, preparazione della salma",
        "Con articolo",
      ),
      {"spelling":"maccaturu","area":"nicastro","source":"persico17","locator":"Capoverso sulle pacchiane nicastresi","kind":"Testo","readingId":"persico-nicastro"},
      {"spelling":"maccaturu","area":"nicastro","source":"annus19","locator":"Sezione sulla coda, ultimo capoverso, pacchiane nicastresi","kind":"Testo","readingId":"annus-nicastro"},
    ],
  },
  {
    id: "patrimma",
    lemma: "pàtrimma",
    category: "nome con possessivo",
    italian: "mio padre",
    definition:
      "È la parola con cui nel lamento si indica il padre appena perduto. Il possessivo è unito al nome.",
    forms: [
      attested(
        "pàtrimma",
        "sambiase",
        "riti",
        "Ruberto, invocazioni durante la veglia",
      ),
    ],
  },
  {
    id: "mammama",
    lemma: "màmmama",
    category: "nome con possessivo",
    italian: "mia madre",
    definition:
      "La madre di chi parla. Nel lamento è la persona che è venuta a mancare, nei versi di Cianflone è chi ha cresciuto la ragazza fra le carezze.",
    forms: [
      attested(
        "màmmama",
        "sambiase",
        "riti",
        "Ruberto, invocazioni durante la veglia",
      ),
      {
        ...attested(
          "mammama",
          "nicastro",
          "festa",
          "Cianflone, 1923 · p. 67, preghiera della ragazza",
          "Grafia senza accento",
        ),
        readingId: "santo",
        page: 67,
      },
    ],
  },
  {
    id: "fhratimma",
    lemma: "fhràtimma",
    category: "nome con possessivo",
    italian: "mio fratello",
    definition:
      "La forma riunisce in una sola parola il nome di parentela e il possessivo. Ruberto la registra fra le invocazioni di chi ha perso un familiare.",
    forms: [
      attested(
        "fhràtimma",
        "sambiase",
        "riti",
        "Ruberto, invocazioni durante la veglia",
      ),
    ],
  },
  {
    id: "pizzenti",
    lemma: "pizzenti",
    category: "nome plurale",
    italian: "poveri, indigenti",
    definition:
      "Le persone che hanno poco da mettere in tavola. Il proverbio ne mette in risalto l’ospitalità.",
    forms: [
      {"spelling": "pizzenti", "area": "lametino", "source": "sesto", "locator": "Sesto · ospitalità, secondo proverbio", "kind": "Testo", "readingId": "tozzi"},
      {"spelling": "pizzenti", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 72 · riga 54 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 72},
    ],
  },
  {
    id: "strozza",
    lemma: "strozza",
    category: "nome plurale",
    italian: "tozzi di pane",
    definition:
      "Piccoli pezzi di pane che bastano a offrire qualcosa da mangiare a chi arriva senza preavviso.",
    forms: [
      {
        ...attested(
          "strozza",
          "lametino",
          "sesto",
          "Sesto · ospitalità, secondo proverbio",
        ),
        readingId: "tozzi",
      },
    ],
  },
  {
    id: "gnuri",
    lemma: "'gnuri",
    category: "appellativo",
    italian: "signore",
    definition:
      "Il titolo di rispetto che le famiglie degli sposi riservavano al compare d’anello.",
    forms: [
      attested(
        "'gnuri",
        "lametino",
        "sesto",
        "Comparatico · appellativo del compare d’anello",
      ),
    ],
  },
  {
    id: "cummari-ugna",
    lemma: "cummàri 'i l'ugna",
    category: "locuzione nominale",
    italian: "comare del primo taglio delle unghie",
    definition:
      "La donna, spesso una vicina di casa, che per la prima volta tagliava le unghie a un neonato. Il gesto creava un legame con la famiglia.",
    forms: [
      attested(
        "cummàri 'i l'ugna",
        "lametino",
        "sesto",
        "Comparatico · passo sulla comare del neonato",
      ),
    ],
  },
  {
    id: "sangiuanni",
    lemma: "sangiuànni",
    category: "nome plurale",
    italian: "compari e comari",
    definition:
      "Un solo nome collettivo per le persone legate dal comparatico. Sesto ricorda quanto potesse estendersi questa rete intorno a una famiglia.",
    forms: [
      attested(
        "sangiuànni",
        "lametino",
        "sesto",
        "Comparatico · commento al proverbio sulla moglie",
      ),
    ],
  },
  {
    id: "cumpariallu",
    lemma: "cumparìallu",
    category: "nome maschile",
    italian: "figlioccio",
    definition:
      "Il bambino attraverso il quale si stabilisce il rapporto tra la famiglia e i padrini. Sesto lo indica come il punto d’unione del comparatico.",
    forms: [
      {
        ...attested(
          "cumparìallu",
          "lametino",
          "sesto",
          "Sesto · comparatico, primo proverbio",
        ),
        readingId: "figlioccio",
      },
      gloss(
        "cumpariallu",
        "lametino",
        "sesto",
        "Sesto, spiegazione in prosa subito dopo il proverbio sul figlioccio",
        "Grafia senza accento",
      ),
    ],
  },
  {
    id: "ccumpari",
    lemma: "ccumpàri",
    category: "nome plurale",
    italian: "compari",
    definition:
      "Persone unite da un legame che nasce, per esempio, da un battesimo o da un matrimonio e che può coinvolgere intere famiglie.",
    forms: [
      {
        ...attested(
          "ccumpàri",
          "lametino",
          "sesto",
          "Sesto · comparatico, primo proverbio",
        ),
        readingId: "figlioccio",
      },
      {
        ...attested(
          "ccumpàri",
          "lametino",
          "sesto",
          "Sesto · comparatico, secondo proverbio",
        ),
        readingId: "rione",
      },
    ],
  },
  {
    id: "muartu",
    lemma: "mùartu",
    category: "participio passato",
    italian: "morto",
    definition:
      "Nel proverbio sul comparatico indica la morte del figlioccio da cui era nato il legame tra le due famiglie.",
    forms: [
      {"spelling": "mùartu", "area": "lametino", "source": "sesto", "locator": "Sesto · comparatico, primo proverbio", "kind": "Testo", "readingId": "figlioccio"},
      {"spelling": "muartu", "area": "sambiase", "source": "scene", "locator": "Scene di vita · p. 1, detto 23 dall’alto", "kind": "Testo", "detail": "Grafia senza accento", "page": 1, "readingId": "conti-mercante"},
      {"spelling": "muartu", "area": "sambiase", "source": "scene", "locator": "Filosofia, p. 3, incipit «U cani d'a»", "kind": "Testo", "readingId": "cane-macelleria", "page": 3},
      {"spelling": "muartu", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 15 della trascrizione", "kind": "Testo", "readingId": "vita-passata"},
      {"spelling":"muarti","source":"scene","area":"sambiase","page":3,"locator":"Filosofia, p. 3, detto 25 contando dall’alto","kind":"Testo","readingId":"morti-posto"},
    ],
  },
  {
    id: "muglieri",
    lemma: "muglièri",
    category: "nome femminile",
    italian: "moglie",
    definition:
      "La donna che si prende in sposa. Il proverbio riporta il consiglio tradizionale di cercarla tra le ragazze del proprio quartiere.",
    forms: [
      {
        ...attested(
          "muglièri",
          "lametino",
          "sesto",
          "Sesto · comparatico, secondo proverbio",
        ),
        readingId: "rione",
      },
      {
        ...attested(
          "muglieri",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 40 dall’alto",
          "Grafia senza accento",
        ),
        page: 1,
      },
    ],
  },
  {
    id: "ruga",
    lemma: "ruga",
    category: "nome femminile",
    italian: "rione, vicinato",
    definition:
      "La parte della città in cui si abita, con le persone che si conoscono da vicino. Sesto la contrappone alla lontananza di Roma.",
    forms: [
      {"spelling": "ruga", "area": "lametino", "source": "sesto", "locator": "Sesto · comparatico, secondo proverbio", "kind": "Testo", "readingId": "rione"},
      {"spelling": "ruga", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 35 della trascrizione", "kind": "Testo", "readingId": "juachi"},
    ],
  },
  {
    id: "mulinu",
    lemma: "mulìnu",
    category: "nome maschile",
    italian: "mulino",
    definition:
      "Il luogo in cui l’acqua mette in moto la macina. Nei proverbi conta sia chi riesce a farla arrivare sia il momento in cui passa.",
    forms: [
      {
        ...attested(
          "mulìnu",
          "lametino",
          "sesto",
          "Sesto · egoismo, primo proverbio",
        ),
        readingId: "acqua-mulino",
      },
      {
        ...attested(
          "mulinu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 26 dall’alto",
          "Grafia senza accento",
        ),
        readingId: "acqua-passata",
        page: 1,
      },
    ],
  },
  {
    id: "amaru",
    lemma: "amàru",
    category: "aggettivo",
    italian: "sventurato, infelice",
    definition:
      "Si dice di chi si trova in difficoltà e deve contare sul soccorso di qualcun altro.",
    forms: [
      {
        ...attested(
          "amàru",
          "lametino",
          "sesto",
          "Sesto · egoismo, secondo proverbio",
        ),
        readingId: "soccorso",
      },
      {
        "spelling": "amàru",
        "area": "sambiase",
        "source": "sesto86",
        "locator": "Estratto HTML, righe 153–158",
        "kind": "Testo",
        "readingId": "sesto86-parentado"
      }
    ],
  },
  {
    id: "bbisuagnu",
    lemma: "bbisùagnu",
    category: "nome maschile",
    italian: "bisogno, necessità",
    definition:
      "La condizione in cui si è costretti a rivolgersi ad altri per avere una mano.",
    forms: [
      {
        ...attested(
          "bbisùagnu",
          "lametino",
          "sesto",
          "Sesto · egoismo, secondo proverbio",
        ),
        readingId: "soccorso",
      },
      {"spelling":"bisuagnu","source":"scene","area":"sambiase","page":4,"locator":"Amicizia, p. 4, detto 9 contando dall’alto","kind":"Testo","readingId":"amico-bisogno"},
    ],
  },
  {
    id: "aiutu",
    lemma: "aiùtu",
    category: "nome maschile",
    italian: "aiuto, soccorso",
    definition:
      "Il sostegno che si va a chiedere a qualcuno. Il proverbio si ripete quando il sostegno ricevuto è deludente.",
    forms: [
      {
        ...attested(
          "aiùtu",
          "lametino",
          "sesto",
          "Sesto · egoismo, secondo proverbio",
        ),
        readingId: "soccorso",
      },
    ],
  },
  {
    id: "mastru-custuliri",
    lemma: "mastru custuliri",
    category: "locuzione nominale",
    italian: "sarto",
    definition:
      "L’artigiano che confeziona abiti. È il protagonista del detto sul maestro che perde l’ago.",
    forms: [
      {
        ...attested(
          "mastru custuliri",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 1 dall’alto",
        ),
        readingId: "sarto",
        page: 1,
      },
    ],
  },
  {
    id: "acu",
    lemma: "acu",
    category: "nome maschile",
    italian: "ago",
    definition:
      "Il piccolo strumento del sarto, tanto facile da smarrire quanto indispensabile per cucire.",
    forms: [
      {
        ...attested(
          "acu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 1 dall’alto",
        ),
        readingId: "sarto",
        page: 1,
      },
    ],
  },
  {
    id: "capu",
    lemma: "capu",
    category: "nome femminile",
    italian: "testa",
    definition:
      "La parte del corpo che il sarto si gratta per la perplessità. Nel detto sul pesce rappresenta chi guida un gruppo.",
    forms: [
      {"spelling": "capu", "area": "sambiase", "source": "scene", "locator": "Scene di vita · p. 1, detto 1 dall’alto", "kind": "Testo", "readingId": "sarto", "page": 1},
      {"spelling": "capu", "area": "lametino", "source": "anim", "locator": "Modi di dire · la testa del pesce", "kind": "Testo", "readingId": "pesce"},
      {"spelling": "capu", "area": "sambiase", "source": "scene", "locator": "Consigli, p. 2, detto 31 contando dall’alto", "kind": "Testo", "readingId": "consiglio-testa", "page": 2},
      {"spelling": "capu", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 22 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"},
    ],
  },
  {
    id: "puarcu",
    lemma: "puarcu",
    category: "nome maschile",
    italian: "maiale",
    definition:
      "L’animale da cortile che mangia al truogolo e poi lo capovolge.",
    forms: [
      {"spelling": "puarcu", "area": "sambiase", "source": "scene", "locator": "Scene di vita · p. 1, detto 10 dall’alto", "kind": "Testo", "readingId": "truogolo", "page": 1},
      {"spelling": "puarcu", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, detto 23 contando dall’alto", "kind": "Testo", "readingId": "conti-mercante", "page": 1},
      {"spelling": "puarcu", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, detto 47 contando dall’alto", "kind": "Testo", "readingId": "mondo-frittuli", "page": 1},
      {"spelling":"puarcu","source":"polAmici","area":"lametino","locator":"Primo capoverso, seconda massima","kind":"Testo","readingId":"amici-maiale"},
      {"spelling":"puarcu","area":"sambiase","source":"scene","locator":"Amicizia, p. 4, detto 11 contando dall’alto","page":4,"kind":"Testo","readingId":"porta-chiusa-maiale"},
    ],
  },
  {
    id: "scifhu",
    lemma: "scifhu",
    category: "nome maschile",
    italian: "truogolo",
    definition:
      "Il recipiente in cui si mette il mangime per i maiali. È l’oggetto rovesciato nel proverbio sull’ingratitudine.",
    forms: [
      {
        ...attested(
          "scifhu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 10 dall’alto",
        ),
        readingId: "truogolo",
        page: 1,
      },
      { ...listed("scifhu", "greca"), page: 2 },
    ],
    origins: [
      hypothesis(
        "Greco",
        "skyphos",
        { source: "termini", locator: "Sezione greca, voce «scifhu»", page: 2 },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "viacchju",
    lemma: "viacchju",
    category: "aggettivo",
    italian: "vecchio, invecchiato",
    definition:
      "Nel consiglio su cosa portare in tavola si dice del vino maturato col tempo.",
    forms: [
      {"spelling": "viacchju", "area": "sambiase", "source": "scene", "locator": "Scene di vita · p. 1, detto 32 dall’alto", "kind": "Testo", "readingId": "olio-vino", "page": 1},
      {"spelling": "vìacchiu", "area": "lametino", "source": "einaudi", "locator": "Scuola e territorio, diapositiva 23, formula 1 nella trascrizione", "kind": "Testo", "readingId": "affari-propri"},
    ],
  },
  {
    id: "uagliu",
    lemma: "uagliu",
    category: "nome maschile",
    italian: "olio",
    definition:
      "Il condimento ricavato dalle olive. A differenza del vino, nel proverbio si preferisce quello nuovo.",
    forms: [
      {"spelling": "uagliu", "area": "sambiase", "source": "scene", "locator": "Scene di vita · p. 1, detto 32 dall’alto", "kind": "Testo", "readingId": "olio-vino", "page": 1},
      {"spelling": "ùagliu", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, detto 17 contando dall’alto", "kind": "Testo", "readingId": "agosto-mosto", "page": 4},
    ],
  },
  {
    id: "nuavu",
    lemma: "nuavu",
    category: "aggettivo",
    italian: "nuovo",
    definition:
      "Riferito all’olio, indica quello ottenuto dalla raccolta più recente.",
    forms: [
      {
        ...attested(
          "nuavu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 32 dall’alto",
        ),
        readingId: "olio-vino",
        page: 1,
      },
    ],
  },
  {
    id: "ncujina",
    lemma: "'ncujina",
    category: "nome femminile",
    italian: "incudine",
    definition:
      "Il blocco di metallo su cui si batte il ferro. Nel detto rappresenta chi si trova a dover ricevere i colpi.",
    forms: [
      {
        ...attested(
          "'ncujina",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 33 dall’alto",
        ),
        readingId: "incudine",
        page: 1,
      },
    ],
  },
  {
    id: "martiallu",
    lemma: "martiallu",
    category: "nome maschile",
    italian: "martello",
    definition:
      "L’attrezzo del fabbro che batte sul ferro. Nel proverbio rappresenta la possibilità di passare all’azione.",
    forms: [
      {
        ...attested(
          "martiallu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 33 dall’alto",
        ),
        readingId: "incudine",
        page: 1,
      },
    ],
  },
  {
    id: "vatti",
    lemma: "vatti",
    category: "verbo, imperativo",
    italian: "batti, colpisci",
    definition:
      "È l’invito a dare il colpo quando ci si trova dalla parte del martello.",
    forms: [
      {
        ...attested(
          "vatti",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 33 dall’alto",
        ),
        readingId: "incudine",
        page: 1,
      },
    ],
  },
  {
    id: "scarfa",
    lemma: "scarfa",
    category: "verbo, presente",
    italian: "scalda",
    definition:
      "Detto del sole, comunica calore a chi viene raggiunto dai suoi raggi.",
    forms: [
      {
        ...attested(
          "scarfa",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 38 dall’alto",
        ),
        readingId: "calore",
        page: 1,
      },
    ],
  },
  {
    id: "fuacu",
    lemma: "fuacu",
    category: "nome maschile",
    italian: "fuoco",
    definition:
      "Il calore del focolare che si condivide per ospitalità insieme all’acqua e al pane.",
    forms: [
      { spelling: "fuacu", area: "sambiase", source: "scene", locator: "Tempo, p. 4, incipit «U veru marzu»", page: 4, kind: "Testo", readingId: "marzo-focolare" },
      {
        ...attested(
          "fuacu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 45 dall’alto",
        ),
        readingId: "ospitalita",
        page: 1,
      },
    ],
  },
  {
    id: "pani",
    lemma: "pani",
    category: "nome maschile",
    italian: "pane",
    definition:
      "Il cibo quotidiano offerto a chi ne ha bisogno. Nella poesia sulla vendemmia è quello fatto in casa e portato tra le vigne.",
    forms: [
      {"spelling": "pani", "area": "sambiase", "source": "scene", "locator": "Scene di vita · p. 1, detto 45 dall’alto", "kind": "Testo", "readingId": "ospitalita", "page": 1},
      {"spelling": "pani", "area": "lametino", "source": "vindigna", "locator": "A vindigna · pranzo, pane di casa", "kind": "Testo"},
      {"spelling": "pàni", "area": "sambiase", "source": "boreSaveru", "locator": "v. 20", "kind": "Testo", "detail": "Grafia con accento", "readingId": "saveru-borelli"},
      {"spelling": "pani", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, detto 5 contando dall’alto", "page": 4, "kind": "Testo", "readingId": "giugno-pane"},
      {"spelling": "Pani", "area": "sambiase", "source": "scene", "locator": "Consigli, p. 2, detto 41 contando dall’alto", "kind": "Testo", "readingId": "pane-mantello", "page": 2},
      {"spelling": "pani", "area": "lametino", "source": "einaudi", "locator": "Scuola e territorio, diapositiva 39, formula 2 nella trascrizione", "kind": "Testo", "readingId": "zuppa-pane"},
      {"spelling": "pani", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, incipit «Ppi llu pani»", "kind": "Testo", "readingId": "pane-vino-vicino", "page": 1},
      {"spelling": "pani", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 40 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
    ],
  },
  {
    id: "panaru",
    lemma: "panaru",
    category: "nome maschile",
    italian: "paniere",
    definition:
      "Il cesto in cui si mettono i grappoli appena staccati dalla vite.",
    forms: [
      attested(
        "panaru",
        "lametino",
        "vindigna",
        "A vindigna · raccolta dell’uva",
      ),
      { spelling: "panaru", area: "sambiase", source: "scene", locator: "Varie, p. 5, voce 19 dall’alto", page: 5, kind: "Testo", readingId: "amore-paniere" },
    ],
  },
  {
    id: "fhuarbici",
    lemma: "fhuarbici",
    category: "nome plurale",
    italian: "forbici",
    definition:
      "Lo strumento a due lame che insieme ai coltelli serve a tagliare i grappoli.",
    forms: [
      attested(
        "fhuarbici",
        "lametino",
        "vindigna",
        "A vindigna · taglio dei grappoli",
      ),
    ],
  },
  {
    id: "fhilari",
    lemma: "fhilari",
    category: "nome plurale",
    italian: "filari",
    definition:
      "Le file ordinate delle viti tra le quali la carriola fa la spola durante la raccolta.",
    forms: [
      attested(
        "fhilari",
        "lametino",
        "vindigna",
        "A vindigna · passaggio della carriola",
      ),
    ],
  },
  {
    id: "coccia",
    lemma: "coccia",
    category: "nome plurale",
    italian: "acini d’uva",
    definition:
      "I singoli chicchi che si staccano dal grappolo. Nella poesia tocca alla bambina raccogliere quelli caduti per terra.",
    forms: [
      attested(
        "coccia",
        "lametino",
        "vindigna",
        "A vindigna · compiti della bambina",
      ),
    ],
  },
  {
    id: "minzighjiuarnu",
    lemma: "minzighjiuarnu",
    category: "nome maschile",
    italian: "mezzogiorno",
    definition:
      "L’ora in cui si sente brontolare lo stomaco e si apparecchia davanti alla casetta nella vigna.",
    forms: [
      attested(
        "minzighjiuarnu",
        "lametino",
        "vindigna",
        "A vindigna · preparazione del pranzo",
      ),
    ],
  },
  {
    id: "fhurmaggiu",
    lemma: "fhurmaggiu",
    category: "nome maschile",
    italian: "formaggio",
    definition:
      "Il cibo che alla vendemmia ciascuno porta da condividere. Nella favola è il boccone che la volpe vuole sottrarre al corvo.",
    forms: [
      attested(
        "fhurmaggiu",
        "lametino",
        "vindigna",
        "A vindigna · pranzo, accanto ai salumi",
      ),
      attested(
        "fhurmaggiu",
        "lametino",
        "corvo",
        "Riscrittura · boccone rubato",
      ),
    ],
    compare: "casu",
  },
  {
    id: "parmiantu",
    lemma: "parmiantu",
    category: "nome maschile",
    italian: "palmento",
    definition:
      "La vasca in cui si pigia l’uva. Dopo il pranzo i vendemmiatori vi entrano a piedi nudi.",
    forms: [
      attested(
        "parmiantu",
        "lametino",
        "vindigna",
        "A vindigna · ritorno in cantina",
      ),
      work(
        "parmìantu",
        "sambiase",
        "boreSaveru",
        "v. 37",
        "saveru-borelli",
        "Grafia con accento",
      ),
    ],
  },
  {
    id: "mustu",
    lemma: "mustu",
    category: "nome maschile",
    italian: "mosto",
    definition:
      "Il succo ottenuto dalla pigiatura dell’uva. Il racconto ne segue la trasformazione in vino fino a San Martino.",
    forms: [
      attested(
        "mustu",
        "lametino",
        "vindigna",
        "A vindigna · pigiatura e attesa di San Martino",
      ),
      work(
        "mùstu",
        "sambiase",
        "boreSaveru",
        "v. 40",
        "saveru-borelli",
        "Grafia con accento",
      ),
      { spelling: "mustu", area: "sambiase", source: "scene", locator: "Tempo, p. 4, detto 17 contando dall’alto", page: 4, kind: "Testo", readingId: "agosto-mosto" },
    ],
  },
  {
    id: "torchjiu",
    lemma: "torchjiu",
    category: "nome maschile",
    italian: "torchio",
    definition:
      "L’attrezzo usato in cantina per spremere ciò che rimane dell’uva dopo la pigiatura.",
    forms: [
      attested(
        "torchjiu",
        "lametino",
        "vindigna",
        "A vindigna · dopo la pigiatura",
      ),
      work(
        "tòrchji",
        "sambiase",
        "boreSaveru",
        "v. 40",
        "saveru-borelli",
        "Plurale",
      ),
    ],
  },
  {
    id: "vutti",
    lemma: "vutti",
    category: "nome plurale",
    italian: "botti",
    definition:
      "I grandi recipienti da cantina che si tengono pronti per riempirli dopo la spremitura dell’uva.",
    forms: [
      attested(
        "Vutti",
        "lametino",
        "vindigna",
        "A vindigna · riempimento dei recipienti",
      ),
      {
        ...attested(
          "vutti",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 34 dall’alto",
        ),
        page: 1,
      },
    ],
  },
  {
    id: "varriali",
    lemma: "varriali",
    category: "nome plurale",
    italian: "barili",
    definition:
      "Recipienti per contenere e trasportare liquidi. Nella poesia fanno compagnia alle botti, nel detto sono il carico degli asini.",
    forms: [
      attested(
        "varriali",
        "lametino",
        "vindigna",
        "A vindigna · riempimento dei recipienti",
      ),
      {
        ...attested(
          "varrili",
          "lametino",
          "anim",
          "Modi di dire · la lite degli asini",
          "Altra forma al plurale",
        ),
        readingId: "barili",
      },
    ],
  },
  {
    id: "thravasari",
    lemma: "thravasari",
    category: "verbo",
    italian: "travasare",
    definition:
      "Trasferire il vino da un recipiente a un altro. È una delle operazioni che richiedono attesa dopo la vendemmia.",
    forms: [
      attested(
        "thravasari",
        "lametino",
        "vindigna",
        "A vindigna · dopo il riempimento delle botti",
      ),
    ],
  },
  {
    id: "liticanu",
    lemma: "si liticanu",
    category: "verbo, presente",
    italian: "litigano",
    definition:
      "Detto di due o più persone che bisticciano. Nel proverbio a farlo sono gli asini carichi di barili.",
    forms: [
      {
        ...attested(
          "si liticanu",
          "lametino",
          "anim",
          "Modi di dire · la lite degli asini",
        ),
        readingId: "barili",
      },
    ],
  },
  {
    id: "rumpinu",
    lemma: "si rumpinu",
    category: "verbo, presente",
    italian: "si rompono",
    definition:
      "Vanno in pezzi. Nel detto sono i barili a subire le conseguenze della lite fra gli asini.",
    forms: [
      {
        ...attested(
          "si rumpinu",
          "lametino",
          "anim",
          "Modi di dire · la lite degli asini",
        ),
        readingId: "barili",
      },
    ],
  },
  {
    id: "piacura",
    lemma: "pìacura",
    category: "nome femminile",
    italian: "pecora",
    definition:
      "Nel detto rappresenta chi si mostra tanto remissivo da diventare facile preda di chi è più forte.",
    forms: [
      {
        ...attested(
          "pìacura",
          "lametino",
          "anim",
          "Modi di dire · la pecora e il lupo",
        ),
        readingId: "pecora",
      },
    ],
  },
  {
    id: "lupu",
    lemma: "lupu",
    category: "nome maschile",
    italian: "lupo",
    definition:
      "Predatore della pecora nel detto. Nella favola della gru è lui ad avere bisogno di aiuto quando gli si ferma un osso in gola.",
    forms: [
      {"spelling": "lupu", "area": "lametino", "source": "anim", "locator": "Modi di dire · la pecora e il lupo", "kind": "Testo", "readingId": "pecora"},
      {"spelling": "lupu", "area": "lametino", "source": "lupo", "locator": "Riscrittura · osso inghiottito", "kind": "Testo"},
      {"spelling": "lupu", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, detto 46 contando dall’alto", "kind": "Testo", "readingId": "fame-bosco", "page": 1},
    ],
  },
  {
    id: "pisci",
    lemma: "pisci",
    category: "nome maschile",
    italian: "pesce",
    definition:
      "L’animale di cui il detto invita a riconoscere il cattivo odore a partire dalla testa.",
    forms: [
      {"spelling": "pisci", "area": "lametino", "source": "anim", "locator": "Modi di dire · la testa del pesce", "kind": "Testo", "readingId": "pesce"},
      {"spelling": "pisci", "area": "sambiase", "source": "scene", "locator": "Consigli, p. 2, detto 30 contando dall’alto", "kind": "Testo", "readingId": "pesce-anticipo", "page": 2},
      {"spelling": "pisci", "area": "nicastro", "source": "festa", "locator": "Una preghiera per le vigne · p. 65 · riga 6 della trascrizione", "kind": "Testo", "readingId": "vigne-nicastro", "page": 65},
    ],
  },
  {
    id: "feti",
    lemma: "feti",
    category: "verbo, presente",
    italian: "puzza",
    definition:
      "Emana un odore sgradevole. Il verbo è riferito al pesce che comincia ad andare a male.",
    forms: [
      {
        ...attested(
          "feti",
          "lametino",
          "anim",
          "Modi di dire · la testa del pesce",
        ),
        readingId: "pesce",
      },
    ],
  },
  {
    id: "uassu",
    lemma: "uassu",
    category: "nome maschile",
    italian: "osso",
    definition:
      "Quello che il lupo ingoia intero e che soltanto la gru riesce a tirargli fuori dalla gola.",
    forms: [
      attested("uassu", "lametino", "lupo", "Riscrittura · osso inghiottito"),
      {
        ...attested(
          "uassu",
          "sambiase",
          "scene",
          "Scene di vita · p. 1, detto 29 dall’alto",
        ),
        page: 1,
      },
    ],
  },
  {
    id: "cannarozza",
    lemma: "cannarozza",
    category: "nome",
    italian: "gola",
    definition:
      "Il tratto in cui si ferma l’osso che toglie il respiro al lupo.",
    forms: [
      attested(
        "cannarozza",
        "lametino",
        "lupo",
        "Riscrittura · osso rimasto di traverso",
      ),
    ],
  },
  {
    id: "vuci",
    lemma: "vuci",
    category: "nome femminile",
    italian: "voce",
    definition:
      "Il suono con cui ci si fa sentire. Il lupo grida per la paura, mentre il corvo vuole mostrare come sa cantare.",
    forms: [
      {"spelling": "vuci", "area": "lametino", "source": "lupo", "locator": "Riscrittura · grida del lupo", "kind": "Testo"},
      {"spelling": "vuci", "area": "lametino", "source": "corvo", "locator": "Riscrittura · invito al canto", "kind": "Testo"},
      {"spelling": "vùci", "area": "sambiase", "source": "bore", "locator": "Quandu vinia Natali · v. 16", "kind": "Testo", "detail": "Plurale"},
      {"spelling": "vuci", "area": "sambiase", "source": "scene", "locator": "Amicizia, p. 4, detto 7 contando dall’alto", "page": 4, "kind": "Testo", "readingId": "amico-canto"},
      {"spelling": "vuci", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 36 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "vuci", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 47 della trascrizione", "kind": "Testo", "readingId": "vita-passata"},
      {"spelling": "vuci", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 1 della trascrizione", "kind": "Testo", "readingId": "ligea"},
      {"spelling": "vuci", "area": "lametino", "source": "bella", "locator": "M’arricuardu a fhesta da Bella · riga 28 della trascrizione", "kind": "Testo", "readingId": "festa-bella"},
      {"spelling":"vuci","area":"nicastro","source":"lumini1890","page":125,"locator":"Canto X, p. 107, v. 9","kind":"Testo","readingId":"lumini-x"},
    ],
  },
  {
    id: "quazari",
    lemma: "quazàri",
    category: "verbo",
    italian: "morire",
    definition:
      "Qui significa essere sul punto di morire. È ciò che teme il lupo quando sente di soffocare.",
    forms: [
      attested(
        "quazandu",
        "lametino",
        "lupo",
        "Riscrittura · timore di soffocare",
        "Gerundio",
      ),
      gloss("quazàri", "lametino", "lupo", "Postilla etimologica · infinito"),
    ],
    origins: [
      hypothesis(
        "Latino",
        "quatio",
        { source: "lupo", locator: "Postilla etimologica" },
        "Polopoli propone il collegamento al verbo latino per «battere». Il valore di «morire» è quello figurato che riconosce in questa favola.",
      ),
    ],
  },
  {
    id: "picurella",
    lemma: "picurella",
    category: "nome femminile",
    italian: "pecorella",
    definition:
      "Diminutivo di pecora. Il narratore lo sceglie per l’aria improvvisamente mite del lupo in pericolo.",
    forms: [
      attested(
        "picurella",
        "lametino",
        "lupo",
        "Riscrittura · similitudine prima delle promesse",
      ),
    ],
  },
  {
    id: "luangu",
    lemma: "lùangu",
    category: "aggettivo",
    italian: "lungo",
    definition:
      "La qualità del collo della gru che le permette di raggiungere l’osso in fondo alla gola del lupo.",
    forms: [
      attested(
        "lùangu",
        "lametino",
        "lupo",
        "Riscrittura · intervento della gru",
      ),
    ],
  },
  {
    id: "vucca",
    lemma: "vucca",
    category: "nome femminile",
    italian: "bocca",
    definition:
      "La bocca del lupo in cui la gru infila il collo. Per il corvo la stessa parola indica il becco che si apre per cantare.",
    forms: [
      {"spelling": "vùcchi", "area": "sambiase", "source": "boreSaveru", "locator": "v. 31", "kind": "Testo", "detail": "Plurale", "readingId": "saveru-borelli"},
      {"spelling": "vucca", "area": "lametino", "source": "lupo", "locator": "Riscrittura · intervento della gru", "kind": "Testo"},
      {"spelling": "vucca", "area": "lametino", "source": "corvo", "locator": "Riscrittura · tentativo di cantare", "kind": "Testo"},
      {"spelling": "vucchi", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 12 della trascrizione", "kind": "Testo", "readingId": "vita-passata"},
      {"spelling": "vucca", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 37 della trascrizione", "kind": "Testo", "readingId": "ritrattu"},
    ],
  },
  {
    id: "prijari",
    lemma: "prijari",
    category: "verbo",
    italian: "lodare",
    definition:
      "Rivolge a qualcuno parole di ammirazione. Le lodi della volpe servono a convincere il corvo a cantare.",
    forms: [
      attested(
        "prèja",
        "lametino",
        "corvo",
        "Riscrittura · massima d’apertura",
        "Presente",
      ),
      gloss("prijari", "lametino", "corvo", "Postilla etimologica · infinito"),
    ],
    origins: [
      hypothesis(
        "Latino",
        "prĕ(ti)are",
        { source: "corvo", locator: "Postilla etimologica" },
        "Polopoli propone un verbo del latino tardo legato a pretium, il valore.",
      ),
    ],
  },
  {
    id: "cuarvu",
    lemma: "cùarvu",
    category: "nome maschile",
    italian: "corvo",
    definition:
      "L’uccello che, posato su un albero con il formaggio nel becco, si lascia incantare dai complimenti della volpe.",
    forms: [
      attested(
        "cùarvu",
        "lametino",
        "corvo",
        "Riscrittura · inizio del racconto",
      ),
      attested(
        "cuarvu",
        "lametino",
        "corvo",
        "Riscrittura · reazione alle lodi",
        "Grafia senza accento",
      ),
    ],
  },
  {
    id: "arvuru",
    lemma: "arvuru",
    category: "nome maschile",
    italian: "albero",
    definition:
      "La pianta in cima alla quale il corvo si è sistemato per mangiare al riparo il suo boccone.",
    forms: [
      attested(
        "arvuru",
        "lametino",
        "corvo",
        "Riscrittura · posizione del corvo",
      ),
    ],
  },
  {
    id: "murzicchjiu",
    lemma: "murzicchjiu",
    category: "nome maschile",
    italian: "boccone, pezzetto",
    definition:
      "Una piccola quantità di cibo. Qui è il pezzo di formaggio che il corvo tiene stretto nel becco.",
    forms: [
      attested(
        "murzicchjiu",
        "lametino",
        "corvo",
        "Riscrittura · boccone rubato",
      ),
    ],
  },
  {
    id: "fhurnesta",
    lemma: "fhurnesta",
    category: "nome femminile",
    italian: "finestra",
    definition:
      "L’apertura di una casa vicina da cui il corvo ha portato via il formaggio.",
    forms: [
      {"spelling": "fhurnesta", "area": "lametino", "source": "corvo", "locator": "Riscrittura · provenienza del boccone", "kind": "Testo"},
      {"spelling": "furnesta", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 53 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"},
    ],
  },
  {
    id: "vurpi",
    lemma: "vurpi",
    category: "nome femminile",
    italian: "volpe",
    definition:
      "L’animale che nella favola riesce a procurarsi il pranzo con un complimento ben studiato.",
    forms: [
      attested(
        "vurpi",
        "lametino",
        "corvo",
        "Riscrittura · arrivo della volpe",
      ),
    ],
  },
  {
    id: "pinni",
    lemma: "pinni",
    category: "nome plurale",
    italian: "penne, piume",
    definition:
      "La volpe attira l’attenzione del corvo lodando la lucentezza del suo piumaggio.",
    forms: [
      attested("pinni", "lametino", "corvo", "Riscrittura · primo complimento"),
    ],
  },
  {
    id: "casu",
    lemma: "casu",
    category: "nome maschile",
    italian: "formaggio",
    definition:
      "È lo stesso boccone chiamato fhurmaggiu all’inizio della favola. Il narratore cambia parola proprio quando il formaggio cade dal becco.",
    forms: [
      attested("casu", "lametino", "corvo", "Riscrittura · caduta del boccone"),
    ],
    compare: "fhurmaggiu",
  },
  {
    id: "voi",
    lemma: "vòi",
    category: "nome maschile",
    italian: "bue",
    definition:
      "Il bovino adulto che nella favola la rana prende a modello per misurare la propria grandezza. Nel proverbio sulla parola data compare al plurale.",
    forms: [
      {"spelling": "vòi", "area": "lametino", "source": "rana", "locator": "Riscrittura · incontro al pascolo", "kind": "Testo"},
      {"spelling": "voi", "area": "sambiase", "source": "scene", "locator": "Varie, p. 5, voce 15 dall’alto", "kind": "Testo", "readingId": "bue-asino", "page": 5},
      {"spelling": "voi", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, incipit «U friddu i»", "kind": "Testo", "readingId": "freddo-corno", "page": 4},
      {"spelling": "voi", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 37 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"},
      {"spelling":"vua","area":"sambiase","source":"scene","locator":"Filosofia, p. 3, detto 37 contando dall’alto","page":3,"kind":"Testo","readingId":"buoi-parola","detail":"Plurale"},
    ],
  },
  {
    id: "imbidia",
    lemma: "imbìdia",
    category: "nome femminile",
    italian: "invidia",
    definition:
      "Il sentimento che spinge la rana a volere a tutti i costi la stessa corporatura del bue.",
    forms: [
      attested("imbìdia", "lametino", "rana", "Riscrittura · primo tentativo"),
    ],
  },
  {
    id: "ujjiari",
    lemma: "ujjiàri",
    category: "verbo",
    italian: "gonfiarsi",
    definition:
      "È l’azione della rana che si riempie d’aria per raggiungere la grandezza del bue.",
    forms: [
      attested(
        "ss’ujjiàu",
        "lametino",
        "rana",
        "Riscrittura · primo e ultimo tentativo",
        "Passato remoto",
      ),
      gloss("ujjiàri", "lametino", "rana", "Postilla etimologica · infinito"),
    ],
    origins: [
      hypothesis(
        "Latino",
        "sŭfflare",
        { source: "rana", locator: "Postilla etimologica" },
        "La postilla propone un legame con il verbo latino per «soffiare». Nel racconto la forma ha valore riflessivo.",
      ),
    ],
  },
  {
    id: "sira",
    lemma: "sira",
    category: "nome femminile",
    italian: "sera",
    definition:
      "La parte finale del giorno. Il bue passa a mangiare tutto il tempo che va dal mattino alla sera.",
    forms: [
      {"spelling": "sira", "area": "lametino", "source": "rana", "locator": "Riscrittura · descrizione del bue", "kind": "Testo"},
      {"spelling": "sira", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 27 della trascrizione", "kind": "Testo", "readingId": "juachi"},
      {"spelling": "sìra", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 18 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"},
    ],
  },
  {
    id: "erva",
    lemma: "erva",
    category: "nome femminile",
    italian: "erba",
    definition:
      "Quello che il bue bruca al pascolo mentre la rana cerca di imitarne le dimensioni.",
    forms: [
      {"spelling": "erva", "area": "lametino", "source": "rana", "locator": "Riscrittura · descrizione del bue", "kind": "Testo"},
      {"spelling": "erva", "area": "sambiase", "source": "scene", "locator": "Varie, p. 5, voce 14 dall’alto", "page": 5, "kind": "Testo", "readingId": "erba-maggio"},
      {"spelling": "erva", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 68 · riga 79 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 68},
    ],
  },
  {
    id: "cripau",
    lemma: "cripàu",
    category: "verbo, passato remoto",
    italian: "scoppiò",
    definition:
      "Dopo essersi gonfiata oltre misura, la rana scoppia. Il verbo chiude la gara con il bue.",
    forms: [
      attested("cripàu", "lametino", "rana", "Riscrittura · ultima riga"),
    ],
  },
  {
    id: "grasta",
    lemma: "grasta",
    category: "nome femminile",
    italian: "vaso da fiori",
    definition: "Il recipiente in cui si coltiva una pianta da fiore.",
    forms: [{ ...listed("grasta", "greca"), page: 2 }],
    origins: [
      hypothesis(
        "Greco",
        "gàstra",
        { source: "termini", locator: "Sezione greca, voce «grasta»", page: 2 },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "cupiallu",
    lemma: "cupìallu",
    category: "nome maschile",
    italian: "mastello per l’uva",
    definition:
      "Recipiente di legno di media grandezza in cui si raccoglie l’uva durante la vendemmia.",
    forms: [
      work("cupìalli", "sambiase", "boreSaveru", "v. 40", "saveru-borelli", "Plurale"),
      { ...listed("cupìallu", "greca"), page: 2 },
    ],
  },
  {
    id: "pisualu",
    lemma: "pisùalu",
    category: "nome maschile",
    italian: "sedile in muratura",
    definition:
      "Il piccolo sedile costruito vicino alla porta delle case di una volta, dove ci si poteva fermare all’ingresso.",
    forms: [{ ...listed("pisùalu", "greca"), page: 2 }],
  },
  {
    id: "sulligari",
    lemma: "sulligari",
    category: "verbo",
    italian: "legare i tralci",
    definition:
      "Riunire e fissare i tralci della vite per proteggerli dal vento e tenere i grappoli sollevati da terra.",
    forms: [{ ...listed("sulligari", "greca"), page: 2 }],
  },
  {
    id: "frisculu",
    lemma: "frìsculu",
    category: "nome maschile",
    italian: "fiscolo",
    definition:
      "Il disco forato al centro in cui si distribuisce la pasta delle olive prima di spremerla al frantoio.",
    forms: [
      work("fhrìsculi", "sambiase", "boreSaveru", "v. 48", "saveru-borelli", "Plurale"),
      { ...listed("frìsculu", "latina"), page: 4 },
    ],
    origins: [
      hypothesis(
        "Latino",
        "fisculus",
        {
          source: "termini",
          locator: "Sezione latina, voce «frìsculu»",
          page: 4,
        },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "piandula",
    lemma: "pìandula",
    category: "nome femminile",
    italian: "uva appesa per conservarla",
    definition:
      "Uno o più grappoli d’uva legati per il gambo e lasciati appesi per poterli mangiare anche dopo la vendemmia.",
    forms: [{ ...listed("pìandula", "latina"), page: 4 }],
    origins: [
      hypothesis(
        "Latino",
        "pendula",
        {
          source: "termini",
          locator: "Sezione latina, voce «pìandula»",
          page: 4,
        },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "suraca",
    lemma: "suràca",
    category: "nome femminile",
    italian: "fagiolo",
    definition:
      "Il nome del fagiolo nell’elenco dei termini del Lametino. La fonte non precisa la varietà coltivata.",
    forms: [{ ...listed("suràca", "latina"), page: 5 }],
  },
  {
    id: "trappitu",
    lemma: "trappitu",
    category: "nome maschile",
    italian: "frantoio",
    definition: "Il luogo in cui si lavorano le olive per ricavarne l’olio.",
    forms: [
      { ...listed("trappitu", "latina"), page: 5 },
      work("trappiti", "sambiase", "ieri", "Frantoi lungo il Cantagalli", "campi-sambiase", "Plurale"),
      work(
        "Trappìta",
        "sambiase",
        "boreSaveru",
        "v. 48",
        "saveru-borelli",
        "Plurale",
      ),
    ],
    origins: [
      hypothesis(
        "Latino",
        "trapetum",
        {
          source: "termini",
          locator: "Sezione latina, voce «trappitu»",
          page: 5,
        },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "cibbia",
    lemma: "cìbbia",
    category: "nome femminile",
    italian: "vasca per l’irrigazione",
    definition:
      "Una riserva d’acqua per i campi. Nella descrizione del repertorio è costruita in muratura e raccoglie la pioggia.",
    forms: [{ ...listed("cìbbia", "araba"), page: 5 }],
    origins: [
      hypothesis(
        "Arabo",
        "gàbiya",
        { source: "termini", locator: "Sezione araba, voce «cìbbia»", page: 5 },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "giarra",
    lemma: "giàrra",
    category: "nome femminile",
    italian: "giara da olio",
    definition:
      "Un recipiente capace, fatto di argilla, in cui si conserva l’olio dopo la spremitura.",
    forms: [
      { ...listed("giàrra", "araba"), page: 5 },
      work(
        "giàrri",
        "sambiase",
        "boreSaveru",
        "v. 48",
        "saveru-borelli",
        "Plurale",
      ),
    ],
    origins: [
      hypothesis(
        "Arabo",
        "giarrah",
        { source: "termini", locator: "Sezione araba, voce «giàrra»", page: 5 },
        "Proposta del repertorio lametino, da verificare su un dizionario storico.",
      ),
    ],
  },
  {
    id: "giurgiulena",
    lemma: "giurgiulèna",
    category: "nome femminile",
    italian: "dolce di sesamo e miele",
    definition:
      "Una preparazione a base di semi di sesamo legati con il miele. La versione descritta dal repertorio prevede anche farina di frumento.",
    forms: [{ ...listed("giurgiulèna", "araba"), page: 6 }],
  },
  {
    id: "scirubbetta",
    lemma: "scirubbetta",
    category: "nome femminile",
    italian: "sorbetto di neve e vino cotto",
    definition:
      "Un dolce freddo ottenuto profumando con il vino cotto la neve appena caduta.",
    forms: [{ ...listed("scirubbetta", "araba"), page: 6 }],
  },
  {
    id: "fhari-caviali",
    lemma: "fhari caviàli",
    category: "locuzione verbale",
    italian: "fare caso, notare",
    definition:
      "Accorgersi di qualcosa, prestarvi attenzione. Il repertorio registra caviàli soltanto in questa combinazione.",
    forms: [
      {
        spelling: "fhari caviàli",
        area: "sambiase",
        source: "termini",
        locator:
          "Sezione latina, p. 3, voce «caviàli», espressione indicata come sambiasina",
        page: 3,
        kind: "Repertorio",
      },
    ],
    origins: [
      hypothesis(
        "Latino",
        "cavère",
        {
          source: "termini",
          locator: "Sezione latina, voce «caviàli»",
          page: 3,
        },
        "L’accostamento riguarda il secondo elemento della locuzione e il significato di fare attenzione.",
      ),
    ],
  },
  {
    id: "mamma",
    lemma: "mammà",
    category: "nome femminile",
    italian: "mamma",
    definition:
      "La madre a cui Antonietta Muraca rivolge un ricordo familiare. La grafia accentata compare anche nel titolo della poesia.",
    forms: [
      {"spelling": "Mammà", "area": "lametino", "source": "mamma", "locator": "Titolo e invocazione", "kind": "Testo", "readingId": "mamma-muraca"},
      {"spelling": "mamma", "area": "nicastro", "source": "proverbi", "locator": "Cumu dicia Mammama!, p. 15, proverbio 8 dall’alto · fotografia nella recensione", "kind": "Testo", "readingId": "bene-madre"},
      {"spelling": "mamma", "area": "nicastro", "source": "proverbi", "locator": "Cumu dicia Mammama!, p. 15, proverbio 9 dall’alto · fotografia nella recensione", "kind": "Testo", "readingId": "madre-cento"},
      {"spelling": "mamma", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 7 della trascrizione", "kind": "Testo", "readingId": "juachi"},
      {"spelling": "mamma", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 4 della trascrizione", "kind": "Testo", "readingId": "ligea"},
      {"spelling": "mamma", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 1 della trascrizione", "kind": "Testo", "readingId": "borelli"},
      {"spelling": "mamma", "area": "lametino", "source": "bella", "locator": "M’arricuardu a fhesta da Bella · riga 15 della trascrizione", "kind": "Testo", "readingId": "festa-bella"},
    ],
  },
  {
    id: "miagghjiu",
    lemma: "miagghjiu",
    category: "aggettivo",
    italian: "meglio, migliore",
    definition:
      "Comparativo usato per affermare che non esiste niente di migliore di una madre.",
    forms: [
      {"spelling": "miagghjiu", "area": "lametino", "source": "mamma", "locator": "v. 3", "kind": "Testo", "readingId": "mamma-muraca"},
      {"spelling": "miagghjiu", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 51 della trascrizione", "kind": "Testo", "readingId": "vendemmia"},
    ],
  },
  {
    id: "fhigghjia",
    lemma: "fhigghjia",
    category: "nome femminile",
    italian: "figlia",
    definition:
      "La figlia. Nel testo introduce il rapporto fra la madre ricordata e suo padre.",
    forms: [work("fhigghjia", "lametino", "mamma", "v. 5", "mamma-muraca")],
  },
  {
    id: "pathri",
    lemma: "pathri",
    category: "nome maschile",
    italian: "padre",
    definition:
      "Il padre, nominato nella ricostruzione dei legami familiari della protagonista.",
    forms: [
      {"spelling": "pathri", "area": "lametino", "source": "mamma", "locator": "v. 5", "kind": "Testo", "readingId": "mamma-muraca"},
      {"spelling": "patri", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 7 della trascrizione", "kind": "Testo", "readingId": "juachi"},
      {"spelling": "pathri", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 5 della trascrizione", "kind": "Testo", "readingId": "vendemmia"},
      {"spelling":"patri","source":"scene","area":"sambiase","page":3,"locator":"Filosofia, p. 3, detto 29 contando dall’alto","kind":"Testo","readingId":"fratello-padre"},
    ],
  },
  {
    id: "suprannumi",
    lemma: "suprannumi",
    category: "nome maschile",
    italian: "soprannome",
    definition:
      "Il nome aggiunto a quello anagrafico. La poesia lo presenta come custode di una verità sulle persone.",
    forms: [
      {"spelling": "suprannumi", "area": "lametino", "source": "mamma", "locator": "v. 6", "kind": "Testo", "readingId": "mamma-muraca"},
      {"spelling": "suprannumi", "area": "lametino", "source": "bella", "locator": "M’arricuardu a fhesta da Bella · riga 34 della trascrizione", "kind": "Testo", "readingId": "festa-bella"},
    ],
  },
  {
    id: "fhimmina",
    lemma: "fhimmina",
    category: "nome femminile",
    italian: "donna",
    definition:
      "Una donna, descritta nel testo attraverso il rispetto che ispira e la sua bontà.",
    forms: [work("fhimmina", "lametino", "mamma", "v. 8", "mamma-muraca")],
  },
  {
    id: "bunta",
    lemma: "buntà",
    category: "nome femminile",
    italian: "bontà",
    definition:
      "La bontà attribuita alla madre, un tratto che gli anni non hanno cancellato dalla memoria.",
    forms: [work("buntà", "lametino", "mamma", "v. 8", "mamma-muraca")],
  },
  {
    id: "scurda",
    lemma: "scurdà",
    category: "verbo",
    italian: "dimenticare",
    definition:
      "Perdere il ricordo di qualcuno o qualcosa. Nella poesia il ricordo resiste, nel rimprovero del proverbio si dimenticano gli amici.",
    forms: [work("scurdà", "lametino", "mamma", "v. 9", "mamma-muraca"),
      {"spelling":"scurdasti","area":"sambiase","source":"scene","locator":"Amicizia, p. 4, detto 11 contando dall’alto","page":4,"kind":"Testo","readingId":"porta-chiusa-maiale","detail":"Passato remoto"},
    ],
  },
  {
    id: "ngioventu",
    lemma: "ngioventù",
    category: "nome femminile",
    italian: "gioventù",
    definition:
      "La giovinezza, il periodo in cui la voce narrante dice di avere perduto la madre.",
    forms: [work("ngioventù", "lametino", "mamma", "v. 11", "mamma-muraca")],
  },
  {
    id: "laminteli",
    lemma: "laminteli",
    category: "nome plurale",
    italian: "lamenti",
    definition:
      "Le manifestazioni di dolore che la madre, secondo il ricordo della figlia, esprimeva raramente.",
    forms: [work("laminteli", "lametino", "mamma", "v. 14", "mamma-muraca")],
  },
  {
    id: "paroli",
    lemma: "paroli",
    category: "nome plurale",
    italian: "parole",
    definition:
      "Le parole trattenute insieme ai lamenti. Il verso insiste sulla riservatezza della madre.",
    forms: [work("paroli", "lametino", "mamma", "v. 14", "mamma-muraca")],
  },
  {
    id: "duluri",
    lemma: "duluri",
    category: "nome maschile",
    italian: "dolore",
    definition:
      "Il dolore custodito nella mente e non pienamente compreso, all’epoca, dalla figlia.",
    forms: [
      {"spelling": "duluri", "area": "lametino", "source": "mamma", "locator": "v. 16", "kind": "Testo", "readingId": "mamma-muraca"},
      {"spelling": "duluri", "area": "sambiase", "source": "scene", "locator": "Consigli, p. 2, detto 32 contando dall’alto", "kind": "Testo", "readingId": "prezzo-bellezza", "page": 2},
      {"spelling": "duluri", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 4 della trascrizione", "kind": "Testo", "readingId": "ligea"},
    ],
  },
  {
    id: "niputi",
    lemma: "niputi",
    category: "nome plurale",
    italian: "nipoti",
    definition:
      "I nipoti che la nonna avrebbe voluto godersi prima che la malattia la costringesse a partire.",
    forms: [work("niputi", "lametino", "mamma", "v. 18", "mamma-muraca")],
  },
  {
    id: "pinitianza",
    lemma: "pinitianza",
    category: "nome femminile",
    italian: "penitenza, sofferenza",
    definition:
      "Una sofferenza diventata ormai troppo dura. Nel testo è il modo con cui viene descritta la malattia.",
    forms: [work("pinitianza", "lametino", "mamma", "v. 20", "mamma-muraca")],
  },
  {
    id: "tiampu",
    lemma: "tiampu",
    category: "nome maschile",
    italian: "tempo",
    definition:
      "Il tempo che, secondo un detto richiamato dalla poesia, dovrebbe curare il dolore della perdita.",
    forms: [
      {"spelling": "tiampu", "area": "lametino", "source": "mamma", "locator": "v. 24", "kind": "Testo", "readingId": "mamma-muraca"},
      {"spelling": "tiampu", "area": "sambiase", "source": "scene", "locator": "Filosofia, p. 3, detto 20 contando dall’alto", "kind": "Testo", "readingId": "asino-bucato", "page": 3},
      {"spelling": "tìampu", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 15 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"},
      {"spelling": "tiampu", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 49 della trascrizione", "kind": "Testo", "readingId": "ritrattu"},
      {"spelling": "tiampu", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 2 della trascrizione", "kind": "Testo", "readingId": "vendemmia"},
    ],
  },
  {
    id: "criatura",
    lemma: "criatura",
    category: "nome femminile",
    italian: "figlia, bambina",
    definition:
      "La più piccola delle figlie della voce narrante, che la nonna non ha potuto conoscere.",
    forms: [work("criatura", "lametino", "mamma", "v. 26", "mamma-muraca")],
  },
  {
    id: "ammucciari",
    lemma: "ammucciari",
    category: "verbo",
    italian: "nascondere",
    definition:
      "Nascondere. La voce narrante lo usa quando decide di non celare più la verità sul proprio dolore.",
    forms: [work("ammucciari", "lametino", "mamma", "v. 36", "mamma-muraca")],
  },
  {
    id: "campari",
    lemma: "campari",
    category: "verbo",
    italian: "vivere",
    definition:
      "Continuare a vivere. Nel congedo della poesia indica ciò che la figlia ha dovuto imparare senza la madre.",
    forms: [
      {"spelling": "campari", "area": "lametino", "source": "mamma", "locator": "v. 37", "kind": "Testo", "readingId": "mamma-muraca"},
      {"spelling": "campari", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 68 · riga 70 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 68},
      {"spelling": "campari", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 50 della trascrizione", "kind": "Testo", "readingId": "vendemmia"},
      {"spelling": "campàri", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 36 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"},
      {"spelling":"campari","area":"sambiase","source":"scene","locator":"Salute, p. 6, detto 6 contando dall’alto","page":6,"kind":"Testo","readingId":"riposo-pasto"},
    ],
  },
  {
    id: "jucavamu",
    lemma: "jucàvamu",
    category: "verbo",
    italian: "giocavamo",
    definition:
      "Il narratore ricorda i giochi che faceva da ragazzo con i compagni nell’orto.",
    forms: [
      {"spelling": "jucàvamu", "area": "sambiase", "source": "boreSaveru", "locator": "v. 16", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "jucavamu", "area": "sambiase", "source": "agatone", "locator": "Sambiase.com · Antonio Agatone, seconda poesia · I juachi \"i\" 'na vota", "kind": "Testo", "readingId": "juachi"},
      {"spelling":"jucavanu","area":"sambiase","source":"lumini1890","page":125,"locator":"Canto IX, p. 107, v. 24 · giocavano","kind":"Testo","readingId":"lumini-ix"},
    ],
  },
  {
    id: "fhami",
    lemma: "fhàmi",
    category: "nome femminile",
    italian: "fame",
    definition:
      "Il bisogno di mangiare con cui Saveru spiega le incursioni nell’orto.",
    forms: [
      {"spelling": "fhàmi", "area": "sambiase", "source": "boreSaveru", "locator": "v. 19", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "fhami", "area": "sambiase", "source": "scene", "locator": "Filosofia, p. 3, incipit «U cani d'a»", "kind": "Testo", "readingId": "cane-macelleria", "page": 3},
    ],
  },
  {
    id: "spartia",
    lemma: "spartìa",
    category: "verbo",
    italian: "divideva o dividevo",
    definition:
      "Il pane veniva diviso fra amici. Il contesto non scioglie con certezza la persona dell’imperfetto.",
    forms: [
      work("spartìa", "sambiase", "boreSaveru", "v. 20", "saveru-borelli"),
    ],
  },
  {
    id: "spicchjava",
    lemma: "spicchjàva",
    category: "verbo",
    italian: "si specchiava",
    definition:
      "Con si, indica il riflesso della luna sulla superficie dell’acqua.",
    forms: [
      work("spicchjàva", "sambiase", "boreSaveru", "v. 25", "saveru-borelli"),
    ],
  },
  {
    id: "vacchi",
    lemma: "vàcchi",
    category: "nome plurale",
    italian: "vacche",
    definition:
      "Bovine adulte ricordate insieme agli asini e ai muli.",
    forms: [
      work("vàcchi", "sambiase", "boreSaveru", "v. 26", "saveru-borelli"),
    ],
  },
  {
    id: "muli",
    lemma: "mùli",
    category: "nome plurale",
    italian: "muli",
    definition:
      "Animali da lavoro che compaiono accanto ai carri nel ricordo di Saveru.",
    forms: [
      work("mùli", "sambiase", "boreSaveru", "v. 26", "saveru-borelli"),
    ],
  },
  {
    id: "sdanghi",
    lemma: "sdànghi",
    category: "nome plurale",
    italian: "stanghe",
    definition:
      "Le aste delle carrette fra le quali si attacca l’animale da tiro.",
    forms: [
      work("sdànghi", "sambiase", "boreSaveru", "v. 27", "saveru-borelli"),
    ],
  },
  {
    id: "cialu",
    lemma: "cìalu",
    category: "nome maschile",
    italian: "cielo",
    definition:
      "Nel ricordo di Saveru le cime degli alberi sembravano toccarlo.",
    forms: [
      {"spelling": "cìalu", "area": "sambiase", "source": "boreSaveru", "locator": "v. 28", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "cialu", "area": "lametino", "source": "einaudi", "locator": "Scuola e territorio, diapositiva 9, formula 1 nella trascrizione", "kind": "Testo", "readingId": "sole-finestrelle"},
      {"spelling": "cialu", "area": "sambiase", "source": "ninnaScala", "locator": "Versi natalizi sambiasini, prima poesia", "kind": "Testo", "readingId": "ninna-bambiniallu"},
      {"spelling": "Cìalu", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 25 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"},
    ],
  },
  {
    id: "fhuntani",
    lemma: "fhuntàni",
    category: "nome plurale",
    italian: "fontane",
    definition:
      "I due punti d’acqua dove chi passava poteva dissetarsi e lavarsi.",
    forms: [
      work("fhuntàni", "sambiase", "boreSaveru", "v. 30", "saveru-borelli"),
    ],
  },
  {
    id: "fhirmava",
    lemma: "fhirmàva",
    category: "verbo",
    italian: "si fermava",
    definition:
      "Con si, indica le soste di Saveru lungo il percorso. Al verso 32 si ferma chi cerca ristoro alle fontane.",
    forms: [
      {"spelling": "fhirmàva", "area": "sambiase", "source": "boreSaveru", "locator": "v. 11", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "fhirmàva", "area": "sambiase", "source": "boreSaveru", "locator": "v. 32", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "fhirmava", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 14 della trascrizione", "kind": "Testo", "readingId": "vita-passata"},
      {"spelling": "fhirmava", "area": "lametino", "source": "bella", "locator": "M’arricuardu a fhesta da Bella · riga 8 della trascrizione", "kind": "Testo", "readingId": "festa-bella"},
    ],
  },
  {
    id: "dijuna",
    lemma: "dijùna",
    category: "verbo",
    italian: "digiunerà",
    definition:
      "Nel detto su Pasquale il digiuno è rimandato al giorno dopo. La traduzione di Polopoli usa il futuro.",
    forms: [
      work("dijùna", "lametino", "pasquale", "Prima esclamazione, il digiuno", "digiuno"),
    ],
  },
  {
    id: "larghimi",
    lemma: "làrghimi",
    category: "nome plurale",
    italian: "lacrime",
    definition:
      "Le lacrime che accompagnano il racconto dell’emigrato tornato a Sambiase dopo quarant’anni.",
    forms: [
      work("làrghimi", "sambiase", "boreSaveru", "v. 4", "saveru-borelli"),
    ],
  },
  {
    id: "riscuardi",
    lemma: "riscùardi",
    category: "verbo",
    italian: "ricordi",
    definition:
      "Seconda persona del verbo ricordare, nella domanda rivolta a chi è rimasto a lungo in America.",
    forms: [
      work("riscùardi", "sambiase", "boreSaveru", "v. 6", "saveru-borelli"),
    ],
  },
  {
    id: "ruajuli",
    lemma: "rùajuli",
    category: "nome plurale",
    italian: "luoghi, strade del paese",
    definition:
      "I luoghi del paese percorsi dal protagonista al suo ritorno. Una nota del testo li presenta come tanti luoghi visitati.",
    forms: [
      work(
        "rùajuli",
        "sambiase",
        "boreSaveru",
        "v. 8 e nota 1",
        "saveru-borelli",
      ),
    ],
  },
  {
    id: "ritrattava",
    lemma: "ritrattàva",
    category: "verbo",
    italian: "fotografava",
    definition:
      "Imperfetto usato per il gesto di fotografare ogni cosa antica incontrata durante il ritorno.",
    forms: [
      work("ritrattàva", "sambiase", "boreSaveru", "v. 12", "saveru-borelli"),
    ],
  },
  {
    id: "lattuchi",
    lemma: "lattùchi",
    category: "nome plurale",
    italian: "lattughe",
    definition:
      "Le lattughe dell’orto ricordato dal protagonista insieme ai giochi e ai piccoli furti dell’infanzia.",
    forms: [
      work("lattùchi", "sambiase", "boreSaveru", "v. 17", "saveru-borelli"),
    ],
  },
  {
    id: "fhuttiamu",
    lemma: "fhuttìamu",
    category: "verbo",
    italian: "rubavamo",
    definition:
      "Imperfetto plurale riferito alle verdure prese di nascosto, la sera, nell’orto dell’infanzia.",
    forms: [
      work("fhuttìamu", "sambiase", "boreSaveru", "v. 18", "saveru-borelli"),
    ],
  },
  {
    id: "garagi",
    lemma: "garàgi",
    category: "nome maschile",
    italian: "garage",
    definition:
      "Un garage che ha sostituito la villa conservandone soltanto il nome, segno della trasformazione del paese.",
    forms: [
      work("garàgi", "sambiase", "boreSaveru", "v. 22", "saveru-borelli"),
    ],
  },
  {
    id: "arbulatura",
    lemma: "arbulatùra",
    category: "nome femminile",
    italian: "alberatura, fila di alberi",
    definition:
      "Un insieme di alberi tanto alto, nel ricordo, da sembrare capace di urtare il cielo.",
    forms: [
      work("arbulatùra", "sambiase", "boreSaveru", "v. 28", "saveru-borelli"),
    ],
  },
  {
    id: "suduri",
    lemma: "sudùri",
    category: "nome maschile",
    italian: "sudore",
    definition:
      "Il sudore che la gente stanca lavava alle fontane lungo il percorso.",
    forms: [
      work("sudùri", "sambiase", "boreSaveru", "v. 33", "saveru-borelli"),
    ],
  },
  {
    id: "purvirata",
    lemma: "purviràta",
    category: "nome femminile",
    italian: "polvere addosso",
    definition:
      "La polvere accumulata sul corpo durante il cammino e sciacquata insieme al sudore.",
    forms: [
      work("purviràta", "sambiase", "boreSaveru", "v. 33", "saveru-borelli"),
    ],
  },
  {
    id: "arruniatu",
    lemma: "arruniàtu",
    category: "aggettivo",
    italian: "rovinato",
    definition:
      "Lo stato in cui il protagonista ritrova il paesaggio e gli ambienti della propria memoria.",
    forms: [
      work("arruniàtu", "sambiase", "boreSaveru", "v. 36", "saveru-borelli"),
    ],
  },
  {
    id: "tini",
    lemma: "tini",
    category: "nome plurale",
    italian: "tini",
    definition:
      "I grandi recipienti della cantina, ricordati fra gli oggetti sparsi attorno al palmento.",
    forms: [work("tini", "sambiase", "boreSaveru", "v. 41", "saveru-borelli")],
  },
  {
    id: "raspi",
    lemma: "ràspi",
    category: "nome plurale",
    italian: "raspi d’uva",
    definition:
      "Le parti legnose dei grappoli rimaste fra gli attrezzi e i recipienti della lavorazione dell’uva.",
    forms: [work("ràspi", "sambiase", "boreSaveru", "v. 41", "saveru-borelli")],
  },
  {
    id: "fhraga",
    lemma: "fhràga",
    category: "nome femminile",
    italian: "fragranza, profumo",
    definition:
      "Il profumo salutare che, nel ricordo, si sentiva attorno agli ambienti della produzione agricola.",
    forms: [
      work("fhràga", "sambiase", "boreSaveru", "v. 42", "saveru-borelli"),
    ],
  },
  {
    id: "fhianu",
    lemma: "fhìanu",
    category: "nome maschile",
    italian: "fieno",
    definition:
      "Il fieno, il cui odore si mescolava a quello del mosto e del pane nelle strade del paese.",
    forms: [
      work("fhìanu", "sambiase", "boreSaveru", "v. 47", "saveru-borelli"),
    ],
  },
  {
    id: "utri",
    lemma: "ùtri",
    category: "nome plurale",
    italian: "otri",
    definition:
      "I recipienti di pelle per i liquidi, accatastati con giare, orci e altri contenitori.",
    forms: [work("ùtri", "sambiase", "boreSaveru", "v. 49", "saveru-borelli")],
  },
  {
    id: "lancelli",
    lemma: "lancèlli",
    category: "nome plurale",
    italian: "brocche di terracotta",
    definition:
      "Recipienti di terracotta elencati con gli altri oggetti tradizionali conservati e trasportati nel paese.",
    forms: [
      work("lancèlli", "sambiase", "boreSaveru", "v. 49", "saveru-borelli"),
    ],
  },
  {
    id: "carrualu",
    lemma: "carrualu",
    category: "nome maschile",
    italian: "carrareccia, strada per carri",
    definition:
      "La strada del Vuascu che apre il microdramma ed è paragonata, con ironia, a un’autostrada.",
    forms: [
      work(
        "carrualu",
        "sambiase",
        "lascala",
        "Titolo e incipit",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "licerti",
    lemma: "Licerti",
    category: "nome plurale",
    italian: "lucertole",
    definition:
      "Le lucertole in movimento lungo la strada, nella scena naturale che apre il microdramma.",
    forms: [
      work(
        "licèrti",
        "lametino",
        "congedi",
        "Terzo capoverso, lucertole",
        "lucertole",
        "Altra grafia",
      ),
      work("Licerti", "sambiase", "lascala", "Prima frase", "carrualu-lascala"),
    ],
  },
  {
    id: "carvunari",
    lemma: "carvunari",
    category: "nome plurale",
    italian: "carbonai",
    definition:
      "I carbonai descritti mentre percorrono le siepi nel paesaggio rurale del Vuascu.",
    forms: [
      work(
        "carvunari",
        "sambiase",
        "lascala",
        "Prima frase",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "rizzi",
    lemma: "rizzi",
    category: "nome plurale",
    italian: "ricci",
    definition:
      "I ricci sorpresi nella sequenza di animali che popolano il paesaggio serale.",
    forms: [
      work("rizzi", "sambiase", "lascala", "Prima frase", "carrualu-lascala"),
    ],
  },
  {
    id: "cicali",
    lemma: "cicali",
    category: "nome plurale",
    italian: "cicale",
    definition:
      "Le cicale di La Scala sono stordite dal caldo. Nel proverbio il canto di una sola invita a controllare il fico.",
    forms: [
      work("cicali", "sambiase", "lascala", "Prima frase", "carrualu-lascala"),
      { spelling: "cicala", area: "sambiase", source: "scene", locator: "Tempo, p. 4, detto 8 contando dall’alto", page: 4, kind: "Testo", readingId: "cicala-fico", detail: "Singolare" },
      { spelling: "cicali", area: "sambiase", source: "scene", locator: "Scene di vita, p. 1, detto 13 contando dall’alto", page: 1, kind: "Testo", readingId: "cicale-grano", detail: "Plurale" },
    ],
  },
  {
    id: "runduni",
    lemma: "runduni",
    category: "nome plurale",
    italian: "rondoni",
    definition:
      "Gli uccelli inseguiti in volo dai piccoli pipistrelli nel crepuscolo.",
    forms: [
      work("runduni", "sambiase", "lascala", "Prima frase", "carrualu-lascala"),
    ],
  },
  {
    id: "pampini",
    lemma: "pampini",
    category: "nome plurale",
    italian: "pampini, foglie della vite",
    definition:
      "Le foglie della vite attraversate dall’ultimo raggio di sole insieme alle cime degli ulivi.",
    forms: [
      work(
        "pampini",
        "sambiase",
        "lascala",
        "Prima scena serale",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "piarsichi",
    lemma: "piarsichi",
    category: "nome plurale",
    italian: "pesche",
    definition:
      "Le pesche il cui profumo, insieme a quello del finocchio maturo, riempie la scena rurale.",
    forms: [
      work(
        "piarsichi",
        "sambiase",
        "lascala",
        "Prima scena serale",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "muzzuni",
    lemma: "muzzuni",
    category: "nome maschile",
    italian: "mozzicone",
    definition:
      "Il mozzicone spento che un personaggio tiene attaccato alle labbra mentre lavora.",
    forms: [
      work(
        "muzzuni",
        "sambiase",
        "lascala",
        "Secondo capoverso",
        "carrualu-lascala",
      ),
    ],
  },
  {
    id: "negghji",
    lemma: "negghji",
    category: "nome plurale",
    italian: "nuvole",
    definition:
      "Le nuvole che si allontanano per lasciare alle stelle lo spazio della notte.",
    forms: [
      {"spelling": "negghji", "area": "sambiase", "source": "lascala", "locator": "Secondo capoverso", "kind": "Testo", "readingId": "carrualu-lascala"},
      {"spelling": "negghji", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 1 della trascrizione", "kind": "Testo", "readingId": "ligea"},
    ],
  },
  {
    id: "stilli",
    lemma: "stilli",
    category: "nome plurale",
    italian: "stelle",
    definition:
      "Le stelle chiamate a scrivere nel cielo mentre le nuvole si diradano.",
    forms: [
      {"spelling": "stilli", "area": "sambiase", "source": "lascala", "locator": "Secondo capoverso", "kind": "Testo", "readingId": "carrualu-lascala"},
      {"spelling": "stilli", "area": "sambiase", "source": "ninnaScala", "locator": "Versi natalizi sambiasini, prima poesia", "kind": "Testo", "readingId": "ninna-bambiniallu"},
      {"spelling": "stilli", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 2 della trascrizione", "kind": "Testo", "readingId": "ligea"},
    ],
  },
  {
    id: "vicinu",
    lemma: "vicìnu",
    category: "nome maschile",
    italian: "vicino di casa",
    definition:
      "Il vicino prospero dal cui benessere, secondo il proverbio, trae vantaggio anche chi gli vive accanto.",
    forms: [
      {"spelling": "Vicinu", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, incipit «Vicinu mia, spicchjiali»", "page": 1, "kind": "Testo", "readingId": "vicino-specchio"},
      {"spelling": "vicìnu", "area": "lametino", "source": "sesto", "locator": "Vicinato, terzo proverbio", "kind": "Testo", "readingId": "vicino-prospero"},
      {"spelling": "vicinu", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, incipit «Ppi llu pani»", "kind": "Testo", "readingId": "pane-vino-vicino", "page": 1},
      {"spelling": "vicinu", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 15 della trascrizione", "kind": "Testo", "readingId": "borelli"},
    ],
  },
  {
    id: "nimicizzi",
    lemma: "nimicizzi",
    category: "nome plurale",
    italian: "inimicizie",
    definition:
      "I contrasti che, secondo il proverbio, nascono facilmente quando si prestano soldi o si criticano i difetti altrui.",
    forms: [
      work(
        "'nimicizzi",
        "lametino",
        "sesto",
        "Prestiti e vizi",
        "prestiti-vizi",
      ),
    ],
  },
  {
    id: "mpresta",
    lemma: "mpresta",
    category: "verbo",
    italian: "presta",
    definition:
      "Imperativo del verbo prestare, usato ironicamente nella ricetta per procurarsi inimicizie.",
    forms: [
      work("'mpresta", "lametino", "sesto", "Prestiti e vizi", "prestiti-vizi"),
    ],
  },
  {
    id: "rriprindi",
    lemma: "rriprìndi",
    category: "verbo",
    italian: "rimprovera, censura",
    definition:
      "Imperativo che invita, in modo sarcastico, a biasimare i vizi altrui se si vogliono creare contrasti.",
    forms: [
      work(
        "rriprìndi",
        "lametino",
        "sesto",
        "Prestiti e vizi",
        "prestiti-vizi",
      ),
    ],
  },
  {
    id: "vizzi",
    lemma: "vizzi",
    category: "nome plurale",
    italian: "vizi, difetti",
    definition:
      "I difetti del prossimo che il proverbio sconsiglia di riprendere apertamente.",
    forms: [
      work("vizzi", "lametino", "sesto", "Prestiti e vizi", "prestiti-vizi"),
    ],
  },
  {
    id: "ajimu",
    lemma: "ájimu",
    category: "aggettivo",
    italian: "azzimo",
    definition: "Si dice di pane preparato senza far lievitare l’impasto.",
    forms: [
      { ...listed("ájimu", "greca"), page: 1 },
    ],
  },
  {
    id: "amprari",
    lemma: "amprári",
    category: "verbo",
    italian: "stendere",
    definition: "Aprire del tutto qualcosa che era ripiegato.",
    forms: [
      { ...listed("amprári", "greca"), page: 1 },
    ],
  },
  {
    id: "astutari",
    lemma: "astutári",
    category: "verbo",
    italian: "spegnere",
    definition: "Far cessare una fiamma o un fuoco acceso.",
    forms: [
      { ...listed("astutári", "greca"), page: 1 },
    ],
  },
  {
    id: "cacentaru",
    lemma: "cacentaru",
    category: "nome",
    italian: "lombrico",
    definition: "Il verme che si incontra smuovendo la terra.",
    forms: [
      { ...listed("cacentaru", "greca"), page: 1 },
    ],
  },
  {
    id: "cacumbaru",
    lemma: "cacúmbaru",
    category: "nome",
    italian: "corbezzolo",
    definition: "Il nome del corbezzolo nel repertorio del Lametino.",
    forms: [
      { ...listed("cacúmbaru", "greca"), page: 1 },
    ],
  },
  {
    id: "cantaru",
    lemma: "cántaru",
    category: "nome",
    italian: "vaso da notte",
    definition: "Recipiente che si teneva in camera per i bisogni notturni.",
    forms: [
      { ...listed("cántaru", "greca"), page: 1 },
    ],
  },
  {
    id: "carusari",
    lemma: "carusári",
    category: "verbo",
    italian: "rapare",
    definition: "Tagliare i capelli fino a lasciare la testa quasi rasata.",
    forms: [
      { ...listed("carusári", "greca"), page: 1 },
    ],
  },
  {
    id: "catuaju",
    lemma: "catúaju",
    category: "nome",
    italian: "sottoscala",
    definition: "Lo spazio sotto la scala dove si accatastava la legna. Poteva ospitare anche il maiale.",
    forms: [
      { ...listed("catúaju", "greca"), page: 1 },
    ],
  },
  {
    id: "ciaramiru",
    lemma: "ciaramíru",
    category: "nome",
    italian: "tegola",
    definition: "Uno degli elementi che si sovrappongono per coprire il tetto.",
    forms: [
      { ...listed("ciaramíru", "greca"), page: 1 },
    ],
  },
  {
    id: "cillunaru",
    lemma: "cillunáru",
    category: "nome",
    italian: "mezzadro",
    definition: "Contadino che coltiva un fondo dividendo il raccolto con il proprietario.",
    forms: [
      { ...listed("cillunáru", "greca"), page: 1 },
    ],
  },
  {
    id: "ciumari",
    lemma: "ciumári",
    category: "verbo",
    italian: "sonnecchiare",
    definition: "Prendere un po’ di sonno durante una pausa.",
    forms: [
      { ...listed("ciumári", "greca"), page: 1 },
    ],
  },
  {
    id: "copanata",
    lemma: "copanáta",
    category: "nome",
    italian: "batosta",
    definition: "Un colpo dato con forza.",
    forms: [
      { ...listed("copanáta", "greca"), page: 1 },
    ],
  },
  {
    id: "curtaglia",
    lemma: "curtàglia",
    category: "nome",
    italian: "letame",
    definition: "Lo stallatico che si sparge sulla terra per concimarla.",
    forms: [
      { ...listed("curtàglia", "greca"), page: 2 },
    ],
  },
  {
    id: "cuzzupa",
    lemma: "cuzzupa",
    category: "nome",
    italian: "dolce pasquale",
    definition: "Un uovo intero resta incastonato nella pasta del dolce durante la cottura.",
    forms: [
      { ...listed("cuzzupa", "greca"), page: 2 },
      gloss("Cuzzupa", "lametino", "cuzzupa", "Elenco delle denominazioni, Lamezia Terme", "Maiuscole della fonte"),
    ],
  },
  {
    id: "friscatula",
    lemma: "friscàtula",
    category: "nome",
    italian: "polenta",
    definition: "Pietanza che si ottiene cuocendo e mescolando la farina in acqua.",
    forms: [
      { ...listed("friscàtula", "greca"), page: 2 },
    ],
  },
  {
    id: "gurna",
    lemma: "gurna",
    category: "nome",
    italian: "pozza",
    definition: "Un avvallamento in cui si raccoglie l’acqua.",
    forms: [
      {"spelling": "gurna", "area": "lametino", "source": "termini", "locator": "Sezione greca, voce «gurna»", "kind": "Repertorio", "page": 2},
      {"spelling": "gurna", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 3 della trascrizione", "kind": "Testo", "readingId": "ligea"},
    ],
  },
  {
    id: "jascu",
    lemma: "jàscu",
    category: "nome",
    italian: "fiasco",
    definition: "Un recipiente dal collo stretto e dalla pancia larga.",
    forms: [
      { ...listed("jàscu", "greca"), page: 2 },
    ],
  },
  {
    id: "mimmillu",
    lemma: "mimmillu",
    category: "nome",
    italian: "ugola",
    definition: "La piccola parte del palato che pende in fondo alla bocca.",
    forms: [
      { ...listed("mimmillu", "greca"), page: 2 },
    ],
  },
  {
    id: "muca",
    lemma: "muca",
    category: "nome",
    italian: "muffa",
    definition: "La patina che si può formare sugli alimenti o sulle pareti umide.",
    forms: [
      { ...listed("muca", "greca"), page: 2 },
    ],
  },
  {
    id: "ncignari",
    lemma: "'ncignari",
    category: "verbo",
    italian: "inaugurare",
    definition: "Cominciare a usare qualcosa per la prima volta.",
    forms: [
      { ...listed("'ncignari", "greca"), page: 2 },
    ],
  },
  {
    id: "parrasia",
    lemma: "parrasìa",
    category: "nome",
    italian: "loquacità eccessiva",
    definition: "Un parlare così fitto che le parole sembrano non finire mai.",
    forms: [
      { ...listed("parrasìa", "greca"), page: 2 },
    ],
  },
  {
    id: "pissulu",
    lemma: "pìssulu",
    category: "nome",
    italian: "scheggia di legna",
    definition: "Un frammento di legno da mettere sul fuoco.",
    forms: [
      { ...listed("pìssulu", "greca"), page: 2 },
    ],
  },
  {
    id: "putiga",
    lemma: "putìga",
    category: "nome",
    italian: "bottega",
    definition: "Lo spazio in cui un artigiano lavora o un commerciante vende la sua merce.",
    forms: [
      { ...listed("putìga", "greca"), page: 2 },
      work("putiga", "sambiase", "ieri", "La bottega dell’artigiano", "botteghe-sambiase", "Grafia senza accento"),
    ],
  },
  {
    id: "quatraru",
    lemma: "quatràru",
    category: "nome",
    italian: "ragazzo",
    definition: "Una persona giovane, indicata al maschile.",
    forms: [
      { ...listed("quatràru", "greca"), page: 2 },
    ],
  },
  {
    id: "rugagnu",
    lemma: "rugagnu",
    category: "nome",
    italian: "recipiente",
    definition: "Un contenitore in terracotta o latta. Poteva servire anche da vaso da notte.",
    forms: [
      { ...listed("rugagnu", "greca"), page: 2 },
    ],
  },
  {
    id: "sciartu",
    lemma: "sciàrtu",
    category: "nome",
    italian: "fune",
    definition: "Una corda di grosso spessore.",
    forms: [
      { ...listed("sciàrtu", "greca"), page: 2 },
    ],
  },
  {
    id: "spinzu",
    lemma: "spinzu",
    category: "nome",
    italian: "fringuello",
    definition: "Il piccolo uccello dal canto vivace e dalle barre bianche sulle ali.",
    forms: [
      { ...listed("spinzu", "greca"), page: 2 },
    ],
  },
  {
    id: "spissula",
    lemma: "spìssula",
    category: "nome",
    italian: "scintilla",
    definition: "Una particella incandescente che si stacca dal fuoco.",
    forms: [
      { ...listed("spìssula", "greca"), page: 2 },
    ],
  },
  {
    id: "tuppitiari",
    lemma: "tuppitiàri",
    category: "verbo",
    italian: "battere più volte",
    definition: "Dare una serie di colpi uno dopo l’altro.",
    forms: [
      { ...listed("tuppitiàri", "greca"), page: 2 },
    ],
  },
  {
    id: "vrullu",
    lemma: "vrullu",
    category: "nome",
    italian: "giunco",
    definition: "Si usava il fusto flessibile di questa pianta d’acqua per fare legature.",
    forms: [
      { ...listed("vrullu", "greca"), page: 2 },
    ],
  },
  {
    id: "abbacari",
    lemma: "abbacàri",
    category: "verbo",
    italian: "avere tempo libero",
    definition: "Essere disponibili perché liberi da impegni.",
    forms: [
      { ...listed("abbacàri", "latina"), page: 3 },
    ],
  },
  {
    id: "addimmurari",
    lemma: "addimmurari",
    category: "verbo",
    italian: "indugiare",
    definition: "Trattenersi più del previsto e fare tardi.",
    forms: [
      { ...listed("addimmurari", "latina"), page: 3 },
    ],
  },
  {
    id: "antura",
    lemma: "antùra",
    category: "avverbio",
    italian: "poco fa",
    definition: "Colloca un fatto appena prima del momento in cui si parla.",
    forms: [
      { ...listed("antùra", "latina"), page: 3 },
    ],
  },
  {
    id: "aunu",
    lemma: "àunu",
    category: "nome",
    italian: "agnello",
    definition: "Il piccolo della pecora.",
    forms: [
      { ...listed("àunu", "latina"), page: 3 },
    ],
  },
  {
    id: "biafha",
    lemma: "biàfha",
    category: "nome",
    italian: "foraggio",
    definition: "Il cibo che si dà agli animali della stalla.",
    forms: [
      { ...listed("biàfha", "latina"), page: 3 },
    ],
  },
  {
    id: "caccavella",
    lemma: "caccavella",
    category: "nome",
    italian: "pentola",
    definition: "Un recipiente di terracotta o metallo in cui si cucinavano le vivande.",
    forms: [
      { ...listed("caccavella", "latina"), page: 3 },
    ],
  },
  {
    id: "cardillu",
    lemma: "cardillu",
    category: "nome",
    italian: "lucchetto",
    definition: "Una chiusura mobile che si aggancia, per esempio, agli anelli di una catena.",
    forms: [
      { ...listed("cardillu", "latina"), page: 3 },
    ],
  },
  {
    id: "chjaccu",
    lemma: "chjàccu",
    category: "nome",
    italian: "cappio",
    definition: "Il nodo che lascia un anello di corda.",
    forms: [
      { ...listed("chjàccu", "latina"), page: 3 },
    ],
  },
  {
    id: "cipulla",
    lemma: "cipulla",
    category: "nome",
    italian: "cipolla",
    definition: "L’ortaggio a bulbo le cui parti si staccano a strati.",
    forms: [
      { ...listed("cipulla", "latina"), page: 3 },
    ],
  },
  {
    id: "crivu",
    lemma: "crivu",
    category: "nome",
    italian: "crivello",
    definition: "Un setaccio che separa i chicchi dalle impurità.",
    forms: [
      { ...listed("crivu", "latina"), page: 3 },
    ],
  },
  {
    id: "cucuzza",
    lemma: "cucuzza",
    category: "nome",
    italian: "zucca",
    definition: "L’ortaggio dalla scorza dura che racchiude polpa e semi.",
    forms: [
      { ...listed("cucuzza", "latina"), page: 3 },
    ],
  },
  {
    id: "dipillari",
    lemma: "dipillari",
    category: "verbo",
    italian: "depilare",
    definition: "Togliere i peli dalla pelle.",
    forms: [
      { ...listed("dipillari", "latina"), page: 3 },
    ],
  },
  {
    id: "fhella",
    lemma: "fhella",
    category: "nome",
    italian: "fetta",
    definition: "La porzione che si stacca con un taglio, per esempio da una pagnotta.",
    forms: [
      { ...listed("fhella", "latina"), page: 3 },
    ],
  },
  {
    id: "fhitazzu",
    lemma: "fhitazzu",
    category: "nome",
    italian: "staccio",
    definition: "Un setaccio come quello che si usa per vagliare la farina.",
    forms: [
      { ...listed("fhitazzu", "latina"), page: 3 },
    ],
  },
  {
    id: "fhora",
    lemma: "fhora",
    category: "avverbio",
    italian: "fuori",
    definition: "Indica una posizione all’esterno o un movimento verso l’esterno.",
    forms: [
      {"spelling": "fhora", "area": "lametino", "source": "termini", "locator": "Sezione latina, voce «fhora»", "kind": "Repertorio", "page": 3},
      {"spelling": "fhora", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 4 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "Fhora", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 34 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"},
    ],
  },
  {
    id: "fhrusculu",
    lemma: "fhrùsculu",
    category: "nome",
    italian: "cucciolo",
    definition: "Un animale piccolo, anche appena nato.",
    forms: [
      { ...listed("fhrùsculu", "latina"), page: 3 },
    ],
  },
  {
    id: "garabbattuli",
    lemma: "garabbàttuli",
    category: "nome plurale",
    italian: "cianfrusaglie",
    definition: "Oggetti di casa di poco valore che si accumulano alla rinfusa.",
    forms: [
      { ...listed("garabbàttuli", "latina"), page: 4 },
    ],
  },
  {
    id: "gavita",
    lemma: "gàvita",
    category: "nome",
    italian: "cunetta",
    definition: "Il piccolo canale che raccoglie l’acqua al margine della strada.",
    forms: [
      { ...listed("gàvita", "latina"), page: 4 },
    ],
  },
  {
    id: "gliombaru",
    lemma: "gliòmbaru",
    category: "nome",
    italian: "gomitolo",
    definition: "Un filo avvolto su sé stesso fino a formare una palla.",
    forms: [
      { ...listed("gliòmbaru", "latina"), page: 4 },
    ],
  },
  {
    id: "guvitu",
    lemma: "gùvitu",
    category: "nome",
    italian: "gomito",
    definition: "Il punto in cui il braccio si piega.",
    forms: [
      { spelling: "givita", area: "sambiase", source: "scene", locator: "Salute, p. 6, incipit «L'uacchji se toccanu»", page: 6, kind: "Testo", readingId: "occhi-gomiti" },
      { ...listed("gùvitu", "latina"), page: 4 },
    ],
  },
  {
    id: "jatu",
    lemma: "jàtu",
    category: "nome",
    italian: "fiato",
    definition: "L’aria che si manda fuori respirando o soffiando.",
    forms: [
      {"spelling": "jàtu", "area": "lametino", "source": "termini", "locator": "Sezione latina, voce «jàtu»", "kind": "Repertorio", "page": 4},
      {"spelling": "jatu", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 38 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"},
    ],
  },
  {
    id: "jiancu",
    lemma: "jìancu",
    category: "nome",
    italian: "giovenco",
    definition: "Un bovino maschio ancora giovane.",
    forms: [
      { ...listed("jìancu", "latina"), page: 4 },
    ],
  },
  {
    id: "jiniparu",
    lemma: "jinìparu",
    category: "nome",
    italian: "ginepro",
    definition: "L’arbusto sempreverde dalle foglie pungenti e dalle bacche aromatiche.",
    forms: [
      { ...listed("jinìparu", "latina"), page: 4 },
    ],
  },
  {
    id: "jiunta",
    lemma: "jìunta",
    category: "nome",
    italian: "quantità contenuta nelle mani",
    definition: "Una misura che si prende accostando le mani a coppa.",
    forms: [
      { ...listed("jìunta", "latina"), page: 4 },
    ],
  },
  {
    id: "juacculu",
    lemma: "jùacculu",
    category: "nome",
    italian: "nappa",
    definition: "Un ciuffo di fili legati insieme a un’estremità per ornamento.",
    forms: [
      { ...listed("jùacculu", "latina"), page: 4 },
    ],
  },
  {
    id: "junda",
    lemma: "jùnda",
    category: "nome",
    italian: "fionda",
    definition: "L’attrezzo con cui si scaglia a distanza un sassolino.",
    forms: [
      { ...listed("jùnda", "latina"), page: 4 },
    ],
  },
  {
    id: "juvu",
    lemma: "jùvu",
    category: "nome",
    italian: "giogo",
    definition: "La traversa che unisce gli animali da tiro per farli lavorare in coppia.",
    forms: [
      { ...listed("jùvu", "latina"), page: 4 },
    ],
  },
  {
    id: "lavina",
    lemma: "lavìna",
    category: "nome",
    italian: "rivolo di fango",
    definition: "L’acqua trascina con sé la terra e forma un piccolo corso dopo un forte rovescio.",
    forms: [
      { ...listed("lavìna", "latina"), page: 4 },
    ],
  },
  {
    id: "miarulu",
    lemma: "mìarulu",
    category: "nome",
    italian: "merlo",
    definition: "L’uccello canoro il cui maschio adulto ha piume nere e becco giallo.",
    forms: [
      { ...listed("mìarulu", "latina"), page: 4 },
    ],
  },
  {
    id: "mintumari",
    lemma: "mintumari",
    category: "verbo",
    italian: "menzionare",
    definition: "Richiamare qualcuno o qualcosa alla memoria facendone il nome.",
    forms: [
      {"spelling": "mintumari", "area": "lametino", "source": "termini", "locator": "Sezione latina, voce «mintumari»", "kind": "Repertorio", "page": 4},
      {"spelling": "mintumàri", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 33 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"},
    ],
  },
  {
    id: "palumbu",
    lemma: "palumbu",
    category: "nome",
    italian: "colombo",
    definition: "L’uccello che in italiano si chiama anche piccione.",
    forms: [
      { ...listed("palumbu", "latina"), page: 4 },
    ],
  },
  {
    id: "pircuacu",
    lemma: "pircùacu",
    category: "nome",
    italian: "pesca precoce",
    definition: "Una varietà di pesca che matura all’inizio della stagione.",
    forms: [
      { ...listed("pircùacu", "latina"), page: 4 },
    ],
  },
  {
    id: "primura",
    lemma: "primùra",
    category: "nome",
    italian: "fretta",
    definition: "L’urgenza di sbrigarsi per fare qualcosa.",
    forms: [
      { ...listed("primùra", "latina"), page: 4 },
    ],
  },
  {
    id: "pullura",
    lemma: "pùllura",
    category: "nome",
    italian: "farfalla",
    definition: "L’insetto dalle grandi ali che si sviluppa dal bruco.",
    forms: [
      { ...listed("pùllura", "latina"), page: 4 },
    ],
  },
  {
    id: "purtusu",
    lemma: "purtusu",
    category: "nome",
    italian: "foro",
    definition: "Una piccola apertura attraverso cui si può passare o guardare.",
    forms: [
      { ...listed("purtusu", "latina"), page: 4 },
    ],
  },
  {
    id: "rijillu",
    lemma: "rijìllu",
    category: "nome",
    italian: "scricciolo",
    definition: "Un uccellino minuto che tiene spesso la coda sollevata.",
    forms: [
      { ...listed("rijìllu", "latina"), page: 4 },
    ],
  },
  {
    id: "ruviattu",
    lemma: "ruvìattu",
    category: "nome",
    italian: "rovo",
    definition: "La pianta spinosa delle more e, per estensione, il groviglio dei suoi rami.",
    forms: [
      { ...listed("ruvìattu", "latina"), page: 4 },
    ],
  },
  {
    id: "scapolari",
    lemma: "scapolari",
    category: "verbo",
    italian: "finire la giornata di lavoro",
    definition: "Smettere di lavorare quando si è conclusa la giornata.",
    forms: [
      { ...listed("scapolari", "latina"), page: 5 },
    ],
  },
  {
    id: "scrima",
    lemma: "scrima",
    category: "nome",
    italian: "riga dei capelli",
    definition: "La linea che divide i capelli quando li si pettina in due direzioni.",
    forms: [
      { ...listed("scrima", "latina"), page: 5 },
    ],
  },
  {
    id: "scupulu",
    lemma: "scùpulu",
    category: "nome",
    italian: "scopetta",
    definition: "Una scopa di dimensioni ridotte.",
    forms: [
      { ...listed("scùpulu", "latina"), page: 5 },
    ],
  },
  {
    id: "scutulari",
    lemma: "scutulari",
    category: "verbo",
    italian: "scuotere",
    definition: "Muovere qualcosa a scatti per far cadere ciò che vi è rimasto attaccato.",
    forms: [
      { ...listed("scutulari", "latina"), page: 5 },
    ],
  },
  {
    id: "suvaru",
    lemma: "sùvaru",
    category: "nome",
    italian: "sughera",
    definition: "Il nome vale anche per il sughero che si ricava dalla corteccia dell’albero.",
    forms: [
      { ...listed("sùvaru", "latina"), page: 5 },
    ],
  },
  {
    id: "tanticchja",
    lemma: "tantìcchja",
    category: "locuzione quantitativa",
    italian: "un pochino",
    definition: "Una quantità minima, appena un poco.",
    forms: [
      { ...listed("tantìcchja", "latina"), page: 5 },
    ],
  },
  {
    id: "trastujina",
    lemma: "trastùjina",
    category: "nome",
    italian: "testuggine",
    definition: "L’animale protetto dal guscio, chiamato anche tartaruga.",
    forms: [
      { ...listed("trastùjina", "latina"), page: 5 },
    ],
  },
  {
    id: "vadu",
    lemma: "vadu",
    category: "nome",
    italian: "guado",
    definition: "Il punto in cui si riesce ad attraversare un corso d’acqua.",
    forms: [
      { ...listed("vadu", "latina"), page: 5 },
    ],
  },
  {
    id: "vignanu",
    lemma: "vignanu",
    category: "nome",
    italian: "pianerottolo",
    definition: "Il ripiano a cui si arriva salendo la scala esterna di una casa.",
    forms: [
      {"spelling": "vignanu", "area": "lametino", "source": "termini", "locator": "Sezione latina, voce «vignanu»", "kind": "Repertorio", "page": 5},
      {"spelling": "vignanu", "area": "sambiase", "source": "carrioli", "locator": "Ultima battuta, al rientro a casa", "kind": "Testo", "readingId": "corsa-carruacci"},
      {"spelling": "vignanu", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 54 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"},
    ],
  },
  {
    id: "caciuaffulu",
    lemma: "caciùaffulu",
    category: "nome",
    italian: "carciofo",
    definition: "L’ortaggio di cui si mangia il capolino prima che il fiore si apra.",
    forms: [
      { ...listed("caciùaffulu", "araba"), page: 5 },
    ],
  },
  {
    id: "catusu",
    lemma: "catùsu",
    category: "nome",
    italian: "canale di scolo",
    definition: "Un fosso coperto di pietre che permette all’acqua di defluire.",
    forms: [
      { ...listed("catùsu", "araba"), page: 5 },
    ],
  },
  {
    id: "garrubba",
    lemma: "garrubba",
    category: "nome",
    italian: "carrubo",
    definition: "L’albero che produce le carrube, lunghi baccelli dolci.",
    forms: [
      { ...listed("garrubba", "araba"), page: 5 },
    ],
  },
  {
    id: "fhundu",
    lemma: "fhundu",
    category: "nome",
    italian: "podere",
    definition: "Una proprietà agricola che può estendersi su un’ampia superficie.",
    forms: [
      { ...listed("fhundu", "araba"), page: 5 },
    ],
  },
  {
    id: "margiu",
    lemma: "màrgiu",
    category: "nome",
    italian: "terreno incolto",
    definition: "Un appezzamento lasciato senza colture o che non dà raccolto.",
    forms: [
      { ...listed("màrgiu", "araba"), page: 6 },
    ],
  },
  {
    id: "mazzara",
    lemma: "màzzara",
    category: "nome",
    italian: "pietra da salamoia",
    definition: "Si posa sulle conserve per tenerle premute sotto il livello della salamoia.",
    forms: [
      { ...listed("màzzara", "araba"), page: 6 },
    ],
  },
  {
    id: "sanzali",
    lemma: "sanzàli",
    category: "nome",
    italian: "sensale",
    definition: "Chi mette in contatto compratore e venditore e li aiuta a concludere l’affare.",
    forms: [
      { ...listed("sanzàli", "araba"), page: 6 },
    ],
  },
  {
    id: "sunnacca",
    lemma: "sunnacca",
    category: "nome",
    italian: "collana",
    definition: "Un ornamento che si porta intorno al collo.",
    forms: [
      { ...listed("sunnacca", "araba"), page: 6 },
    ],
  },
  {
    id: "trabbacca",
    lemma: "trabbacca",
    category: "nome",
    italian: "spalliera del letto",
    definition: "La parte del letto che si alza dietro i cuscini.",
    forms: [
      { ...listed("trabbacca", "araba"), page: 6 },
    ],
  },
  {
    id: "zagarella",
    lemma: "zagarella",
    category: "nome",
    italian: "nastro",
    definition: "Una striscia di tessuto stretta e lunga, da legare o usare come ornamento.",
    forms: [
      { ...listed("zagarella", "araba"), page: 6 },
    ],
  },
  {
    id: "ammurzari",
    lemma: "ammurzari",
    category: "verbo",
    italian: "fare merenda",
    definition: "Mangiare qualcosa tra un pasto e l’altro.",
    forms: [
      { ...listed("ammurzari", "spagnola"), page: 6 },
    ],
  },
  {
    id: "assaramintari",
    lemma: "assaramintàri",
    category: "verbo",
    italian: "raccogliere sarmenti",
    definition: "Radunare i tralci tagliati durante la potatura della vite.",
    forms: [
      { ...listed("assaramintàri", "spagnola"), page: 6 },
    ],
  },
  {
    id: "atturrari",
    lemma: "atturrari",
    category: "verbo",
    italian: "tostare",
    definition: "Far prendere colore a un alimento esponendolo al calore secco.",
    forms: [
      { ...listed("atturrari", "spagnola"), page: 6 },
    ],
  },
  {
    id: "gregna",
    lemma: "gregna",
    category: "nome",
    italian: "mannello di grano",
    definition: "Un fascio di spighe raccolte insieme durante la mietitura.",
    forms: [
      { ...listed("gregna", "spagnola"), page: 7 },
    ],
  },
  {
    id: "jennaru",
    lemma: "jènnaru",
    category: "nome",
    italian: "genero",
    definition: "Il marito di una figlia rispetto ai genitori di lei.",
    forms: [
      { ...listed("jènnaru", "spagnola"), page: 7 },
    ],
  },
  {
    id: "jinostra",
    lemma: "jinòstra",
    category: "nome",
    italian: "ginestra",
    definition: "L’arbusto dai fiori gialli che cresce sui pendii assolati.",
    forms: [
      { ...listed("jinòstra", "spagnola"), page: 7 },
    ],
  },
  {
    id: "juavi",
    lemma: "jùavi",
    category: "nome",
    italian: "giovedì",
    definition: "Il giorno della settimana fra mercoledì e venerdì.",
    forms: [
      { ...listed("jùavi", "spagnola"), page: 7 },
    ],
  },
  {
    id: "lumia",
    lemma: "lumìa",
    category: "nome",
    italian: "limone dolce",
    definition: "Un agrume che dà poco succo e ha un sapore dolce.",
    forms: [
      { ...listed("lumìa", "spagnola"), page: 7 },
    ],
  },
  {
    id: "mulinaru",
    lemma: "mulinàru",
    category: "nome",
    italian: "mugnaio",
    definition: "Chi lavora al mulino e macina il grano.",
    forms: [
      { ...listed("mulinàru", "spagnola"), page: 7 },
    ],
  },
  {
    id: "pisari",
    lemma: "pisari",
    category: "verbo",
    italian: "trebbiare",
    definition: "Separare i chicchi del cereale dalle spighe dopo la mietitura.",
    forms: [
      { ...listed("pisari", "spagnola"), page: 7 },
    ],
  },
  {
    id: "scampari",
    lemma: "scampàri",
    category: "verbo impersonale",
    italian: "spiovere",
    definition: "Si usa quando la pioggia smette di cadere.",
    forms: [
      { ...listed("scampàri", "spagnola"), page: 7 },
    ],
  },
  {
    id: "scattagnola",
    lemma: "scattagnola",
    category: "nome",
    italian: "fico acerbo",
    definition: "Il frutto ha già preso forma sull’albero ma deve ancora maturare.",
    forms: [
      { ...listed("scattagnola", "spagnola"), page: 7 },
    ],
  },
  {
    id: "simana",
    lemma: "simana",
    category: "nome",
    italian: "settimana",
    definition: "Un periodo di sette giorni.",
    forms: [
      {"spelling": "simana", "area": "lametino", "source": "termini", "locator": "Sezione spagnola, voce «simana»", "kind": "Repertorio", "page": 7},
      {"spelling": "simana", "area": "sambiase", "source": "scene", "locator": "Filosofia, p. 3, detto 53 contando dall’alto", "kind": "Testo", "readingId": "fretta-rana", "page": 3},
      {"spelling": "simana", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 47 della trascrizione", "kind": "Testo", "readingId": "vendemmia"},
    ],
  },
  {
    id: "suprissata",
    lemma: "suprissata",
    category: "nome",
    italian: "soppressata",
    definition: "Un salume di carne suina insaccata e stagionata.",
    forms: [
      { ...listed("suprissata", "spagnola"), page: 7 },
    ],
  },
  {
    id: "tuvaglia",
    lemma: "tuvaglia",
    category: "nome",
    italian: "asciugamano",
    definition: "Il panno con cui ci si asciuga dopo essersi lavati.",
    forms: [
      { ...listed("tuvaglia", "spagnola"), page: 7 },
    ],
  },
  {
    id: "vrasa",
    lemma: "vrasa",
    category: "nome",
    italian: "brace",
    definition: "Quel che resta acceso sotto la cenere quando la fiamma si abbassa.",
    forms: [
      { ...listed("vrasa", "spagnola"), page: 7 },
    ],
  },
  {
    id: "accattari",
    lemma: "accattari",
    category: "verbo",
    italian: "comprare",
    definition: "Ottenere qualcosa pagandone il prezzo.",
    forms: [
      {"spelling": "accattari", "area": "lametino", "source": "termini", "locator": "Sezione francese, voce «accattari»", "kind": "Repertorio", "page": 8},
      {"spelling": "accattari", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 68 · riga 61 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 68},
      {"spelling":"accatta","source":"scene","area":"sambiase","page":4,"locator":"Amicizia, p. 4, detto 8 contando dall’alto","kind":"Testo","readingId":"comprare-giustizia"},
    ],
  },
  {
    id: "acciu",
    lemma: "àcciu",
    category: "nome",
    italian: "sedano",
    definition: "L’ortaggio di cui si usano in cucina le coste e le foglie.",
    forms: [
      { ...listed("àcciu", "francese"), page: 8 },
    ],
  },
  {
    id: "allumari",
    lemma: "allumari",
    category: "verbo",
    italian: "accendere",
    definition: "Dare fuoco o far partire una fiamma.",
    forms: [
      { ...listed("allumari", "francese"), page: 8 },
    ],
  },
  {
    id: "buatta",
    lemma: "buàtta",
    category: "nome",
    italian: "barattolo",
    definition: "Un contenitore per alimenti o altri prodotti, spesso di latta.",
    forms: [
      { ...listed("buàtta", "francese"), page: 8 },
    ],
  },
  {
    id: "cirasu",
    lemma: "cirasu",
    category: "nome",
    italian: "ciliegia",
    definition: "Il nome indica sia il frutto sia il ciliegio che lo produce.",
    forms: [
      { ...listed("cirasu", "francese"), page: 8 },
    ],
  },
  {
    id: "ciarvuni",
    lemma: "ciarvùni",
    category: "nome",
    italian: "listello del tetto",
    definition: "La striscia di legno sulla quale poggiano le tegole.",
    forms: [
      { ...listed("ciarvùni", "francese"), page: 8 },
    ],
  },
  {
    id: "fhermatura",
    lemma: "fhermatura",
    category: "nome",
    italian: "serratura",
    definition: "Il meccanismo in cui si gira la chiave per chiudere una porta.",
    forms: [
      { ...listed("fhermatura", "francese"), page: 8 },
    ],
  },
  {
    id: "galissu",
    lemma: "galissu",
    category: "nome",
    italian: "calesse",
    definition: "Una carrozza leggera a due ruote trainata da un animale.",
    forms: [
      { ...listed("galissu", "francese"), page: 8 },
    ],
  },
  {
    id: "gradiglia",
    lemma: "gradìglia",
    category: "nome",
    italian: "graticola",
    definition: "La griglia che regge il cibo sopra le braci.",
    forms: [
      { ...listed("gradìglia", "francese"), page: 8 },
    ],
  },
  {
    id: "guastella",
    lemma: "guastella",
    category: "nome",
    italian: "focaccia",
    definition: "Un pane basso e schiacciato.",
    forms: [
      { ...listed("guastella", "francese"), page: 8 },
    ],
  },
  {
    id: "gugliata",
    lemma: "gugliàta",
    category: "nome",
    italian: "gugliata",
    definition: "La lunghezza di filo che si infila nell’ago per una volta.",
    forms: [
      { ...listed("gugliàta", "francese"), page: 8 },
    ],
  },
  {
    id: "mantera",
    lemma: "mantèra",
    category: "nome",
    italian: "grembiule da lavoro",
    definition: "Fabbri e calzolai lo indossavano per proteggersi con uno strato di cuoio o di tessuto robusto.",
    forms: [
      { ...listed("mantèra", "francese"), page: 8 },
    ],
  },
  {
    id: "marvizza",
    lemma: "marvizza",
    category: "nome",
    italian: "tordo",
    definition: "L’uccello dal petto chiaro punteggiato di macchie scure.",
    forms: [
      { ...listed("marvizza", "francese"), page: 8 },
    ],
  },
  {
    id: "mbrocca",
    lemma: "mbrocca",
    category: "nome",
    italian: "forchetta",
    definition: "La posata con i rebbi per infilzare il cibo.",
    forms: [
      { ...listed("mbrocca", "francese"), page: 8 },
    ],
  },
  {
    id: "pirrera",
    lemma: "pirrera",
    category: "nome",
    italian: "cava di pietra",
    definition: "Il luogo in cui si estrae la pietra da costruzione.",
    forms: [
      { ...listed("pirrera", "francese"), page: 9 },
    ],
  },
  {
    id: "pumu",
    lemma: "pumu",
    category: "nome",
    italian: "mela",
    definition: "Il frutto del melo, con i semi raccolti nel torsolo.",
    forms: [
      { ...listed("pumu", "francese"), page: 9 },
    ],
  },
  {
    id: "riscignualu",
    lemma: "riscignùalu",
    category: "nome",
    italian: "usignolo",
    definition: "Un piccolo uccello che si fa riconoscere per il canto anche di notte.",
    forms: [
      { ...listed("riscignùalu", "francese"), page: 9 },
    ],
  },
  {
    id: "sciafferru",
    lemma: "sciafferru",
    category: "nome",
    italian: "autista",
    definition: "Chi guida un’automobile per mestiere.",
    forms: [
      { ...listed("sciafferru", "francese"), page: 9 },
    ],
  },
  {
    id: "spergia",
    lemma: "spèrgia",
    category: "nome",
    italian: "albicocca",
    definition: "La voce designa il frutto e anche l’albero che lo produce.",
    forms: [
      { ...listed("spèrgia", "francese"), page: 9 },
      { ...listed("sbercia", "francese", "Altra grafia"), page: 9 },
    ],
  },
  {
    id: "tirabuso",
    lemma: "tirabusò",
    category: "nome",
    italian: "cavatappi",
    definition: "L’utensile a vite con cui si estrae il tappo dalla bottiglia.",
    forms: [
      { ...listed("tirabusò", "francese"), page: 9 },
    ],
  },
  {
    id: "tuppu",
    lemma: "tuppu",
    category: "nome",
    italian: "crocchia",
    definition: "I capelli raccolti e avvolti dietro la nuca.",
    forms: [
      { ...listed("tuppu", "francese"), page: 9 },
    ],
  },
  {
    id: "vagliu",
    lemma: "vàgliu",
    category: "nome",
    italian: "cortile",
    definition: "Lo spazio aperto su cui si affacciano una o più abitazioni.",
    forms: [
      {"spelling": "vàgliu", "area": "lametino", "source": "termini", "locator": "Sezione francese, voce «vàgliu»", "kind": "Repertorio", "page": 9},
      {"spelling": "vagliu", "area": "sambiase", "source": "vagli", "locator": "Confronto finale · «int'o vagliu» per chi si trova nel cortile", "kind": "Testo", "readingId": "portoni-ferrucci", "detail": "Grafia senza accento"},
      {"spelling": "vàgliu", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 9 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"},
    ],
  },
  {
    id: "vriastu",
    lemma: "vrìastu",
    category: "nome",
    italian: "mattone crudo",
    definition: "Si mescolano argilla e paglia e si lascia asciugare il mattone al sole. Nella memoria di Sambiase la parola designa anche l’impasto.",
    forms: [
      { ...listed("vrìastu", "francese"), page: 9 },
      { spelling: "vriesto", area: "lametino", source: "edilizia", locator: "Il mattone sformato e stagionato", kind: "Testo", readingId: "mattoni-aia", detail: "Altra grafia" },
      { spelling: "vriesti", area: "lametino", source: "edilizia", locator: "Distacco dei mattoni dal suolo", kind: "Testo", readingId: "mattoni-aia", detail: "Plurale" },
    ],
  },
  {
    id: "vucciari",
    lemma: "vuccìari",
    category: "nome",
    italian: "macellaio",
    definition: "Chi taglia e vende la carne in bottega.",
    forms: [
      { ...listed("vuccìari", "francese"), page: 9 },
    ],
  },
  {
    id: "vucciria",
    lemma: "vuccirìa",
    category: "nome",
    italian: "macelleria",
    definition: "La bottega dove si acquistano i tagli di carne.",
    forms: [
      { spelling: "vucciria", area: "sambiase", source: "scene", locator: "Filosofia, p. 3, incipit «U cani d'a»", page: 3, kind: "Testo", readingId: "cane-macelleria" },
      { ...listed("vuccirìa", "francese"), page: 9 },
    ],
  },
  {
    id: "cruaccu",
    lemma: "crùaccu",
    category: "nome",
    italian: "uncino",
    definition: "Un gancio che può essere ricavato anche dalla punta ricurva di un bastone.",
    forms: [
      { ...listed("crùaccu", "germanica"), page: 9 },
    ],
  },
  {
    id: "fhauda",
    lemma: "fhàuda",
    category: "nome",
    italian: "lembo dell’abito",
    definition: "Una parte del vestito che forma una piega o ricade sul bordo.",
    forms: [
      { ...listed("fhàuda", "germanica"), page: 9 },
    ],
  },
  {
    id: "ganga",
    lemma: "ganga",
    category: "nome",
    italian: "guancia",
    definition: "La parte del viso fra la bocca e l’orecchio.",
    forms: [
      { ...listed("ganga", "germanica"), page: 9 },
      { spelling: "ganga", area: "sambiase", source: "scene", locator: "Filosofia, p. 3, detto 8 contando dall’alto", page: 3, kind: "Testo", readingId: "gamba-guancia" },
    ],
  },
  {
    id: "turra",
    lemma: "turra",
    category: "nome",
    italian: "casetta",
    definition: "Un’unica stanza, con pareti di mattoni di terra asciugati al sole.",
    forms: [
      work("turra", "sambiase", "ieri", "Abitazioni, pavimenti e muri", "casa-sambiase"),
    ],
  },
  {
    id: "vriastu-impasto",
    lemma: "vrìastu",
    category: "nome",
    italian: "impasto per mattoni",
    definition: "Terra bagnata, argilla e paglia si lavoravano insieme prima di dare forma ai mattoni.",
    forms: [
      work("vriastu", "sambiase", "ieri", "Abitazioni, preparazione dei mattoni", "casa-sambiase", "Grafia senza accento"),
    ],
  },
  {
    id: "littera",
    lemma: "littera",
    category: "nome",
    italian: "letto di famiglia",
    definition: "Il letto della stanza comune era tanto alto che per salirci occorreva una sedia.",
    forms: [
      work("littera", "sambiase", "ieri", "Camera da letto", "casa-sambiase"),
    ],
  },
  {
    id: "allu-capizzu",
    lemma: "allu capizzu",
    category: "locuzione",
    italian: "a capo del letto",
    definition: "Il posto dalla parte dei cuscini, riservato nel racconto ai genitori e alle figlie.",
    forms: [
      work("allu capizzu", "sambiase", "ieri", "Camera da letto, disposizione della famiglia", "casa-sambiase"),
    ],
  },
  {
    id: "alli-pidizzi",
    lemma: "alli pidizzi",
    category: "locuzione",
    italian: "ai piedi del letto",
    definition: "L’estremità opposta alla testata, dove dormivano i figli maschi.",
    forms: [
      work("alli pidizzi", "sambiase", "ieri", "Camera da letto, disposizione della famiglia", "casa-sambiase"),
    ],
  },
  {
    id: "lissia",
    lemma: "lissìa",
    category: "nome",
    italian: "bucato con la cenere",
    definition: "Si usava la cenere cotta per lavare i panni e si andava al fiume a risciacquarli.",
    forms: [
      work("lissìa", "sambiase", "ieri", "Bucato, Cantagalli e fiume Calabria", "casa-sambiase"),
      { spelling: "lissìa", area: "sambiase", source: "scene", locator: "Filosofia, p. 3, detto 20 contando dall’alto", page: 3, kind: "Testo", readingId: "asino-bucato" },
    ],
  },
  {
    id: "tata",
    lemma: "tata",
    category: "nome",
    italian: "papà",
    definition: "Il nome con cui i figli chiamavano il padre che la sera tornava dai campi.",
    forms: [
      work("tata", "sambiase", "ieri", "Cena, ritorno del padre", "casa-sambiase"),
    ],
  },
  {
    id: "limba",
    lemma: "limba",
    category: "nome",
    italian: "piatto comune",
    definition: "Un grande piatto fondo al centro della tavola. Tutta la famiglia mangiava dallo stesso recipiente.",
    forms: [
      work("limba", "sambiase", "ieri", "Cena in famiglia", "casa-sambiase"),
    ],
  },
  {
    id: "stiavuccu",
    lemma: "stiavuccu",
    category: "nome",
    italian: "fagotto del pranzo",
    definition: "Il bracciante avvolgeva pane, olive e sarde in una tovaglietta e la legava allo zappone.",
    forms: [
      work("stiavuccu", "sambiase", "ieri", "Braccianti in attesa di lavoro", "campi-sambiase"),
    ],
  },
  {
    id: "gregni",
    lemma: "gregni",
    category: "nome plurale",
    italian: "fasci di lino",
    definition: "Dopo il taglio si legavano insieme gli steli del lino per farli seccare al sole.",
    forms: [
      work("gregni", "sambiase", "ieri", "Lino, taglio ed essiccazione", "campi-sambiase"),
    ],
  },
  {
    id: "cunocchia",
    lemma: "cunocchia",
    category: "nome",
    italian: "conocchia",
    definition: "La rocca che regge le fibre da filare. Il racconto la ricorda insieme al fuso.",
    forms: [
      work("cunocchia", "sambiase", "ieri", "Lino, filatura", "campi-sambiase"),
    ],
  },
  {
    id: "fusu",
    lemma: "fusu",
    category: "nome",
    italian: "fuso",
    definition: "Lo strumento che gira fra le dita per torcere il filo e avvolgerlo durante la filatura.",
    forms: [
      work("fusu", "sambiase", "ieri", "Lino, filatura", "campi-sambiase"),
    ],
  },
  {
    id: "scarma",
    lemma: "scarma",
    category: "nome",
    italian: "caduta delle olive",
    definition: "Le prime olive cadevano a terra fra agosto e settembre e le raccoglitrici passavano da un fondo all’altro.",
    forms: [
      work("scarma", "sambiase", "ieri", "Raccolta delle olive, primo passaggio", "campi-sambiase"),
    ],
  },
  {
    id: "morga",
    lemma: "morga",
    category: "nome",
    italian: "residuo dell’olio",
    definition: "Il residuo della lavorazione delle olive si usava per fare il sapone. La Scala ricorda che i ragazzi lo adoperavano per lubrificare i carretti.",
    forms: [
      work("morga", "sambiase", "ieri", "Olio e sapone", "campi-sambiase"),
      { spelling: "morga", area: "sambiase", source: "carrioli", locator: "Messa a punto prima della gara", kind: "Testo", readingId: "corsa-carruacci" },
    ],
  },
  {
    id: "barchi",
    lemma: "barchi",
    category: "nome plurale",
    italian: "agrumeti",
    definition: "Gli appezzamenti coltivati ad agrumi, in particolare per la vendita delle arance.",
    forms: [
      work("barchi", "sambiase", "ieri", "Agrumi e gelso", "campi-sambiase"),
    ],
  },
  {
    id: "mbastari",
    lemma: "mbastari",
    category: "nome plurale",
    italian: "bastai",
    definition: "Artigiani che preparavano il basto da mettere sul dorso dell’asino per trasportare i carichi.",
    forms: [
      work("mbastari", "sambiase", "ieri", "Asini e bardature", "botteghe-sambiase"),
    ],
  },
  {
    id: "scarparu",
    lemma: "scarparu",
    category: "nome",
    italian: "calzolaio",
    definition: "Nella sua bottega faceva scarpe nuove e riparava quelle consumate.",
    forms: [
      work("scarparu", "sambiase", "ieri", "Mestieri, ciabattino", "botteghe-sambiase"),
      { spelling: "scarparu", area: "sambiase", source: "scene", locator: "Varie, p. 5, voce 2 dall’alto", page: 5, kind: "Testo", readingId: "ritmo-scarparo" },
    ],
  },
  {
    id: "umbrillaru",
    lemma: "umbrillaru",
    category: "nome",
    italian: "ombrellaio",
    definition: "Passava per le strade a riparare ombrelli. Si poteva pagarlo anche con vino, olio o legumi.",
    forms: [
      work("umbrillaru", "sambiase", "ieri", "Mestieri, riparazione degli ombrelli", "botteghe-sambiase"),
    ],
  },
  {
    id: "seggiaru",
    lemma: "seggiaru",
    category: "nome",
    italian: "riparatore di sedie",
    definition: "Girava per il paese e si fermava a casa di chi aveva una sedia da aggiustare.",
    forms: [
      work("seggiaru", "sambiase", "ieri", "Mestieri, riparazioni a domicilio", "botteghe-sambiase"),
    ],
  },
  {
    id: "summastru",
    lemma: "summastru",
    category: "appellativo",
    italian: "signor maestro",
    definition: "Titolo di rispetto per chi dirigeva la bottega. Bastava il titolo, senza aggiungere il nome.",
    forms: [
      work("summastru", "sambiase", "ieri", "Gerarchia fra artigiani", "botteghe-sambiase"),
    ],
  },
  {
    id: "mastru",
    lemma: "mastru",
    category: "appellativo",
    italian: "maestro artigiano",
    definition: "Davanti al nome di battesimo indicava il grado di maestro nella bottega.",
    forms: [
      {"spelling": "mastru", "area": "sambiase", "source": "ieri", "locator": "Gerarchia fra artigiani", "kind": "Testo", "readingId": "botteghe-sambiase"},
      {"spelling": "Mastru", "area": "lametino", "source": "pasquale", "locator": "Prima esclamazione, il digiuno", "kind": "Testo", "readingId": "digiuno"},
      {"spelling": "mastru", "area": "sambiase", "source": "scene", "locator": "Titolo redazionale · Scene di vita, p. 1, detto 1 contando dall’alto", "kind": "Testo", "readingId": "sarto", "page": 1},
      {"spelling": "mastru", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 14 della trascrizione", "kind": "Testo", "readingId": "borelli"},
    ],
  },
  {
    id: "crivaru",
    lemma: "crivaru",
    category: "nome",
    italian: "setacciaio",
    definition: "Fabbricava crivelli per pulire il grano. Trovava la materia prima nelle zone umide della piana di Sant’Eufemia.",
    forms: [
      work("crivaru", "sambiase", "ieri", "Scomparsa del setacciaio", "botteghe-sambiase"),
    ],
  },
  {
    id: "debita",
    lemma: "debita",
    category: "nome",
    italian: "debiti",
    definition: "Somme da restituire, accostate nel proverbio ai peccati da piangere.",
    forms: [
      { spelling: "debita", area: "sambiase", source: "scene", locator: "Filosofia, p. 3, incipit «I debita si»", page: 3, kind: "Testo", readingId: "debiti-peccati" },
    ],
  },
  {
    id: "zappa",
    lemma: "zappa",
    category: "nome",
    italian: "zappa",
    definition: "Attrezzo con una lama fissata a un manico per lavorare la terra.",
    forms: [
      { spelling: "zappa", area: "sambiase", source: "scene", locator: "Tempo, p. 4, incipit «Quandu chjiovi dda»", page: 4, kind: "Testo", readingId: "pioggia-montagna" },
    ],
  },
  {
    id: "cuarnu",
    lemma: "cuarnu",
    category: "nome",
    italian: "corno",
    definition: "Ciascuna delle due sporgenze dure sulla testa del bue.",
    forms: [
      { spelling: "cuarnu", area: "sambiase", source: "scene", locator: "Tempo, p. 4, incipit «U friddu i»", page: 4, kind: "Testo", readingId: "freddo-corno" },
    ],
  },
  {
    id: "luni",
    lemma: "luni",
    category: "nome",
    italian: "lunedì",
    definition: "Il primo giorno della settimana, qui accostato al martedì.",
    forms: [
      { spelling: "luni", area: "sambiase", source: "scene", locator: "Tempo, p. 4, incipit «Di luni e»", page: 4, kind: "Testo", readingId: "lunedi-martedi" },
    ],
  },
  {
    id: "vastunati",
    lemma: "vastunati",
    category: "nome",
    italian: "bastonate",
    definition: "Colpi di bastone che nel detto si sommano a un torto già subito.",
    forms: [
      { spelling: "vastunati", area: "sambiase", source: "scene", locator: "Varie, p. 5, incipit «Supra corna vastunati.»", page: 5, kind: "Testo", readingId: "corna-bastonate" },
    ],
  },
  {
    id: "livantinu",
    lemma: "livantinu",
    category: "nome",
    italian: "vento di levante",
    definition: "Il vento da est che nel detto si annuncia con un cielo a pecorelle.",
    forms: [
      { spelling: "livantinu", area: "sambiase", source: "scene", locator: "Varie, p. 5, incipit «Ariu picurinu o»", page: 5, kind: "Testo", readingId: "cielo-levante" },
    ],
  },
  {
    "id": "vozza-gozzo",
    "lemma": "vozza",
    "category": "nome",
    "italian": "gozzo",
    "definition": "La sacca in cui la gallina raccoglie il cibo. Qui la parola non indica la brocca.",
    "forms": [
      {
        "spelling": "vozza",
        "area": "sambiase",
        "source": "scene",
        "locator": "Scene di vita, p. 1, detto 3 contando dall’alto",
        "kind": "Testo",
        "readingId": "gallina-cammina",
        "page": 1
      }
    ]
  },
  {
    "id": "acqua",
    "lemma": "acqua",
    "category": "nome",
    "italian": "acqua",
    "definition": "Il liquido che muove il mulino. Nei detti sulle stagioni indica anche la pioggia.",
    "forms": [
      {"spelling": "acqua", "area": "lametino", "source": "sesto", "locator": "Titolo redazionale · egoismo, primo proverbio", "kind": "Testo", "readingId": "acqua-mulino"},
      {"spelling": "Acqua", "area": "sambiase", "source": "scene", "locator": "Titolo redazionale · Scene di vita, p. 1, detto 26 contando dall’alto", "kind": "Testo", "readingId": "acqua-passata", "page": 1},
      {"spelling": "Acqua", "area": "sambiase", "source": "scene", "locator": "Titolo redazionale · Scene di vita, p. 1, detto 45 contando dall’alto", "kind": "Testo", "readingId": "ospitalita", "page": 1},
      {"spelling": "Acqua", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, detto 18 contando dall’alto", "kind": "Testo", "readingId": "vino-pompiere", "page": 1},
      {"spelling": "acqua", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, detto 5 contando dall’alto", "kind": "Testo", "readingId": "giugno-pane", "page": 4},
      {"spelling": "acqua", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, detto 17 contando dall’alto", "kind": "Testo", "readingId": "agosto-mosto", "page": 4},
      {"spelling": "acqua", "area": "lametino", "source": "einaudi", "locator": "Scuola e territorio, diapositiva 9, formula 1 nella trascrizione", "kind": "Testo", "readingId": "sole-finestrelle"},
      {"spelling": "acqua", "area": "sambiase", "source": "scene", "locator": "Varie, p. 5, voce 19 dall’alto", "kind": "Testo", "readingId": "amore-paniere", "page": 5},
      {"spelling": "acqua", "area": "sambiase", "source": "scene", "locator": "Varie, p. 5, incipit «Ariu picurinu o»", "kind": "Testo", "readingId": "cielo-levante", "page": 5},
      {"spelling": "acqua", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 12 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "acqua", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 3 della trascrizione", "kind": "Testo", "readingId": "ligea"},
      {"spelling": "acqua", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 24 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "acqua", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 23 della trascrizione", "kind": "Testo", "readingId": "vendemmia"},
    ]
  },
  {
    "id": "cani",
    "lemma": "cani",
    "category": "nome",
    "italian": "cane, cani",
    "definition": "Il cane domestico. La stessa forma compare al singolare e al plurale.",
    "forms": [
      {"spelling": "cani", "area": "sambiase", "source": "scene", "locator": "Titolo redazionale · Scene di vita, p. 1, detto 45 contando dall’alto", "kind": "Testo", "readingId": "ospitalita", "page": 1},
      {"spelling": "cani", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, detto 39 contando dall’alto", "kind": "Testo", "readingId": "cane-stracci", "page": 1},
      {"spelling": "cani", "area": "sambiase", "source": "scene", "locator": "Consigli, p. 2, detto 51 contando dall’alto", "kind": "Testo", "readingId": "barba-coda", "page": 2},
      {"spelling": "Cani", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, detto 7 contando dall’alto", "kind": "Testo", "readingId": "porta-aperta", "page": 1},
      {"spelling": "cani", "area": "sambiase", "source": "scene", "locator": "Filosofia, p. 3, incipit «U cani d'a»", "kind": "Testo", "readingId": "cane-macelleria", "page": 3},
      {"spelling": "cani", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 63 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "cani", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 26 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"},
      {"spelling":"cani","source":"scene","area":"sambiase","page":2,"locator":"Consigli, p. 2, detto 46 contando dall’alto","kind":"Testo","readingId":"cane-padrone"},
      {"spelling":"cani","area":"sambiase","source":"scene","locator":"Salute, p. 6, detto 11 contando dall’alto","page":6,"kind":"Testo","readingId":"morso-pelo"},
    ]
  },
  {
    "id": "amicu",
    "lemma": "amicu",
    "category": "nome",
    "italian": "amico",
    "definition": "La persona a cui si è legati da un rapporto di amicizia.",
    "forms": [
      {"spelling": "amici", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, detto 19 contando dall’alto", "kind": "Testo", "readingId": "amici-prova", "page": 1},
      {"spelling": "amicu", "area": "sambiase", "source": "scene", "locator": "Amicizia, p. 4, detto 7 contando dall’alto", "kind": "Testo", "readingId": "amico-canto", "page": 4},
      {"spelling": "amicu", "area": "sambiase", "source": "scene", "locator": "Amicizia, p. 4, detto 5 contando dall’alto", "kind": "Testo", "readingId": "amico-difetto", "page": 4},
      {"spelling": "amicu", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · Sambiase.com, poesia della foto di classe · U tiampu passa e puru a vanità", "kind": "Testo", "readingId": "ritrattu"},
      {"spelling": "amici", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 7 della trascrizione", "kind": "Testo", "readingId": "vita-passata"},
      {"spelling": "amicu", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 26 della trascrizione", "kind": "Testo", "readingId": "vita-passata"},
      {"spelling": "amici", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 20 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "amicu", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 71 · riga 43 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 71},
      {"spelling":"Amici","source":"scene","area":"sambiase","page":4,"locator":"Amicizia, p. 4, detto 4 contando dall’alto","kind":"Testo","readingId":"amici-fedeli"},
      {"spelling":"amicu","source":"scene","area":"sambiase","page":4,"locator":"Amicizia, p. 4, detto 9 contando dall’alto","kind":"Testo","readingId":"amico-bisogno"},
      {"spelling":"Amicu","source":"scene","area":"sambiase","page":4,"locator":"Amicizia, p. 4, detto 10 contando dall’alto","kind":"Testo","readingId":"amicizia-distanza"},
      {"spelling":"amici","source":"polAmici","area":"lametino","locator":"Primo capoverso, seconda massima","kind":"Testo","readingId":"amici-maiale"},
      {"spelling":"amici","area":"sambiase","source":"scene","locator":"Amicizia, p. 4, detto 11 contando dall’alto","page":4,"kind":"Testo","readingId":"porta-chiusa-maiale"},
    ]
  },
  {
    "id": "casa",
    "lemma": "casa",
    "category": "nome",
    "italian": "casa",
    "definition": "Il luogo in cui si abita e si ricevono le persone care.",
    "forms": [
      {"spelling": "ccasa", "area": "lametino", "source": "sesto", "locator": "Titolo redazionale · ospitalità, secondo proverbio", "kind": "Testo", "readingId": "tozzi"},
      {"spelling": "casa", "area": "sambiase", "source": "scene", "locator": "Amicizia, p. 4, detto 15 contando dall’alto", "kind": "Testo", "readingId": "visita-affetto", "page": 4},
      {"spelling": "Casa", "area": "sambiase", "source": "scene", "locator": "Varie, p. 5, voce 50 dall’alto", "kind": "Testo", "readingId": "casa-stretta", "page": 5},
      {"spelling": "casi", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 21 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "casi", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 27 della trascrizione", "kind": "Testo", "readingId": "juachi"},
      {"spelling": "casi", "area": "sambiase", "source": "agatone", "locator": "Misteru · riga 3 della trascrizione", "kind": "Testo", "readingId": "misteru"},
      {"spelling": "casa", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 29 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "casa", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 68 · riga 55 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 68},
      {"spelling": "casa", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 34 della trascrizione", "kind": "Testo", "readingId": "vendemmia"},
      {"spelling": "casi", "area": "lametino", "source": "davoli", "locator": "U patruni ‘i Sambiasi · riga 13 della trascrizione", "kind": "Testo", "readingId": "patrono-davoli"},
      {"spelling": "casa", "area": "lametino", "source": "bella", "locator": "M’arricuardu a fhesta da Bella · riga 17 della trascrizione", "kind": "Testo", "readingId": "festa-bella"},
      {"spelling": "casa", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 18 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"},
      {"spelling": "casa", "area": "sambiase", "source": "bore", "locator": "Quandu vinia Natali · riga 14 della trascrizione", "kind": "Testo", "readingId": "natale-borelli"},
      {"spelling":"casa","area":"nicastro","source":"lumini1890","page":125,"locator":"Canto X, p. 107, v. 5","kind":"Testo","readingId":"lumini-x"},
    ]
  },
  {
    "id": "gattu",
    "lemma": "gattu",
    "category": "nome",
    "italian": "gatto",
    "definition": "Il felino domestico la cui assenza lascia via libera ai topi.",
    "forms": [
      {
        "spelling": "gattu",
        "area": "nicastro",
        "source": "proverbi",
        "locator": "Cumu dicia Mammama!, p. 14, proverbio 10 dall’alto · fotografia nella recensione",
        "kind": "Testo",
        "readingId": "gatto-topi"
      }
    ]
  },
  {
    "id": "muntagna",
    "lemma": "muntagna",
    "category": "nome",
    "italian": "montagna",
    "definition": "Il rilievo da cui, nel proverbio, si vede arrivare la pioggia.",
    "forms": [
      {"spelling": "muntagna", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, incipit «Quandu chjiovi dda»", "kind": "Testo", "readingId": "pioggia-montagna", "page": 4},
      {"spelling": "muntagna", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 31 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"},
      {"spelling": "muntagni", "area": "sambiase", "source": "agatone", "locator": "Misteru · riga 14 della trascrizione", "kind": "Testo", "readingId": "misteru"},
    ]
  },
  {
    "id": "via",
    "lemma": "via",
    "category": "nome",
    "italian": "via",
    "definition": "La strada lungo cui il poeta torna a osservare le case di Sambiase.",
    "forms": [
      {"spelling": "via", "area": "sambiase", "source": "agatone", "locator": "Sambiase.com · Antonio Agatone, prima poesia · I vii e lli casi ancora i Sambiasii", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "via", "area": "lametino", "source": "bella", "locator": "M’arricuardu a fhesta da Bella · riga 23 della trascrizione", "kind": "Testo", "readingId": "festa-bella"},
      {"spelling": "via", "area": "nicastro", "source": "festa", "locator": "Una preghiera sulle tasse comunali · p. 70 · riga 30 della trascrizione", "kind": "Testo", "readingId": "tasse", "page": 70},
      {"spelling":"via","source":"scene","area":"sambiase","page":4,"locator":"Amicizia, p. 4, detto 10 contando dall’alto","kind":"Testo","readingId":"amicizia-distanza"},
    ]
  },
  {
    "id": "ritrattu-foto",
    "lemma": "ritrattu",
    "category": "nome",
    "italian": "ritratto, fotografia",
    "definition": "La fotografia della classe che riporta alla memoria i compagni di scuola.",
    "forms": [
      {"spelling": "ritrattu", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · Sambiase.com, poesia della foto di classe · U tiampu passa e puru a vanità", "kind": "Testo", "readingId": "ritrattu"},
      {"spelling": "ritratti", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 17 della trascrizione", "kind": "Testo", "readingId": "vita-passata"},
      {"spelling": "ritràttu", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 14 della trascrizione", "kind": "Testo", "readingId": "borelli"},
    ]
  },
  {
    "id": "marti",
    "lemma": "marti",
    "category": "nome",
    "italian": "martedì",
    "definition": "Il giorno della settimana che nel proverbio segue il lunedì.",
    "forms": [
      {
        "spelling": "marti",
        "area": "sambiase",
        "source": "scene",
        "locator": "Tempo, p. 4, incipit «Di luni e»",
        "kind": "Testo",
        "readingId": "lunedi-martedi",
        "page": 4
      }
    ]
  },
  {
    "id": "pippa",
    "lemma": "pippa",
    "category": "nome",
    "italian": "pipa",
    "definition": "L’oggetto che il protagonista della rima natalizia prende per fumare.",
    "forms": [
      {
        "spelling": "pippa",
        "area": "sambiase",
        "source": "scene",
        "locator": "Tempo, p. 4, incipit «Veni Natali e»",
        "kind": "Testo",
        "readingId": "natale-pipa",
        "page": 4
      }
    ]
  },
  {
    "id": "paci",
    "lemma": "paci",
    "category": "nome",
    "italian": "pace",
    "definition": "La serenità che si augura insieme alla salute e al denaro.",
    "forms": [
      {"spelling": "Paci", "area": "sambiase", "source": "scene", "locator": "Varie, p. 5, incipit «Paci e beni»", "kind": "Testo", "readingId": "pace-salute", "page": 5},
      {"spelling": "paci", "area": "lametino", "source": "davoli", "locator": "U patruni ‘i Sambiasi · riga 13 della trascrizione", "kind": "Testo", "readingId": "patrono-davoli"},
      {"spelling": "paci", "area": "lametino", "source": "vij", "locator": "A Vijilia i Natali · riga 29 della trascrizione", "kind": "Testo", "readingId": "vigilia"},
    ]
  },
  {
    "id": "suaru",
    "lemma": "Suaru",
    "category": "nome",
    "italian": "sorelle",
    "definition": "Nel detto sui rapporti di famiglia sono nominate insieme ai fratelli.",
    "forms": [
      {"spelling": "Suaru", "area": "sambiase", "source": "scene", "locator": "Scene di vita, p. 1, incipit «Suaru e frati»", "kind": "Testo", "readingId": "sorelle-fratelli", "page": 1},
      {"spelling": "suaru", "area": "lametino", "source": "mamma", "locator": "Mammà · riga 31 della trascrizione", "kind": "Testo", "readingId": "mamma-muraca"},
    ]
  },
  {
    "id": "sangu",
    "lemma": "sangu",
    "category": "nome",
    "italian": "sangue",
    "definition": "Il sangue che ricopre il cane della macelleria senza saziarlo.",
    "forms": [
      {
        "spelling": "sangu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, incipit «U cani d'a»",
        "kind": "Testo",
        "readingId": "cane-macelleria",
        "page": 3
      }
    ]
  },
  {
    "id": "chjirica",
    "lemma": "chjirica",
    "category": "nome",
    "italian": "tonsura",
    "definition": "La rasatura sul capo che nel proverbio distingue il prete.",
    "forms": [
      {
        "spelling": "chjirica",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, incipit «Abitu un fa»",
        "kind": "Testo",
        "readingId": "abito-chierica",
        "page": 3
      }
    ]
  },
  {
    "id": "muglierima",
    "lemma": "muglierima",
    "category": "nome",
    "italian": "mia moglie",
    "definition": "La moglie di chi parla, chiamata a confermare il suo racconto.",
    "forms": [
      {
        "spelling": "muglierima",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, incipit «Si un cridi»",
        "kind": "Testo",
        "readingId": "testimone-moglie",
        "page": 3
      }
    ]
  },
  {
    "id": "corna",
    "lemma": "corna",
    "category": "nome",
    "italian": "corna",
    "definition": "Nella battuta sulle bastonate indicano il tradimento subito.",
    "forms": [
      {
        "spelling": "corna",
        "area": "sambiase",
        "source": "scene",
        "locator": "Varie, p. 5, incipit «Supra corna vastunati.»",
        "kind": "Testo",
        "readingId": "corna-bastonate",
        "page": 5
      }
    ]
  },
  {
    "id": "mura",
    "lemma": "mura",
    "category": "nome",
    "italian": "muri",
    "definition": "Le pareti del cimitero su cui il poeta riconosce i volti dei defunti.",
    "forms": [
      {
        "spelling": "mura",
        "area": "sambiase",
        "source": "ippolito",
        "locator": "‘A vita è ‘na passata · Sambiase.com, poesia di apertura · ‘A vita è ‘na passata",
        "kind": "Testo",
        "readingId": "vita-passata"
      }
    ]
  },
  {
    "id": "vita",
    "lemma": "vita",
    "category": "nome",
    "italian": "vita",
    "definition": "Il corso dell’esistenza, con ciò che porta giorno per giorno.",
    "forms": [
      {"spelling": "vita", "area": "sambiase", "source": "scene", "locator": "Consigli, p. 2, detto 9 contando dall’alto", "kind": "Testo", "readingId": "vita-come-viene", "page": 2},
      {"spelling": "vita", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 36 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "vita", "area": "sambiase", "source": "agatone", "locator": "Misteru · riga 20 della trascrizione", "kind": "Testo", "readingId": "misteru"},
      {"spelling": "vita", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 2 della trascrizione", "kind": "Testo", "readingId": "vita-passata"},
      {"spelling": "vita", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 33 della trascrizione", "kind": "Testo", "readingId": "ritrattu"},
      {"spelling": "vita", "area": "lametino", "source": "mamma", "locator": "Mammà · riga 9 della trascrizione", "kind": "Testo", "readingId": "mamma-muraca"},
      {"spelling": "vita", "area": "nicastro", "source": "festa", "locator": "Una preghiera per le vigne · p. 65 · riga 12 della trascrizione", "kind": "Testo", "readingId": "vigne-nicastro", "page": 65},
    ]
  },
  {
    "id": "misi",
    "lemma": "misi",
    "category": "nome",
    "italian": "mese",
    "definition": "Nella poesia sul patrono di Sambiase indica il mese di giugno.",
    "forms": [
      {
        "spelling": "misi",
        "area": "lametino",
        "source": "davoli",
        "locator": "U patruni ‘i Sambiasi, dalla prima all’ultima strofa",
        "kind": "Testo",
        "readingId": "patrono-davoli"
      }
    ]
  },
  {
    "id": "campana",
    "lemma": "campana",
    "category": "nome",
    "italian": "campana",
    "definition": "Lo strumento che scandisce l’attesa nella sera della vigilia.",
    "forms": [
      {
        "spelling": "campana",
        "area": "lametino",
        "source": "vij",
        "locator": "Firma in calce alla poesia · numerazione dal primo verso dopo il titolo",
        "kind": "Testo",
        "readingId": "vigilia"
      }
    ]
  },
  {
    "id": "fissa",
    "lemma": "fissa",
    "category": "nome",
    "italian": "sciocco",
    "definition": "Epiteto scherzoso o offensivo per chi viene preso per uno stupido.",
    "forms": [
      {
        "spelling": "fissa",
        "area": "sambiase",
        "source": "scene",
        "locator": "Varie, p. 5, incipit «E' miagliu fissa»",
        "kind": "Testo",
        "readingId": "sciocco-sindaco",
        "page": 5
      },
      {"spelling":"fissa","source":"scene","area":"sambiase","page":3,"locator":"Filosofia, p. 3, detto 42 contando dall’alto","kind":"Testo","readingId":"sciocco-mille"},
    ]
  },
  {
    "id": "scurina",
    "lemma": "scurìna",
    "category": "verbo",
    "italian": "taglia i germogli",
    "definition": "Imperativo rivolto a chi si manda a spuntare le piante di cetriolo.",
    "forms": [
      {
        "spelling": "scurìna",
        "area": "lametino",
        "source": "congedi",
        "locator": "Primo capoverso, cetrioli",
        "kind": "Testo",
        "readingId": "cetrioli"
      }
    ]
  },
  {
    "id": "joca",
    "lemma": "jòca",
    "category": "verbo",
    "italian": "gioca",
    "definition": "Invito a tornare al gioco infantile delle piastrelle.",
    "forms": [
      {"spelling": "jòca", "area": "lametino", "source": "congedi", "locator": "Secondo capoverso, gioco delle piastrelle", "kind": "Testo", "readingId": "piastrelle"},
      {"spelling": "joca", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 15 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "jòca", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 19 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"},
    ]
  },
  {
    "id": "nchjacca",
    "lemma": "nchjàcca",
    "category": "verbo",
    "italian": "cattura",
    "definition": "Nel congedo scherzoso si invita qualcuno ad andare a prendere lucertole.",
    "forms": [
      {
        "spelling": "nchjàcca",
        "area": "lametino",
        "source": "congedi",
        "locator": "Terzo capoverso, lucertole",
        "kind": "Testo",
        "readingId": "lucertole"
      }
    ]
  },
  {
    "id": "tira",
    "lemma": "Tira",
    "category": "verbo",
    "italian": "tira",
    "definition": "Ordine dato a Pasquale mentre Maria spinge dalla parte opposta.",
    "forms": [
      {
        "spelling": "Tira",
        "area": "lametino",
        "source": "pasquale",
        "locator": "Seconda esclamazione, trasporto di un peso",
        "kind": "Testo",
        "readingId": "tira-spingi"
      }
    ]
  },
  {
    "id": "ncinu",
    "lemma": "ncinu",
    "category": "nome",
    "italian": "uncino",
    "definition": "Il gancio di cui la battuta nomina il manico.",
    "forms": [
      {
        "spelling": "ncinu",
        "area": "lametino",
        "source": "trii",
        "locator": "Il trio e il manico dell’uncino",
        "kind": "Testo",
        "readingId": "trio-guai"
      }
    ]
  },
  {
    "id": "malatu",
    "lemma": "malatu",
    "category": "nome",
    "italian": "malato",
    "definition": "La persona che attende le decisioni del medico.",
    "forms": [
      {"spelling": "malatu", "area": "nicastro", "source": "proverbi", "locator": "Detto di apertura riportato nella recensione, titolo redazionale", "kind": "Testo", "readingId": "medico"},
      {"spelling": "malatu", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 26 della trascrizione", "kind": "Testo", "readingId": "ritrattu"},
    ]
  },
  {
    "id": "sparti",
    "lemma": "sparti",
    "category": "verbo",
    "italian": "dividi",
    "definition": "Invito a distribuire le parti in modo equo.",
    "forms": [
      {
        "spelling": "sparti",
        "area": "sambiase",
        "source": "scene",
        "locator": "Consigli, p. 2, detto 7 contando dall’alto",
        "kind": "Testo",
        "readingId": "spartitore",
        "page": 2
      }
    ]
  },
  {
    "id": "ama",
    "lemma": "Ama",
    "category": "verbo",
    "italian": "ama",
    "definition": "Invito a ricambiare l’affetto di chi ci vuole bene.",
    "forms": [
      {
        "spelling": "Ama",
        "area": "sambiase",
        "source": "scene",
        "locator": "Consigli, p. 2, detto 44 contando dall’alto",
        "kind": "Testo",
        "readingId": "ricambiare",
        "page": 2
      }
    ]
  },
  {
    "id": "comitu",
    "lemma": "comitu",
    "category": "nome",
    "italian": "comodità",
    "definition": "La possibilità di rendersi la vita più facile, lasciata inutilizzata nel detto.",
    "forms": [
      {
        "spelling": "comitu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Scene di vita, p. 1, detto 8 contando dall’alto",
        "kind": "Testo",
        "readingId": "comodita-confessore",
        "page": 1
      }
    ]
  },
  {
    "id": "pasta",
    "lemma": "pasta",
    "category": "nome",
    "italian": "impasto",
    "definition": "La massa di farina e acqua che si lavora il venerdì.",
    "forms": [
      {
        "spelling": "pasta",
        "area": "sambiase",
        "source": "scene",
        "locator": "Scene di vita, p. 1, detto 25 contando dall’alto",
        "kind": "Testo",
        "readingId": "pasta-venerdi",
        "page": 1
      }
    ]
  },
  {
    "id": "ncatturari",
    "lemma": "ncatturari",
    "category": "verbo",
    "italian": "imprigionare",
    "definition": "Nel detto chi è libero farebbe bene a evitare di farsi prendere.",
    "forms": [
      {
        "spelling": "ncatturari",
        "area": "sambiase",
        "source": "scene",
        "locator": "Consigli, p. 2, detto 2 contando dall’alto",
        "kind": "Testo",
        "readingId": "liberta-vincoli",
        "page": 2
      }
    ]
  },
  {
    "id": "parti",
    "lemma": "parti",
    "category": "nome",
    "italian": "parte, quota",
    "definition": "La porzione di beni contrapposta al possesso di un mestiere.",
    "forms": [
      {
        "spelling": "parti",
        "area": "sambiase",
        "source": "scene",
        "locator": "Consigli, p. 2, detto 29 contando dall’alto",
        "kind": "Testo",
        "readingId": "arte-parte",
        "page": 2
      }
    ]
  },
  {
    "id": "abbastanza",
    "lemma": "abbastanza",
    "category": "avverbio",
    "italian": "a sufficienza",
    "definition": "Nel detto sul sapere indica una misura che non si raggiunge mai.",
    "forms": [
      {
        "spelling": "abbastanza",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 1 contando dall’alto",
        "kind": "Testo",
        "readingId": "sapere-abbastanza",
        "page": 3
      }
    ]
  },
  {
    "id": "vizzu",
    "lemma": "Vizzu",
    "category": "nome",
    "italian": "vizio",
    "definition": "Abitudine radicata che si conserva fino alla morte.",
    "forms": [
      {
        "spelling": "Vizzu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 2 contando dall’alto",
        "kind": "Testo",
        "readingId": "vizio-natura",
        "page": 3
      }
    ]
  },
  {
    "id": "vviantu",
    "lemma": "vvìantu",
    "category": "nome",
    "italian": "vento",
    "definition": "Nella battuta volgare rappresenta l’inconsistenza delle troppe parole.",
    "forms": [
      {"spelling": "vvìantu", "area": "sambiase", "source": "scene", "locator": "Filosofia, p. 3, detto 4 contando dall’alto", "kind": "Testo", "readingId": "parole-vento", "page": 3},
      {"spelling": "viantu", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 1 della trascrizione", "kind": "Testo", "readingId": "ligea"},
      {"spelling": "vvìantu", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 43 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "viantu", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 19 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"},
    ]
  },
  {
    "id": "gamba",
    "lemma": "gamba",
    "category": "nome",
    "italian": "gamba",
    "definition": "La parte del corpo che permette di camminare, qui immagine del lavoro.",
    "forms": [
      {
        "spelling": "gamba",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 8 contando dall’alto",
        "kind": "Testo",
        "readingId": "gamba-guancia",
        "page": 3
      }
    ]
  },
  {
    "id": "cillaru",
    "lemma": "cillaru",
    "category": "nome",
    "italian": "cantina",
    "definition": "Il luogo in cui si conserva il vino ricavato dalla vigna.",
    "forms": [
      {
        "spelling": "cillaru",
        "area": "sambiase",
        "source": "scene",
        "locator": "Tempo, p. 4, detto 29 contando dall’alto",
        "kind": "Testo",
        "readingId": "luna-gennaio",
        "page": 4
      }
    ]
  },
  {
    "id": "pagaturi",
    "lemma": "pagaturi",
    "category": "nome",
    "italian": "pagatore",
    "definition": "Chi salda i debiti e per questo ottiene credito.",
    "forms": [
      {
        "spelling": "pagaturi",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 14 contando dall’alto",
        "kind": "Testo",
        "readingId": "buon-pagatore",
        "page": 3
      }
    ]
  },
  {
    "id": "piaci",
    "lemma": "piaci",
    "category": "verbo",
    "italian": "piace",
    "definition": "Esprime il gusto personale da cui dipende il giudizio sulla bellezza.",
    "forms": [
      {
        "spelling": "piaci",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 19 contando dall’alto",
        "kind": "Testo",
        "readingId": "bello-piace",
        "page": 3
      }
    ]
  },
  {
    "id": "vistiri",
    "lemma": "vistiri",
    "category": "verbo",
    "italian": "vestirsi",
    "definition": "Scegliere come abbigliarsi, qui secondo il gusto degli altri.",
    "forms": [
      {
        "spelling": "vistiri",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 21 contando dall’alto",
        "kind": "Testo",
        "readingId": "tavola-vestito",
        "page": 3
      },
      {"spelling":"véstari","area":"sambiase","source":"davoliAbito","locator":"Poesia sulla pacchiana, v. 1","kind":"Testo","readingId":"davoli-vestizione"},
    ]
  },
  {
    "id": "cumpidenza",
    "lemma": "cumpidenza",
    "category": "nome",
    "italian": "confidenza",
    "definition": "La familiarità che, se eccessiva, rischia di far perdere le buone maniere.",
    "forms": [
      {
        "spelling": "cumpidenza",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 23 contando dall’alto",
        "kind": "Testo",
        "readingId": "confidenza-educazione",
        "page": 3
      }
    ]
  },
  {
    "id": "sucu",
    "lemma": "sucu",
    "category": "nome",
    "italian": "succo",
    "definition": "Il liquido che sarebbe vano cercare di estrarre da una pietra.",
    "forms": [
      {
        "spelling": "sucu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 24 contando dall’alto",
        "kind": "Testo",
        "readingId": "succo-pietra",
        "page": 3
      }
    ]
  },
  {
    "id": "salatu",
    "lemma": "salatu",
    "category": "nome",
    "italian": "cibo sotto sale",
    "definition": "La provvista conservata sotto sale che la gatta non riesce a raggiungere.",
    "forms": [
      {
        "spelling": "salatu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 35 contando dall’alto",
        "kind": "Testo",
        "readingId": "gatta-salato",
        "page": 3
      }
    ]
  },
  {
    "id": "ammucciatu",
    "lemma": "ammucciatu",
    "category": "aggettivo",
    "italian": "nascosto",
    "definition": "Si dice di una colpa tenuta segreta.",
    "forms": [
      {
        "spelling": "ammucciatu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 52 contando dall’alto",
        "kind": "Testo",
        "readingId": "peccato-nascosto",
        "page": 3
      }
    ]
  },
  {
    "id": "amicizza",
    "lemma": "amicizza",
    "category": "nome",
    "italian": "amicizia",
    "definition": "Legame che il proverbio invita a coltivare con gesti reciproci.",
    "forms": [
      {
        "spelling": "amicizza",
        "area": "sambiase",
        "source": "scene",
        "locator": "Amicizia, p. 4, detto 1 contando dall’alto",
        "kind": "Testo",
        "readingId": "mani-amicizia",
        "page": 4
      },
      {"spelling":"amicizzia","source":"scene","area":"sambiase","page":4,"locator":"Amicizia, p. 4, detto 8 contando dall’alto","kind":"Testo","readingId":"comprare-giustizia"},
    ]
  },
  {
    "id": "sali",
    "lemma": "sali",
    "category": "nome",
    "italian": "sale",
    "definition": "Nel proverbio il sale consumato insieme misura il tempo della conoscenza.",
    "forms": [
      {
        "spelling": "sali",
        "area": "sambiase",
        "source": "scene",
        "locator": "Amicizia, p. 4, detto 3 contando dall’alto",
        "kind": "Testo",
        "readingId": "quintale-sale",
        "page": 4
      }
    ]
  },
  {
    "id": "candilora",
    "lemma": "candilora",
    "category": "nome",
    "italian": "Candelora",
    "definition": "Festa di febbraio a cui il detto lega il conto dei giorni d’inverno.",
    "forms": [
      {
        "spelling": "candilora",
        "area": "sambiase",
        "source": "scene",
        "locator": "Tempo, p. 4, detto 25 contando dall’alto",
        "kind": "Testo",
        "readingId": "candelora-inverno",
        "page": 4
      }
    ]
  },
  {
    "id": "santi",
    "lemma": "Santi",
    "category": "nome",
    "italian": "santi",
    "definition": "Nella formula di calendario indica la festa di Ognissanti.",
    "forms": [
      {"spelling": "Santi", "area": "sambiase", "source": "scene", "locator": "Tempo, p. 4, detto 6 contando dall’alto", "kind": "Testo", "readingId": "neve-santi", "page": 4},
      {"spelling": "Santi", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 24 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"},
      {"spelling": "Santi", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 58 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "Santi", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 5 della trascrizione", "kind": "Testo", "readingId": "borelli"},
      {"spelling": "Santi", "area": "nicastro", "source": "festa", "locator": "Una preghiera sulle tasse comunali · p. 69 · riga 24 della trascrizione", "kind": "Testo", "readingId": "tasse", "page": 69},
      {"spelling":"Santi","area":"sambiase","source":"lumini1890","page":125,"locator":"Canto IX, p. 107, v. 20","kind":"Testo","readingId":"lumini-ix"},
    ]
  },
  {
    "id": "maju",
    "lemma": "maju",
    "category": "nome",
    "italian": "maggio",
    "definition": "Il mese primaverile associato al sonno e alla cautela nel cambiare abiti.",
    "forms": [
      {
        "spelling": "Maju",
        "area": "sambiase",
        "source": "scene",
        "locator": "Tempo, p. 4, detto 12 contando dall’alto",
        "kind": "Testo",
        "readingId": "sonno-maggio",
        "page": 4
      },
      {
        "spelling": "maju",
        "area": "sambiase",
        "source": "scene",
        "locator": "Tempo, p. 4, detto 14 contando dall’alto",
        "kind": "Testo",
        "readingId": "saio-maggio",
        "page": 4
      }
    ]
  },
  {
    "id": "jinnaru",
    "lemma": "jinnaru",
    "category": "nome",
    "italian": "gennaio",
    "definition": "Il mese invernale richiamato nei consigli di potatura e nei pronostici agricoli.",
    "forms": [
      {
        "spelling": "jinnaru",
        "area": "sambiase",
        "source": "scene",
        "locator": "Tempo, p. 4, detto 29 contando dall’alto",
        "kind": "Testo",
        "readingId": "luna-gennaio",
        "page": 4
      },
      {
        "spelling": "Jinnaru",
        "area": "sambiase",
        "source": "scene",
        "locator": "Tempo, p. 4, detto 16 contando dall’alto",
        "kind": "Testo",
        "readingId": "gennaio-massaro",
        "page": 4
      }
    ]
  },
  {
    "id": "massaru",
    "lemma": "massaru",
    "category": "nome",
    "italian": "massaro",
    "definition": "Chi conduce la masseria e spera in un gennaio asciutto.",
    "forms": [
      {
        "spelling": "massaru",
        "area": "sambiase",
        "source": "scene",
        "locator": "Tempo, p. 4, detto 16 contando dall’alto",
        "kind": "Testo",
        "readingId": "gennaio-massaro",
        "page": 4
      }
    ]
  },
  {
    "id": "surdu",
    "lemma": "surdu",
    "category": "aggettivo",
    "italian": "sordo",
    "definition": "Chi non sente o, nell’immagine proverbiale, rifiuta di ascoltare.",
    "forms": [
      {
        "spelling": "surdu",
        "area": "nicastro",
        "source": "proverbi",
        "locator": "Cumu dicia Mammama!, p. 14, proverbio 1 dall’alto · fotografia nella recensione",
        "kind": "Testo",
        "readingId": "sordo-cieco"
      }
    ]
  },
  {
    "id": "lustru",
    "lemma": "lustru",
    "category": "nome",
    "italian": "luce",
    "definition": "La luce diffusa dalla lucerna a olio.",
    "forms": [
      {
        "spelling": "lustru",
        "area": "nicastro",
        "source": "proverbi",
        "locator": "Cumu dicia Mammama!, p. 14, proverbio 9 dall’alto · fotografia nella recensione",
        "kind": "Testo",
        "readingId": "lume-uguali"
      }
    ]
  },
  {
    "id": "guai",
    "lemma": "Guai",
    "category": "nome",
    "italian": "guai",
    "definition": "Le disgrazie accumulate a palate nell’immagine del detto.",
    "forms": [
      {"spelling": "Guai", "area": "nicastro", "source": "proverbi", "locator": "Cumu dicia Mammama!, p. 15, proverbio 1 dall’alto · fotografia nella recensione", "kind": "Testo", "readingId": "guai-pala"},
      {"spelling": "guai", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 67 · riga 48 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 67},
      {"spelling": "guai", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 72 · riga 62 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 72},
    ]
  },
  {
    "id": "viviri",
    "lemma": "viviri",
    "category": "verbo",
    "italian": "bere",
    "definition": "Qui indica il bere, accostato al mangiare tra le necessità quotidiane.",
    "forms": [
      {
        "spelling": "viviri",
        "area": "nicastro",
        "source": "proverbi",
        "locator": "Cumu dicia Mammama!, p. 15, proverbio 3 dall’alto · fotografia nella recensione",
        "kind": "Testo",
        "readingId": "mangiare-bere"
      },
      {"spelling":"vivi","area":"sambiase","source":"scene","locator":"Salute, p. 6, detto 8 contando dall’alto","page":6,"kind":"Testo","readingId":"tavola-letto"},
    ]
  },
  {
    "id": "bisugnusu",
    "lemma": "bisugnusu",
    "category": "nome",
    "italian": "bisognoso",
    "definition": "Chi si trova nella necessità di ricevere aiuto.",
    "forms": [
      {
        "spelling": "bisugnusu",
        "area": "nicastro",
        "source": "proverbi",
        "locator": "Cumu dicia Mammama!, p. 15, proverbio 6 dall’alto · fotografia nella recensione",
        "kind": "Testo",
        "readingId": "bisogno-pretese"
      }
    ]
  },
  {
    "id": "tradisci",
    "lemma": "tradisci",
    "category": "verbo",
    "italian": "tradisce",
    "definition": "Viene meno alla fiducia di chi crede alle sue promesse.",
    "forms": [
      {
        "spelling": "tradisci",
        "area": "nicastro",
        "source": "proverbi",
        "locator": "Cumu dicia Mammama!, p. 15, proverbio 8 dall’alto · fotografia nella recensione",
        "kind": "Testo",
        "readingId": "bene-madre"
      }
    ]
  },
  {
    "id": "tundu",
    "lemma": "tundu",
    "category": "aggettivo",
    "italian": "tondo",
    "definition": "Di forma rotonda, in opposizione al quadrato nella stessa frase.",
    "forms": [
      {
        "spelling": "tundu",
        "area": "nicastro",
        "source": "proverbi",
        "locator": "Cumu dicia Mammama!, p. 15, proverbio 10 dall’alto · fotografia nella recensione",
        "kind": "Testo",
        "readingId": "tondo-quadrato"
      }
    ]
  },
  {
    "id": "quatratu",
    "lemma": "quatratu",
    "category": "aggettivo",
    "italian": "quadrato",
    "definition": "La forma che chi nasce tondo non può assumere, secondo il detto.",
    "forms": [
      {
        "spelling": "quatratu",
        "area": "nicastro",
        "source": "proverbi",
        "locator": "Cumu dicia Mammama!, p. 15, proverbio 10 dall’alto · fotografia nella recensione",
        "kind": "Testo",
        "readingId": "tondo-quadrato"
      }
    ]
  },
  {
    "id": "santu",
    "lemma": "santu",
    "category": "nome",
    "italian": "santo",
    "definition": "Figura venerata a cui si dedica una candela o si rivolge una supplica.",
    "forms": [
      {"spelling": "santu", "area": "nicastro", "source": "proverbi", "locator": "Cumu dicia Mammama!, p. 15, proverbio 13 dall’alto · fotografia nella recensione", "kind": "Testo", "readingId": "candela-santi"},
      {"spelling": "santu", "area": "nicastro", "source": "festa", "locator": "Titolo redazionale · Materazzo, pp. 69–70, nota 124, n. 7 del giornale", "kind": "Testo", "readingId": "tasse", "page": 69},
      {"spelling": "santu", "area": "lametino", "source": "mamma", "locator": "Mammà · riga 4 della trascrizione", "kind": "Testo", "readingId": "mamma-muraca"},
      {"spelling": "Santu", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 57 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"},
      {"spelling": "Santu", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 65 · riga 1 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 65},
      {"spelling": "Santu", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 71 · riga 36 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 71},
      {"spelling": "Santu", "area": "nicastro", "source": "festa", "locator": "Un marito in segreto · p. 64 · riga 7 della trascrizione", "kind": "Testo", "readingId": "sposo-nicastro", "page": 64},
      {"spelling": "santu", "area": "nicastro", "source": "festa", "locator": "Una preghiera per le vigne · p. 65 · riga 1 della trascrizione", "kind": "Testo", "readingId": "vigne-nicastro", "page": 65},
    ]
  },
  {
    "id": "ponente",
    "lemma": "Ponente",
    "category": "nome",
    "italian": "ponente",
    "definition": "Il vento che viene da ovest, contrapposto al levante.",
    "forms": [
      {
        "spelling": "Ponente",
        "area": "lametino",
        "source": "einaudi",
        "locator": "Scuola e territorio, diapositiva 8, formula 2 nella trascrizione",
        "kind": "Testo",
        "readingId": "due-venti"
      }
    ]
  },
  {
    "id": "campagna",
    "lemma": "campagna",
    "category": "nome",
    "italian": "campagna",
    "definition": "La terra coltivata da cui si ricava l’abbondanza del raccolto.",
    "forms": [
      {
        "spelling": "campagna",
        "area": "lametino",
        "source": "einaudi",
        "locator": "Scuola e territorio, diapositiva 15, formula 1 nella trascrizione",
        "kind": "Testo",
        "readingId": "ricchezza-campi"
      }
    ]
  },
  {
    "id": "viarnu",
    "lemma": "viarnu",
    "category": "nome",
    "italian": "inverno",
    "definition": "La stagione fredda paragonata all’inferno nella rima.",
    "forms": [
      {
        "spelling": "viarnu",
        "area": "lametino",
        "source": "einaudi",
        "locator": "Scuola e territorio, diapositiva 17, formula 2 nella trascrizione",
        "kind": "Testo",
        "readingId": "inverno-inferno"
      }
    ]
  },
  {
    "id": "guardau",
    "lemma": "guardau",
    "category": "verbo",
    "italian": "si guardò",
    "definition": "Con il pronome indica che qualcuno si tenne al riparo dal pericolo.",
    "forms": [
      {
        "spelling": "guardau",
        "area": "lametino",
        "source": "einaudi",
        "locator": "Scuola e territorio, diapositiva 23, formula 3 nella trascrizione",
        "kind": "Testo",
        "readingId": "prudenza-salvezza"
      }
    ]
  },
  {
    "id": "oro",
    "lemma": "oro",
    "category": "nome",
    "italian": "oro",
    "definition": "Il metallo prezioso di cui il luccichio può imitare l’apparenza.",
    "forms": [
      {
        "spelling": "oro",
        "area": "sambiase",
        "source": "scene",
        "locator": "Varie, p. 5, voce 5 dall’alto",
        "kind": "Testo",
        "readingId": "oro-luce",
        "page": 5
      }
    ]
  },
  {
    "id": "vista",
    "lemma": "vista",
    "category": "nome",
    "italian": "vista",
    "definition": "La capacità di vedere, accresciuta nel detto da un altro paio di occhi.",
    "forms": [
      {
        "spelling": "vista",
        "area": "sambiase",
        "source": "scene",
        "locator": "Varie, p. 5, voce 7 dall’alto",
        "kind": "Testo",
        "readingId": "quattro-occhi",
        "page": 5
      }
    ]
  },
  {
    "id": "sanu-detto",
    "lemma": "sanu",
    "category": "aggettivo",
    "italian": "sano",
    "definition": "Chi gode di buona salute, qui in senso ironico.",
    "forms": [
      {"spelling": "sanu", "area": "sambiase", "source": "scene", "locator": "Varie, p. 5, voce 12 dall’alto", "kind": "Testo", "readingId": "sano-ernia", "page": 5},
      {"spelling": "sanu", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 26 della trascrizione", "kind": "Testo", "readingId": "ritrattu"},
    ]
  },
  {
    "id": "tesseri",
    "lemma": "tesseri",
    "category": "verbo",
    "italian": "tessere",
    "definition": "Intrecciare i fili per produrre il tessuto, dopo la filatura.",
    "forms": [
      {
        "spelling": "tesseri",
        "area": "sambiase",
        "source": "scene",
        "locator": "Varie, p. 5, voce 41 dall’alto",
        "kind": "Testo",
        "readingId": "tessere-filare",
        "page": 5
      }
    ]
  },
  {
    "id": "abballu",
    "lemma": "abballu",
    "category": "nome",
    "italian": "ballo",
    "definition": "La danza a cui chi giudica da fuori non prende parte.",
    "forms": [
      {
        "spelling": "abballu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Varie, p. 5, voce 43 dall’alto",
        "kind": "Testo",
        "readingId": "fuori-dal-ballo",
        "page": 5
      }
    ]
  },
  {
    "id": "disprezza",
    "lemma": "disprezza",
    "category": "verbo",
    "italian": "disprezza",
    "definition": "Nella forma riflessiva chi si loda finisce per sminuire se stesso.",
    "forms": [
      {
        "spelling": "disprezza",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 28 contando dall’alto",
        "kind": "Testo",
        "readingId": "lode-solo",
        "page": 3
      }
    ]
  },
  {
    "id": "pocu",
    "lemma": "pocu",
    "category": "pronome",
    "italian": "poco",
    "definition": "Una quantità limitata di beni, tanto più preziosi per chi li possiede.",
    "forms": [
      {"spelling": "pocu", "area": "sambiase", "source": "scene", "locator": "Filosofia, p. 3, detto 47 contando dall’alto", "kind": "Testo", "readingId": "poco-caro", "page": 3},
      {"spelling": "pocu", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 35 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
      {"spelling": "pocu", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 35 della trascrizione", "kind": "Testo", "readingId": "juachi"},
      {"spelling": "pocu", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 40 della trascrizione", "kind": "Testo", "readingId": "ritrattu"},
      {"spelling": "Pocu", "area": "lametino", "source": "mamma", "locator": "Mammà · riga 13 della trascrizione", "kind": "Testo", "readingId": "mamma-muraca"},
      {"spelling": "pocu", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 31 della trascrizione", "kind": "Testo", "readingId": "borelli"},
    ]
  },
  {
    "id": "cavallu",
    "lemma": "cavàllu",
    "category": "nome",
    "italian": "cavallo",
    "definition": "L’animale a cui viene paragonata una mosca per rendere evidente un’esagerazione.",
    "forms": [
      {"spelling": "cavàllu", "area": "lametino", "source": "mosca", "locator": "Seconda espressione · la permalosità", "kind": "Testo", "readingId": "mosca-cavallo"},
      {"spelling": "cavalli", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 19 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"},
    ]
  },
  {
    "id": "mali-detto",
    "lemma": "mali",
    "category": "nome",
    "italian": "male",
    "definition": "Il danno che si può arrecare a qualcuno, perfino a un piccolo insetto.",
    "forms": [
      {
        "spelling": "Mali",
        "area": "nicastro",
        "source": "proverbi",
        "locator": "Cumu dicia Mammama!, p. 14, proverbio 4 dall’alto · fotografia nella recensione",
        "kind": "Testo",
        "readingId": "male-paura"
      },
      {
        "spelling": "mali",
        "area": "lametino",
        "source": "mosca",
        "locator": "Terza espressione · la mitezza",
        "kind": "Testo",
        "readingId": "mosca-mite"
      }
    ]
  },
  {
    "id": "nghjiorna",
    "lemma": "nghjiorna",
    "category": "verbo",
    "italian": "si fa giorno",
    "definition": "Indica il passaggio dal buio alla luce del giorno.",
    "forms": [
      {
        "spelling": "nghjiorna",
        "area": "sambiase",
        "source": "scene",
        "locator": "Varie, p. 5, incipit «Oji mi nghjiorna»",
        "kind": "Testo",
        "readingId": "giorno-oscuro",
        "page": 5
      }
    ]
  },
  {
    "id": "passu",
    "lemma": "passu",
    "category": "verbo",
    "italian": "passo",
    "definition": "Il poeta descrive in prima persona il suo passaggio per una via.",
    "forms": [
      {
        "spelling": "passu",
        "area": "sambiase",
        "source": "agatone",
        "locator": "Sambiase.com · Antonio Agatone, prima poesia · I vii e lli casi ancora i Sambiasii",
        "kind": "Testo",
        "readingId": "vii-sambiasii"
      }
    ]
  },
  {
    "id": "ncurvatura",
    "lemma": "ncurvatùra",
    "category": "nome",
    "italian": "curvatura",
    "definition": "La linea curva del mare che il poeta osserva da Sambiase.",
    "forms": [
      {
        "spelling": "ncurvatùra",
        "area": "sambiase",
        "source": "agatone",
        "locator": "Sambiase.com · Antonio Agatone, sotto il titolo «Misteru» · Misteru",
        "kind": "Testo",
        "readingId": "misteru"
      }
    ]
  },
  {
    "id": "antoni",
    "lemma": "Antoni",
    "category": "nome proprio",
    "italian": "Antonio",
    "definition": "Il nome del santo invocato nella preghiera satirica nicastrese.",
    "forms": [
      {"spelling": "Antoni", "area": "nicastro", "source": "festa", "locator": "’A Sbumba · 13 giugno 1950 · Trascrizione di Gaia Materazzo, pp. 74–76 · ‘A prighiera d’u Sindicu a Sant’Antoni", "kind": "Testo", "readingId": "africano", "page": 74},
      {"spelling": "Antòni", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 23 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"},
      {"spelling": "Antoni", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 67 · riga 38 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 67},
      {"spelling": "Antoni", "area": "nicastro", "source": "festa", "locator": "Una preghiera sulle tasse comunali · p. 69 · riga 1 della trascrizione", "kind": "Testo", "readingId": "tasse", "page": 69},
      {"spelling": "Antoni", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 70 · riga 5 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 70},
      {"spelling": "Antoni", "area": "nicastro", "source": "festa", "locator": "Un marito in segreto · p. 64 · riga 1 della trascrizione", "kind": "Testo", "readingId": "sposo-nicastro", "page": 64},
      {"spelling": "Antoni", "area": "nicastro", "source": "festa", "locator": "Una preghiera per le vigne · p. 65 · riga 7 della trascrizione", "kind": "Testo", "readingId": "vigne-nicastro", "page": 65},
    ]
  },
  {
    "id": "fattu",
    "lemma": "fattu",
    "category": "verbo",
    "italian": "fatto",
    "definition": "Participio di fare, qui riferito al trattamento ricevuto da un’altra persona.",
    "forms": [
      {"spelling": "fattu", "area": "sambiase", "source": "scene", "locator": "Consigli, p. 2, detto 27 contando dall’alto", "kind": "Testo", "readingId": "ricambio-gesto", "page": 2},
      {"spelling": "fattu", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 2 della trascrizione", "kind": "Testo", "readingId": "ritrattu"},
      {"spelling": "fattu", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 67 · riga 28 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 67},
    ]
  },
  {
    "id": "pigliat",
    "lemma": "pigliàt",
    "category": "verbo",
    "italian": "preso",
    "definition": "Participio con la vocale finale elisa prima dell’articolo. Fa parte del modo di dire sulla mosca.",
    "forms": [
      {
        "spelling": "pigliàt",
        "area": "lametino",
        "source": "mosca",
        "locator": "Prima espressione · l’asino infastidito",
        "kind": "Testo",
        "readingId": "mosca-scatti"
      }
    ]
  },
  {
    "id": "guarda",
    "lemma": "guarda",
    "category": "verbo",
    "italian": "guardi",
    "definition": "Nell’esortazione invita ciascuno a osservare la propria gobba.",
    "forms": [
      {
        "spelling": "guarda",
        "area": "sambiase",
        "source": "scene",
        "locator": "Consigli, p. 2, detto 34 contando dall’alto",
        "kind": "Testo",
        "readingId": "gobba-propria",
        "page": 2
      }
    ]
  },
  {
    "id": "scura",
    "lemma": "scura",
    "category": "aggettivo",
    "italian": "buia",
    "definition": "Riferito a un’ora che non può essere più buia della mezzanotte.",
    "forms": [
      {
        "spelling": "scura",
        "area": "nicastro",
        "source": "proverbi",
        "locator": "Cumu dicia Mammama!, p. 15, proverbio 2 dall’alto · fotografia nella recensione",
        "kind": "Testo",
        "readingId": "buio-mezzanotte"
      }
    ]
  },
  {
    "id": "va",
    "lemma": "va",
    "category": "verbo",
    "italian": "va’",
    "definition": "Imperativo di andare che apre una serie di congedi scherzosi.",
    "forms": [
      {"spelling": "Va", "area": "lametino", "source": "congedi", "locator": "Primo capoverso, cetrioli", "kind": "Testo", "readingId": "cetrioli"},
      {"spelling": "va", "area": "lametino", "source": "congedi", "locator": "Primo capoverso, asparagi", "kind": "Testo", "readingId": "asparagi"},
      {"spelling": "va", "area": "lametino", "source": "congedi", "locator": "Secondo capoverso, gioco delle piastrelle", "kind": "Testo", "readingId": "piastrelle"},
      {"spelling": "va", "area": "lametino", "source": "congedi", "locator": "Terzo capoverso, lucertole", "kind": "Testo", "readingId": "lucertole"},
      {"spelling": "va", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 8 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"},
    ]
  },
  {"id": "rricchizzi", "lemma": "rricchìzzi", "category": "nome", "italian": "ricchezze", "definition": "I beni dei tre paesi evocati all’inizio della poesia sulla nascita di Lamezia.", "forms": [{"spelling": "rricchìzzi", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 1 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"}]},
  {"id": "carta", "lemma": "càrta", "category": "nome", "italian": "carta", "definition": "Il supporto della città progettata che, nel giudizio del poeta, è rimasta sulla carta.", "forms": [{"spelling": "càrta", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 4 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"}]},
  {"id": "chjana", "lemma": "chjàna", "category": "nome", "italian": "piana", "definition": "La zona pianeggiante richiamata nel confronto tra le diverse parti della città.", "forms": [{"spelling": "chjàna", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 28 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"}]},
  {"id": "vicchjizzi", "lemma": "vicchjìzzi", "category": "nome", "italian": "vecchiaia", "definition": "L’età avanzata, qui riferita con ironia alla durata delle ricchezze.", "forms": [{"spelling": "vicchjìzzi", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 34 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"}]},
  {"id": "vrasera", "lemma": "vraséra", "category": "nome", "italian": "braciere", "definition": "Il recipiente in cui si tengono accese le braci per scaldarsi.", "forms": [{"spelling": "vraséra", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 16 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"}]},
  {"id": "stalli", "lemma": "stalli", "category": "nome", "italian": "stalle", "definition": "I ricoveri degli animali che Agatone vede rientrare nel paese.", "forms": [{"spelling": "stalli", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 20 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"}]},
  {"id": "capanni", "lemma": "capanni", "category": "nome", "italian": "capanne", "definition": "Piccoli ripari costruiti dai ragazzi durante i giochi.", "forms": [{"spelling": "capanni", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 22 della trascrizione", "kind": "Testo", "readingId": "juachi"}]},
  {"id": "panurama", "lemma": "panurama", "category": "nome", "italian": "panorama", "definition": "La veduta che si apre ai piedi di chi osserva Sambiase dall’alto.", "forms": [{"spelling": "panurama", "area": "sambiase", "source": "agatone", "locator": "Misteru · riga 6 della trascrizione", "kind": "Testo", "readingId": "misteru"}]},
  {"id": "chianura", "lemma": "chianùra", "category": "nome", "italian": "pianura", "definition": "La distesa di terra che il poeta abbraccia con lo sguardo insieme ai monti.", "forms": [{"spelling": "chianùra", "area": "sambiase", "source": "agatone", "locator": "Misteru · riga 7 della trascrizione", "kind": "Testo", "readingId": "misteru"}]},
  {"id": "campusantu", "lemma": "campusantu", "category": "nome", "italian": "cimitero", "definition": "Il luogo in cui il poeta si ferma a guardare i ritratti sulle lapidi.", "forms": [{"spelling": "campusantu", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 13 della trascrizione", "kind": "Testo", "readingId": "vita-passata"}]},
  {"id": "scalinata", "lemma": "scalinata", "category": "nome", "italian": "scalinata", "definition": "Nella fotografia scolastica i bambini sono disposti a gradini. Borelli ricorda invece una scala vera e propria.", "forms": [{"spelling": "scalinata", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 7 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}, {"spelling": "scalinata", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 34 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"}]},
  {"id": "bandera", "lemma": "bandera", "category": "nome", "italian": "bandiera", "definition": "Il vessillo che compare nella fotografia di classe accanto al maestro.", "forms": [{"spelling": "bandera", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 13 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}]},
  {"id": "banchi", "lemma": "banchi", "category": "nome", "italian": "banchi", "definition": "Gli arredi su cui salgono gli scolari per la fotografia di classe.", "forms": [{"spelling": "banchi", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 5 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}]},
  {"id": "maestru", "lemma": "maestru", "category": "nome", "italian": "maestro di scuola", "definition": "L’insegnante ricordato da un ex allievo nella descrizione della fotografia di classe.", "forms": [{"spelling": "maestru", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 10 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}]},
  {"id": "vanita", "lemma": "vanità", "category": "nome", "italian": "vanità", "definition": "La considerazione eccessiva di sé che nella chiusa della poesia passa insieme al tempo.", "forms": [{"spelling": "vanità", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 52 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}]},
  {"id": "cipressu", "lemma": "cipressu", "category": "nome", "italian": "cipresso", "definition": "L’albero evocato nella ninna nanna dedicata alla sirena Ligea.", "forms": [{"spelling": "cipressu", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 1 della trascrizione", "kind": "Testo", "readingId": "ligea"}]},
  {"id": "cavalluzzi", "lemma": "cavalluzzi", "category": "nome", "italian": "cavallucci", "definition": "Nel racconto della sirena sono i piccoli animali marini che la portano a riva.", "forms": [{"spelling": "cavalluzzi", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 1 della trascrizione", "kind": "Testo", "readingId": "ligea"}]},
  {"id": "cunsigghiari", "lemma": "Cunsigghiari", "category": "nome", "italian": "consiglieri", "definition": "I componenti del consiglio comunale ricordati insieme agli impiegati nella satira.", "forms": [{"spelling": "Cunsigghiari", "area": "nicastro", "source": "festa", "locator": "‘A prighiera d’u Sindicu a Sant’Antoni · p. 74 · riga 6 della trascrizione", "kind": "Testo", "readingId": "africano", "page": 74}]},
  {"id": "lizioni", "lemma": "lizioni", "category": "nome", "italian": "elezione", "definition": "La consultazione elettorale nella preghiera satirica del sindaco.", "forms": [{"spelling": "lizioni", "area": "nicastro", "source": "festa", "locator": "‘A prighiera d’u Sindicu a Sant’Antoni · p. 74 · riga 9 della trascrizione", "kind": "Testo", "readingId": "africano", "page": 74}]},
  {"id": "tomma", "lemma": "tòmma", "category": "nome", "italian": "tomba", "definition": "La sepoltura per la quale nella poesia di Borelli manca il denaro.", "forms": [{"spelling": "tòmma", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 35 della trascrizione", "kind": "Testo", "readingId": "borelli"}, {"spelling": "tomba", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 11 della trascrizione", "kind": "Testo", "readingId": "borelli"}]},
  {"id": "fhatiga", "lemma": "fhatiga", "category": "nome", "italian": "lavoro", "definition": "L’attività nei campi che riprende dopo il pasto durante la vendemmia.", "forms": [{"spelling": "fhatiga", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 37 della trascrizione", "kind": "Testo", "readingId": "vendemmia"}]},
  {"id": "cancilluzzu", "lemma": "cancilluzzu", "category": "nome", "italian": "cancelletto", "definition": "Il piccolo cancello davanti al quale il poeta rievoca un addio.", "forms": [{"spelling": "cancilluzzu", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 8 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"}]},
  {"id": "pirsiana", "lemma": "pirsiana", "category": "nome", "italian": "persiana", "definition": "L’imposta di una finestra che il vento fa aprire e sbattere.", "forms": [{"spelling": "pirsiana", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 18 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"}]},
  {"id": "fulla", "lemma": "fulla", "category": "nome", "italian": "folla", "definition": "La moltitudine che un tempo accompagnava il Comune alla festa.", "forms": [{"spelling": "fulla", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 72 · riga 55 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 72}]},
  {"id": "cassa", "lemma": "cassa", "category": "nome", "italian": "cassa", "definition": "Il denaro amministrato dal Comune, evocato nella satira sull’offerta del cero.", "forms": [{"spelling": "cassa", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 72 · riga 63 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 72}]},
  {"id": "puru", "lemma": "puru", "category": "avverbio", "italian": "anche, pure", "definition": "Aggiunge una persona, un fatto o un luogo a quelli già nominati.", "forms": [{"spelling": "pùru", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 12 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"}, {"spelling": "Puru", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 13 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"}, {"spelling": "puru", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 3 della trascrizione", "kind": "Testo", "readingId": "vita-passata"}, {"spelling": "puru", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 22 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}, {"spelling": "puru", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 3 della trascrizione", "kind": "Testo", "readingId": "ligea"}, {"spelling": "puru", "area": "nicastro", "source": "festa", "locator": "‘A prighiera d’u Sindicu a Sant’Antoni · p. 75 · riga 28 della trascrizione", "kind": "Testo", "readingId": "africano", "page": 75}, {"spelling": "puru", "area": "lametino", "source": "mamma", "locator": "Mammà · riga 1 della trascrizione", "kind": "Testo", "readingId": "mamma-muraca"}, {"spelling": "puru", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 68 · riga 58 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 68}, {"spelling": "puru", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 4 della trascrizione", "kind": "Testo", "readingId": "borelli"}, {"spelling": "puru", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 13 della trascrizione", "kind": "Testo", "readingId": "vendemmia"}, {"spelling": "puru", "area": "lametino", "source": "bella", "locator": "M’arricuardu a fhesta da Bella · riga 13 della trascrizione", "kind": "Testo", "readingId": "festa-bella"}, {"spelling": "puru", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 26 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"}, {"spelling": "Puru", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 72 · riga 58 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 72}, {"spelling": "Puru", "area": "nicastro", "source": "festa", "locator": "Una preghiera per le vigne · p. 65 · riga 5 della trascrizione", "kind": "Testo", "readingId": "vigne-nicastro", "page": 65}]},
  {"id": "cumu", "lemma": "cumu", "category": "avverbio", "italian": "come", "definition": "Introduce un confronto o indica il modo in cui accade qualcosa.", "forms": [{"spelling": "cumu", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 1 della trascrizione", "kind": "Testo", "readingId": "juachi"}, {"spelling": "cumu", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 21 della trascrizione", "kind": "Testo", "readingId": "vita-passata"}, {"spelling": "cumu", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 18 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}, {"spelling": "Cumu", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 1 della trascrizione", "kind": "Testo", "readingId": "ligea"}, {"spelling": "cumu", "area": "nicastro", "source": "festa", "locator": "‘A prighiera d’u Sindicu a Sant’Antoni · p. 75 · riga 39 della trascrizione", "kind": "Testo", "readingId": "africano", "page": 75}, {"spelling": "Cumu", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 16 della trascrizione", "kind": "Testo", "readingId": "borelli"}, {"spelling": "cumu", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 24 della trascrizione", "kind": "Testo", "readingId": "vendemmia"}, {"spelling": "cumu", "area": "lametino", "source": "davoli", "locator": "U patruni ‘i Sambiasi · riga 7 della trascrizione", "kind": "Testo", "readingId": "patrono-davoli"}, {"spelling": "cumu", "area": "lametino", "source": "bella", "locator": "M’arricuardu a fhesta da Bella · riga 29 della trascrizione", "kind": "Testo", "readingId": "festa-bella"}, {"spelling": "cumu", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 4 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"}, {"spelling": "cumu", "area": "nicastro", "source": "festa", "locator": "Una preghiera sulle tasse comunali · p. 69 · riga 18 della trascrizione", "kind": "Testo", "readingId": "tasse", "page": 69}, {"spelling": "cumu", "area": "sambiase", "source": "bore", "locator": "Quandu vinia Natali · riga 26 della trascrizione", "kind": "Testo", "readingId": "natale-borelli"}, {"spelling": "cumu", "area": "nicastro", "source": "festa", "locator": "Un marito in segreto · p. 64 · riga 2 della trascrizione", "kind": "Testo", "readingId": "sposo-nicastro", "page": 64}, {"spelling": "Cumu", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 4 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"}]},
  {"id": "quandu", "lemma": "quandu", "category": "avverbio", "italian": "quando", "definition": "Introduce il momento o la circostanza in cui si svolge un’azione.", "forms": [{"spelling": "quandu", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 2 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"}, {"spelling": "quandu", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 27 della trascrizione", "kind": "Testo", "readingId": "juachi"}, {"spelling": "quandu", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 29 della trascrizione", "kind": "Testo", "readingId": "vita-passata"}, {"spelling": "quandu", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 2 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}, {"spelling": "Quandu", "area": "lametino", "source": "mamma", "locator": "Mammà · riga 17 della trascrizione", "kind": "Testo", "readingId": "mamma-muraca"}, {"spelling": "quandu", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 55 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"}, {"spelling": "quandu", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 1 della trascrizione", "kind": "Testo", "readingId": "vendemmia"}, {"spelling": "quandu", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 1 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"}, {"spelling": "quandu", "area": "lametino", "source": "vij", "locator": "A Vijilia i Natali · riga 22 della trascrizione", "kind": "Testo", "readingId": "vigilia"}, {"spelling":"quandu","source":"polAmici","area":"lametino","locator":"Primo capoverso, seconda massima","kind":"Testo","readingId":"amici-maiale"}]},
  {"id": "assai", "lemma": "assai", "category": "avverbio", "italian": "molto", "definition": "Esprime una quantità o un grado elevato.", "forms": [{"spelling": "assài", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 7 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"}, {"spelling": "assai", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 6 della trascrizione", "kind": "Testo", "readingId": "juachi"}, {"spelling": "assai", "area": "sambiase", "source": "boreSaveru", "locator": "Ha turnatu ’u zzu Saveru · riga 5 della trascrizione", "kind": "Testo", "readingId": "saveru-borelli"}, {"spelling": "assai", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 67 · riga 34 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 67}, {"spelling": "assai", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 53 della trascrizione", "kind": "Testo", "readingId": "vendemmia"}, {"spelling": "assai", "area": "lametino", "source": "bella", "locator": "M’arricuardu a fhesta da Bella · riga 3 della trascrizione", "kind": "Testo", "readingId": "festa-bella"}, {"spelling": "assai", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 71 · riga 44 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 71}, {"spelling": "assai", "area": "nicastro", "source": "festa", "locator": "Un marito in segreto · p. 64 · riga 3 della trascrizione", "kind": "Testo", "readingId": "sposo-nicastro", "page": 64}]},
  {"id": "mancu", "lemma": "mancu", "category": "avverbio", "italian": "neanche, nemmeno", "definition": "Estende una negazione anche al caso che sembrava più probabile.", "forms": [{"spelling": "Mancu", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 49 della trascrizione", "kind": "Testo", "readingId": "vita-passata"}, {"spelling": "mancu", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 44 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}, {"spelling": "mancu", "area": "lametino", "source": "mamma", "locator": "Mammà · riga 38 della trascrizione", "kind": "Testo", "readingId": "mamma-muraca"}, {"spelling": "màncu", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 48 della trascrizione", "kind": "Testo", "readingId": "borelli"}, {"spelling": "Mancu", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 22 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"}]},
  {"id": "duci", "lemma": "duci", "category": "aggettivo", "italian": "dolce", "definition": "Può descrivere un sapore, uno sguardo o il suono di un canto.", "forms": [{"spelling": "duci", "area": "sambiase", "source": "agatone", "locator": "Misteru · riga 19 della trascrizione", "kind": "Testo", "readingId": "misteru"}, {"spelling": "duci", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 6 della trascrizione", "kind": "Testo", "readingId": "vita-passata"}, {"spelling": "duci", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 3 della trascrizione", "kind": "Testo", "readingId": "ligea"}, {"spelling": "duci", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 72 · riga 60 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 72}, {"spelling": "duci", "area": "lametino", "source": "vij", "locator": "A Vijilia i Natali · riga 25 della trascrizione", "kind": "Testo", "readingId": "vigilia"}, {"spelling":"duci","area":"nicastro","source":"lumini1890","page":125,"locator":"Canto X, p. 107, v. 10","kind":"Testo","readingId":"lumini-x"}]},
  {"id": "luntanu", "lemma": "luntanu", "category": "avverbio", "italian": "lontano", "definition": "Indica la distanza da persone o luoghi, anche nel ricordo.", "forms": [{"spelling": "luntanu", "area": "sambiase", "source": "agatone", "locator": "Misteru · riga 3 della trascrizione", "kind": "Testo", "readingId": "misteru"}, {"spelling": "luntanu", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 15 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"}]},
  {"id": "simu", "lemma": "simu", "category": "verbo", "italian": "siamo", "definition": "Prima persona plurale del presente del verbo essere.", "forms": [{"spelling": "simu", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 41 della trascrizione", "kind": "Testo", "readingId": "vita-passata"}, {"spelling": "simu", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 45 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}, {"spelling": "simu", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 4 della trascrizione", "kind": "Testo", "readingId": "ligea"}, {"spelling": "Simu", "area": "nicastro", "source": "festa", "locator": "‘A prighiera d’u Sindicu a Sant’Antoni · p. 76 · riga 60 della trascrizione", "kind": "Testo", "readingId": "africano", "page": 76}]},
  {"id": "spiranza", "lemma": "spiranza", "category": "nome", "italian": "speranza", "definition": "La fiducia riposta in qualcosa che si desidera per il futuro.", "forms": [{"spelling": "spirànza", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 65 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"}, {"spelling": "spiranza", "area": "nicastro", "source": "galli", "locator": "Il ricordo di una partenza · riga 37 della trascrizione", "kind": "Testo", "readingId": "partenza-galli"}, {"spelling": "spiranza", "area": "lametino", "source": "vij", "locator": "A Vijilia i Natali · riga 29 della trascrizione", "kind": "Testo", "readingId": "vigilia"}]},
  {"id": "tutti", "lemma": "tutti", "category": "aggettivo e pronome", "italian": "tutti", "definition": "Indica le persone o le cose di un insieme senza escluderne nessuna.", "forms": [{"spelling": "tùtti", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 33 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"}, {"spelling": "tutti", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 41 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"}, {"spelling": "tutti", "area": "sambiase", "source": "agatone", "locator": "I juachi \"i\" 'na vota · riga 13 della trascrizione", "kind": "Testo", "readingId": "juachi"}, {"spelling": "tutti", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 4 della trascrizione", "kind": "Testo", "readingId": "vita-passata"}, {"spelling": "tutti", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 12 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}, {"spelling": "tutti", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 2 della trascrizione", "kind": "Testo", "readingId": "ligea"}, {"spelling": "tutti", "area": "nicastro", "source": "festa", "locator": "‘A prighiera d’u Sindicu a Sant’Antoni · p. 74 · riga 13 della trascrizione", "kind": "Testo", "readingId": "africano", "page": 74}, {"spelling": "tutti", "area": "lametino", "source": "mamma", "locator": "Mammà · riga 28 della trascrizione", "kind": "Testo", "readingId": "mamma-muraca"}, {"spelling": "tutti", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 67 · riga 35 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 67}, {"spelling": "Tutti", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 2 della trascrizione", "kind": "Testo", "readingId": "borelli"}, {"spelling": "tutti", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 8 della trascrizione", "kind": "Testo", "readingId": "vendemmia"}, {"spelling": "tutti", "area": "lametino", "source": "davoli", "locator": "U patruni ‘i Sambiasi · riga 6 della trascrizione", "kind": "Testo", "readingId": "patrono-davoli"}, {"spelling": "tutti", "area": "lametino", "source": "bella", "locator": "M’arricuardu a fhesta da Bella · riga 18 della trascrizione", "kind": "Testo", "readingId": "festa-bella"}, {"spelling": "Tutti", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 72 · riga 57 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 72}, {"spelling": "tutti", "area": "lametino", "source": "vij", "locator": "A Vijilia i Natali · riga 6 della trascrizione", "kind": "Testo", "readingId": "vigilia"}, {"spelling": "tutti", "area": "sambiase", "source": "ninnaScala", "locator": "Ninna allu Bambiniallu · riga 6 della trascrizione", "kind": "Testo", "readingId": "ninna-bambiniallu"}, {"spelling":"tutti","source":"scene","area":"sambiase","page":4,"locator":"Amicizia, p. 4, detto 4 contando dall’alto","kind":"Testo","readingId":"amici-fedeli"}]},
  {"id": "terra", "lemma": "terra", "category": "nome", "italian": "terra", "definition": "Il mondo terreno, contrapposto al cielo nei versi sulla nascita di Lamezia.", "forms": [{"spelling": "Tèrra", "area": "sambiase", "source": "mercuriPoeta", "locator": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta · riga 25 della trascrizione", "kind": "Testo", "readingId": "tre-paesi"}, {"spelling": "terra", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 34 della trascrizione", "kind": "Testo", "readingId": "borelli"}]},
  {"id": "fhari", "lemma": "fhari", "category": "verbo", "italian": "fare", "definition": "Compiere un’azione. Le poesie riportano sia la grafia con h sia quella senza h.", "forms": [{"spelling": "fhari", "area": "sambiase", "source": "ippolito", "locator": "‘A vita è ‘na passata · riga 25 della trascrizione", "kind": "Testo", "readingId": "vita-passata"}, {"spelling": "fari", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 7 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}, {"spelling": "fari", "area": "lametino", "source": "lascala", "locator": "A ninna a Ligea · riga 2 della trascrizione", "kind": "Testo", "readingId": "ligea"}, {"spelling": "fari", "area": "nicastro", "source": "festa", "locator": "‘A prighiera d’u Sindicu a Sant’Antoni · p. 75 · riga 29 della trascrizione", "kind": "Testo", "readingId": "africano", "page": 75}, {"spelling": "fari", "area": "nicastro", "source": "festa", "locator": "Santu miraculusu e giuviniallu · p. 68 · riga 55 della trascrizione", "kind": "Testo", "readingId": "santo", "page": 68}, {"spelling": "fhari", "area": "sambiase", "source": "riti", "locator": "Unn' era ppi lla mamma chi ciangia · riga 20 della trascrizione", "kind": "Testo", "readingId": "borelli"}, {"spelling": "fhari", "area": "lametino", "source": "vindigna", "locator": "‘A vindigna · riga 22 della trascrizione", "kind": "Testo", "readingId": "vendemmia"}, {"spelling": "fari", "area": "nicastro", "source": "festa", "locator": "Una preghiera sulle tasse comunali · p. 69 · riga 2 della trascrizione", "kind": "Testo", "readingId": "tasse", "page": 69}, {"spelling": "fhàri", "area": "sambiase", "source": "bore", "locator": "Quandu vinia Natali · riga 17 della trascrizione", "kind": "Testo", "readingId": "natale-borelli"}, {"spelling": "fhari", "area": "nicastro", "source": "festa", "locator": "Un marito in segreto · p. 65 · riga 30 della trascrizione", "kind": "Testo", "readingId": "sposo-nicastro", "page": 65}, {"spelling":"Fa","source":"scene","area":"sambiase","page":3,"locator":"Filosofia, p. 3, detto 26 contando dall’alto","kind":"Testo","readingId":"possibile-desiderato"}, {"spelling":"Facimu","area":"sambiase","source":"lumini1890","page":125,"locator":"Canto IX, p. 107, v. 26 · facciamo","kind":"Testo","readingId":"lumini-ix"}, {"spelling":"fattu","area":"nicastro","source":"lumini1890","page":125,"locator":"Canto X, p. 107, v. 3 · fatto","kind":"Testo","readingId":"lumini-x"},
      {"spelling":"fatti","area":"sambiase","source":"scene","locator":"Varie, p. 5, detto 40 contando dall’alto","page":5,"kind":"Testo","readingId":"occhi-guardare"},
      {"spelling":"facisti","area":"sambiase","source":"scene","locator":"Varie, p. 5, detto 46 contando dall’alto","page":5,"kind":"Testo","readingId":"manto-gile","detail":"Passato remoto"},
    ]},
  {"id": "anticu", "lemma": "anticu", "category": "aggettivo", "italian": "antico", "definition": "Appartenente al passato, detto di un tempo o di un modo di vivere.", "forms": [{"spelling": "anticu", "area": "sambiase", "source": "agatone", "locator": "I vii e lli casi ancora i Sambiasii · riga 34 della trascrizione", "kind": "Testo", "readingId": "vii-sambiasii"}, {"spelling": "anticu", "area": "sambiase", "source": "ippolito", "locator": "U tiampu passa e puru a vanità · riga 49 della trascrizione", "kind": "Testo", "readingId": "ritrattu"}, {"spelling": "anticu", "area": "nicastro", "source": "festa", "locator": "U Ceriu a Sant’Antoni · p. 71 · riga 45 della trascrizione", "kind": "Testo", "readingId": "cerio", "page": 71}]},
  {
    "id": "patruni-animale",
    "lemma": "patruni",
    "category": "nome maschile",
    "italian": "padrone",
    "definition": "La persona cui appartiene il cane. Il rispetto di cui gode si estende all’animale.",
    "forms": [
      {
        "spelling": "patruni",
        "source": "scene",
        "area": "sambiase",
        "page": 2,
        "locator": "Consigli, p. 2, detto 46 contando dall’alto",
        "kind": "Testo",
        "readingId": "cane-padrone"
      }
    ]
  },
  {
    "id": "levanu",
    "lemma": "levanu",
    "category": "verbo",
    "italian": "si alzano",
    "definition": "Con si indica l’atto di lasciare il posto alzandosi, qui negato per scherzo perfino ai morti.",
    "forms": [
      {
        "spelling": "levanu",
        "source": "scene",
        "area": "sambiase",
        "page": 3,
        "locator": "Filosofia, p. 3, detto 25 contando dall’alto",
        "kind": "Testo",
        "readingId": "morti-posto"
      }
    ]
  },
  {
    "id": "perdari",
    "lemma": "perdari",
    "category": "verbo",
    "italian": "perdere",
    "definition": "Rimanere privi del posto occupato, anche solo per essersi alzati.",
    "forms": [
      {
        "spelling": "perdari",
        "source": "scene",
        "area": "sambiase",
        "page": 3,
        "locator": "Filosofia, p. 3, detto 25 contando dall’alto",
        "kind": "Testo",
        "readingId": "morti-posto"
      }
    ]
  },
  {
    "id": "primu",
    "lemma": "Primu",
    "category": "aggettivo numerale",
    "italian": "primo",
    "definition": "Indica la precedenza fra fratelli in ordine di nascita.",
    "forms": [
      {
        "spelling": "Primu",
        "source": "scene",
        "area": "sambiase",
        "page": 3,
        "locator": "Filosofia, p. 3, detto 29 contando dall’alto",
        "kind": "Testo",
        "readingId": "fratello-padre"
      }
    ]
  },
  {
    "id": "sicundu",
    "lemma": "sicundu",
    "category": "aggettivo numerale",
    "italian": "secondo",
    "definition": "Accosta la funzione del fratello maggiore a quella di un altro padre.",
    "forms": [
      {
        "spelling": "sicundu",
        "source": "scene",
        "area": "sambiase",
        "page": 3,
        "locator": "Filosofia, p. 3, detto 29 contando dall’alto",
        "kind": "Testo",
        "readingId": "fratello-padre"
      }
    ]
  },
  {
    "id": "milli",
    "lemma": "milli",
    "category": "numerale",
    "italian": "mille",
    "definition": "Moltiplicatore usato per esagerare la stoltezza di chi giudica gli altri.",
    "forms": [
      {
        "spelling": "milli",
        "source": "scene",
        "area": "sambiase",
        "page": 3,
        "locator": "Filosofia, p. 3, detto 42 contando dall’alto",
        "kind": "Testo",
        "readingId": "sciocco-mille"
      }
    ]
  },
  {
    "id": "forti-resistenza",
    "lemma": "forti",
    "category": "aggettivo",
    "italian": "forte, resistente",
    "definition": "Detto di un ostacolo che oppone più resistenza del ferro.",
    "forms": [
      {
        "spelling": "forti",
        "source": "scene",
        "area": "sambiase",
        "page": 3,
        "locator": "Filosofia, p. 3, detto 48 contando dall’alto",
        "kind": "Testo",
        "readingId": "limite-ferro"
      }
    ]
  },
  {
    "id": "fideli",
    "lemma": "fideli",
    "category": "aggettivo plurale",
    "italian": "fedeli",
    "definition": "Persone che mantengono gli impegni presi con gli amici. Il detto ne mette in dubbio la lealtà.",
    "forms": [
      {
        "spelling": "fideli",
        "source": "scene",
        "area": "sambiase",
        "page": 4,
        "locator": "Amicizia, p. 4, detto 4 contando dall’alto",
        "kind": "Testo",
        "readingId": "amici-fedeli"
      }
    ]
  },
  {
    "id": "giustizzia",
    "lemma": "giustizzia",
    "category": "nome femminile",
    "italian": "giustizia",
    "definition": "L’equità del giudizio che il proverbio immagina provocatoriamente in vendita.",
    "forms": [
      {
        "spelling": "giustizzia",
        "source": "scene",
        "area": "sambiase",
        "page": 4,
        "locator": "Amicizia, p. 4, detto 8 contando dall’alto",
        "kind": "Testo",
        "readingId": "comprare-giustizia"
      }
    ]
  },
  {
    "id": "veru",
    "lemma": "veru",
    "category": "aggettivo",
    "italian": "vero, autentico",
    "definition": "Qualifica l’amico che si mostra tale nei momenti difficili.",
    "forms": [
      {
        "spelling": "veru",
        "source": "scene",
        "area": "sambiase",
        "page": 4,
        "locator": "Amicizia, p. 4, detto 9 contando dall’alto",
        "kind": "Testo",
        "readingId": "amico-bisogno"
      }
    ]
  },
  {
    "id": "piri",
    "lemma": "piri",
    "category": "nome maschile",
    "italian": "pera",
    "definition": "Il frutto che si stacca dall’albero. L’articolo e l’accordo mostrano che qui il nome è singolare.",
    "forms": [
      {
        "spelling": "piri",
        "source": "scene",
        "area": "sambiase",
        "page": 4,
        "locator": "Tempo, p. 4, detto 23 contando dall’alto",
        "kind": "Testo",
        "readingId": "pera-matura"
      }
    ]
  },
  {
    "id": "maturu",
    "lemma": "maturu",
    "category": "aggettivo",
    "italian": "maturo",
    "definition": "Pronto a staccarsi dal ramo. Concorda con il nome del frutto.",
    "forms": [
      {
        "spelling": "maturu",
        "source": "scene",
        "area": "sambiase",
        "page": 4,
        "locator": "Tempo, p. 4, detto 23 contando dall’alto",
        "kind": "Testo",
        "readingId": "pera-matura"
      }
    ]
  },
  {
    "id": "assaggiasti",
    "lemma": "assaggiasti",
    "category": "verbo",
    "italian": "provasti, sperimentasti",
    "definition": "Il freddo della nascita è descritto come qualcosa di cui si è fatto esperienza diretta.",
    "forms": [
      {
        "spelling": "assaggiasti",
        "area": "sambiase",
        "source": "lumini1890",
        "page": 124,
        "locator": "Canto IX, p. 106, v. 4",
        "kind": "Testo",
        "readingId": "lumini-ix"
      }
    ]
  },
  {
    "id": "litania",
    "lemma": "litania",
    "category": "nome femminile",
    "italian": "litania",
    "definition": "Preghiera intonata da una giovane e poi chiamata in aiuto come se potesse rispondere.",
    "forms": [
      {
        "spelling": "litania",
        "area": "sambiase",
        "source": "lumini1890",
        "page": 124,
        "locator": "Canto IX, p. 106, v. 8",
        "kind": "Testo",
        "readingId": "lumini-ix"
      }
    ]
  },
  {
    "id": "seggia",
    "lemma": "seggia",
    "category": "nome femminile",
    "italian": "sedia",
    "definition": "Seduta destinata a ciascuna figura della scena sacra. A ogni ripresa cambia la materia di cui è fatta.",
    "forms": [
      {
        "spelling": "seggia",
        "area": "sambiase",
        "source": "lumini1890",
        "page": 124,
        "locator": "Canto IX, p. 106, v. 15",
        "kind": "Testo",
        "readingId": "lumini-ix"
      }
    ]
  },
  {
    "id": "cuttuni",
    "lemma": "cuttuni",
    "category": "nome maschile",
    "italian": "cotone",
    "definition": "Materia soffice di cui è immaginata la prima sedia del canto.",
    "forms": [
      {
        "spelling": "cuttuni",
        "area": "sambiase",
        "source": "lumini1890",
        "page": 124,
        "locator": "Canto IX, p. 106, v. 15",
        "kind": "Testo",
        "readingId": "lumini-ix"
      }
    ]
  },
  {
    "id": "assetta",
    "lemma": "assetta",
    "category": "verbo",
    "italian": "si siede",
    "definition": "Con si e una particella di luogo indica il prendere posto. Al plurale il soggetto è un gruppo di santi o di angioletti.",
    "forms": [
      {
        "spelling": "assetta",
        "area": "sambiase",
        "source": "lumini1890",
        "page": 124,
        "locator": "Canto IX, p. 106, v. 16",
        "kind": "Testo",
        "readingId": "lumini-ix"
      },
      {
        "spelling": "assetta",
        "area": "sambiase",
        "source": "lumini1890",
        "page": 124,
        "locator": "Canto IX, p. 106, v. 18",
        "kind": "Testo",
        "readingId": "lumini-ix"
      },
      {
        "spelling": "assettanu",
        "area": "sambiase",
        "source": "lumini1890",
        "page": 125,
        "locator": "Canto IX, p. 107, v. 20 · si siedono",
        "kind": "Testo",
        "readingId": "lumini-ix"
      },
      {
        "spelling": "assettanu",
        "area": "sambiase",
        "source": "lumini1890",
        "page": 125,
        "locator": "Canto IX, p. 107, v. 22 · si siedono",
        "kind": "Testo",
        "readingId": "lumini-ix"
      }
    ]
  },
  {
    "id": "ancilicchj",
    "lemma": "ancilicchj",
    "category": "nome plurale",
    "italian": "angioletti",
    "definition": "Piccoli angeli intenti a giocare. Due grafie consecutive designano lo stesso gruppo.",
    "forms": [
      {
        "spelling": "ancilicchj",
        "area": "sambiase",
        "source": "lumini1890",
        "page": 125,
        "locator": "Canto IX, p. 107, v. 22",
        "kind": "Testo",
        "readingId": "lumini-ix"
      },
      {
        "spelling": "Angilicchj",
        "area": "sambiase",
        "source": "lumini1890",
        "page": 125,
        "locator": "Canto IX, p. 107, v. 23",
        "kind": "Testo",
        "readingId": "lumini-ix"
      }
    ]
  },
  {
    "id": "figliatu",
    "lemma": "figliatu",
    "category": "participio passato",
    "italian": "partorito",
    "definition": "Con l’ausiliare alla terza persona annuncia il parto di Maria.",
    "forms": [
      {
        "spelling": "figliatu",
        "area": "nicastro",
        "source": "lumini1890",
        "page": 125,
        "locator": "Canto X, p. 107, v. 2",
        "kind": "Testo",
        "readingId": "lumini-x"
      }
    ]
  },
  {
    "id": "piglia-prendere",
    "lemma": "piglia",
    "category": "verbo",
    "italian": "prende",
    "definition": "La madre prende con sé il bambino prima di baciarlo.",
    "forms": [
      {
        "spelling": "piglia",
        "area": "nicastro",
        "source": "lumini1890",
        "page": 125,
        "locator": "Canto X, p. 107, v. 6",
        "kind": "Testo",
        "readingId": "lumini-x"
      }
    ]
  },
  {
    "id": "ataru",
    "lemma": "atàru",
    "category": "nome maschile",
    "italian": "altare",
    "definition": "Il piano sacro su cui la madre posa il bambino. La seconda nota di Lumini conferma il significato.",
    "forms": [
      {
        "spelling": "atàru",
        "area": "nicastro",
        "source": "lumini1890",
        "page": 125,
        "locator": "Canto X, p. 107, v. 7 · altare, nota 2",
        "kind": "Testo",
        "readingId": "lumini-x"
      }
    ]
  },
  {
    "id": "angili",
    "lemma": "Angili",
    "category": "nome plurale",
    "italian": "angeli",
    "definition": "Il gruppo celeste che intona il canto rivolto alla madre.",
    "forms": [
      {
        "spelling": "Angili",
        "area": "nicastro",
        "source": "lumini1890",
        "page": 125,
        "locator": "Canto X, p. 107, v. 8",
        "kind": "Testo",
        "readingId": "lumini-x"
      }
    ]
  },
  {
    "id": "inzuccarata",
    "lemma": "inzuccarata",
    "category": "aggettivo",
    "italian": "zuccherata, dolcissima",
    "definition": "L’immagine dello zucchero intensifica la lode della dolcezza di Maria.",
    "forms": [
      {
        "spelling": "inzuccarata",
        "area": "nicastro",
        "source": "lumini1890",
        "page": 125,
        "locator": "Canto X, p. 107, v. 11",
        "kind": "Testo",
        "readingId": "lumini-x"
      }
    ]
  },
  {
    "id": "asiniallu",
    "lemma": "asiniallu",
    "category": "nome maschile",
    "italian": "asinello",
    "definition": "Il piccolo asino che appare accanto alla Madonna nella scena della nascita.",
    "forms": [
      {
        "spelling": "asiniallu",
        "area": "nicastro",
        "source": "lumini1890",
        "page": 125,
        "locator": "Canto X, p. 107, v. 13",
        "kind": "Testo",
        "readingId": "lumini-x"
      }
    ]
  },
  {
    "id": "vecchiarellu",
    "lemma": "vecchiarellu",
    "category": "nome maschile",
    "italian": "vecchietto",
    "definition": "Appellativo affettuoso che presenta san Giuseppe come un uomo anziano.",
    "forms": [
      {
        "spelling": "vecchiarellu",
        "area": "nicastro",
        "source": "lumini1890",
        "page": 125,
        "locator": "Canto X, p. 107, v. 14",
        "kind": "Testo",
        "readingId": "lumini-x"
      }
    ]
  },
  {
    "id": "miglia",
    "lemma": "miglia",
    "category": "nome plurale",
    "italian": "miglia",
    "definition": "Misura di distanza ingigantita per descrivere da quanto lontano arrivi il saluto interessato.",
    "forms": [
      {
        "spelling": "miglia",
        "source": "scene",
        "area": "sambiase",
        "page": 4,
        "locator": "Amicizia, p. 4, detto 10 contando dall’alto",
        "kind": "Testo",
        "readingId": "amicizia-distanza"
      }
    ]
  },
  {
    "id": "saluta",
    "lemma": "saluta",
    "category": "verbo",
    "italian": "saluta",
    "definition": "Rivolgere un saluto. Accanto all’amico che saluta da lontano, in Davoli sono più persone a salutare dalle case.",
    "forms": [
      {
        "spelling": "saluta",
        "source": "scene",
        "area": "sambiase",
        "page": 4,
        "locator": "Amicizia, p. 4, detto 10 contando dall’alto",
        "kind": "Testo",
        "readingId": "amicizia-distanza"
      },
      {"spelling":"salùtanu","area":"sambiase","source":"davoliAbito","locator":"Poesia sulla pacchiana, v. 27","kind":"Testo","readingId":"davoli-vestizione"},
    ]
  },
  {
    "id": "ammazzanu",
    "lemma": "ammàzzanu",
    "category": "verbo",
    "italian": "ammazzano, macellano",
    "definition": "Nel detto indica la macellazione del maiale, occasione per condividere il cibo.",
    "forms": [
      {
        "spelling": "ammàzzanu",
        "source": "polAmici",
        "area": "lametino",
        "locator": "Primo capoverso, seconda massima",
        "kind": "Testo",
        "readingId": "amici-maiale"
      },
      {"spelling":"Ammazzasti","area":"sambiase","source":"scene","locator":"Amicizia, p. 4, detto 11 contando dall’alto","page":4,"kind":"Testo","readingId":"porta-chiusa-maiale","detail":"Passato remoto"},
    ]
  },
  {
    "id": "pacchiane",
    "lemma": "pacchiane",
    "category": "nome · uso regionale e dialettale",
    "italian": "contadine in costume tradizionale",
    "definition": "Pardi usa questo nome per le contadine di Nicastro di cui descrive l’abbigliamento. Nelle fonti recenti pacchiana indica anche l’abito.",
    "forms": [
      {
        "spelling": "pacchiane",
        "area": "nicastro",
        "source": "pardi98",
        "locator": "P. 33, col. 2, glossa sulle contadine",
        "page": 122,
        "kind": "Testo",
        "readingId": "pardi-nicastro"
      },
      {
        "spelling": "pacchiana",
        "area": "lametino",
        "source": "persico17",
        "locator": "Apertura, figura della contadina",
        "kind": "Testo",
        "readingId": "persico-costume"
      },
      {
        "spelling": "pacchjàna",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 1 e v. 28",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ]
  },
  {
    "id": "saraceni-olivi",
    "lemma": "saraceni",
    "category": "nome plurale · denominazione locale",
    "italian": "tipo di olivi",
    "definition": "Nome che Pardi segnala a Nicastro per alcuni olivi. La testimonianza non identifica una cultivar botanica né dimostra una provenienza.",
    "forms": [
      {
        "spelling": "saraceni",
        "area": "nicastro",
        "source": "pardi98",
        "locator": "P. 34, col. 2, inciso sugli olivi",
        "page": 123,
        "kind": "Testo",
        "readingId": "pardi-nicastro"
      }
    ]
  },
  {
    "id": "cuda-abito",
    "lemma": "cuda",
    "category": "nome femminile",
    "italian": "coda della gonna",
    "definition": "La parte della gonna che ricade dietro dopo che la stoffa è stata raccolta e annodata in vita.",
    "forms": [
      {
        "spelling": "cuda",
        "area": "lametino",
        "source": "persico17",
        "locator": "Capoverso sulla piana e sulla coda",
        "kind": "Testo",
        "readingId": "persico-costume"
      },
      {
        "spelling": "cuda",
        "area": "lametino",
        "source": "annus19",
        "locator": "Sezione sulla coda, primo capoverso",
        "kind": "Testo",
        "readingId": "annus-abito"
      }
    ]
  },
  {
    "id": "fadiglia",
    "lemma": "fadiglia",
    "category": "nome femminile",
    "italian": "gonna a pieghe",
    "definition": "La gonna esterna del costume lametino. Si porta raccolta dietro e il nome può indicare anche la coda che ne risulta.",
    "forms": [
      {
        "spelling": "fadiglia",
        "area": "lametino",
        "source": "persico17",
        "locator": "Capoverso sulla gonna a ruota",
        "kind": "Testo",
        "readingId": "persico-costume"
      },
      {
        "spelling": "fadiglia",
        "area": "lametino",
        "source": "annus19",
        "locator": "Sezione sulla coda, primo capoverso",
        "kind": "Testo",
        "readingId": "annus-abito"
      }
    ],
    "compare": "gunnella"
  },
  {
    "id": "suttana",
    "lemma": "suttana",
    "category": "nome femminile",
    "italian": "sottoveste",
    "definition": "Lo strato di lino bianco con maniche che si indossa sotto il resto del costume.",
    "forms": [
      {
        "spelling": "suttana",
        "area": "lametino",
        "source": "persico17",
        "locator": "Capoverso sulla sottoveste di lino",
        "kind": "Testo",
        "readingId": "persico-costume"
      },
      {
        "spelling": "suttana",
        "area": "lametino",
        "source": "annus19",
        "locator": "Sezione sulla coda, terzo capoverso",
        "kind": "Testo",
        "readingId": "annus-abito"
      }
    ]
  },
  {
    "id": "bustinu",
    "lemma": "bustinu",
    "category": "nome maschile",
    "italian": "corpetto",
    "definition": "Il busto scuro che si stringe allacciandolo sul davanti. Le descrizioni lo chiamano anche cursè.",
    "forms": [
      {
        "spelling": "bustinu",
        "area": "sambiase",
        "source": "persico17",
        "locator": "Capoverso sulla suttana, parte dedicata a Sambiase",
        "kind": "Testo",
        "readingId": "persico-sambiase"
      },
      {
        "spelling": "bustinu",
        "area": "lametino",
        "source": "annus19",
        "locator": "Sezione sulla coda, corpetto",
        "kind": "Testo",
        "readingId": "annus-abito"
      },
      {
        "spelling": "mbustìnu",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 18",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ],
    "compare": "curse-corpetto"
  },
  {
    "id": "curse-corpetto",
    "lemma": "cursè",
    "category": "nome",
    "italian": "corsetto",
    "definition": "Il corpetto aderente che sostiene il busto. È un altro nome del bustinu.",
    "forms": [
      {
        "spelling": "cursè",
        "area": "sambiase",
        "source": "persico17",
        "locator": "Capoverso sulla suttana, parte dedicata a Sambiase",
        "kind": "Testo",
        "readingId": "persico-sambiase"
      },
      {
        "spelling": "cursè",
        "area": "lametino",
        "source": "annus19",
        "locator": "Sezione sulla coda, corpetto",
        "kind": "Testo",
        "readingId": "annus-abito"
      }
    ],
    "compare": "bustinu"
  },
  {
    "id": "spalliari",
    "lemma": "spalliari",
    "category": "nome maschile",
    "italian": "panciotto",
    "definition": "Il capo nero che completa il corpetto nella descrizione del costume sambiasino. Stringe le maniche della sottoveste formando sbuffi.",
    "forms": [
      {
        "spelling": "spalliari",
        "area": "sambiase",
        "source": "persico17",
        "locator": "Capoverso sulla suttana, parte dedicata a Sambiase",
        "kind": "Testo",
        "readingId": "persico-sambiase"
      },
      {
        "spelling": "spalliari",
        "area": "sambiase",
        "source": "annus19",
        "locator": "Sezione sulla coda, ultimo capoverso, pacchiane sambiasine",
        "kind": "Testo",
        "readingId": "annus-sambiase"
      },
      {
        "spelling": "spallìari",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 20",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ]
  },
  {
    "id": "camigetta",
    "lemma": "camigetta",
    "category": "nome femminile",
    "italian": "camicetta",
    "definition": "Camicia colorata che nella descrizione dell’abito nicastrese subentra al fazzoletto portato sulle spalle.",
    "forms": [
      {
        "spelling": "camigetta",
        "area": "nicastro",
        "source": "persico17",
        "locator": "Capoverso sulle pacchiane nicastresi",
        "kind": "Testo",
        "readingId": "persico-nicastro"
      },
      {
        "spelling": "camigetta",
        "area": "nicastro",
        "source": "annus19",
        "locator": "Sezione sulla coda, ultimo capoverso, pacchiane nicastresi",
        "kind": "Testo",
        "readingId": "annus-nicastro"
      }
    ]
  },
  {
    "id": "pannu-abito",
    "lemma": "pannu",
    "category": "nome maschile",
    "italian": "sottogonna",
    "definition": "Il capo interposto fra sottoveste e gonna. Nelle descrizioni il colore segnalava anche lo stato civile di chi lo portava.",
    "forms": [
      {
        "spelling": "pannu",
        "area": "lametino",
        "source": "persico17",
        "locator": "Capoverso sulla sottogonna e sui colori",
        "kind": "Testo",
        "readingId": "persico-costume"
      },
      {
        "spelling": "pannu",
        "area": "lametino",
        "source": "annus19",
        "locator": "Sezione sulla coda, secondo capoverso",
        "kind": "Testo",
        "readingId": "annus-abito"
      },
      {
        "spelling": "pannu",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 4 e v. 22",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ]
  },
  {
    "id": "mantisinu",
    "lemma": "mantisinu",
    "category": "nome maschile",
    "italian": "grembiule",
    "definition": "Si lega in vita sopra l’abito e porta due tasche. Persico ne registra anche il nome fadale.",
    "forms": [
      {
        "spelling": "mantisinu",
        "area": "lametino",
        "source": "persico17",
        "locator": "Capoverso sulla sottogonna, grembiule",
        "kind": "Testo",
        "readingId": "persico-costume"
      },
      {
        "spelling": "mantisìnu",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 21",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ],
    "compare": "fadale"
  },
  {
    "id": "fadale",
    "lemma": "fadale",
    "category": "nome",
    "italian": "grembiule",
    "definition": "Il grembiule del costume femminile, distinto dal grembiule protettivo degli artigiani.",
    "forms": [
      {
        "spelling": "fadale",
        "area": "lametino",
        "source": "persico17",
        "locator": "Secondo nome del grembiule",
        "kind": "Testo",
        "readingId": "persico-costume"
      }
    ],
    "compare": "mantisinu"
  },
  {
    "id": "rituartu",
    "lemma": "ritùartu",
    "category": "nome maschile",
    "italian": "fazzolettone di lino",
    "definition": "Copricapo riservato alle occasioni importanti nella descrizione lametina. La stessa parola può indicare altrove l’intero abito.",
    "forms": [
      {
        "spelling": "ritùartu",
        "area": "lametino",
        "source": "annus19",
        "locator": "Capoverso sul capo scoperto",
        "kind": "Testo",
        "readingId": "annus-abito"
      }
    ]
  },
  {
    "id": "fhazzulettuni-scialle",
    "lemma": "fhazzulettuni",
    "category": "nome maschile",
    "italian": "scialle di lana",
    "definition": "Il telo pesante che si avvolgeva sulle spalle d’inverno. L’articolo della fonte ne segnala il singolare.",
    "forms": [
      {
        "spelling": "fhazzulettuni",
        "area": "lametino",
        "source": "persico17",
        "locator": "Capoverso sugli accessori invernali",
        "kind": "Testo",
        "readingId": "persico-costume"
      },
      {
        "spelling": "fhazzulittùni",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 24",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ]
  },
  {
    "id": "dianti",
    "lemma": "dianti",
    "category": "nome plurale",
    "italian": "denti",
    "definition": "Accostati ai capelli, sono un segno esteriore da cui il proverbio invita a non trarre conclusioni.",
    "forms": [
      {
        "spelling": "dianti",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 9 contando dall’alto",
        "page": 3,
        "kind": "Testo",
        "readingId": "capelli-denti"
      }
    ]
  },
  {
    "id": "parola-impegno",
    "lemma": "parola",
    "category": "nome femminile",
    "italian": "parola data",
    "definition": "L’impegno con cui ci si vincola davanti agli altri, come i buoi si trattengono per le corna.",
    "forms": [
      {
        "spelling": "parola",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 37 contando dall’alto",
        "page": 3,
        "kind": "Testo",
        "readingId": "buoi-parola"
      }
    ]
  },
  {
    "id": "corna-bue",
    "lemma": "corna",
    "category": "nome plurale",
    "italian": "corna dei buoi",
    "definition": "Le sporgenze del capo per cui il proverbio immagina che si possa trattenere il bue.",
    "forms": [
      {
        "spelling": "corna",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 37 contando dall’alto",
        "page": 3,
        "kind": "Testo",
        "readingId": "buoi-parola"
      }
    ]
  },
  {
    "id": "arriatu",
    "lemma": "d'arriatu",
    "category": "locuzione avverbiale",
    "italian": "alle spalle, dietro",
    "definition": "Chi parla alle spalle degli altri viene lasciato indietro. Le due grafie nella stessa massima accompagnano il passaggio dall’azione alla conseguenza.",
    "forms": [
      {
        "spelling": "d'arriatu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 49 contando dall’alto",
        "page": 3,
        "kind": "Testo",
        "readingId": "dietro-spalle"
      },
      {
        "spelling": "d'arrietu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Filosofia, p. 3, detto 49 contando dall’alto",
        "page": 3,
        "kind": "Testo",
        "readingId": "dietro-spalle"
      }
    ]
  },
  {
    "id": "chiudisti",
    "lemma": "chiudisti",
    "category": "verbo",
    "italian": "ti chiudesti",
    "definition": "Il destinatario del rimprovero si è chiuso dentro tenendo gli amici fuori dalla festa.",
    "forms": [
      {
        "spelling": "chiudisti",
        "area": "sambiase",
        "source": "scene",
        "locator": "Amicizia, p. 4, detto 11 contando dall’alto",
        "page": 4,
        "kind": "Testo",
        "readingId": "porta-chiusa-maiale",
        "detail": "Passato remoto"
      }
    ]
  },
  {
    "id": "gile",
    "lemma": "gilè",
    "category": "nome maschile",
    "italian": "gilet",
    "definition": "Un indumento senza maniche. Nella battuta sarebbe bastata una parte della stoffa del mantello per ricavarlo.",
    "forms": [
      {
        "spelling": "gilè",
        "area": "sambiase",
        "source": "scene",
        "locator": "Varie, p. 5, detto 46 contando dall’alto",
        "page": 5,
        "kind": "Testo",
        "readingId": "manto-gile"
      }
    ]
  },
  {
    "id": "sanizzu",
    "lemma": "sanizzu",
    "category": "aggettivo",
    "italian": "in buona salute",
    "definition": "Il proverbio rafforza l’augurio di stare bene ripetendo due volte l’aggettivo.",
    "forms": [
      {
        "spelling": "sanizzu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Salute, p. 6, detto 6 contando dall’alto",
        "page": 6,
        "kind": "Testo",
        "readingId": "riposo-pasto"
      }
    ]
  },
  {
    "id": "riposati",
    "lemma": "riposati",
    "category": "verbo",
    "italian": "riposati",
    "definition": "Invito a interrompere le occupazioni per qualche tempo dopo il pasto.",
    "forms": [
      {
        "spelling": "riposati",
        "area": "sambiase",
        "source": "scene",
        "locator": "Salute, p. 6, detto 6 contando dall’alto",
        "page": 6,
        "kind": "Testo",
        "readingId": "riposo-pasto"
      }
    ]
  },
  {
    "id": "nu-piazzu",
    "lemma": "nu piazzu",
    "category": "locuzione di tempo",
    "italian": "un po’",
    "definition": "Un breve intervallo di tempo. È la durata del riposo nella formula sambiasina.",
    "forms": [
      {
        "spelling": "nu piazzu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Salute, p. 6, detto 6 contando dall’alto",
        "page": 6,
        "kind": "Testo",
        "readingId": "riposo-pasto"
      }
    ]
  },
  {
    "id": "rugnusu",
    "lemma": "rugnusu",
    "category": "nome",
    "italian": "persona con la rogna",
    "definition": "Appellativo popolare, oggi offensivo, usato nella massima per indicare la persona con cui si condivide la tavola.",
    "forms": [
      {
        "spelling": "rugnusu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Salute, p. 6, detto 8 contando dall’alto",
        "page": 6,
        "kind": "Testo",
        "readingId": "tavola-letto"
      }
    ]
  },
  {
    "id": "muzzicune",
    "lemma": "muzzicune",
    "category": "nome",
    "italian": "morso",
    "definition": "La ferita lasciata dal cane nell’immagine proverbiale.",
    "forms": [
      {
        "spelling": "muzzicune",
        "area": "sambiase",
        "source": "scene",
        "locator": "Salute, p. 6, detto 11 contando dall’alto",
        "page": 6,
        "kind": "Testo",
        "readingId": "morso-pelo"
      }
    ]
  },
  {
    "id": "pilu-cane",
    "lemma": "pilu",
    "category": "nome",
    "italian": "pelo",
    "definition": "Un pelo dell’animale che ha morso. Il rimedio evocato dal proverbio è figurato.",
    "forms": [
      {
        "spelling": "pilu",
        "area": "sambiase",
        "source": "scene",
        "locator": "Salute, p. 6, detto 11 contando dall’alto",
        "page": 6,
        "kind": "Testo",
        "readingId": "morso-pelo"
      }
    ]
  },
  {
    "id": "sana-guarire",
    "lemma": "si sana",
    "category": "verbo",
    "italian": "guarisce",
    "definition": "Nel proverbio il soggetto è la ferita, che si immagina possa rimarginarsi.",
    "forms": [
      {
        "spelling": "si sana",
        "area": "sambiase",
        "source": "scene",
        "locator": "Salute, p. 6, detto 11 contando dall’alto",
        "page": 6,
        "kind": "Testo",
        "readingId": "morso-pelo"
      }
    ]
  },
  {
    "id": "nsuttana",
    "lemma": "‘nsuttàna",
    "category": "verbo",
    "italian": "indossa la sottoveste",
    "definition": "Primo gesto della vestizione. È la forma verbale del racconto, da distinguere dal nome del capo.",
    "forms": [
      {
        "spelling": "‘nsuttàna",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 2",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ]
  },
  {
    "id": "mbualica",
    "lemma": "‘mbùalica",
    "category": "verbo",
    "italian": "si avvolge",
    "definition": "La donna dispone la stoffa del panno intorno al corpo prima di mettere la gonna.",
    "forms": [
      {
        "spelling": "‘mbùalica",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 4",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ]
  },
  {
    "id": "niuru",
    "lemma": "nìuru",
    "category": "aggettivo",
    "italian": "nero",
    "definition": "Colore del panno della vedova. Nella stessa poesia la forma femminile si riferisce alla gonna.",
    "forms": [
      {
        "spelling": "nìuru",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 5 e v. 11",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      },
      {
        "spelling": "nìura",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 14",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ]
  },
  {
    "id": "russu-colore",
    "lemma": "russu",
    "category": "aggettivo",
    "italian": "rosso",
    "definition": "Colore del panno che nella descrizione del poeta contraddistingue la donna sposata con il marito in vita.",
    "forms": [
      {
        "spelling": "russu",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 7",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ]
  },
  {
    "id": "franella",
    "lemma": "franèlla",
    "category": "nome",
    "italian": "flanella",
    "definition": "Il tessuto menzionato nella descrizione della gonna e dei suoi colori.",
    "forms": [
      {
        "spelling": "franèlla",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 14",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ]
  },
  {
    "id": "ricamatu",
    "lemma": "ricamàtu",
    "category": "aggettivo",
    "italian": "ricamato",
    "definition": "Detto del grembiule ornato da un ricamo nella vestizione descritta da Davoli.",
    "forms": [
      {
        "spelling": "ricamàtu",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 21",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ]
  },
  {
    "id": "purtuni",
    "lemma": "purtùni",
    "category": "nome",
    "italian": "portone",
    "definition": "L’ingresso della casa, ultima tappa della vestizione prima di uscire in strada.",
    "forms": [
      {
        "spelling": "purtùni",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 23",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ]
  },
  {
    "id": "fhata",
    "lemma": "fhata",
    "category": "nome",
    "italian": "fata",
    "definition": "Figura fiabesca che serve da termine di paragone per la bellezza della donna.",
    "forms": [
      {
        "spelling": "fhata",
        "area": "sambiase",
        "source": "davoliAbito",
        "locator": "Poesia sulla pacchiana, v. 26",
        "kind": "Testo",
        "readingId": "davoli-vestizione"
      }
    ]
  },
  ...spoglio,
];

export const readings: Reading[] = [
  {
    "id": "tre-paesi",
    "genre": "Poesia",
    "title": "Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta",
    "area": "sambiase",
    "byline": "Cesare Teodoro Mercuri",
    "excerpt": "Tri ppaisi hanù jungiùtu,\nma ccu’ ccòlla assài ‘mbalùsa…",
    "meaning": "Mercuri, in arte mecete, torna sulla nascita di Lamezia. L’idea era buona, scrive, ma la colla con cui i tre paesi furono uniti non ha tenuto.",
    "source": "mercuriPoeta",
    "locator": "Intervista di Marco Foti · Corriere di Lamezia, 29 agosto 2025 · Lamezia Tèrmi, bbona pinzàta mala ‘ndirizzàta",
    "words": ["tri", "paisi", "rricchizzi", "carta", "chjana", "vicchjizzi", "puru", "assai", "spiranza", "tutti", "terra", "mmai", "supra", "randi", "tiampu", "buanu", "capu", "antoni", "santi", "cialu", "nicastrisi", "sutta", "mari", "muntagna", "mintumari", "sambiasi", "vinu", "postu", "ppua", "cca", "juarnu", "dopu", "nicastru", "vigni"]
  },
  {
    "id": "vii-sambiasii",
    "genre": "Poesia",
    "title": "I vii e lli casi ancora i Sambiasii",
    "area": "sambiase",
    "byline": "Antonio Agatone",
    "excerpt": "quandu passu 'i 'na via",
    "meaning": "Dal Bracciu alla Craparizza, la passeggiata si ferma davanti alle porte. Una tina lavata in strada e il grano steso ad asciugare bastano a riconoscere un paese che cambia.",
    "source": "agatone",
    "locator": "Sambiase.com · Antonio Agatone, prima poesia · I vii e lli casi ancora i Sambiasii",
    "words": ["via", "passu", "vrasera", "stalli", "puru", "quandu", "tutti", "anticu", "genti", "fhora", "vindigna", "tina", "acqua", "strata", "vinella", "parica", "joca", "ciucciu", "granu", "mundu", "pocu", "vuci", "vita", "pani", "cristiani", "mbeci", "juarnu", "vidiri", "curriri", "uacchji", "casa", "cavallu", "ficu"]
  },
  {
    "id": "juachi",
    "genre": "Poesia",
    "title": "I juachi \"i\" 'na vota",
    "area": "sambiase",
    "byline": "Antonio Agatone",
    "excerpt": "jucavamu assai all'ammucciatella;",
    "meaning": "Agatone fa l’inventario dei giochi di strada. Tra trottole e nascondino spunta una camicia persa giocando e, sulla soglia di casa, la madre infuriata.",
    "source": "agatone",
    "locator": "Sambiase.com · Antonio Agatone, seconda poesia · I juachi \"i\" 'na vota",
    "words": ["jucavamu", "ammucciatella", "capanni", "cumu", "quandu", "assai", "tutti", "vota", "strumbulu", "paisi", "vinella", "mamma", "biallu", "juacu", "spiciali", "stacci", "oji", "carruacciu", "dintra", "jiummi", "sira", "disgrazza", "randi", "ruga", "pocu", "casa", "pathri", "annu"]
  },
  {
    "id": "misteru",
    "genre": "Poesia",
    "title": "Misteru",
    "area": "sambiase",
    "byline": "Antonio Agatone",
    "excerpt": "guardu du' mari 'a 'ncurvatùra,",
    "meaning": "Dall’altura di Sambiase lo sguardo segue la curva del mare. Quando scende il buio, sono le rane e la musica che sale dal paese a disegnare il paesaggio.",
    "source": "agatone",
    "locator": "Sambiase.com · Antonio Agatone, sotto il titolo «Misteru» · Misteru",
    "words": ["mari", "ncurvatura", "panurama", "chianura", "duci", "luntanu", "vota", "cori", "genti", "supra", "sambiasi", "sutta", "billizzi", "pirchi", "randi", "suli", "ntuarnu", "paisi", "dintra", "oji", "vita", "casa", "muntagna", "suannu", "ricuardi"]
  },
  {
    "id": "vita-passata",
    "genre": "Poesia",
    "title": "‘A vita è ‘na passata",
    "area": "sambiase",
    "byline": "Aurelio d’Ippolito",
    "excerpt": "Madonna quantu fhacci a chilli mura!",
    "meaning": "Al cimitero i volti sulle lapidi si mettono a parlare. Le conversazioni immaginate fra vecchi amici fanno riaffiorare le rivalità e le vanità di quando erano vivi.",
    "source": "ippolito",
    "locator": "‘A vita è ‘na passata · Sambiase.com, poesia di apertura · ‘A vita è ‘na passata",
    "words": ["facci", "mura", "campusantu", "puru", "cumu", "quandu", "mancu", "duci", "simu", "tutti", "fhari", "dinari", "vita", "sugnu", "amicu", "mbeci", "morti", "vucca", "fhirmava", "muartu", "cosi", "nenti", "menti", "randi", "virita", "paria", "cca", "nissunu", "vuci", "guagliuni", "pagura", "accussi", "ritrattu-foto"]
  },
  {
    "id": "ritrattu",
    "genre": "Poesia",
    "title": "U tiampu passa e puru a vanità",
    "area": "sambiase",
    "byline": "Aurelio d’Ippolito",
    "excerpt": "N'amicu m'ha mandatu nu ritrattu,",
    "meaning": "Una fotografia di quinta elementare restituisce i bambini disposti a gradinata e il maestro accanto alla bandiera. Da un volto all’altro il poeta ricostruisce le strade prese dai compagni.",
    "source": "ippolito",
    "locator": "‘A vita è ‘na passata · Sambiase.com, poesia della foto di classe · U tiampu passa e puru a vanità",
    "words": ["amicu", "ritrattu-foto", "scalinata", "bandera", "banchi", "maestru", "vanita", "puru", "cumu", "quandu", "mancu", "simu", "tutti", "fhari", "anticu", "fattu", "facci", "mbeci", "supra", "assittati", "caru", "buanu", "cori", "vesta", "paria", "ricuardi", "sempri", "cuntianti", "sanu-detto", "malatu", "diu", "sugnu", "vita", "vidiri", "biallu", "vucca", "capilli", "pocu", "cca", "salutu", "tiampu", "virita", "uacchji"]
  },
  {
    "id": "ligea",
    "genre": "Poesia",
    "title": "A ninna a Ligea",
    "area": "lametino",
    "byline": "Francesco Gaspare La Scala",
    "excerpt": "Amara fhu lla morti E duci u cantu.",
    "meaning": "Sulla spiaggia i cavallucci marini depongono Ligea. Il canto della sirena passa a chi è rimasto sulla riva, dove un giorno saranno gli uomini a cantarle la ninna nanna.",
    "source": "lascala",
    "locator": "Sambiase.com · Francesco La Scala, dopo i versi natalizi · A ninna a Ligea",
    "words": ["morti", "cantu-voce", "cipressu", "cavalluzzi", "puru", "cumu", "duci", "simu", "tutti", "fhari", "nissunu", "vuci", "pirchi", "allura", "praja", "mari", "negghji", "suli", "stilli", "notti", "acqua", "gurna", "juri", "luna", "cori", "duluri", "uacchji", "mamma", "juarnu", "vviantu", "ricchia"]
  },
  {
    "id": "africano",
    "genre": "Poesia",
    "title": "‘A prighiera d’u Sindicu a Sant’Antoni",
    "area": "nicastro",
    "byline": "L’Africano",
    "excerpt": "S. Antoni biallu biallu",
    "meaning": "Il sindaco chiede al santo di tornare in Comune dopo le elezioni. Il poeta alterna latino e dialetto per dare alla campagna elettorale il ritmo di una preghiera.",
    "source": "festa",
    "locator": "’A Sbumba · 13 giugno 1950 · Trascrizione di Gaia Materazzo, pp. 74–76 · ‘A prighiera d’u Sindicu a Sant’Antoni",
    "words": ["biallu", "antoni", "cunsigghiari", "lizioni", "puru", "cumu", "simu", "tutti", "fhari", "monachiallu", "cca", "candila", "jamu", "cumuni", "figghiu", "dammi", "cosi", "sutta", "nasu", "mintiri", "manu", "paisi", "juri", "limuni", "randi", "fhesta", "oji", "signuri", "chjiazza", "assissori"],
    "page": 74
  },
  {
    id: "cetrioli",
    genre: "Modo di dire",
    title: "I germogli dei cetrioli",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "Va’ scurìna citròla!",
    saying: {
      translation: "Va’ a tagliare i germogli dei cetrioli!",
      topic: "Battute",
      example:
        "Dopo il terzo consiglio non richiesto su come curare l’orto, perdi la pazienza.",
    },
    meaning:
      "L’invito a tagliare i germogli dei cetrioli è un modo brusco per mandare via qualcuno.",
    source: "congedi",
    locator: "Primo capoverso, cetrioli",
    words: ["citrola", "scurina", "va"],
  },
  {
    id: "asparagi",
    genre: "Modo di dire",
    title: "A raccogliere asparagi",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "ma va ‘a spàraci",
    saying: {
      translation: "Ma va’ a raccogliere asparagi!",
      topic: "Battute",
      example:
        "Un amico ti stuzzica da tutta la mattina. Con una battuta gli fai capire che può bastare.",
    },
    meaning:
      "Si manda qualcuno a raccogliere asparagi per fargli capire che è ora di togliersi di mezzo.",
    source: "congedi",
    locator: "Primo capoverso, asparagi",
    words: ["sparaci", "va"],
  },
  {
    id: "piastrelle",
    genre: "Modo di dire",
    title: "Il gioco delle piastrelle",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "va’jòca alli stacci!",
    saying: {
      translation: "Va’ a giocare alle piastrelle!",
      topic: "Battute",
      example:
        "Un adulto cambia le regole della partita appena comincia a perdere.",
    },
    meaning:
      "Si rimanda una persona ai giochi dell’infanzia per farle notare che si comporta da bambino.",
    source: "congedi",
    locator: "Secondo capoverso, gioco delle piastrelle",
    words: ["stacci", "joca", "va"],
  },
  {
    id: "lucertole",
    genre: "Modo di dire",
    title: "A caccia di lucertole",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "va’ nchjàcca licèrti!",
    saying: {
      translation: "Va’ a catturare lucertole!",
      topic: "Battute",
      example:
        "Un amico continua a nasconderti le chiavi per scherzo. Lo mandi a giocare altrove.",
    },
    meaning:
      "L’invito ad andare a prendere lucertole serve a liquidare con una battuta chi si comporta in modo infantile.",
    source: "congedi",
    locator: "Terzo capoverso, lucertole",
    words: ["licerti", "nchjacca", "va"],
  },
  {
    id: "digiuno",
    genre: "Modo di dire",
    title: "Il digiuno di mastro Pasquale",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "Mastru Pasquàli, dumàni, dijùna!",
    saying: {
      translation: "Mastro Pasquale digiunerà domani!",
      topic: "Tempo",
      example:
        "Ogni domenica qualcuno promette che da lunedì andrà a correre. È già la quarta domenica.",
    },
    meaning:
      "Mastro Pasquale digiunerà domani. È la risposta ironica a chi rimanda di giorno in giorno un buon proposito.",
    source: "pasquale",
    locator: "Prima esclamazione, il digiuno",
    words: ["dumani", "dijuna", "mastru"],
  },
  {
    id: "tira-spingi",
    genre: "Modo di dire",
    title: "Pasquale e Maria alle prese con un peso",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "Tira, Pasquàli, e mbutta, Maria!",
    saying: {
      translation: "Tira, Pasquale, e spingi, Maria!",
      topic: "Lavoro",
      example: "Per spostare un comodino in due vi incastrate sulla porta.",
    },
    meaning:
      "Pasquale tira e Maria spinge. Si scherza su due persone che fanno fatica insieme per un lavoro che una sola sbrigherebbe prima.",
    source: "pasquale",
    locator: "Seconda esclamazione, trasporto di un peso",
    words: ["mbutta", "tira"],
  },
  {
    id: "trio-guai",
    genre: "Modo di dire",
    title: "Tre combinaguai",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "Cricchi, crùaccu e mmànicu ᾿i ᾿ncinu",
    saying: {
      translation: "Cric, croc e manico d’uncino.",
      topic: "Battute",
      example:
        "Riconosci i tre cugini che l’anno scorso hanno fatto saltare la corrente alla festa.",
    },
    meaning:
      "Due suoni e un manico d’uncino diventano i soprannomi di tre amici che insieme finiscono sempre per combinare qualche guaio.",
    source: "trii",
    locator: "Il trio e il manico dell’uncino",
    words: ["mmanicu", "ncinu"],
  },
  {
    id: "trio-oriente",
    genre: "Modo di dire",
    title: "I tre dell’Oriente",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "i tri ddi l’Ariènti",
    saying: {
      translation: "I tre dell’Oriente.",
      topic: "Relazioni",
      example:
        "Al bar entra uno dei tre amici. Prima ancora che si sieda, spuntano gli altri due.",
    },
    meaning:
      "Si dà questo nome, con una punta di sarcasmo, a tre persone che si vedono sempre insieme.",
    source: "trii",
    locator: "Il gruppo dei tre dell’Oriente",
    words: ["arienti", "tri"],
  },
  {
    id: "trio-piazza",
    genre: "Modo di dire",
    title: "I tre della piazza",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    excerpt: "i tre d’a chjazza!",
    saying: {
      translation: "I tre della piazza!",
      topic: "Relazioni",
      example:
        "Cambi strada per andare al mercato. Sulla solita panchina ci sono già tutti e tre.",
    },
    meaning:
      "Un soprannome per tre amici che si ritrovano sempre nella stessa piazza a chiacchierare e curiosare.",
    source: "trii",
    locator: "Il gruppo che si incontra in piazza",
    words: ["chjiazza", "tri"],
  },
  {
    id: "mamma-muraca",
    genre: "Poesia",
    title: "Mammà",
    byline: "Antonietta Muraca · 10 maggio 2020",
    area: "lametino",
    meaning:
      "Una figlia ricorda la madre, la malattia affrontata in silenzio e l’assenza avvertita nei passaggi della vita familiare.",
    source: "mamma",
    locator: "Poesia completa, versi numerati dal titolo",
    words: ["mamma", "miagghjiu", "fhigghjia", "pathri", "suprannumi", "fhimmina", "bunta", "scurda", "ngioventu", "laminteli", "paroli", "duluri", "niputi", "pinitianza", "tiampu", "criatura", "ammucciari", "campari", "juarnu", "cori", "carma", "principiu", "longa", "nthramenti", "sarvari", "cunzumari", "chjiusu", "capisciutu", "gudiri", "throppu", "pircio", "porti", "mumentu", "midicina", "urtima", "mathrimmuani", "bbasatu", "mbeci", "aspittari", "allura", "chjiamari", "mparari", "cridimmi", "mammarella", "nissunu", "puru", "quandu", "mancu", "tutti", "pirchi", "santu", "randi", "virita", "rispettu", "dopu", "vita", "nenti", "pirdutu", "pocu", "menti", "orammai", "mmai", "sula", "suaru", "signuri", "puazzu", "annu"],
  },
  {
    id: "saveru-borelli",
    genre: "Poesia",
    title: "Ha turnatu ’u zzu Saveru",
    byline: "Salvatore Borelli · Duci e Amaru, 1986",
    area: "sambiase",
    meaning:
      "Un emigrato torna dopo quarant’anni e percorre i luoghi dell’infanzia. Il confronto fra memoria e presente segue orti, fontane, cantine e antichi mestieri.",
    source: "boreSaveru",
    locator: "Dal libro Duci e Amaru · poesia e note riprodotte nella pagina",
    words: ["jucavamu", "fhami", "spartia", "spicchjava", "vacchi", "muli", "sdanghi", "cialu", "fhuntani", "fhirmava", "sciarretta", "vucca", "cupiallu", "strata", "adduru", "frisculu", "pignata", "larghimi", "riscuardi", "ruajuli", "ritrattava", "lattuchi", "fhuttiamu", "garagi", "arbulatura", "suduri", "purvirata", "arruniatu", "tini", "raspi", "fhraga", "fhianu", "utri", "lancelli", "juarnu", "ciucciu", "uartu", "guagliuni", "pani", "parmiantu", "mustu", "torchjiu", "trappitu", "giarra", "quandu", "assai", "paisi", "mmai", "va", "vagliu", "postu", "fhinuacchj", "sira", "amicu", "acqua", "luna", "casa", "genti", "paradisu", "paria", "ntinnu", "sunava", "vviantu", "mbeci", "jiasa", "povaru", "santu", "santi", "nissunu", "sempri", "cani", "strazzatu", "annu", "scalinata"],
  },
  {
    id: "carrualu-lascala",
    genre: "Racconto",
    title: "U carrualu d’u Vuascu",
    byline: "Francesco Gaspare La Scala · 2 agosto 2019",
    area: "sambiase",
    meaning:
      "Il microdramma attraversa una strada rurale del Vuascu al tramonto. Animali, colture e lavoro nei campi compongono una scena dichiaratamente scritta in sambiasino.",
    source: "lascala",
    locator: "Brano arcaico · Micro Dramma Sambiasino",
    words: [
      "carrualu",
      "licerti",
      "carvunari",
      "rizzi",
      "cicali",
      "runduni",
      "pampini",
      "piarsichi",
      "muzzuni",
      "negghji",
      "stilli",
      "suli",
      "alivi",
      "fhinuacchj",
    ],
  },
  {
    id: "vicino-prospero",
    excerpt: "quandu 'u vicìnu teni 'addùru ti ndi veni",
    saying: {
      translation: "Quando il vicino sta bene, te ne arriva il profumo.",
      topic: "Relazioni",
      example:
        "Il vicino ha raccolto più fichi del solito. La sera ne trovi un cestino sulla soglia.",
    },
    genre: "Proverbio",
    title: "Il benessere del vicino",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "La prosperità di una famiglia finisce per produrre qualche beneficio anche nel vicinato. Il proverbio invita a non guardarla con invidia.",
    source: "sesto",
    locator: "Vicinato, terzo proverbio e spiegazione",
    words: ["vicinu", "adduru"],
  },
  {
    id: "prestiti-vizi",
    excerpt: "si vua acquistàri 'nimicizzi, 'mpresta dinàri e rriprìndi vizzi",
    saying: {
      translation: "Se vuoi farti dei nemici, presta denaro e rimprovera i vizi.",
      topic: "Relazioni",
      example:
        "Un amico ti chiede un prestito e ti torna in mente come si è concluso l’ultimo.",
    },
    genre: "Proverbio",
    title: "Prestiti e rimproveri",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "Prestare denaro e censurare i difetti altrui è presentato come un modo sicuro per guastare i rapporti.",
    source: "sesto",
    locator: "Prestiti e vizi, proverbio e spiegazione",
    words: ["nimicizzi", "mpresta", "rriprindi", "vizzi", "dinari"],
  },
  {
    id: "santo",
    genre: "Poesia",
    title: "Santu miraculusu e giuviniallu",
    byline: "T. Cianflone · 12 giugno 1923",
    area: "nicastro",
    excerpt: "T’arma tusèlli e buffetti ccu rosi",
    meaning:
      "La città prepara per il santo baldacchini e tavoli con le rose. L’autore intreccia il racconto della festa alle richieste di grazia degli abitanti.",
    source: "festa",
    page: 65,
    locator:
      "Dall’incipit, pp. 65–68. La Nuova Stampa, n. 7, trascritta in Materazzo",
    words: ["tuselli", "buffetta", "panarella", "cunzari", "cusiri", "a-murra", "puliaju", "cantinera", "nicastru", "risulu", "strata", "scazuni", "carcassi", "quintina", "spicuni", "arrasa", "jiasa", "vinu", "mammama", "miraculusu", "giuviniallu", "annu", "rividinu", "biallu", "cunfidanu", "malannu", "viti", "ficu", "gigghii", "dintra", "muriri", "cantandu", "sarmi", "diciandu", "sintianu", "tramuntana", "genti", "sempri", "rosi", "cosi", "mancari", "supra", "bambinu", "rivutari", "mutari", "distinu", "scanza", "canusci", "affettu", "randi", "matinu", "livatu", "cantu-luogo", "maistusi", "sparammi", "giruni", "fuachi", "custusi", "valluni", "fiacculata", "chiantatu", "figghiu", "gridandu", "ricchia", "fatiga", "fazzu", "arcu", "russi", "accussi", "giuvinella", "nicastrisi", "billizzi", "crisciu", "carizzi", "sacciu", "stirari", "cucinari", "nfini", "fera", "arrubbari", "portafogghii", "imbrogghii", "auza", "carni", "mortacina", "diri", "suspiri", "spiciali", "mali", "spisi", "priastu", "cumitatu", "unurari", "vutu", "viarsi", "sarvaggia", "aspittari", "chjiamari", "puru", "assai", "tutti", "fhari", "santu", "manu", "mundu", "cori", "fattu", "antoni", "vurzuni", "miraculi", "guai", "sugnu", "casa", "maritu", "accattari", "grazzia", "ciarcu", "buanu", "caru", "campari", "cantari", "erva", "lluci"],
  },
  {
    id: "borelli",
    genre: "Poesia",
    title: "Unn' era ppi lla mamma chi ciangia",
    byline: "Salvatore Borelli · Duci e Amaru",
    area: "sambiase",
    excerpt: "Làmpadi e candili, rosi e cardinali",
    meaning:
      "Tra lumini e fiori, un uomo incontra una donna al cimitero. Il ricordo della madre lascia affiorare l’amarezza per le differenze sociali che si vedono anche sulle tombe.",
    source: "riti",
    locator: "Poesia riportata da Ruberto, nota 9",
    words: ["ciangia", "juarnu", "juri", "fragune", "candili", "rosi", "tomma", "puru", "cumu", "mancu", "tutti", "terra", "fhari", "mamma", "jamu", "truvari", "santi", "annu", "sanu", "ritrattu-foto", "mastru", "vicinu", "jurnata", "capilli", "dopu", "pocu", "sutta", "morti", "sordi", "menti"],
  },
  {
    id: "pioggia",
    genre: "Filastrocca",
    title: "Chjòvi, chjòvi ccu llu suli",
    byline: "Tradizione orale · raccolta da Francesco Polopoli",
    area: "lametino",
    excerpt: "‘A Madonna cogli jjùri!",
    meaning:
      "Piove mentre splende il sole e la Madonna raccoglie i fiori. Polopoli ricorda il ritornello cantato dai bambini sorpresi da un acquazzone di primavera.",
    source: "rime",
    locator: "Terza filastrocca",
    words: ["chjovi", "suli", "juri"],
  },
  {
    id: "sabbia",
    genre: "Filastrocca",
    title: "Il forno di sabbia",
    byline: "Tradizione orale · raccolta da Francesco Polopoli",
    area: "lametino",
    excerpt: "fhammi fhàr’ ‘u panicìallu!",
    meaning:
      "Un pugno coperto di sabbia umida diventa un forno. Si chiede al forno un piccolo pane e si sfila la mano cercando di non far crollare la volta.",
    source: "rime",
    locator: "Quarta filastrocca, titolo redazionale",
    words: ["fhurniciallu", "paniciallu"],
  },
  {
    id: "coccinella",
    genre: "Filastrocca",
    title: "La coccinella",
    byline: "Tradizione orale · raccolta da Francesco Polopoli",
    area: "lametino",
    excerpt: "Papuzzìallu ‘i Santu Nicola",
    meaning:
      "Quando una coccinella saliva sulla mano le si rivolgeva una piccola formula di buon augurio, finché prendeva il volo.",
    source: "rime",
    locator: "Cantilena portafortuna, titolo redazionale",
    words: ["papuzziallu"],
  },
  {
    id: "mestieri",
    genre: "Filastrocca",
    title: "Il vino e le terraglie",
    byline: "Tradizione orale · riportata da Francesco Polopoli",
    area: "lametino",
    excerpt: "a Nicastru pignatelli e vozzi",
    meaning:
      "A ogni città viene associata una produzione. Dopo Napoli e Catanzaro, il racconto si ferma sulle ceramiche di Nicastro e sul vino di Sambiase.",
    source: "pigna",
    locator: "Apertura dell’articolo, titolo redazionale",
    words: ["nicastru", "vozza", "sambiasi", "vinu"],
  },
  {
    id: "medico",
    saying: {
      translation: "Mentre il medico studia, il malato se ne va.",
      topic: "Tempo",
      example:
        "Siete ancora a discutere su quale treno prendere e intanto è partito anche l’ultimo.",
    },
    genre: "Proverbio",
    title: "Il medico e il malato",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    area: "nicastro",
    excerpt: "Anzina ca u miadicu studia, u malatu si nda va",
    meaning:
      "Mentre il medico continua a studiare il caso, il malato muore. Un modo per dire che, a forza di ragionare, si può perdere il momento di agire.",
    source: "proverbi",
    locator: "Detto di apertura riportato nella recensione, titolo redazionale",
    words: ["miadicu", "malatu"],
  },
  {
    id: "pentola",
    saying: {
      translation: "I guai della pentola li conosce il cucchiaio che ci gira dentro.",
      topic: "A tavola",
      example:
        "Tutti hanno un consiglio per chi si prende cura di un familiare. Chi passa le notti in bianco è uno solo.",
    },
    genre: "Proverbio",
    title: "I guai della pentola",
    byline: "Tradizione orale · riportata da Francesco Polopoli",
    area: "lametino",
    excerpt: "’i guai d’ ‘a pignata ‘i sa lla cucchjara ca cci ròta",
    meaning:
      "Solo il cucchiaio che gira nella pentola ne conosce i guai. Per capire una difficoltà bisogna averla vissuta da vicino.",
    source: "pigna",
    locator: "Proverbio dopo la filastrocca, titolo redazionale",
    words: ["pignata", "cucchjara"],
  },
  {
    id: "vendemmia",
    genre: "Poesia",
    title: "‘A vindigna",
    byline: "Antonietta Muraca · 2020",
    area: "lametino",
    excerpt: "L’acqua nthra a vozza a si rimpriscari",
    meaning:
      "L’acqua si rinfresca nella brocca. Il pranzo condiviso interrompe il lavoro della vendemmia e riunisce i parenti prima di portare l’uva in cantina.",
    source: "vindigna",
    locator: "Poesia, dalla partenza alla pigiatura",
    words: ["vindigna", "rappu", "ciucciu", "vozza", "jiascariallu", "vinu", "panaru", "fhuarbici", "fhilari", "coccia", "minzighjiuarnu", "fhurmaggiu", "pani", "alivi", "parmiantu", "mustu", "torchjiu", "vutti", "varriali", "thravasari", "niguri", "mpinduti", "nonnu", "allimpiadi", "setti", "motocoltivatori", "cassoni", "zza", "zzu", "attaccatu", "fhriscu", "scindianu", "gabbijittella", "tagghjiavanu", "curtella", "spizzava", "cariola", "nzina", "aiutari", "bbiviri", "nterra", "nasu", "stomacu", "pumaduari", "spaccati", "sardi", "salati", "baccala", "fhrijiutu", "fhrittata", "patati", "pezza", "ammaccati", "rimpriscari", "bicchiriari", "cantina", "pinzari", "piadi", "pistariari", "pacianza", "orammai", "parintatu", "mmai", "sbagu", "cambiatu", "turnari", "fhatiga", "puru", "cumu", "quandu", "assai", "tutti", "fhari", "tiampu", "pathri", "priastu", "supra", "postu", "sempri", "acqua", "jiri", "casa", "purtava", "dopu", "simana", "paria", "annu", "campari", "miagghjiu", "tandu", "fhatigari", "mundu"],
  },
  {
    id: "spiaggia",
    genre: "Memoria",
    title: "Cumu jiamu alla praja navota",
    byline: "Francesco Domenico Mete · 2019",
    area: "lametino",
    excerpt: "na’ ciambra dove ci si spogliava",
    meaning:
      "Il racconto ripercorre le gite al mare degli anni Cinquanta e Sessanta. Una volta staccato l’asino, la famiglia trasformava la carretta in uno spogliatoio.",
    source: "praja",
    locator: "Ricordo delle gite estive",
    words: [
      "praja",
      "sciarretta",
      "pasta-chjina",
      "mulingiana",
      "ciucciu",
      "ciambra",
      "jiascariallu",
      "vinu",
      "dopu",
      "filera",
      "fhazizza",
      "vrasoli",
      "siccati",
      "capaccualli",
      "musci",
      "priparati",
      "passaggiu-a-livellu",
      "miluni",
      "vagnata",
      "jurnata",
    ],
  },
  {
    id: "trottole",
    genre: "Racconto",
    title: "Fhilici, dua strumbula shi fhici",
    byline: "Francesco La Scala",
    area: "lametino",
    excerpt: "i mazzi a sti dua strumbula",
    meaning:
      "Fhilici ha due trottole nuove. Per far montare le punte scende dalla Miraglia con un amico. Alla pescheria sentono gridare «strumbuli». Il venditore sta offrendo sgombri. Dal fabbro devono aspettare il loro turno dietro un asino che si fa mettere i ferri. Una delle trottole servirà a prendere i colpi al posto dell’altra.",
    source: "trottola",
    locator: "Racconto e spiegazioni linguistiche in calce",
    words: ["strumbulu", "streuzu", "stranghjiari", "fhera", "mazza-punta", "fhorgia", "supra-manu", "tira-lazzu", "sarvu-piconi", "strumbi"],
  },
  {
    id: "vescovo",
    genre: "Racconto",
    title: "Cola e lu viscuvu",
    byline: "Francesco Domenico Mete · 2019",
    area: "lametino",
    excerpt: "Tuttu ppi Cola",
    meaning:
      "Il vescovo pretende che una sola paga basti per sfamare lui, il servitore e l’asino. Cola piega a proprio vantaggio il patto e infine le parole del padrone.",
    source: "cola",
    locator: "Storia raccontata al braciere",
    words: ["viscuvu", "ciucciu", "juarnu", "liattu"],
  },
  {
    id: "rosario-francesco",
    genre: "Canto popolare",
    title: "Rosario a san Francesco",
    byline: "Tradizione orale sambiasina · trascrizione di Sambiase.com",
    area: "sambiase",
    meaning:
      "Le invocazioni seguono i grani del rosario. Nella seconda decade il santo coltiva un orto. I fiori, che in altri testi ornano gli altari, qui crescono sotto le sue mani.",
    source: "canti",
    locator: "Rosario, apertura e seconda decade",
    words: ["jiasa", "giardiniari", "uartu", "juri"],
  },
  {
    id: "canto-francesco",
    genre: "Canto popolare",
    title: "Canto biografico su san Francesco di Paola",
    byline: "Tradizione orale sambiasina · trascrizione di Sambiase.com",
    area: "sambiase",
    meaning:
      "Dopo l’infanzia di Francesco il canto racconta il viaggio verso Milazzo. Un marinaio chiede denaro per il passaggio. Il santo stende il mantello sull’acqua e lo usa per attraversare lo Stretto.",
    source: "canti",
    locator: "Canto biografico, dall’infanzia all’incontro con i due giovani",
    words: ["picirillo", "cummiantu", "dinari", "juarnu", "candili"],
  },
  {
    id: "patrono-davoli",
    genre: "Poesia",
    title: "U patruni ‘i Sambiasi",
    byline: "Franco Davoli · Si cci piansu",
    area: "lametino",
    meaning:
      "A giugno, fra i fiori, il patrono attraversa Sambiase. Il poeta lo immagina al lavoro giorno e notte per le famiglie che gli chiedono pace.",
    source: "davoli",
    locator: "U patruni ‘i Sambiasi, dalla prima all’ultima strofa",
    words: ["jiasa", "juri", "fhatigaturi", "juarnu", "giugnu", "sambiasi", "misi", "cumu", "tutti", "vidiri", "giuviniallu", "strata", "biallu", "ammianzu", "signuri", "notti", "ntuarnu", "paci", "casa"],
  },
  {
    id: "saluti-davoli",
    genre: "Canto d’autore",
    title: "Saluti da’ Calabria",
    byline: "Franco Davoli · Si cci piansu",
    area: "lametino",
    meaning:
      "Chi canta porta il saluto della Calabria ai suoi emigrati. La terra li ha visti partire ragazzi e li invita a tornare con i capelli bianchi. La raccolta presenta il testo come canto folk.",
    source: "davoli",
    locator: "Saluti da’ Calabria, ritornello e strofa sugli emigrati",
    words: ["cori", "lluntani", "guagliuni", "fhatigaturi"],
  },
  {
    id: "festa-bella",
    genre: "Poesia",
    title: "M’arricuardu a fhesta da Bella",
    byline: "Antonietta Muraca",
    area: "lametino",
    meaning:
      "L’otto settembre una bambina percorre con la nonna le strade della Bella. Dopo i dolci, la messa e il pranzo in famiglia, il racconto segue la processione fino alla tarantella in piazza.",
    source: "bella",
    locator: "Dalla visita ai parenti al ballo in piazza",
    words: ["fhesta", "ppua", "chjiazza", "jiasa", "ninnu", "prucissioni", "juarnu", "juri", "guagliuni", "organettu", "menti", "settembri", "manu", "parianti", "purtava", "cuntianti", "rigalari", "caramelli", "manuzzi", "saccarelli", "chjioscariallu", "sistimatu", "birricella", "gazzusella", "fhuntanella", "dumandari", "discurziari", "ntinnu", "campani", "paisani", "cumandata", "lestu", "postu", "capilli", "janchi", "gunnella", "madunnella", "ringrazziava", "nisciuta", "vesta", "vistitura", "spandia", "tavulati", "assiami", "assittati", "rispittari", "thradizzioni", "lluminata", "appriassu", "sunava", "rusaru", "artarini", "passata", "signuri", "barcuni", "tilaru", "dammascati", "fhini", "caminata", "biniditta", "trasuta", "cuminciava", "parcu", "fhorti", "abballari", "mbustini", "suttani", "mantisini", "fhazzulittuni", "tarantella", "suannu", "rispettu", "divuzzioni", "ghjiriti", "ciarbialli", "puru", "cumu", "assai", "tutti", "paisi", "sempri", "accussi", "fhirmava", "missa", "citu", "grazzia", "subitu", "mamma", "uamini", "adduru", "casa", "mancari", "sutta", "ammianzu", "via", "gridandu", "rosi", "longa", "supra", "vuci", "annu", "aspittari", "panni", "genti", "suprannumi", "lluci"],
  },
  {
    id: "partenza-galli",
    genre: "Poesia",
    title: "Il ricordo di una partenza",
    byline: "Dario Galli · attribuzione della trascrizione online",
    area: "nicastro",
    meaning:
      "Il ricordo degli occhi e delle mani della persona amata riporta il poeta al momento della separazione. Nella seconda strofa ricùardi passa da verbo a sostantivo.",
    source: "galli",
    locator:
      "29 marzo 2010, ore 8.59, testo di Catini. Titolo redazionale, in attesa di riscontro a stampa",
    words: ["tiagnu", "cori", "ti-ndi-ricuardi", "uacchji", "ricuardi", "ppartuta", "pena", "guardava", "chjari", "cancilluzzu", "pirsiana", "puru", "cumu", "quandu", "luntanu", "spiranza", "manu", "dintra", "sugnu", "puzzu", "strata", "petra", "urtima", "vota", "casa", "joca", "juarnu", "pirchi", "juri", "cani", "notti", "sula", "dumandari", "mmai", "campari", "suli", "vviantu"],
  },
  {
    id: "detto-costa",
    excerpt:
      "prima mi sìarvu, iu, Ggiuànn’ ‘i Costa e, ppùa, ndì ‘mbìtu amìci, si ndi resta!",
    saying: {
      translation: "Prima mi servo io, Giovanni di Costa, poi invito gli amici, se ne resta!",
      topic: "A tavola",
      example:
        "Al taglio della torta qualcuno tiene per sé la fetta più grande e poi chiede chi ne vuole.",
    },
    genre: "Detto",
    title: "Prima mi sìarvu",
    byline: "Attribuito a Giovanni Costa · raccolto da Francesco Polopoli",
    area: "sambiase",
    meaning:
      "Chi si serve per primo promette di invitare gli amici se resterà qualcosa. Il detto ironizza su una generosità che comincia solo dopo aver soddisfatto i propri desideri.",
    source: "costa",
    locator: "Distico finale, titolo ricavato dall’incipit",
    words: ["mi-siarvu", "ppua", "mbitu"],
  },
  {
    id: "rosa-costabile",
    genre: "Poesia in italiano",
    title: "La rosa nel bicchiere",
    byline: "Franco Costabile",
    area: null,
    meaning:
      "Costabile ritrae la Calabria attraverso oggetti e scene di ogni giorno. Le carrette e la spiaggia richiamano le gite al mare raccontate da Francesco Domenico Mete. Dalla voce praja si può leggere il suo ricordo.",
    source: "costabile",
    locator:
      "Dall’organetto iniziale alle immagini dell’estate e di san Francesco",
    parallels: {
      organettu: "organetto",
      liattu: "letto",
      vinu: "Vino",
      fhesta: "festa",
      sciarretta: "Carrette",
      praja: "spiaggia",
      suli: "sole",
    },
  },
  {
    id: "tasse",
    genre: "Poesia",
    title: "Una preghiera sulle tasse comunali",
    byline: "La Nuova Stampa · Nicastro, 12 giugno 1923",
    area: "nicastro",
    meaning:
      "In una preghiera satirica gli abitanti affidano al santo le loro lamentele sulle tasse del dopoguerra. I nomi degli organi comunali entrano così nel linguaggio di una supplica.",
    source: "festa",
    page: 69,
    locator:
      "Titolo redazionale · Materazzo, pp. 69–70, nota 124, n. 7 del giornale",
    words: ["cunsigghiu-cumunali", "bilanciu-cumunali", "giunta-cumunali", "sindicu", "assissori", "sciugghiri", "assicutari", "fuijri", "cumbricula", "paisi", "ruina", "dogghia", "stintina", "acciziunali", "partiti", "casa-cumunali", "pisi", "populu", "mmpigati", "sapiri", "virita", "ginirali", "pesta", "qualeru", "spindutu", "cunumia", "santu", "cumu", "fhari", "antoni", "ciarcu", "caru", "mmai", "santi", "via"],
  },
  {
    id: "cerio",
    genre: "Poesia",
    title: "U Ceriu a Sant’Antoni",
    byline: "La Nuova Stampa · Nicastro, 20 giugno 1925",
    area: "nicastro",
    meaning:
      "Per l’offerta del cero il poeta si aspetta un corteo solenne. A fargli contare i presenti e gli assenti, con ironia, è il contrasto tra il cerimoniale e il piccolo seguito del sindaco.",
    source: "festa",
    page: 70,
    locator: "Materazzo, pp. 70–72, nota 131, n. 22 del giornale",
    words: ["sindicu", "cumuni", "ceriu", "guagliuni", "jiasa", "sponza", "mbrema", "bersagghieri", "ucchiali", "nguantati", "corsu", "sindicuni", "surtantu", "affari", "prisintava", "tri", "vutava", "manca", "facci", "jiri", "fulla", "cassa", "puru", "assai", "duci", "tutti", "anticu", "antoni", "manu", "ppua", "dintra", "piattu", "santu", "genti", "parra", "nicastrisi", "oji", "sugnu", "amicu", "paisi", "cadiri", "sacciu", "nenti", "riccu", "pizzenti", "guai", "nicastru", "uacchji"],
  },
  {
    id: "natale-borelli",
    genre: "Poesia",
    title: "Quandu vinia Natali",
    byline: "Salvatore Borelli",
    area: "sambiase",
    meaning:
      "L’arrivo del Natale si sente dai passi di chi corre alla novena. Le voci dei cantori si fermano davanti alle case e al rumore del portone segue l’arrivo dei doni.",
    source: "bore",
    locator:
      "Raccolta di poesie, sotto il titolo in maiuscolo · versi contati dal primo della poesia",
    words: ["dicembri", "natali", "strata", "nuvena", "zzocculi", "tappini", "sirinati", "strina-canto", "zampogni", "capadannu", "sgrusciu", "grispelli", "juarnu", "fragune", "crucetti", "mianduli", "fhari-gabbu", "strina-dono", "vuci", "pruthumava", "ppuru", "allirghizza", "cristiani", "scialli", "mantillini", "scuru", "zzancu", "lluci", "ncatrambati", "manigliuni", "spurtuni", "abbrazzati", "affratillati", "fratillanza", "riligioni", "cumu", "fhari", "panni", "manu", "casa", "chjari", "baccala", "cuntianti"],
  },
  {
    id: "vigilia",
    genre: "Poesia",
    title: "A Vijilia i Natali",
    byline: "Antonella Muraca · 24 dicembre 2020",
    area: "lametino",
    meaning:
      "La Vigilia si racconta seguendo l’odore della frittura, i piatti che arrivano in tavola e le chiacchiere dei commensali. Il suono della campana porta la famiglia a messa.",
    source: "vij",
    locator:
      "Firma in calce alla poesia · numerazione dal primo verso dopo il titolo",
    words: ["vijilia", "natali", "fhesta", "adduru", "grispelli", "mullica", "fhrissura", "angilli", "alivi", "fhinuacchj", "arangi", "pastilli", "ciciaru", "ariganu", "cuallu", "crucetti", "pignulata", "missa", "menzannotti", "mbambiniallu", "sunava", "campana", "quandu", "duci", "spiranza", "tutti", "manu", "cosi", "sardi", "aspittari", "fhini", "baccala", "assiami", "siccati", "spaccati", "supra", "cantari", "accussi", "notti", "paci", "signuri", "figghiu", "lluci"],
  },
  {
    id: "tozzi",
    excerpt: "a ccasa 'i pizzenti 'u' mmanca strozza",
    saying: {
      translation: "A casa dei poveri un boccone non manca.",
      topic: "A tavola",
      example: "Passa un amico mentre scoli la pasta. Prendi un altro piatto.",
    },
    genre: "Proverbio",
    title: "Un pezzo di pane per l’ospite",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "Anche chi ha pochissimo trova un boccone da offrire al vicino. La scena è quella di una visita inaspettata all’ora di pranzo.",
    source: "sesto",
    locator: "Titolo redazionale · ospitalità, secondo proverbio",
    words: ["pizzenti", "strozza", "casa"],
  },
  {
    id: "figlioccio",
    excerpt: "mùartu 'u cumparìallu 'u' ssimu cchjù ccumpàri",
    saying: {
      translation: "Morto il figlioccio, non siamo più compari.",
      topic: "Relazioni",
      example:
        "Dopo la perdita del figlioccio, le due famiglie che si vedevano ogni domenica hanno smesso di frequentarsi.",
    },
    genre: "Proverbio",
    title: "Quanto dura il comparatico",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "Il detto racconta con amarezza che, alla morte del bambino, si scioglie anche il legame tra i genitori e i padrini.",
    source: "sesto",
    locator: "Titolo redazionale · comparatico, primo proverbio",
    words: ["cumpariallu", "ccumpari", "muartu"],
  },
  {
    id: "rione",
    excerpt: "muglièri 'i ruga e ccumpàri 'i Roma",
    saying: {
      translation: "Moglie del vicinato e compare di Roma.",
      topic: "Relazioni",
      example:
        "A un matrimonio si scherza sulla scelta del compare che abita proprio alla porta accanto.",
    },
    genre: "Proverbio",
    title: "La moglie del rione e il compare di Roma",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "Alla vicinanza desiderata per la sposa il detto oppone la distanza consigliata per il compare. Roma, spiega Sesto, vale per un posto molto lontano.",
    source: "sesto",
    locator: "Titolo redazionale · comparatico, secondo proverbio",
    words: ["muglieri", "ruga", "ccumpari"],
  },
  {
    id: "acqua-mulino",
    excerpt: "ognùnu tira ll'acqua allu mulìnu sua",
    saying: {
      translation: "Ognuno tira l’acqua al proprio mulino.",
      topic: "Lavoro",
      example:
        "Si preparano i turni. Chi scrive il calendario si è tenuto tutte le domeniche libere.",
    },
    genre: "Proverbio",
    title: "L’acqua al proprio mulino",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "Chi devia l’acqua per far girare la propria macina può lasciare gli altri all’asciutto. È l’immagine di chi guarda soltanto al proprio interesse.",
    source: "sesto",
    locator: "Titolo redazionale · egoismo, primo proverbio",
    words: ["mulinu", "acqua"],
  },
  {
    id: "soccorso",
    excerpt: "amàru chi teni bbisùagnu e ccerca aiùtu",
    saying: {
      translation: "Povero chi ha bisogno e chiede aiuto.",
      topic: "Relazioni",
      example:
        "Per il trasloco si erano offerti in dieci. Il giorno delle scatole non si presenta nessuno.",
    },
    genre: "Proverbio",
    title: "Quando si chiede aiuto",
    byline: "Santo Sesto · raccolta e commento",
    area: "lametino",
    meaning:
      "Secondo Sesto lo ripete amareggiato chi ha chiesto una mano e si è sentito rispondere di no o ha ricevuto ben poco.",
    source: "sesto",
    locator: "Titolo redazionale · egoismo, secondo proverbio",
    words: ["amaru", "bbisuagnu", "aiutu"],
  },
  {
    id: "sarto",
    excerpt: "U mastru custuliri perdi l'acu e si gratta lla capu.",
    saying: {
      translation: "Il sarto perde l’ago e si gratta la testa.",
      topic: "Lavoro",
      example:
        "La sarta ha già preso tutte le misure e tagliato il tessuto. Adesso non trova più l’ago.",
    },
    genre: "Proverbio",
    title: "Il sarto senza ago",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "Il sarto si gratta la testa dopo aver perso l’ago. Basta smarrire l’attrezzo più piccolo perché anche un maestro del mestiere si trovi in difficoltà.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 1 contando dall’alto",
    words: ["mastru-custuliri", "acu", "capu", "perdi", "gratta", "mastru"],
  },
  {
    id: "truogolo",
    excerpt: "U puarcu mangia e arruazzula llu scifhu.",
    saying: {
      translation: "Il maiale mangia e rovescia il truogolo.",
      topic: "Animali",
      example:
        "Un amico ti presta la macchina e gliela riporti col serbatoio vuoto.",
    },
    genre: "Proverbio",
    title: "Il maiale e il truogolo",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "Dopo aver mangiato, l’animale rovescia il recipiente che gli ha appena dato da vivere. Il gesto suggerisce l’ingratitudine.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 10 contando dall’alto",
    words: [
      "puarcu",
      "scifhu",
      "arruazzula",
    ],
  },
  {
    id: "padella",
    excerpt: "Chi si strica alla frissura si tingi.",
    saying: {
      translation: "Chi si strofina alla padella si sporca.",
      topic: "Relazioni",
      example:
        "Hai passato il pomeriggio con quelli che hanno combinato il guaio. Ora chiedono spiegazioni anche a te.",
    },
    genre: "Proverbio",
    title: "La padella che lascia il segno",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "Lo sporco della padella resta addosso a chi ci si strofina. L’immagine invita a fare attenzione alle compagnie che si frequentano.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 24 contando dall’alto",
    words: [
      "fhrissura",
      "tingi",
    ],
  },
  {
    id: "acqua-passata",
    excerpt: "Acqua passata un macina mulinu.",
    saying: {
      translation: "L’acqua passata non fa girare il mulino.",
      topic: "Tempo",
      example:
        "Ripensi a cosa avresti potuto dire a un colloquio ormai finito.",
    },
    genre: "Proverbio",
    title: "Quando l’acqua è già passata",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "La corrente, una volta oltrepassata la ruota, non può più azionare la macina. Un’immagine per le occasioni perdute.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 26 contando dall’alto",
    words: ["mulinu", "macina", "acqua"],
  },
  {
    id: "olio-vino",
    excerpt: "Vinu viacchju, ma uagliu nuavu.",
    saying: {
      translation: "Vino vecchio, ma olio nuovo.",
      topic: "A tavola",
      example:
        "È arrivato l’olio del frantoio. Per le bruschette si apre la latta di oggi e si stappa una bottiglia di qualche anno fa.",
    },
    genre: "Proverbio",
    title: "L’età del vino e dell’olio",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "A chi si mette a tavola il detto suggerisce di scegliere il vino invecchiato e l’olio della nuova raccolta.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 32 contando dall’alto",
    words: ["viacchju", "uagliu", "nuavu", "vinu"],
  },
  {
    id: "incudine",
    excerpt: "Quandu si 'ncujina statti, quandu si martiallu vatti.",
    saying: {
      translation: "Quando sei incudine sta’ fermo, quando sei martello batti.",
      topic: "Lavoro",
      example:
        "Da apprendista hai dovuto accettare gli orari degli altri. Adesso tocca a te stabilire i turni.",
    },
    genre: "Proverbio",
    title: "L’incudine e il martello",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "C’è un momento in cui bisogna reggere i colpi e un altro in cui si può battere il ferro. A ogni attrezzo corrisponde un modo di agire.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 33 contando dall’alto",
    words: [
      "ncujina",
      "martiallu",
      "vatti",
      "statti",
    ],
  },
  {
    id: "calore",
    excerpt: "U suli a chini vidi scarfa.",
    saying: {
      translation: "Il sole scalda chi vede.",
      topic: "Tempo",
      example:
        "È inverno. Al bar sposti la sedia di mezzo metro per trovare un po’ di sole.",
    },
    genre: "Proverbio",
    title: "Chi vede il sole",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "Il sole scalda chi raggiunge con la sua luce. Il detto gli attribuisce occhi con cui riconoscere le persone che ha davanti.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 38 contando dall’alto",
    words: ["suli", "scarfa"],
  },
  {
    id: "ospitalita",
    excerpt: "Acqua, fuacu e pani un si neganu mancu alli cani.",
    saying: {
      translation: "Acqua, fuoco e pane non si negano nemmeno ai cani.",
      topic: "A tavola",
      example:
        "Un passante chiede un bicchiere d’acqua. Lo fai entrare e gli offri anche del pane.",
    },
    genre: "Proverbio",
    title: "Le tre cose che si offrono a tutti",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning:
      "Acqua, fuoco e pane sono tanto necessari che il detto li vorrebbe assicurati persino agli animali.",
    source: "scene",
    page: 1,
    locator:
      "Titolo redazionale · Scene di vita, p. 1, detto 45 contando dall’alto",
    words: ["fuacu", "pani", "neganu", "acqua", "cani"],
  },
  {
    id: "barili",
    excerpt: "Quandu i ciucci si liticanu i varrili si rumpinu.",
    saying: {
      translation: "Quando gli asini litigano si rompono i barili.",
      topic: "Animali",
      example: "Due soci litigano e a restare senza paga sono i dipendenti.",
    },
    genre: "Detto",
    title: "La lite degli asini",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    meaning:
      "Mentre gli asini litigano, a rompersi sono i barili. Polopoli lo riferisce alle conseguenze che le decisioni dei potenti hanno su chi dipende da loro.",
    source: "anim",
    locator: "Titolo redazionale · primo detto, con spiegazione",
    words: ["ciucciu", "liticanu", "varriali", "rumpinu"],
  },
  {
    id: "pecora",
    excerpt: "Si pìacura ti fhai, lupu ti mangia.",
    saying: {
      translation: "Se ti fai pecora, il lupo ti mangia.",
      topic: "Animali",
      example:
        "Hai accettato di coprire un turno per cortesia. Adesso ti chiedono di farlo ogni sabato.",
    },
    genre: "Detto",
    title: "La pecora e il lupo",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    meaning:
      "Il detto mette in guardia da un’eccessiva arrendevolezza. Chi si comporta da pecora si espone all’appetito del lupo.",
    source: "anim",
    locator: "Titolo redazionale · secondo detto, con spiegazione",
    words: ["piacura", "lupu"],
  },
  {
    id: "pesce",
    excerpt: "’U pisci feti da capu.",
    saying: {
      translation: "Il pesce puzza dalla testa.",
      topic: "Animali",
      example:
        "Il responsabile si lamenta dei ritardi, ma è sempre l’ultimo ad arrivare.",
    },
    genre: "Detto",
    title: "La testa del pesce",
    byline: "Francesco Polopoli · raccolta e commento",
    area: "lametino",
    meaning:
      "Da quale parte del pesce viene il cattivo odore? La risposta diventa un modo per ricordare che chi comanda dà l’esempio.",
    source: "anim",
    locator: "Titolo redazionale · quarto detto, con spiegazione",
    words: ["pisci", "feti", "capu"],
  },
  {
    id: "favola-lupo",
    genre: "Favola",
    title: "Il lupo e la gru",
    byline: "Francesco Polopoli · riscrittura in dialetto",
    area: "lametino",
    meaning:
      "Un osso rimane in gola al lupo. La gru lo estrae ma, invece di una ricompensa, riceve il consiglio di rallegrarsi di essere uscita viva dalle sue fauci.",
    source: "lupo",
    locator: "Riscrittura dialettale, prima della postilla etimologica",
    words: [
      "lupu",
      "juarnu",
      "uassu",
      "cannarozza",
      "vuci",
      "quazari",
      "picurella",
      "cuallu",
      "luangu",
      "vucca",
      "beni",
      "sanu",
      "mpacchjiau",
      "disperau",
      "affucatu",
      "morti",
      "paria",
      "umili",
      "vidiri",
      "prumittia",
      "munti",
      "gru",
      "calau",
      "pirchi",
      "dissi",
      "cacciatu",
    ],
  },
  {
    id: "favola-corvo",
    genre: "Favola",
    title: "Il corvo e la volpe",
    byline: "Francesco Polopoli · riscrittura in dialetto",
    area: "lametino",
    meaning:
      "La volpe loda le piume del corvo e finge di volerlo sentire cantare. Il corvo apre il becco e lascia cadere proprio ciò che la volpe voleva.",
    source: "corvo",
    locator: "Riscrittura dialettale, prima della postilla etimologica",
    words: [
      "prijari",
      "cuarvu",
      "arvuru",
      "murzicchjiu",
      "fhurmaggiu",
      "fhurnesta",
      "vurpi",
      "pinni",
      "vuci",
      "vucca",
      "casu",
      "piggljia",
      "lucenti",
      "purtamentu",
      "vortu",
      "mancamentu",
      "aggilluzzi",
      "aviri",
      "giustu",
      "nzurfatu",
      "rapiriu",
      "cantu-voce",
      "cadiri",
      "beccu",
      "ricugljiu",
      "subitu",
      "sperta",
      "ciota",
    ],
  },
  {
    id: "favola-rana",
    genre: "Favola",
    title: "La rana scoppiata e il bue",
    byline: "Francesco Polopoli · riscrittura in dialetto",
    area: "lametino",
    meaning:
      "Una rana vuole diventare grande come il bue che vede al pascolo. Si gonfia e chiede ai figli di confrontarli. Ogni loro risposta la spinge a un nuovo sforzo, fino a scoppiarne.",
    source: "rana",
    locator: "Riscrittura dialettale, prima della postilla etimologica",
    words: [
      "juarnu",
      "voi",
      "imbidia",
      "ujjiari",
      "sira",
      "erva",
      "cripau",
      "mbidia",
      "scatta",
      "rana",
      "pasculu",
      "aggualava",
      "figlji",
      "bastimentu",
      "a-scattaficatu",
    ],
  },
  {
    id: "casa-sambiase",
    title: "Una stanza per tutti",
    genre: "Memoria",
    area: "sambiase",
    byline: "Giuseppe Ruberto (a cura di)",
    meaning: "Per salire sul letto serviva una sedia. La sera i posti si dividevano fra la testata e i piedi del letto. A cena, invece, un unico piatto raccoglieva tutta la famiglia.",
    source: "ieri",
    locator: "Abitazioni, bucato e cena",
    words: [
      "turra",
      "vriastu-impasto",
      "littera",
      "allu-capizzu",
      "alli-pidizzi",
      "lissia",
      "tata",
      "limba"
    ]
  },
  {
    id: "campi-sambiase",
    title: "Il pranzo legato alla zappa",
    genre: "Memoria",
    area: "sambiase",
    byline: "Giuseppe Ruberto (a cura di)",
    meaning: "Il bracciante portava il pranzo annodato alla zappa. Il racconto segue anche le donne che filavano il lino, raccoglievano le olive e recuperavano perfino i residui dell’olio per farne sapone.",
    source: "ieri",
    locator: "Braccianti, lino, olive e agrumi",
    words: [
      "stiavuccu",
      "gregni",
      "cunocchia",
      "fusu",
      "scarma",
      "morga",
      "barchi",
      "trappitu"
    ]
  },
  {
    id: "botteghe-sambiase",
    title: "Chi lavorava per strada e chi in bottega",
    genre: "Memoria",
    area: "sambiase",
    byline: "Giuseppe Ruberto (a cura di)",
    meaning: "L’ombrellaio e il riparatore di sedie cercavano i clienti di porta in porta. In bottega si poteva capire chi dirigeva il lavoro già dal modo in cui gli altri lo salutavano.",
    source: "ieri",
    locator: "Dal basto al mestiere del setacciaio",
    words: [
      "mbastari",
      "scarparu",
      "umbrillaru",
      "seggiaru",
      "summastru",
      "mastru",
      "crivaru",
      "putiga"
    ]
  },
  {
    id: "sposo-nicastro",
    genre: "Poesia",
    title: "Un marito in segreto",
    byline: "A Sbumba · Nicastro, 12 giugno 1904",
    area: "nicastro",
    meaning: "La giovane chiede a sant’Antonio un marito con qualche soldo in tasca. Ha anche una condizione. Le altre ragazze non devono sapere nulla, perché cercano marito anche loro.",
    source: "festa",
    page: 64,
    locator: "Materazzo, pp. 64–65, note 78–86. Titolo redazionale",
    words: ["vangelu", "mustrari", "miraculi", "puarti", "mundu", "patruni", "dammi", "riccu", "pariggiatu", "cuntadini", "sacchi", "mianzi", "chjini", "buanu", "mbiatu", "mandammillu", "allammucciuni", "buagghjiu", "sannu", "aguannu", "lluacu", "maritu", "cca", "disgrazza", "scippanu", "mmo", "custa", "puacu", "quatraru-fidanzato", "grazziusu", "grazzia", "cumu", "assai", "fhari", "antoni", "santu", "caru", "biallu"],
  },
  {
    id: "vigne-nicastro",
    genre: "Poesia",
    title: "Una preghiera per le vigne",
    byline: "A Sbumba · Nicastro, 1906",
    area: "nicastro",
    meaning: "Al santo si chiede tanto vino quanti sono i pesci del mare. Poi il protagonista aggiunge un secondo desiderio, una moglie bella e benestante.",
    source: "festa",
    page: 65,
    locator: "Materazzo, p. 65, note 87–93. Titolo redazionale",
    words: ["monachiallu", "groliusu", "sugnu", "spaturnatu", "mbriacuni", "sordu", "chiarusu", "vindera", "vigni", "ucchijata", "mari", "annata", "ngrolia", "mbriacari", "ciarcu", "fharticchiara", "pulita", "vurzuni", "puazzu", "puru", "santu", "vinu", "pisci", "antoni", "dinari", "vita"],
  },
  {
    id: "ninna-bambiniallu",
    genre: "Poesia",
    title: "Ninna allu Bambiniallu",
    byline: "Francesco Gaspare La Scala · 18 dicembre 2018",
    area: "sambiase",
    meaning: "Il cielo setaccia le stelle sui cortili. Nella casa senza luce la luna si riflette in uno specchio rotto e chi un tempo cantava per tanti bambini cerca le parole per farne addormentare uno solo.",
    source: "ninnaScala",
    locator: "Versi natalizi sambiasini, prima poesia",
    words: ["cerni", "paru-paru", "cadinu", "nivi", "fhriddu", "ali", "capuzzi", "luna", "argiantu", "vinutu", "ninni", "girarota", "riasciu", "ntuarnu", "mbrazza", "risu", "notti", "allergu", "dobotti", "sula", "quadia", "truvari", "mangiatura", "stritta", "bulletti", "specchjiu", "ruttu", "ricamu", "fhigghjiciallu", "duarmi", "cantari", "cialu", "stilli", "cumu", "mancu", "tutti", "fhurnesta", "mbambiniallu", "aggilluzzi", "sutta", "scuru", "supra", "jiri", "sempri", "cca", "nenti", "vota", "gunnella", "natali", "mundu", "fhora", "sugnu", "voi", "jatu", "ciucciu", "aguannu", "uacchji", "biallu", "vignanu", "vidiri", "sacciu", "suannu", "puazzu", "vinella", "lluci"],
  },
  {
    id: "povero-ricco",
    genre: "Proverbio",
    title: "Il riso del diavolo",
    excerpt: "Si u povaru duna allu riccu, llu diavulu si 'ndi ridi.",
    saying: {
      topic: "Relazioni",
      translation: "Se il povero dà al ricco, il diavolo se la ride.",
      example: "Al pranzo comune chi ha il salario più basso finisce per pagare anche per gli altri.",
    },
    meaning: "La scena capovolge l’idea dell’elemosina. A privarsi di qualcosa è proprio chi ha meno.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 2 contando dall’alto",
    words: ["povaru", "duna", "diavulu", "ridi", "riccu"],
  },
  {
    id: "gallina-cammina",
    genre: "Proverbio",
    title: "La gallina in cammino",
    excerpt: "A gallina chi camina porta la vozza chjina.",
    saying: {
      topic: "Animali",
      translation: "La gallina che cammina porta il gozzo pieno.",
      example: "Hai chiesto lavoro in tre botteghe. Nella quarta ti hanno detto di tornare lunedì.",
    },
    meaning: "La gallina becca un po’ qua e un po’ là. Chi si muove trova occasioni che da fermo non vedrebbe.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 3 contando dall’alto",
    words: ["gallina", "vozza-gozzo"],
  },
  {
    id: "semina-uccelli",
    genre: "Proverbio",
    title: "Gli uccelli e la semina",
    excerpt: "Ppi pagura d'aggialli un siminu ranu?",
    saying: {
      topic: "Lavoro",
      translation: "Per paura degli uccelli non semino grano?",
      example: "Un amico ha già pronti i disegni per una mostra ma teme che non venga nessuno.",
    },
    meaning: "La domanda mette a confronto una perdita possibile con quella certa di chi rinuncia a seminare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 5 contando dall’alto",
    words: ["pagura", "granu"],
  },
  {
    id: "rugiada-pozzo",
    genre: "Proverbio",
    title: "La rugiada e il pozzo",
    excerpt: "L'acquazzina un linchji puzzu.",
    saying: {
      topic: "Lavoro",
      translation: "La rugiada non riempie il pozzo.",
      example: "Al tetto servono travi nuove e qualcuno propone di cambiare due tegole.",
    },
    meaning: "Al mattino la terra sembra bagnata, ma in fondo al pozzo manca ancora l’acqua. Per certi bisogni un piccolo aiuto non basta.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 15 contando dall’alto",
    words: ["acquazzina", "linchji", "puzzu"],
  },
  {
    id: "pentola-fredda",
    genre: "Proverbio",
    title: "Una pentola silenziosa",
    excerpt: "Si a pignata un vulli malu signu.",
    saying: {
      topic: "A tavola",
      translation: "Se la pentola non bolle, è un brutto segno.",
      example: "È mezzogiorno e nella casa di fronte da giorni non si accende il fuoco.",
    },
    meaning: "Una cucina silenziosa all’ora del pasto può tradire la mancanza di cibo in casa.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 16 contando dall’alto",
    words: ["pignata", "vulli", "signu"],
  },
  {
    id: "amici-prova",
    genre: "Proverbio",
    title: "Gli amici alla prova",
    excerpt: "Carciru, malatia e nicissità scumborginu u'cori d'amici.",
    saying: {
      topic: "Relazioni",
      translation: "Carcere, malattia e necessità svelano il cuore degli amici.",
      example: "Durante la convalescenza ti porta la spesa un vicino con cui scambiavi appena un saluto.",
    },
    meaning: "Quando aiutare costa tempo o fatica si capisce su chi contare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 19 contando dall’alto",
    words: ["cori", "carciru", "malatia", "nicissita", "amicu"],
  },
  {
    id: "serpe-pietra",
    genre: "Proverbio",
    title: "Il morso della serpe",
    excerpt: "A serpa a cacci di sutta a petra e ppua ti muzzica.",
    saying: {
      topic: "Animali",
      translation: "Tiri fuori la serpe da sotto la pietra e poi ti morde.",
      example: "Hai presentato un amico a un cliente e lui ha cercato di farti perdere il lavoro.",
    },
    meaning: "Il morso è la risposta ingrata di chi ha appena ricevuto aiuto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 35 contando dall’alto",
    words: ["serpa", "sutta", "petra", "muzzica", "ppua"],
  },
  {
    id: "sole-tutti",
    genre: "Proverbio",
    title: "Un’alba per tutti",
    excerpt: "Quandu u suli nesci, nesci ppi tutti.",
    saying: {
      topic: "Tempo",
      translation: "Quando il sole sorge, sorge per tutti.",
      example: "Tuo fratello è scoraggiato perché gli amici hanno già trovato lavoro.",
    },
    meaning: "La luce del giorno è un bene che nessuno può riservare a sé. Si può dire anche per incoraggiare chi aspetta la propria occasione.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 37 contando dall’alto",
    words: ["nesci", "suli"],
  },
  {
    id: "cane-stracci",
    genre: "Proverbio",
    title: "Il cane e gli stracci",
    excerpt: "U cani muzzica sempri a llu strazzatu.",
    saying: {
      topic: "Animali",
      translation: "Il cane morde sempre chi è vestito di stracci.",
      example: "Proprio il mese in cui hai perso un’entrata, si rompe la lavatrice.",
    },
    meaning: "Le disgrazie sembrano accanirsi su chi è già in difficoltà.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 39 contando dall’alto",
    words: ["strazzatu", "muzzica", "sempri", "cani"],
  },
  {
    id: "due-manici",
    genre: "Proverbio",
    title: "Le due anse del vaso",
    excerpt: "U pignataru na manica a minti n'duvi vo, ma l'autra l'à di mintiri 'nduvi cadi.",
    saying: {
      topic: "Lavoro",
      translation: "Il vasaio mette un manico dove vuole, ma l’altro deve metterlo dove capita.",
      example: "Hai deciso dove mettere la scala e adesso ti resta un solo posto per la porta.",
    },
    meaning: "Una volta fissata la prima ansa, la seconda ha il posto quasi obbligato. La prima scelta condiziona quelle successive.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 41 contando dall’alto",
    words: ["pignataru", "manica", "mintiri"],
  },
  {
    id: "gallo-uovo",
    genre: "Proverbio",
    title: "Chi fa l’uovo e chi si lamenta",
    excerpt: "A gallina fha l'uavu e allu gallu ci vrusa llu culu.",
    saying: {
      topic: "Battute",
      translation: "La gallina fa l’uovo e al gallo brucia il culo.",
      example: "Hai portato su tutti gli scatoloni e chi ti ha tenuto aperta la porta vuole riposare.",
    },
    meaning: "La battuta, volutamente volgare, prende in giro chi si lamenta della fatica fatta da un altro.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 43 contando dall’alto",
    words: ["uavu", "gallu", "vrusa", "culu", "gallina"],
  },
  {
    id: "giorno-gallo",
    genre: "Proverbio",
    title: "Il giorno senza il gallo",
    excerpt: "Ccu llu gallu e senza gallu Diu fha juarnu.",
    saying: {
      topic: "Animali",
      translation: "Con il gallo o senza il gallo, Dio fa giorno.",
      example: "Un organizzatore si ritira convinto che la festa salterà, ma la piazza si riempie lo stesso.",
    },
    meaning: "Il gallo annuncia l’alba e può anche illudersi di farla arrivare. Si dice a chi si sente indispensabile.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 44 contando dall’alto",
    words: ["juarnu", "diu", "gallu"],
  },
  {
    id: "fame-bosco",
    genre: "Proverbio",
    title: "Il lupo fuori dal bosco",
    excerpt: "A fami caccia llu lupu d'u vuascu.",
    saying: {
      topic: "Animali",
      translation: "La fame spinge il lupo fuori dal bosco.",
      example: "Un parente che non voleva allontanarsi dal paese accetta un lavoro fuori.",
    },
    meaning: "Il bisogno fa lasciare perfino un rifugio sicuro.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 46 contando dall’alto",
    words: ["vuascu", "lupu"],
  },
  {
    id: "pentimento-tardi",
    genre: "Proverbio",
    title: "Il rimpianto tardivo",
    excerpt: "U pentari i pua a nenti t'aggiuva.",
    saying: {
      topic: "Tempo",
      translation: "Pentirsi dopo non ti serve a niente.",
      example: "Un amico sta per vendere un oggetto di famiglia a cui tiene molto.",
    },
    meaning: "Il momento per ripensarci è prima che la decisione diventi definitiva.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 1 contando dall’alto",
    words: ["pentari", "nenti", "aggiuva", "ppua"],
  },
  {
    id: "prima-pensa",
    genre: "Proverbio",
    title: "Prima di agire",
    excerpt: "Prima penza e pua fà, nun curriri 'nvuluntà.",
    saying: {
      topic: "Tempo",
      translation: "Prima pensa e poi agisci, non precipitarti seguendo l’impulso.",
      example: "Hai scritto una risposta arrabbiata. Prima di inviarla la rileggi a mente fredda.",
    },
    meaning: "Una pausa fra la prima reazione e il gesto può evitare un errore.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 3 contando dall’alto",
    words: ["penza", "curriri", "ppua"],
  },
  {
    id: "spartitore",
    genre: "Proverbio",
    title: "La parte di chi divide",
    excerpt: "Spartituri sparti beni ca un sai chillu chi ti veni.",
    saying: {
      topic: "A tavola",
      translation: "Tu che dividi, dividi bene, perché non sai quale parte toccherà a te.",
      example: "Uno taglia la torta e gli altri prendono la fetta per primi.",
    },
    meaning: "Chi prepara le porzioni ha un buon motivo per farle uguali se sceglie per ultimo.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 7 contando dall’alto",
    words: ["spartituri", "sparti"],
  },
  {
    id: "vita-come-viene",
    genre: "Proverbio",
    title: "La vita come viene",
    excerpt: "Si vua jiri beni piglia a vita cumu veni.",
    saying: {
      topic: "Tempo",
      translation: "Se vuoi stare bene, prendi la vita come viene.",
      example: "Il temporale interrompe la gita e si improvvisa il pranzo sotto un portico.",
    },
    meaning: "È un invito ad adattarsi agli imprevisti che non si possono cambiare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 9 contando dall’alto",
    words: ["jiri", "vita"],
  },
  {
    id: "silenzio-nemico",
    genre: "Proverbio",
    title: "La risposta che manca",
    excerpt: "Si vua cripàri 'u tua nimicu illu mu parra e tu stai citu.",
    saying: {
      topic: "Relazioni",
      translation: "Se vuoi far crepare il tuo nemico, lascialo parlare e tu sta’ zitto.",
      example: "Un conoscente ti punzecchia davanti a tutti e tu riprendi la conversazione di prima.",
    },
    meaning: "Chi provoca conta sulla risposta per continuare la lite. Il silenzio gli toglie l’occasione.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 10 contando dall’alto",
    words: ["parra", "citu", "nimicu"],
  },
  {
    id: "togliere-rimettere",
    genre: "Proverbio",
    title: "La scorta che finisce",
    excerpt: "'Nduvi cacci e un minti resta vacandi.",
    saying: {
      topic: "Lavoro",
      translation: "Dove togli e non rimetti, resta il vuoto.",
      example: "In ogni turno qualcuno prende gli attrezzi dall’armadio e nessuno li riporta.",
    },
    meaning: "Nessuna riserva dura se si continua ad attingervi senza ricostituirla.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 11 contando dall’alto",
    words: ["vacandi", "mintiri"],
  },
  {
    id: "pelle-tesa",
    genre: "Proverbio",
    title: "Quanto si può tirare",
    excerpt: "A pella s'à di tirari però un s'à da guastari.",
    saying: {
      topic: "Lavoro",
      translation: "La pelle va tirata, ma non bisogna rovinarla.",
      example: "Dopo una settimana di straordinari si chiede alla squadra di lavorare anche domenica.",
    },
    meaning: "Nel tendere la pelle bisogna sentire quando fermarsi. Vale anche per le richieste che si fanno agli altri.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 12 contando dall’alto",
    words: ["pella", "tirari", "guastari"],
  },
  {
    id: "spine-scalzo",
    genre: "Proverbio",
    title: "Le spine sotto i piedi",
    excerpt: "Chi simina spini un pò jiri scàuzu.",
    saying: {
      topic: "Relazioni",
      translation: "Chi semina spine non può andare scalzo.",
      example: "Hai voluto una regola rigidissima per tutti e ora avresti bisogno di un’eccezione.",
    },
    meaning: "Chi crea difficoltà agli altri rischia di ritrovarle sulla propria strada.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 18 contando dall’alto",
    words: ["spini", "simina", "jiri"],
  },
  {
    id: "ferro-caldo",
    genre: "Proverbio",
    title: "Il ferro sulla forgia",
    excerpt: "'U fhiarru vò vattutu quandu è càudu.",
    saying: {
      topic: "Lavoro",
      translation: "Il ferro va battuto quando è caldo.",
      example: "I vicini sono finalmente d’accordo sul progetto e proponi di fissare subito la data.",
    },
    meaning: "Il fabbro ha poco tempo per dare forma al metallo. Anche un’occasione favorevole può durare poco.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 23 contando dall’alto",
    words: ["fhiarru", "caudu"],
  },
  {
    id: "tino-pieno",
    genre: "Proverbio",
    title: "Il fondo del tino",
    excerpt: "Spiragna a tina quandu è chjina, ca quandu u culacchjiu pari cchi servi stu spiragnari?",
    saying: {
      topic: "A tavola",
      translation: "Risparmia quando il tino è pieno. Quando si vede il fondo, a che serve risparmiare?",
      example: "Appena fatto l’olio, in famiglia si decide quanto tenerne da parte per l’estate.",
    },
    meaning: "Il momento per dosare le provviste arriva quando sembrano abbondanti.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 28 contando dall’alto",
    words: ["tina", "spiragnari"],
  },
  {
    id: "pesce-anticipo",
    genre: "Proverbio",
    title: "Il pesce già pagato",
    excerpt: "Chi paga prima si mangia llu pisci fhitusu.",
    saying: {
      topic: "A tavola",
      translation: "Chi paga prima si mangia il pesce puzzolente.",
      example: "Al mercato vuoi vedere il contenuto della cassetta prima di saldare il conto.",
    },
    meaning: "Chi ha già pagato tutto ha meno forza per protestare se riceve merce scadente.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 30 contando dall’alto",
    words: ["fhitusu", "pisci"],
  },
  {
    id: "prezzo-bellezza",
    genre: "Proverbio",
    title: "Il prezzo della bellezza",
    excerpt: "Chi biallu vò pariri, gran duluri ha di sentiri.",
    saying: {
      topic: "Battute",
      translation: "Chi vuole apparire bello deve sopportare un gran dolore.",
      example: "A metà del matrimonio ti togli di nascosto le scarpe nuove.",
    },
    meaning: "Si scherza sui disagi che si accettano pur di fare bella figura.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 32 contando dall’alto",
    words: ["pariri", "biallu", "duluri"],
  },
  {
    id: "piatto-ingratitudine",
    genre: "Proverbio",
    title: "Il piatto di ieri",
    excerpt: "'Nto piattu chi prima si ci ha mangiatu un ci ha di sputari.",
    saying: {
      topic: "A tavola",
      translation: "Non si sputa nel piatto in cui si è mangiato.",
      example: "Un ex apprendista deride la bottega dove ha imparato il mestiere.",
    },
    meaning: "Il piatto ricorda il sostegno ricevuto. Disprezzarlo dopo averne approfittato è un segno d’ingratitudine.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 33 contando dall’alto",
    words: ["piattu", "sputari"],
  },
  {
    id: "gobba-propria",
    genre: "Proverbio",
    title: "La propria gobba",
    excerpt: "Ognunu mu si guarda lu jimbu sua.",
    saying: {
      topic: "Relazioni",
      translation: "Ciascuno guardi la propria gobba.",
      example: "A tavola tutti criticano un assente per un’abitudine che hanno anche loro.",
    },
    meaning: "Il detto usa un tratto fisico come immagine dei difetti che è più facile vedere negli altri.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 34 contando dall’alto",
    words: ["jimbu", "guarda"],
  },
  {
    id: "marinaio-rischio",
    genre: "Proverbio",
    title: "Il marinaio in porto",
    excerpt: "U' marinaru chi 'un arrizica nè perdi nè guadagna.",
    saying: {
      topic: "Lavoro",
      translation: "Il marinaio che non rischia non perde e non guadagna.",
      example: "Una sarta valuta se affittare il primo locale per aprire la sua bottega.",
    },
    meaning: "Restare al riparo evita una perdita ma può anche far rinunciare al guadagno.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 43 contando dall’alto",
    words: ["marinaru", "arrizica"],
  },
  {
    id: "ricambiare",
    genre: "Proverbio",
    title: "Chi ti chiama",
    excerpt: "Ama a chi ti ama e rispundi a chi ti chiama.",
    saying: {
      topic: "Relazioni",
      translation: "Ama chi ti ama e rispondi a chi ti chiama.",
      example: "Una zia telefona sempre per prima e oggi decidi di chiamarla tu.",
    },
    meaning: "Il secondo gesto rende concreto il primo. L’affetto si ricambia anche facendosi trovare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 44 contando dall’alto",
    words: ["rispundi", "ama"],
  },
  {
    id: "barba-coda",
    genre: "Proverbio",
    title: "La barba e la coda",
    excerpt: "Un tuccari varva ad omu e nemmenu cuda a cani.",
    saying: {
      topic: "Battute",
      translation: "Non toccare la barba a un uomo e nemmeno la coda a un cane.",
      example: "Un amico insiste con una battuta che ha già messo a disagio chi la riceve.",
    },
    meaning: "La coppia di immagini suggerisce di non provocare qualcuno proprio nel suo punto sensibile.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 51 contando dall’alto",
    words: ["tuccari", "varva", "cuda", "cani"],
  },
  {
    id: "gatta-carezze",
    genre: "Proverbio",
    title: "Le carezze alla gatta",
    excerpt: "A gatta cchiù lla lisci e cchiù si auza.",
    saying: {
      topic: "Animali",
      translation: "Più accarezzi la gatta, più si solleva.",
      example: "A ogni favore, il beneficiario torna a chiederne uno più grande.",
    },
    meaning: "Chi si sente assecondato può pretendere sempre di più.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 4 contando dall’alto",
    words: ["gatta", "lisci"],
  },
  {
    id: "porta-aperta",
    genre: "Proverbio",
    title: "La porta aperta",
    excerpt: "Cani e villani dassanu a porta aperta.",
    saying: {
      topic: "Battute",
      translation: "Cani e villani lasciano la porta aperta.",
      example: "Un ragazzo entra di corsa e lascia entrare anche il freddo.",
    },
    meaning: "La rima serve a rimproverare chi entra senza richiudere. Il paragone è volutamente sgarbato.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 7 contando dall’alto",
    words: ["dassanu", "cani"],
  },
  {
    id: "comodita-confessore",
    genre: "Proverbio",
    title: "La comodità sprecata",
    excerpt: "Chini ha llu comitu e un si 'ndi servi un trova cùmpissuri mu s'assorvi.",
    saying: {
      topic: "Lavoro",
      translation: "Chi ha una comodità e non se ne serve non trova confessore che lo assolva.",
      example: "Qualcuno porta i sacchi a braccia pur avendo una carriola.",
    },
    meaning: "Rinunciare a un aiuto già disponibile sembra quasi un peccato.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 8 contando dall’alto",
    words: ["cumpissuri", "comitu"],
  },
  {
    id: "turno-asino",
    genre: "Proverbio",
    title: "A turno sull’asino",
    excerpt: "Na vota ppi d'unu ncavallu allu ciucciu.",
    saying: {
      topic: "Relazioni",
      translation: "Una volta per uno in groppa all’asino.",
      example: "Due fratelli vogliono entrambi il posto accanto al finestrino.",
    },
    meaning: "Un privilegio si può condividere facendo a turno.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 9 contando dall’alto",
    words: ["ciucciu", "vota"],
  },
  {
    id: "pepe-cavoli",
    genre: "Proverbio",
    title: "Il pepe sui cavoli",
    excerpt: "Chi teni pipi assai u minti alli cavuli.",
    saying: {
      topic: "A tavola",
      translation: "Chi ha molto pepe lo mette anche sui cavoli.",
      example: "Un appassionato mette lo stesso condimento in ogni piatto.",
    },
    meaning: "L’abbondanza induce a usare una cosa anche dove se ne potrebbe fare a meno.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 14 contando dall’alto",
    words: ["cavuli", "mintiri"],
  },
  {
    id: "vino-pompiere",
    genre: "Proverbio",
    title: "La pompa e il pompiere",
    excerpt: "Acqua alla pompa e vinu allu pumpiari.",
    saying: {
      topic: "Battute",
      translation: "Acqua alla pompa e vino al pompiere.",
      example: "Finito di annaffiare l’orto, chi ha tenuto il tubo chiede un bicchiere.",
    },
    meaning: "Il gioco di parole rivendica un ristoro per chi ha faticato.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 18 contando dall’alto",
    words: ["pumpiari", "vinu", "acqua"],
  },
  {
    id: "conti-mercante",
    genre: "Proverbio",
    title: "I conti del mercante",
    excerpt: "Mircanti e puarcu tandu pari quandu è muartu.",
    saying: {
      topic: "Lavoro",
      translation: "Il mercante e il maiale mostrano il loro valore quando sono morti.",
      example: "Alla chiusura della bottega emergono debiti insospettati.",
    },
    meaning: "Come la resa del maiale, la ricchezza del mercante si conosce solo al bilancio finale.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 23 contando dall’alto",
    words: ["muartu", "mircanti", "tandu", "puarcu"],
  },
  {
    id: "pasta-venerdi",
    genre: "Proverbio",
    title: "L’impasto del venerdì",
    excerpt: "Viàta chilla pasta chi di vènnari s'impasta.",
    saying: {
      topic: "A tavola",
      translation: "Beata quella pasta che si impasta il venerdì.",
      example: "Mentre si prepara il pane, qualcuno ricorda il giorno scelto dalla nonna.",
    },
    meaning: "La benedizione lega un lavoro di casa al ritmo della settimana.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 25 contando dall’alto",
    words: ["vennari", "pasta"],
  },
  {
    id: "lite-sposi",
    genre: "Proverbio",
    title: "Fra marito e moglie",
    excerpt: "Ammianzu du maritu e d'à muglieri, un si sapi chi si piritau.",
    saying: {
      topic: "Battute",
      translation: "Fra marito e moglie non si sa chi abbia fatto la scorreggia.",
      example: "Due coniugi raccontano versioni opposte di un litigio.",
    },
    meaning: "L’immagine scherzosa mette in guardia dal distribuire colpe nelle faccende di coppia.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 40 contando dall’alto",
    words: ["muglieri", "ammianzu", "piritau", "maritu"],
  },
  {
    id: "fama-mietitura",
    genre: "Proverbio",
    title: "La fama e la mietitura",
    excerpt: "Auza fhama e va a mètari.",
    saying: {
      topic: "Lavoro",
      translation: "Fatti una reputazione e va’ a mietere.",
      example: "Un artigiano riceve incarichi grazie al nome che si è fatto.",
    },
    meaning: "La fama precede chi cerca lavoro e può pesare più della prova sul campo.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 42 contando dall’alto",
    words: ["fhama", "metari"],
  },
  {
    id: "mondo-frittuli",
    genre: "Proverbio",
    title: "Un mondo di frittole",
    excerpt: "Ajiu ammazzatu u puarcu iu, tuttu u mundu è frìttuli.",
    saying: {
      topic: "A tavola",
      translation: "Ho ammazzato il maiale io e tutto il mondo è pieno di frittole.",
      example: "Dopo una buona annata, un coltivatore dà per scontato che tutti abbiano il granaio pieno.",
    },
    meaning: "Si tende a vedere ovunque la situazione che si vive in casa propria.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 47 contando dall’alto",
    words: ["frittuli", "puarcu", "mundu"],
  },
  {
    id: "pochi-tavola",
    genre: "Proverbio",
    title: "Meglio in pochi",
    excerpt: "Binidica, binidicamu, cchjiù poci simu e cchjiu megliu jamu.",
    saying: {
      topic: "Battute",
      translation: "Benedici, benediciamo, meno siamo e meglio andiamo.",
      example: "A cena avanza una sola fetta di torta e un ospite si alza.",
    },
    meaning: "La finta benedizione fa sorridere chi ha già calcolato la propria porzione.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 50 contando dall’alto",
    words: ["poci", "jamu"],
  },
  {
    id: "liberta-vincoli",
    genre: "Proverbio",
    title: "Restare liberi",
    excerpt: "Chi libiru po stari un si divi 'ncatturari.",
    saying: {
      topic: "Relazioni",
      translation: "Chi può stare libero non deve farsi imprigionare.",
      example: "Una persona sta per accettare un incarico che le occuperà tutte le domeniche.",
    },
    meaning: "Un impegno preso alla leggera può costare autonomia.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 2 contando dall’alto",
    words: ["libiru", "ncatturari"],
  },
  {
    id: "rossore-unico",
    genre: "Proverbio",
    title: "Arrossire una volta",
    excerpt: "E' megliu n'a vota arrussicari e nò ciantu 'ngialiniri.",
    saying: {
      topic: "Relazioni",
      translation: "Meglio arrossire una volta che ingiallire cento volte.",
      example: "Chi non può sostenere una spesa lo dice subito agli amici.",
    },
    meaning: "Un momento di imbarazzo può risparmiare una lunga serie di timori.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 20 contando dall’alto",
    words: ["arrussicari", "vota", "ciantu"],
  },
  {
    id: "occhio-fortunato",
    genre: "Proverbio",
    title: "Il vantaggio di un occhio",
    excerpt: "Allu mundu d'ì cicati viàtu chin'à n'uacchiu.",
    saying: {
      topic: "Relazioni",
      translation: "Nel mondo dei ciechi, beato chi ha un occhio.",
      example: "Basta conoscere poche parole della lingua locale per fare da interprete a tutti.",
    },
    meaning: "Il valore di una capacità dipende anche dalle risorse del gruppo. La metafora riflette il linguaggio dell’epoca.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 21 contando dall’alto",
    words: ["cicati", "mundu"],
  },
  {
    id: "compagnia-pulci",
    genre: "Proverbio",
    title: "I ragazzi e le pulci",
    excerpt: "Chi 'cu guagliuni si mbisca 'cu pulici si trova.",
    saying: {
      topic: "Animali",
      translation: "Chi si mescola ai ragazzi si ritrova con le pulci.",
      example: "Lo zio comincia una battaglia di gavettoni e torna a casa fradicio.",
    },
    meaning: "La battuta avverte che si rischia di subire le conseguenze delle burle a cui si partecipa.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 26 contando dall’alto",
    words: ["mbisca", "pulici", "guagliuni"],
  },
  {
    id: "ricambio-gesto",
    genre: "Proverbio",
    title: "Rendere la stessa moneta",
    excerpt: "Fa cumu t'à fattu ca un è piccatu.",
    saying: {
      topic: "Relazioni",
      translation: "Fa’ a lui come lui ha fatto a te, che non è peccato.",
      example: "Dopo tanti inviti rifiutati, anche l’altro decide di restare a casa.",
    },
    meaning: "La formula offre una giustificazione a chi ricambia un torto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 27 contando dall’alto",
    words: ["piccatu", "fattu"],
  },
  {
    id: "arte-parte",
    genre: "Proverbio",
    title: "Il mestiere e la parte",
    excerpt: "Dùnami arti e nun mi dari parti.",
    saying: {
      topic: "Lavoro",
      translation: "Dammi un mestiere e non darmi una quota.",
      example: "Un apprendista chiede di imparare l’intera lavorazione.",
    },
    meaning: "Un sapere che permette di mantenersi può valere più di un bene ricevuto una volta sola.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 29 contando dall’alto",
    words: ["arti", "parti"],
  },
  {
    id: "consiglio-testa",
    genre: "Proverbio",
    title: "Il consiglio della propria testa",
    excerpt: "Tutti i cunsigli lassa e piglia, e nun ti partiri di chillu d'à capu tua.",
    saying: {
      topic: "Relazioni",
      translation: "Vaglia tutti i consigli e non allontanarti da quello della tua testa.",
      example: "Una ragazza sceglie il corso di studi dopo aver sentito tutta la famiglia.",
    },
    meaning: "Vale la pena ascoltare più pareri tenendo per sé la decisione finale.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 31 contando dall’alto",
    words: ["cunsigli", "capu"],
  },
  {
    id: "beni-comuni",
    genre: "Proverbio",
    title: "La roba nel vallone",
    excerpt: "A rrobba ncumùni jettala 'nto valluni.",
    saying: {
      topic: "Lavoro",
      translation: "La roba in comune buttala nel vallone.",
      example: "La scala del cortile è rotta da mesi e ciascuno aspetta che intervenga un altro.",
    },
    meaning: "Con amara esagerazione si denuncia l’incuria che nasce quando nessuno si sente responsabile.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 36 contando dall’alto",
    words: ["rrobba", "ncumuni"],
  },
  {
    id: "pane-mantello",
    genre: "Proverbio",
    title: "Il pane e il mantello",
    excerpt: "Pani e mantu grava ssì ma non tantu.",
    saying: {
      topic: "Lavoro",
      translation: "Pane e mantello pesano sì, ma non tanto.",
      example: "Prima della camminata si infila nello zaino anche una giacca.",
    },
    meaning: "Il piccolo peso di una provvista è poca cosa quando arriva il bisogno.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 41 contando dall’alto",
    words: ["mantu", "pani"],
  },
  {
    id: "risparmio-fatica",
    genre: "Proverbio",
    title: "Risparmiare le fatiche",
    excerpt: "Stipati i mangiari e nno di fhatigari.",
    saying: {
      topic: "Lavoro",
      translation: "Risparmia sul mangiare e non sul lavorare.",
      example: "Alla vigilia della raccolta si discute se lasciare una parte del campo indietro.",
    },
    meaning: "La massima contadina esalta la parsimonia e l’impegno nel lavoro.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 42 contando dall’alto",
    words: ["mangiari", "fhatigari"],
  },
  {
    id: "cento-lepri",
    genre: "Proverbio",
    title: "Cento lepri",
    excerpt: "Chi ciantu riapuli vo m'acchiappa unu fhuji e n'autru scappa.",
    saying: {
      topic: "Animali",
      translation: "Chi vuole prendere cento lepri ne vede fuggire una e scappare un’altra.",
      example: "Un venditore apre cinque trattative e non ne conclude una.",
    },
    meaning: "Inseguire troppe occasioni insieme può farle perdere tutte.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 48 contando dall’alto",
    words: ["acchiappa", "ciantu"],
  },
  {
    id: "passo-compagno",
    genre: "Proverbio",
    title: "Il passo del compagno",
    excerpt: "Chi va ccu' llu zuappu prima i l'annu zuppìa puru illu.",
    saying: {
      topic: "Relazioni",
      translation: "Chi va con chi zoppica, prima che passi l’anno zoppica anche lui.",
      example: "Anche il più puntuale del gruppo ha cominciato ad arrivare tardi.",
    },
    meaning: "La vecchia metafora del passo descrive quanto facilmente si imitano le abitudini altrui.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 49 contando dall’alto",
    words: ["zuappu", "zuppia", "annu"],
  },
  {
    id: "sapere-abbastanza",
    genre: "Proverbio",
    title: "Quanto basta sapere",
    excerpt: "U sapiri un è mai abbastanza.",
    saying: {
      topic: "Lavoro",
      translation: "Il sapere non è mai abbastanza.",
      example: "Il maestro chiede all’apprendista di mostrargli una tecnica nuova.",
    },
    meaning: "Anche chi ha esperienza ha qualcosa da imparare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 1 contando dall’alto",
    words: ["sapiri", "abbastanza"],
  },
  {
    id: "vizio-natura",
    genre: "Proverbio",
    title: "Il vizio di natura",
    excerpt: "Vizzu i natura fhinu alla morti dura.",
    saying: {
      topic: "Relazioni",
      translation: "Il vizio di natura dura fino alla morte.",
      example: "Il solito ritardatario promette ancora una volta di essere puntuale.",
    },
    meaning: "Chi parla dubita che un’abitudine radicata possa cambiare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 2 contando dall’alto",
    words: ["morti", "vizzu"],
  },
  {
    id: "parole-vento",
    genre: "Proverbio",
    title: "Parole al vento",
    excerpt: "Chi parra assai caca vvìantu.",
    saying: {
      topic: "Battute",
      translation: "Chi parla molto caga vento.",
      example: "Dopo una lunga riunione manca ancora una decisione.",
    },
    meaning: "L’immagine volutamente grossolana sgonfia le pretese di chi abbonda in parole.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 4 contando dall’alto",
    words: ["parra", "vviantu"],
  },
  {
    id: "serpe-paolo",
    genre: "Proverbio",
    title: "La serpe e san Paolo",
    excerpt: "Quandu vidi a serpa chiami a San Paulu.",
    saying: {
      topic: "Animali",
      translation: "Quando vedi la serpe invochi san Paolo.",
      example: "Un conoscente si fa sentire solo quando è nei guai.",
    },
    meaning: "Ci si ricorda di chiedere protezione solo al comparire del pericolo.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 5 contando dall’alto",
    words: ["serpa", "vidiri"],
  },
  {
    id: "gamba-guancia",
    genre: "Proverbio",
    title: "La gamba e la guancia",
    excerpt: "A gamba cuverna lla ganga.",
    saying: {
      topic: "Lavoro",
      translation: "La gamba governa la guancia.",
      example: "Prima di aprire il banco il venditore è già andato due volte al mercato.",
    },
    meaning: "Per avere di che mangiare bisogna darsi da fare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 8 contando dall’alto",
    words: ["ganga", "gamba"],
  },
  {
    id: "luna-gennaio",
    genre: "Proverbio",
    title: "La luna di gennaio",
    excerpt: "Si vua linchìri u' cillaru puta e liga alla luna di jinnaru.",
    saying: {
      topic: "Tempo",
      translation: "Se vuoi riempire la cantina, pota e lega alla luna di gennaio.",
      example: "Guardando i filari spogli si ricordano i tempi della potatura.",
    },
    meaning: "Il calendario contadino associa la futura vendemmia alla cura invernale delle viti.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 29 contando dall’alto",
    words: ["luna", "cillaru", "jinnaru"],
  },
  {
    id: "buon-pagatore",
    genre: "Proverbio",
    title: "La borsa degli altri",
    excerpt: "U bùanu pagaturi è patruni d'à vurza d'autru.",
    saying: {
      topic: "Relazioni",
      translation: "Il buon pagatore è padrone della borsa altrui.",
      example: "Il bottegaio concede credito a chi ha sempre saldato il conto.",
    },
    meaning: "Chi restituisce puntualmente trova più facilmente qualcuno disposto a prestargli ancora.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 14 contando dall’alto",
    words: ["buanu", "pagaturi"],
  },
  {
    id: "bello-piace",
    genre: "Proverbio",
    title: "Il bello e il gusto",
    excerpt: "Un è biallu chillu ch'è biallu, è biallu chillu chi piaci.",
    saying: {
      topic: "Relazioni",
      translation: "Non è bello ciò che è bello, è bello ciò che piace.",
      example: "Due sorelle scelgono per la casa colori opposti.",
    },
    meaning: "Il gusto personale chiude una discussione sulla bellezza.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 19 contando dall’alto",
    words: ["biallu", "piaci"],
  },
  {
    id: "asino-bucato",
    genre: "Proverbio",
    title: "Il bucato dell’asino",
    excerpt: "A lavari a testa a l'asinu cci piardi u tiampu e lla lissìa.",
    saying: {
      topic: "Animali",
      translation: "A lavare la testa all’asino perdi il tempo e la liscivia.",
      example: "Dopo la terza spiegazione l’interlocutore si rifiuta ancora di ascoltare.",
    },
    meaning: "Il lavoro e il materiale vanno entrambi sprecati quando il destinatario è ostinato.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 20 contando dall’alto",
    words: ["lissia", "tiampu"],
  },
  {
    id: "tavola-vestito",
    genre: "Proverbio",
    title: "A tavola e allo specchio",
    excerpt: "Mangiari a gustu tua e vistiri a gustu d'autri.",
    saying: {
      topic: "A tavola",
      translation: "Mangia a gusto tuo e vestiti a gusto degli altri.",
      example: "Per una cerimonia si lascia nell’armadio la comoda giacca di tutti i giorni.",
    },
    meaning: "Il detto distingue un piacere privato dalle convenzioni del presentarsi in pubblico.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 21 contando dall’alto",
    words: ["mangiari", "vistiri"],
  },
  {
    id: "confidenza-educazione",
    genre: "Proverbio",
    title: "Troppa confidenza",
    excerpt: "A troppu cumpidenza sciurti a mala crianza.",
    saying: {
      topic: "Relazioni",
      translation: "Dalla troppa confidenza viene la maleducazione.",
      example: "Un ospite abituale comincia a frugare nei cassetti di casa.",
    },
    meaning: "La familiarità può far dimenticare il riguardo dovuto agli altri.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 23 contando dall’alto",
    words: ["crianza", "cumpidenza"],
  },
  {
    id: "succo-pietra",
    genre: "Proverbio",
    title: "Il succo della pietra",
    excerpt: "Si mungi n'à petra, sucu u' ndi nesci.",
    saying: {
      topic: "Lavoro",
      translation: "Se mungi una pietra non ne esce succo.",
      example: "Al sarto chiedono un altro paio di maniche con l’ultimo ritaglio.",
    },
    meaning: "Insistere serve a poco quando manca la risorsa stessa.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 24 contando dall’alto",
    words: ["petra", "sucu"],
  },
  {
    id: "gatta-salato",
    genre: "Proverbio",
    title: "La gatta e la provvista",
    excerpt: "A gatta chi un pò arrivari allu salatu dici ca fheti.",
    saying: {
      topic: "Animali",
      translation: "La gatta che non arriva al cibo sotto sale dice che puzza.",
      example: "Sfumato l’acquisto, il candidato compratore elenca i difetti della casa.",
    },
    meaning: "Si svaluta ciò che si era desiderato appena diventa irraggiungibile.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 35 contando dall’alto",
    words: ["gatta", "salatu"],
  },
  {
    id: "fortuna-mare",
    genre: "Proverbio",
    title: "La fortuna in mare",
    excerpt: "Dammi furtuna e jettami a mari.",
    saying: {
      topic: "Relazioni",
      translation: "Dammi fortuna e gettami in mare.",
      example: "Un viaggiatore perde il treno e sul successivo incontra chi gli offrirà lavoro.",
    },
    meaning: "Chi si sente assistito dalla sorte crede di potersela cavare ovunque.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 44 contando dall’alto",
    words: ["mari", "dammi"],
  },
  {
    id: "peccato-nascosto",
    genre: "Proverbio",
    title: "Mezzo perdono",
    excerpt: "Piccatu ammucciatu è mianzu pirdunatu.",
    saying: {
      topic: "Battute",
      translation: "Peccato nascosto è mezzo perdonato.",
      example: "Sparisce l’ultimo dolce e qualcuno si affretta a pulire le briciole.",
    },
    meaning: "La battuta ironizza su chi misura la gravità di una mancanza dalla sua visibilità.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 52 contando dall’alto",
    words: ["piccatu", "ammucciatu"],
  },
  {
    id: "fretta-rana",
    genre: "Proverbio",
    title: "La fretta della rana",
    excerpt: "A rana dopu na simana saglìu la toppa, s'arruzzulau e jiestimau alla prescia santa.",
    saying: {
      topic: "Animali",
      translation: "Dopo una settimana la rana salì sul rialzo, rotolò giù e maledisse la gran fretta.",
      example: "Dopo mesi di rinvii, al primo errore si dà la colpa ai tempi stretti.",
    },
    meaning: "Il tempo lunghissimo della salita rende comica la scusa della fretta.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 53 contando dall’alto",
    words: ["rana", "dopu", "simana"],
  },
  {
    id: "mani-amicizia",
    genre: "Proverbio",
    title: "Una mano va, l’altra viene",
    excerpt: "Chi vo amicizza mu teni, na manu mu va e l'autra mu veni.",
    saying: {
      topic: "Relazioni",
      translation: "Chi vuole conservare un’amicizia faccia andare una mano e venire l’altra.",
      example: "Oggi presto il furgone a un amico che ieri mi ha aiutato nel trasloco.",
    },
    meaning: "L’amicizia si alimenta con gesti di aiuto reciproco.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Amicizia, p. 4, detto 1 contando dall’alto",
    words: ["manu", "amicizza"],
  },
  {
    id: "quintale-sale",
    genre: "Proverbio",
    title: "Un quintale di sale",
    excerpt: "Ppi canuscira na persuna ti c'è mangiari nu quintali i sali.",
    saying: {
      topic: "A tavola",
      translation: "Per conoscere una persona devi mangiarci insieme un quintale di sale.",
      example: "Dopo una sola cena qualcuno si dice già sicuro del nuovo socio.",
    },
    meaning: "Il sale consumato poco alla volta misura la lunga consuetudine necessaria per conoscersi.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Amicizia, p. 4, detto 3 contando dall’alto",
    words: ["mangiari", "sali"],
  },
  {
    id: "candelora-inverno",
    genre: "Proverbio",
    title: "I giorni della Candelora",
    excerpt: "Alla candilora 'a virnata è fora, o chiovi o un chiovi quaranta juarni c'è ancora.",
    saying: {
      topic: "Tempo",
      translation: "Alla Candelora l’inverno è fuori, ma che piova o no restano ancora quaranta giorni.",
      example: "Al primo sole di febbraio qualcuno vuole già riporre le coperte.",
    },
    meaning: "La seconda metà della rima raffredda l’ottimismo della prima sulle giornate di febbraio.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 25 contando dall’alto",
    words: ["juarnu", "chjovi", "candilora"],
  },
  {
    id: "amico-canto",
    genre: "Proverbio",
    title: "L’amico e il canto",
    excerpt: "Quandu amicu un ti rispundi a prima vuci, è signu ca u cantari 'un ci piaci.",
    saying: {
      topic: "Relazioni",
      translation: "Se un amico non risponde al primo richiamo, è segno che il canto non gli piace.",
      example: "A un invito a partire insieme l’amico cambia discorso.",
    },
    meaning: "Il silenzio può essere un modo discreto di declinare una proposta.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Amicizia, p. 4, detto 7 contando dall’alto",
    words: ["vuci", "signu", "amicu"],
  },
  {
    id: "visita-affetto",
    genre: "Proverbio",
    title: "La visita a casa",
    excerpt: "Chi mi vò beni 'n casa mi veni.",
    saying: {
      topic: "Relazioni",
      translation: "Chi mi vuole bene viene a casa mia.",
      example: "Una persona anziana preferisce un pomeriggio in compagnia a un regalo.",
    },
    meaning: "La visita è una prova concreta di affetto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Amicizia, p. 4, detto 15 contando dall’alto",
    words: ["beni", "casa"],
  },
  {
    id: "giugno-pane",
    genre: "Proverbio",
    title: "La pioggia e il pane",
    excerpt: "L'acqua di giugnu leva llu pani d'ù furnu.",
    saying: {
      topic: "Tempo",
      translation: "La pioggia di giugno toglie il pane dal forno.",
      example: "Le nuvole si addensano sulle spighe pronte per il taglio.",
    },
    meaning: "Il timore di perdere il grano alla mietitura si esprime nell’immagine del forno vuoto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 5 contando dall’alto",
    words: ["pani", "giugnu", "furnu", "acqua"],
  },
  {
    id: "neve-santi",
    genre: "Proverbio",
    title: "La neve di Ognissanti",
    excerpt: "A tutti i Santi a nivi ppi lli canti.",
    saying: {
      topic: "Tempo",
      translation: "A Ognissanti la neve agli angoli.",
      example: "Il primo novembre una famiglia riaccende il camino.",
    },
    meaning: "La rima fissa nella memoria l’arrivo dei primi freddi.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 6 contando dall’alto",
    words: ["nivi", "santi"],
  },
  {
    id: "pioggia-marina",
    genre: "Proverbio",
    title: "Il tempo dalla marina",
    excerpt: "Quandu chjovi dda marina piglia 'a pignata e và cucina.",
    saying: {
      topic: "Tempo",
      translation: "Quando piove dalla parte del mare prendi la pentola e va’ a cucinare.",
      example: "Dal campo si vede avanzare un fronte scuro sul golfo.",
    },
    meaning: "La provenienza della pioggia suggerisce di rinunciare al lavoro all’aperto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 10 contando dall’alto",
    words: ["chjovi", "pignata"],
  },
  {
    id: "sonno-maggio",
    genre: "Proverbio",
    title: "Il sonno di maggio",
    excerpt: "Maju d'ù suannu caju.",
    saying: {
      topic: "Tempo",
      translation: "A maggio casco dal sonno.",
      example: "Dopo pranzo si fatica a tenere gli occhi aperti.",
    },
    meaning: "La rima dà voce alla sonnolenza delle prime giornate calde.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 12 contando dall’alto",
    words: ["suannu", "maju"],
  },
  {
    id: "saio-maggio",
    genre: "Proverbio",
    title: "Il saio di maggio",
    excerpt: "A maju un mutari saju.",
    saying: {
      topic: "Tempo",
      translation: "A maggio non cambiare saio.",
      example: "La mattina è tiepida ma al tramonto torna il fresco.",
    },
    meaning: "Il consiglio è di aspettare prima di alleggerire il vestiario.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 14 contando dall’alto",
    words: ["mutari", "maju"],
  },
  {
    id: "gennaio-massaro",
    genre: "Proverbio",
    title: "Il massaro a gennaio",
    excerpt: "Jinnaru siccu massaru riccu.",
    saying: {
      topic: "Tempo",
      translation: "Gennaio asciutto, massaro ricco.",
      example: "Sul campo asciutto si fanno pronostici per l’annata.",
    },
    meaning: "La tradizione lega un gennaio secco alla speranza di un raccolto abbondante.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 16 contando dall’alto",
    words: ["riccu", "jinnaru", "massaru"],
  },
  {
    id: "agosto-mosto",
    genre: "Proverbio",
    title: "Olio, miele e mosto",
    excerpt: "L'acqua d'agustu ùagliu, meli e mustu.",
    saying: {
      topic: "Tempo",
      translation: "La pioggia d’agosto porta olio, miele e mosto.",
      example: "Dopo settimane di arsura si salutano le prime gocce sulla vigna.",
    },
    meaning: "Tre prodotti riassumono le speranze riposte nella pioggia estiva.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 17 contando dall’alto",
    words: ["mustu", "uagliu", "acqua"],
  },
  {
    id: "uovo-oggi",
    genre: "Proverbio",
    title: "L’uovo di oggi",
    excerpt: "E' megli oji l'uavu ca dumani lla gallina.",
    saying: {
      topic: "Animali",
      translation: "Meglio oggi l’uovo che domani la gallina.",
      example: "Un lavoratore sceglie un incarico sicuro mentre aspetta una proposta incerta.",
    },
    meaning: "Un piccolo vantaggio certo può essere preferibile a una promessa più generosa.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 33 contando dall’alto",
    words: ["uavu", "gallina", "oji", "dumani"],
  },
  {
    id: "sordo-cieco",
    genre: "Proverbio",
    title: "Quando si sceglie di ignorare",
    excerpt: "’U veru surdu è chillu c’a ’un bo sintiri; e llu veru cicatu è chillu c’a ’un bo vidiri.",
    saying: {
      topic: "Relazioni",
      translation: "Il vero sordo è chi non vuole sentire e il vero cieco è chi non vuole vedere.",
      example: "Una persona continua a negare l’evidenza anche dopo aver visto i conti.",
    },
    meaning: "Il parallelismo rimprovera chi sceglie di ignorare ciò che gli si mostra.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 1 dall’alto · fotografia nella recensione",
    words: ["vidiri", "surdu"],
  },
  {
    id: "gatta-fretta",
    genre: "Proverbio",
    title: "La gatta frettolosa",
    excerpt: "’A gatta presciarola fhici lli fhigghj cicati.",
    saying: {
      topic: "Animali",
      translation: "La gatta frettolosa partorì gattini ciechi.",
      example: "Per consegnare subito, il falegname taglia le assi senza misurarle.",
    },
    meaning: "La fretta può compromettere il risultato fin dall’inizio.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 2 dall’alto · fotografia nella recensione",
    words: ["gatta", "cicati"],
  },
  {
    id: "soldi-vista",
    genre: "Proverbio",
    title: "La vista e i soldi",
    excerpt: "I sordi fhannu viniri ’a vista alli cicati.",
    saying: {
      topic: "Battute",
      translation: "I soldi fanno tornare la vista ai ciechi.",
      example: "Spunta un compenso e anche il più distratto si offre di aiutare.",
    },
    meaning: "L’iperbole prende di mira chi si accorge di un’occasione soltanto quando intravede un guadagno.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 3 dall’alto · fotografia nella recensione",
    words: ["sordi", "cicati"],
  },
  {
    id: "male-paura",
    genre: "Proverbio",
    title: "La coscienza tranquilla",
    excerpt: "Mali ’un fari, paura ’unn aviri.",
    saying: {
      topic: "Relazioni",
      translation: "Non fare del male e non avere paura.",
      example: "Prima di un chiarimento, un amico rassicura chi si è comportato lealmente.",
    },
    meaning: "La rima lega la tranquillità di coscienza alla correttezza delle proprie azioni.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 4 dall’alto · fotografia nella recensione",
    words: ["pagura", "aviri", "mali-detto"],
  },
  {
    id: "occhio-cuore",
    genre: "Proverbio",
    title: "L’occhio e il cuore",
    excerpt: "Uacchju non vidi, cori ’un doli.",
    saying: {
      topic: "Relazioni",
      translation: "Occhio non vede, cuore non duole.",
      example: "Per non rimpiangere la vecchia casa si evita di passare davanti al portone.",
    },
    meaning: "Ciò che resta fuori dalla vista può risparmiare un dispiacere.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 6 dall’alto · fotografia nella recensione",
    words: ["cori", "uacchji"],
  },
  {
    id: "lume-uguali",
    genre: "Proverbio",
    title: "Alla luce della lucerna",
    excerpt: "Allu lustru d’a lumera, simu tutti ’i ’na manera.",
    saying: {
      topic: "Relazioni",
      translation: "Alla luce della lucerna siamo tutti uguali.",
      example: "A fine serata tutti, padrone di casa e invitati, si ritrovano a sparecchiare.",
    },
    meaning: "Nel chiarore incerto della lampada le differenze si attenuano. È un invito a ridimensionare le pretese di superiorità.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 9 dall’alto · fotografia nella recensione",
    words: ["lumera", "lustru"],
  },
  {
    id: "gatto-topi",
    genre: "Proverbio",
    title: "Il ballo dei topi",
    excerpt: "Quandu ’u gattu un c’è, i surici abballanu.",
    saying: {
      topic: "Animali",
      translation: "Quando il gatto non c’è, i topi ballano.",
      example: "L’insegnante esce un momento e in classe comincia il chiasso.",
    },
    meaning: "Chi si sente sorvegliato si prende qualche libertà appena viene meno il controllo.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 10 dall’alto · fotografia nella recensione",
    words: ["surici", "gattu"],
  },
  {
    id: "soldi-messa",
    genre: "Proverbio",
    title: "Il costo della festa",
    excerpt: "Senza sordi ’un si ndi canta missa.",
    saying: {
      topic: "Lavoro",
      translation: "Senza soldi non si canta messa.",
      example: "Il comitato ha deciso il programma della festa ma deve ancora trovare i fondi.",
    },
    meaning: "La battuta ricorda il costo concreto anche delle iniziative animate dalle migliori intenzioni.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 12 dall’alto · fotografia nella recensione",
    words: ["missa", "sordi"],
  },
  {
    id: "mani-discrete",
    genre: "Proverbio",
    title: "Una mano discreta",
    excerpt: "’A manu destra unn’ha di sapiri chillu chi fha lla sinistra.",
    saying: {
      topic: "Relazioni",
      translation: "La mano destra non deve sapere quello che fa la sinistra.",
      example: "Chi paga la spesa a una famiglia chiede al negoziante di tacere il suo nome.",
    },
    meaning: "L’immagine delle due mani esorta a fare del bene con discrezione.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 14, proverbio 14 dall’alto · fotografia nella recensione",
    words: ["manu", "sapiri"],
  },
  {
    id: "guai-pala",
    genre: "Proverbio",
    title: "Guai a palate",
    excerpt: "Guai ccu lla pala e muarti mai.",
    saying: {
      topic: "Battute",
      translation: "Guai a palate e morti mai.",
      example: "Dopo una grandinata si contano i danni e ci si consola perché nessuno si è ferito.",
    },
    meaning: "Anche in un periodo pieno di disavventure si esprime l’augurio che siano tutti salvi.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 1 dall’alto · fotografia nella recensione",
    words: ["pala", "guai"],
  },
  {
    id: "buio-mezzanotte",
    genre: "Proverbio",
    title: "Più buia di mezzanotte",
    excerpt: "Cchju scura d’a menzannotti, ’un po’ arrivari.",
    saying: {
      topic: "Tempo",
      translation: "Non può venire un’ora più buia della mezzanotte.",
      example: "Dopo una serie di raccolti andati male si trova la forza di seminare ancora.",
    },
    meaning: "L’ora più buia suggerisce che una situazione difficile abbia ormai toccato il fondo.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 2 dall’alto · fotografia nella recensione",
    words: ["menzannotti", "scura"],
  },
  {
    id: "mangiare-bere",
    genre: "Proverbio",
    title: "Di che si vive",
    excerpt: "Di mangiari e di viviri si campa.",
    saying: {
      topic: "A tavola",
      translation: "Di mangiare e di bere si vive.",
      example: "Si discute da ore di grandi progetti e qualcuno propone di fermarsi a pranzo.",
    },
    meaning: "La massima riporta l’attenzione sulle necessità quotidiane, a cominciare dalla tavola.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 3 dall’alto · fotografia nella recensione",
    words: ["mangiari", "viviri"],
  },
  {
    id: "bisogno-pretese",
    genre: "Proverbio",
    title: "Bisogno e pretese",
    excerpt: "’U bisugnusu è prisuntusu.",
    saying: {
      topic: "Relazioni",
      translation: "Chi ha bisogno è presuntuoso.",
      example: "Chi ha chiesto un passaggio pretende di scegliere anche l’itinerario.",
    },
    meaning: "La rima esprime il giudizio severo di chi offre aiuto e si sente imporre condizioni. È uno stereotipo della tradizione.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 6 dall’alto · fotografia nella recensione",
    words: ["prisuntusu", "bisugnusu"],
  },
  {
    id: "bene-madre",
    genre: "Proverbio",
    title: "Le promesse di affetto",
    excerpt: "Chini dici c’a ti vo beni cchjù da mamma: o ti tradisci o t’inganna!",
    saying: {
      topic: "Relazioni",
      translation: "Chi dice di volerti più bene della mamma o ti tradisce o ti inganna.",
      example: "Una persona appena conosciuta assicura devozione assoluta prima di chiedere un favore.",
    },
    meaning: "L’affetto materno diventa il metro con cui valutare le promesse esagerate.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 8 dall’alto · fotografia nella recensione",
    words: ["mamma", "tradisci"],
  },
  {
    id: "madre-cento",
    genre: "Proverbio",
    title: "Una madre e cento figli",
    excerpt: "’Na mamma guverna ciantu fhigghj, ma ciantu fhigghj ’un guvernanu ’na mamma.",
    saying: {
      topic: "Relazioni",
      translation: "Una madre accudisce cento figli, ma cento figli non accudiscono una madre.",
      example: "Fra tanti fratelli nessuno ha ancora trovato il tempo di accompagnare la mamma.",
    },
    meaning: "Il capovolgimento dei numeri denuncia la solitudine che può vivere un genitore anziano.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 9 dall’alto · fotografia nella recensione",
    words: ["ciantu", "mamma", "figlji"],
  },
  {
    id: "tondo-quadrato",
    genre: "Proverbio",
    title: "Tondo e quadrato",
    excerpt: "Chini nesci tundu, ’un po’ muriri quatratu.",
    saying: {
      topic: "Relazioni",
      translation: "Chi nasce tondo non può morire quadrato.",
      example: "Dopo aver promesso di cambiare, il solito distratto perde di nuovo le chiavi.",
    },
    meaning: "Le due figure geometriche esprimono lo scetticismo di chi vede riaffiorare un tratto del carattere.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 10 dall’alto · fotografia nella recensione",
    words: ["muriri", "tundu", "quatratu"],
  },
  {
    id: "candela-santi",
    genre: "Proverbio",
    title: "Una candela per ciascuno",
    excerpt: "Ad ogni santu divi ’na candila.",
    saying: {
      topic: "Relazioni",
      translation: "A ogni santo devi una candela.",
      example: "Dopo una festa riuscita si ringraziano anche le persone che hanno lavorato dietro le quinte.",
    },
    meaning: "La candela votiva ricorda che ciascuno di quelli che hanno dato una mano merita riconoscenza.",
    area: "nicastro",
    byline: "Raccolta di Luisa De Fazio · Cumu dicia Mammama!",
    source: "proverbi",
    locator: "Cumu dicia Mammama!, p. 15, proverbio 13 dall’alto · fotografia nella recensione",
    words: ["candila", "santu"],
  },
  {
    id: "natale-freddo",
    genre: "Proverbio",
    title: "Dopo Natale",
    excerpt: "Dopu Natali friddu e fami",
    saying: {
      topic: "Tempo",
      translation: "Dopo Natale, freddo e fame.",
      example: "Si contano i giorni che mancano alla paga di gennaio.",
    },
    meaning: "Al freddo che si fa sentire si aggiunge la dispensa svuotata dalle feste.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 4, formula 1 nella trascrizione",
    words: ["fhriddu", "dopu", "natali"],
  },
  {
    id: "scherzo-aprile",
    genre: "Proverbio",
    title: "Una commissione sospetta",
    excerpt: "U’ primu d’aprili duvi ti mandanu no jire",
    saying: {
      topic: "Battute",
      translation: "Il primo di aprile non andare dove ti mandano.",
      example: "Il garzone viene mandato a comprare un attrezzo che non esiste.",
    },
    meaning: "È un avvertimento contro le commissioni inventate per scherzo.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 7, formula 3 nella trascrizione",
    words: ["aprili", "jiri"],
  },
  {
    id: "due-venti",
    genre: "Proverbio",
    title: "Ponente e levante",
    excerpt: "Ponente no fa nente; levante è nu birbante",
    saying: {
      topic: "Tempo",
      translation: "Ponente non fa niente, levante è un birbante.",
      example: "Guardando le nuvole, un pescatore chiede da dove tira il vento.",
    },
    meaning: "Nella rima i due venti hanno caratteri diversi. Il secondo è quello di cui si diffida.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 8, formula 2 nella trascrizione",
    words: ["levante", "ponente"],
  },
  {
    id: "sole-finestrelle",
    genre: "Proverbio",
    title: "Finestre di sole",
    excerpt: "Suli a finistrelli e cialu a picurelli, veni acqua a catinelli",
    saying: {
      topic: "Tempo",
      translation: "Sole a finestrelle e cielo a pecorelle, arriva acqua a catinelle.",
      example: "Prima di stendere il bucato si scruta il cielo.",
    },
    meaning: "Fra le nuvole a piccoli gruppi il sole compare a tratti. Il proverbio vi legge un segnale di pioggia.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 9, formula 1 nella trascrizione",
    words: ["picurelli", "suli", "cialu", "acqua"],
  },
  {
    id: "ricchezza-campi",
    genre: "Proverbio",
    title: "La ricchezza dei campi",
    excerpt: "Da a campagna vene a cuccagna",
    saying: {
      topic: "Lavoro",
      translation: "Dalla campagna viene la cuccagna.",
      example: "Si portano in casa le prime cassette di ortaggi dell’estate.",
    },
    meaning: "La tavola piena rimanda alla fatica di chi coltiva la terra.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 15, formula 1 nella trascrizione",
    words: ["cuccagna", "campagna"],
  },
  {
    id: "olivo-fico",
    genre: "Proverbio",
    title: "L’olivo e il fico",
    excerpt: "Alivu e ficu, trattali e nimicu",
    saying: {
      topic: "Lavoro",
      translation: "L’olivo e il fico, trattali come nemici.",
      example: "Un bambino vede i rami tagliati e teme che il nonno abbia rovinato l’albero.",
    },
    meaning: "La frase dà un nome bellicoso a una potatura energica secondo la tradizione contadina.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 15, formula 2 nella trascrizione",
    words: ["ficu", "nimicu"],
  },
  {
    id: "oggi-domani",
    genre: "Proverbio",
    title: "La brevità della vita",
    excerpt: "Oji ‘nfigura, dumani ‘nsipurtura",
    saying: {
      topic: "Tempo",
      translation: "Oggi sei vivo, domani sei nella tomba.",
      example: "Una notizia inattesa fa ricordare l’incontro del giorno prima.",
    },
    meaning: "La vicinanza fra oggi e domani rende improvvisa la fine della vita.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 16, formula 2 nella trascrizione",
    words: ["dumani", "oji"],
  },
  {
    id: "inverno-inferno",
    genre: "Proverbio",
    title: "Il rigore dell’inverno",
    excerpt: "U viarnu è la fhigura d’u mpiarnu",
    saying: {
      topic: "Tempo",
      translation: "L’inverno è l’immagine dell’inferno.",
      example: "Da giorni la pioggia tiene tutti chiusi in casa.",
    },
    meaning: "L’assonanza avvicina il disagio della stagione fredda a un tormento senza tregua.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 17, formula 2 nella trascrizione",
    words: ["mpiarnu", "viarnu"],
  },
  {
    id: "affari-propri",
    genre: "Proverbio",
    title: "Vivere a lungo",
    excerpt: "Fhatti i fhatti tua cà campi vìacchiu.",
    saying: {
      topic: "Relazioni",
      translation: "Fatti gli affari tuoi e camperai fino alla vecchiaia.",
      example: "Un amico vuole intervenire nella discussione dei vicini.",
    },
    meaning: "La promessa di una lunga vita consiglia di tenersi lontani dalle liti altrui.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 23, formula 1 nella trascrizione",
    words: ["fhatti", "viacchju"],
  },
  {
    id: "mosca-vespa",
    genre: "Proverbio",
    title: "La mosca e la vespa",
    excerpt: "Musca e bbespa e chini parra abbusca",
    saying: {
      topic: "Battute",
      translation: "Mosca e vespa, chi parla le prende.",
      example: "Qualcuno sta per svelare un segreto e un compagno lo interrompe.",
    },
    meaning: "La rima, usata come avvertimento, invita a tacere su faccende altrui.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 23, formula 2 nella trascrizione",
    words: ["musca", "bbespa", "parra"],
  },
  {
    id: "prudenza-salvezza",
    genre: "Proverbio",
    title: "La prudenza",
    excerpt: "Chini si guardau, si sarvau",
    saying: {
      topic: "Relazioni",
      translation: "Chi si guardò si salvò.",
      example: "Una persona ha controllato una seconda volta la data ed evitato un viaggio a vuoto.",
    },
    meaning: "Il consiglio arriva sotto forma di un fatto già accaduto a chi ha saputo essere prudente.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 23, formula 3 nella trascrizione",
    words: ["sarvari", "guardau"],
  },
  {
    id: "fiume-grande",
    genre: "Proverbio",
    title: "La grandezza del fiume",
    excerpt: "Si t’ha’ annigàri, è mmegliu mu t’anniaghi a ‘nnu jùmmi ‘randi!",
    saying: {
      topic: "Lavoro",
      translation: "Se devi annegare, tanto vale annegare in un fiume grande.",
      example: "Dovendo rifare il tetto, una famiglia decide di recuperare anche il sottotetto.",
    },
    meaning: "L’immagine paradossale invita a scegliere un’impresa che valga il rischio.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 29, formula 2 nella trascrizione",
    words: ["jiummi", "annigari", "randi"],
  },
  {
    id: "zuppa-pane",
    genre: "Proverbio",
    title: "La zuppa e il pane",
    excerpt: "Nun è suppa, ma pani vagnatu",
    saying: {
      topic: "A tavola",
      translation: "Non è zuppa, ma pane bagnato.",
      example: "Cambiano il nome di una spesa e l’importo resta identico.",
    },
    meaning: "Due nomi diversi possono nascondere la stessa sostanza.",
    area: "lametino",
    byline: "Alberghiero Einaudi · classi IC e IIC eno, prof.ssa Carmela Grillo",
    source: "einaudi",
    locator: "Scuola e territorio, diapositiva 39, formula 2 nella trascrizione",
    words: ["suppa", "pani"],
  },
  {
    id: "ritmo-scarparo",
    genre: "Proverbio",
    title: "Il ritmo del calzolaio",
    excerpt: "U scarparu ticchi ticchi sempri poveru e mai riccu.",
    saying: {
      topic: "Lavoro",
      translation: "Il calzolaio fa tic tic, sempre povero e mai ricco.",
      example: "La bottega è piena di lavoro e a fine mese i guadagni sono modesti.",
    },
    meaning: "Il rumore continuo del martello contrasta con il poco che resta in tasca.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 2 dall’alto",
    words: ["scarparu", "riccu", "sempri"],
  },
  {
    id: "oro-luce",
    genre: "Proverbio",
    title: "Il luccichio dell’oro",
    excerpt: "Tuttu chillu chi luci un è oro.",
    saying: {
      topic: "Relazioni",
      translation: "Non tutto quello che luccica è oro.",
      example: "Una casa ha una bella facciata, ma il tetto è da rifare.",
    },
    meaning: "La prima impressione può far sopravvalutare un’offerta.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 5 dall’alto",
    words: ["luci", "oro"],
  },
  {
    id: "quattro-occhi",
    genre: "Proverbio",
    title: "Quattro occhi",
    excerpt: "Quattr'uacchji fhanu vista.",
    saying: {
      topic: "Lavoro",
      translation: "Quattro occhi fanno vista.",
      example: "Prima della stampa si chiede una seconda lettura della locandina.",
    },
    meaning: "Chi guarda insieme a un altro può trovare ciò che da solo aveva trascurato.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 7 dall’alto",
    words: ["uacchji", "vista"],
  },
  {
    id: "cadere-rialzarsi",
    genre: "Proverbio",
    title: "Rialzarsi",
    excerpt: "Quand' unu cadi e t'auzi, un vali ppi caduta.",
    saying: {
      topic: "Relazioni",
      translation: "Quando uno cade e si rialza, la caduta non conta.",
      example: "Una ragazza torna a sostenere un esame andato male.",
    },
    meaning: "Riprendere il cammino ridimensiona lo smacco subito. La raccolta passa da «unu cadi» a «t’auzi» (ti rialzi). La traduzione mantiene la terza persona per rendere il senso in italiano.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 11 dall’alto",
    words: ["caduta", "cadiri"],
  },
  {
    id: "sano-ernia",
    genre: "Proverbio",
    title: "Il più sano",
    excerpt: "Allu cchiù sanu cci manca lla guallara.",
    saying: {
      topic: "Battute",
      translation: "Al più sano manca solo l’ernia.",
      example: "Fra amici ciascuno elenca gli acciacchi del giorno.",
    },
    meaning: "L’ironia mette sullo stesso piano i malanni o i difetti di un intero gruppo.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 12 dall’alto",
    words: ["guallara", "sanu-detto"],
  },
  {
    id: "lana-da-cardare",
    genre: "Proverbio",
    title: "Chi cerca lana",
    excerpt: "Chini un teni nenti cchi fari va vidi quali lana ha di jiri a scàrminiari.",
    saying: {
      topic: "Lavoro",
      translation: "Chi non ha niente da fare va a vedere quale lana deve andare a cardare.",
      example: "Finito il trasloco, qualcuno decide di riordinare anche la soffitta.",
    },
    meaning: "Chi è senza occupazione riesce a procurarsi da solo una faccenda complicata.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 13 dall’alto",
    words: ["lana", "jiri", "nenti"],
  },
  {
    id: "erba-maggio",
    genre: "Proverbio",
    title: "L’asino aspetta maggio",
    excerpt: "Un mangiari ciucciu mio si un veni maju, ca pua ti fai una mangiata d'erva.",
    saying: {
      topic: "Animali",
      translation: "Non mangiare, asino mio, finché non viene maggio, poi farai una scorpacciata d’erba.",
      example: "A chi aspetta il saldo di un lavoro offrono un possibile incarico fra mesi.",
    },
    meaning: "La promessa di abbondanza futura serve a poco a chi ha fame oggi.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 14 dall’alto",
    words: ["erva", "ppua", "mangiari", "ciucciu"],
  },
  {
    id: "bue-asino",
    genre: "Proverbio",
    title: "Le corna del bue",
    excerpt: "'U voi chiama curnutu allu ciucciu.",
    saying: {
      topic: "Animali",
      translation: "Il bue chiama cornuto l’asino.",
      example: "Il più ritardatario del gruppo rimprovera chi è arrivato cinque minuti dopo.",
    },
    meaning: "Chi accusa un altro gli attribuisce il proprio difetto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 15 dall’alto",
    words: ["curnutu-corna", "ciucciu", "voi"],
  },
  {
    id: "sacco-vuoto",
    genre: "Proverbio",
    title: "Il sacco vuoto",
    excerpt: "Nu saccu vacanti all'alliarta un ci sta.",
    saying: {
      topic: "A tavola",
      translation: "Un sacco vuoto non sta in piedi.",
      example: "Si interrompe una lunga mattinata nei campi per fare colazione.",
    },
    meaning: "Come il sacco ha bisogno di un contenuto, chi lavora ha bisogno di mangiare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 16 dall’alto",
    words: ["saccu", "vacandi"],
  },
  {
    id: "maiale-annata",
    genre: "Proverbio",
    title: "Il condimento per un anno",
    excerpt: "Alleva puarci ca ti cundinu u mussu n'annata.",
    saying: {
      topic: "A tavola",
      translation: "Alleva maiali e ti condiscono il muso per un anno.",
      example: "In cantina si mettono in fila i vasetti preparati in inverno.",
    },
    meaning: "La battuta ricorda il ruolo delle conserve di maiale nella dispensa familiare.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 18 dall’alto",
    words: ["mussu", "annata"],
  },
  {
    id: "amore-paniere",
    genre: "Proverbio",
    title: "L’acqua nel paniere",
    excerpt: "L'amuri i luntanu è cumu l'acqua nt'ò panaru.",
    saying: {
      topic: "Relazioni",
      translation: "L’amore da lontano è come l’acqua nel paniere.",
      example: "Due persone un tempo inseparabili hanno smesso di scriversi.",
    },
    meaning: "Come l’acqua sfugge tra le maglie, l’affetto rischia di disperdersi con la distanza.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 19 dall’alto",
    words: ["panaru", "acqua"],
  },
  {
    id: "paradiso-vestiti",
    genre: "Proverbio",
    title: "Con tutti i panni",
    excerpt: "'Mparadisu ccu tutti lli panni un si pò jiri.",
    saying: {
      topic: "Relazioni",
      translation: "In paradiso con tutti i vestiti non si può andare.",
      example: "Si vorrebbe una casa più grande mantenendo lo stesso affitto e lo stesso quartiere.",
    },
    meaning: "Per raggiungere un obiettivo può essere necessario rinunciare a qualcosa.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 21 dall’alto",
    words: ["panni", "jiri"],
  },
  {
    id: "tosse-pulci",
    genre: "Proverbio",
    title: "La tosse delle pulci",
    excerpt: "Puru i pulici teninu lla tussa.",
    saying: {
      topic: "Animali",
      translation: "Anche le pulci hanno la tosse.",
      example: "L’ultimo arrivato pretende di spiegare a tutti come si fa il mestiere.",
    },
    meaning: "La battuta prende in giro chi fa sentire la propria voce per darsi importanza.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 24 dall’alto",
    words: ["tussa", "pulici"],
  },
  {
    id: "corde-lunghe",
    genre: "Proverbio",
    title: "Le corde e i serpenti",
    excerpt: "I cordi longhi si fanu siarpuri.",
    saying: {
      topic: "Lavoro",
      translation: "Le corde lunghe diventano serpenti.",
      example: "Due soci continuano a rimandare la divisione delle spese.",
    },
    meaning: "Lasciata troppo lunga, la corda si attorciglia. Anche una faccenda trascinata può complicarsi.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 33 dall’alto",
    words: ["cordi", "serpi"],
  },
  {
    id: "tessere-filare",
    genre: "Proverbio",
    title: "Il telaio e il fuso",
    excerpt: "Duni a tesseri e pigli a filari.",
    saying: {
      topic: "Lavoro",
      translation: "Dai da tessere e prendi da filare.",
      example: "Dopo una riparazione mal riuscita bisogna ricominciare da capo.",
    },
    meaning: "Il lavoro torna indietro a uno stadio precedente rispetto a quello affidato.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 41 dall’alto",
    words: ["filari", "tesseri"],
  },
  {
    id: "fuori-dal-ballo",
    genre: "Proverbio",
    title: "Fuori dal ballo",
    excerpt: "Chin'è fora d'abballu abballa beni.",
    saying: {
      topic: "Relazioni",
      translation: "Chi è fuori dal ballo balla bene.",
      example: "Dalla riva tutti sanno come ormeggiare la barca.",
    },
    meaning: "Da spettatori è facile giudicare il lavoro di chi è alle prese con la difficoltà.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 43 dall’alto",
    words: ["abballari", "abballu"],
  },
  {
    id: "casa-stretta",
    genre: "Proverbio",
    title: "Lo spazio in casa",
    excerpt: "Casa stritta donna destra.",
    saying: {
      topic: "Lavoro",
      translation: "Casa stretta, donna abile.",
      example: "Una cucina minuscola ospita tutto il necessario per il pranzo della festa.",
    },
    meaning: "Il poco spazio affina l’ingegno di chi lo organizza. Il detto riflette una divisione tradizionale dei compiti domestici.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 50 dall’alto",
    words: ["stritta", "casa"],
  },
  {
    id: "monti-incontri",
    genre: "Proverbio",
    title: "I monti e le persone",
    excerpt: "Munti ccu munti un s'affrunta, ca frunti cu frunti s'affruntanu sempri.",
    saying: {
      topic: "Relazioni",
      translation: "Due monti non si incontrano, ma due fronti si incontrano sempre.",
      example: "Due vecchi compagni di scuola si riconoscono alla stazione.",
    },
    meaning: "A differenza delle montagne, le persone possono ritrovarsi anche dopo molto tempo.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, voce 51 dall’alto",
    words: ["munti", "sempri"],
  },
  {
    id: "sapere-esperienza",
    genre: "Proverbio",
    title: "Chi ha patito",
    excerpt: "Ne sa cchjiu u patutu ca u miadicu.",
    saying: {
      topic: "Relazioni",
      translation: "Ne sa più chi ha sofferto che il medico.",
      example: "Per capire come organizzare un trasloco si chiede a chi lo ha appena fatto.",
    },
    meaning: "L’iperbole dà valore all’esperienza diretta di chi ha attraversato una difficoltà.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 6,
    locator: "Salute, p. 6, voce 10 dall’alto",
    words: ["patutu", "miadicu"],
  },
  {
    id: "ricaduta",
    genre: "Proverbio",
    title: "La ricaduta",
    excerpt: "A ricadìa è piaiu da malatia.",
    saying: {
      topic: "Tempo",
      translation: "La ricaduta è peggio della malattia.",
      example: "Un guasto che pareva risolto si ripresenta in un momento ancora più scomodo.",
    },
    meaning: "Il detto esprime il timore di ritrovarsi al punto di partenza dopo un miglioramento.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 6,
    locator: "Salute, p. 6, voce 14 dall’alto",
    words: ["ricadia", "malatia"],
  },
  {
    id: "piazza-vendemmia",
    genre: "Memoria",
    title: "La vendemmia cominciava in piazza Fiorentino",
    area: "sambiase",
    byline: "Enrico Borrello · Sambiase, edizione del 1988",
    meaning: "A settembre il Comune faceva spargere ghiaietto sul porfido del corso, perché gli animali non scivolassero sotto il peso dell’uva. Chi arrivava in treno per la vendemmia aspettava l’ingaggio sui gradini del monumento a Francesco Fiorentino. C’era chi ci passava la notte. Nei palmenti si pigiava scalzi e il mosto scendeva nel palarchio. Alla fine del lavoro, prima di riprendere il treno, si tornava in piazza a ballare la tarantella al suono dell’organetto.",
    source: "vendemmiaBorrello",
    locator: "La sagra della vendemmia a Sambiase, pp. 382–384 · dalla ghiaia sul corso alla partenza",
    words: ["scieno", "palmintari", "palarchio"],
  },
  {
    id: "passo-uova",
    genre: "Modo di dire",
    title: "Il passo sulle uova",
    excerpt: "Pàrica ciàmpa ova",
    saying: {
      topic: "Battute",
      translation: "Pare che calpesti uova.",
      example: "Entra in punta di piedi per non svegliare nessuno e urta tutte le sedie.",
    },
    meaning: "Si prende in giro chi si muove con tanta cautela da sembrare goffo.",
    area: "lametino",
    byline: "Francesco Polopoli · Dialettando",
    source: "uova",
    locator: "Titolo e spiegazione iniziale",
    words: ["parica", "ciampa", "uavu"],
  },
  {
    id: "valore-cardella",
    genre: "Modo di dire",
    title: "Quanto vale un’erba di campo",
    excerpt: "‘un bbàli mancu ‘na cardella",
    saying: {
      topic: "Battute",
      translation: "Non vale nemmeno un cardo.",
      example: "Dopo un tiro sbagliato, un tifoso se la prende con il centravanti.",
    },
    meaning: "È un insulto. Nel ricordo di Polopoli la cardella è una delle erbe che si raccoglievano ai margini della strada.",
    area: "lametino",
    byline: "Francesco Polopoli · Dialettando",
    source: "cicca",
    locator: "Il detto dopo la raccolta delle erbe",
    words: ["cardella", "bbali"],
  },
  {
    id: "carne-due-cotture",
    genre: "Modo di dire",
    title: "Né cotoletta né bollito",
    excerpt: "’un bbàlinu nnè pp bbàttari nnè ppì bbùllari",
    saying: {
      topic: "Battute",
      translation: "Non valgono né per farne cotolette né per il bollito.",
      example: "Due aiutanti fanno bruciare il sugo e rompono i piatti mentre sparecchiano.",
    },
    meaning: "Chi parla paragona con disprezzo persone maldestre a un taglio di carne che non sa come cucinare.",
    area: "lametino",
    byline: "Francesco Polopoli · Dialettando",
    source: "cicca",
    locator: "Seconda espressione culinaria, prima della chiusa",
    words: ["bbali", "bbattari", "bbullari"],
  },
  {
    id: "cicala-fico",
    genre: "Proverbio",
    title: "La cicala e il fico",
    excerpt: "Quandu canta lla cicala va girija la ficàra.",
    saying: {
      topic: "Tempo",
      translation: "Quando canta la cicala, va’ a fare un giro intorno al fico.",
      example: "Si sente la prima cicala e si va a vedere se i fichi sono maturi.",
    },
    meaning: "Il canto dell’insetto ricorda a chi coltiva il fico di andare a controllare i frutti.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 8 contando dall’alto",
    words: ["cicali", "ficara"],
  },
  {
    id: "falce-giugno",
    genre: "Proverbio",
    title: "La falce in pugno",
    excerpt: "A giugnu 'a fauci 'mpugnu.",
    saying: {
      topic: "Lavoro",
      translation: "A giugno, la falce in pugno.",
      example: "Le spighe ingialliscono e si preparano gli attrezzi per la mietitura.",
    },
    meaning: "La rima fra il mese e il pugno aiuta a ricordare quando si miete.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 15 contando dall’alto",
    words: ["giugnu", "fauci"],
  },
  {
    id: "tuoni-marzo",
    genre: "Proverbio",
    title: "Il risveglio delle serpi",
    excerpt: "i trona i marzu risbiglianu lli serpi.",
    saying: {
      topic: "Tempo",
      translation: "I tuoni di marzo svegliano le serpi.",
      example: "Al primo temporale di marzo si ricorda che presto si rivedranno i serpenti.",
    },
    meaning: "Al primo temporale la campagna riprende vita. Il detto fa sentire il rumore che interrompe il sonno invernale.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, detto 22 contando dall’alto",
    words: ["trona", "marzu", "risbiglianu", "serpi"],
  },
  {
    id: "valigie",
    genre: "Memoria",
    title: "Quando le valigie misero le ruote",
    area: "eufemia",
    byline: "Ettore Benforte · Stazione di Sant’Eufemia Lamezia",
    excerpt: "’U zzu Peppi",
    meaning: "Dal finestrino, durante la breve fermata a Sant’Eufemia, Ettore Benforte aveva visto più volte Giuseppe La Gamba in attesa di clienti. Sul cappello portava scritto il mestiere, portabagagli. Una volta spingeva il carrello carico delle valigie di chi rientrava a casa. Al terzo incontro spiegò al viaggiatore perché adesso aspettava tanto. Con il trolley ciascuno si portava da sé il bagaglio.",
    source: "portabagagli",
    locator: "Appellativo nella presentazione redazionale. Il carrello e il terzo incontro nel ricordo di Benforte",
    words: ["zzu"],
  },
  {
    id: "scuola-trigna",
    genre: "Memoria",
    title: "La scuola fra le risaie di Trigna",
    area: "lametino",
    byline: "Memoria della famiglia La Ferla",
    meaning: "A Trigna, nella piana di Sant’Eufemia, molte famiglie vivevano dove lavoravano. Erano tanti, quei bambini, che per loro si aprì una scuola. Nella stessa aula studiavano insieme alunni di anni diversi. Nei campi il papararo portava a pascolare oche e anatre. Il sabato si ballava sull’aia. La famiglia La Ferla ricorda che alcuni dei ragazzi che si erano conosciuti lì finirono per sposarsi.",
    source: "trigna",
    locator: "Dall’allevamento alla pluriclasse e ai balli sull’aia",
    words: ["papararo"],
  },
  {
    id: "portoni-ferrucci",
    genre: "Memoria",
    title: "Sotto l’arco o dentro il cortile?",
    area: "sambiase",
    byline: "Ferdinando T.M. Vescio di Martirano",
    meaning: "Chi diceva «sutta 'u vagliu» si trovava sotto l’arco. Bastava fare qualche passo per essere «int'o vagliu», nel cortile. In via Ferrucci a Sambiase due di questi archi erano gli ingressi del palazzo Fiore di Cropani. Quando il palazzo fu diviso, tolsero i portoni di legno. Per Vescio il nome indica anzitutto il passaggio rimasto aperto.",
    source: "vagli",
    locator: "Ingressi di via Ferrucci e confronto finale fra le due espressioni",
    words: ["vagliu-arco", "vagliu"],
  },
  {
    id: "passaggio-asino",
    genre: "Memoria",
    title: "Il posto più ambito era in fondo alla groppa",
    area: "sambiase",
    byline: "Francesco Gaspare Lascala",
    meaning: "Per i bambini di Sambiase bastava un compagno disposto a portarti sulle spalle. Anche un breve tratto appesi dietro a un carro valeva come zullu. La fortuna più grande era farsi issare sull’asino, così indietro da sfiorargli la coda. Dal ricordo di quel gioco Lascala passa a due pesi ben diversi. Uno lo si può rifilare a qualcuno. L’altro lo si prende su di sé quando soffre una persona cara.",
    source: "zullu",
    locator: "Ricordi d’infanzia e confronto fra i due verbi",
    words: ["zullu", "cudursu", "zumbullari", "assallupari"],
  },
  {
    id: "mattoni-aia",
    genre: "Memoria",
    title: "Sull’aia si facevano anche i mattoni",
    area: "lametino",
    byline: "Natale Proto e Francesco Cicione",
    meaning: "Sole e vento facevano comodo due volte. Sulle aie di Nicastro e Sambiase si trebbiava il grano e si lasciavano asciugare i mattoni. Si riempiva uno stampo di legno senza fondo e si batteva l’impasto con un pestello. Alzando lo stampo per i manici, il mattone restava a terra. Nel muro, dove doveva posare la testa di una trave, si inseriva una pietra piatta.",
    source: "edilizia",
    locator: "Luoghi di produzione, stampo e appoggio delle travi",
    words: ["arie", "vriastu", "chjancotta"],
  },
  {
    id: "muro-garzoni",
    genre: "Memoria",
    title: "Il lavoro dei garzoni si legge sulla facciata",
    area: "lametino",
    byline: "Natale Proto e Francesco Cicione",
    meaning: "Le pietre grandi restavano nascoste. A vista, sulla facciata, si alternavano file di sottili schegge scure e frammenti di tegole rotte. A sistemarli uno per volta erano i garzoni, sotto gli occhi del mastro. Il nome di questa finitura, civatura, ricorda a Proto e Cicione il gesto di dare il mangime ai pulcini, poco alla volta.",
    source: "edilizia",
    locator: "Dalla rasatura dei muri alla posa della civatura",
    words: ["trona-pietre", "mazzacani", "savurra", "cuticchjatura", "cuticchji", "civatura", "civare", "discipuli"],
  },
  {
    id: "casa-liti",
    genre: "Proverbio",
    title: "Quanto costa costruire",
    excerpt: "Fràvica e liti prùvati ca viditi.",
    saying: {
      topic: "Lavoro",
      translation: "Provate a costruire e a fare causa, poi vedrete.",
      example: "Un amico ha messo in conto soltanto la spesa per i mattoni.",
    },
    meaning: "Chi ha già affrontato un cantiere o una lite in tribunale sa quante spese sfuggono al primo conto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, detto 24 contando dall’alto",
    words: ["fravica", "pruvati"],
  },
  {
    id: "saluto-risposta",
    genre: "Proverbio",
    title: "Il saluto rimasto a metà",
    excerpt: "U salutu è llecitu, a risposta è doveri.",
    saying: {
      topic: "Relazioni",
      translation: "Salutare è lecito, rispondere è un dovere.",
      example: "Un ragazzo incrocia un conoscente e lascia cadere il suo buongiorno.",
    },
    meaning: "Si può scegliere se salutare per primi. Per chi il saluto lo ha ricevuto, la risposta è una questione di educazione.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 12 contando dall’alto",
    words: ["salutu", "doveri", "risposta"],
  },
  {
    id: "lode-solo",
    genre: "Proverbio",
    title: "Chi si loda da sé",
    excerpt: "Chi sulu s'avanta sulu si disprezza.",
    saying: {
      topic: "Relazioni",
      translation: "Chi si vanta da solo si scredita da solo.",
      example: "Dopo la vittoria, un giocatore si prende tutti i meriti della squadra.",
    },
    meaning: "La ripetizione di sulu fa ricadere la vanteria su chi si aspettava un complimento.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 28 contando dall’alto",
    words: ["savanta", "disprezza"],
  },
  {
    id: "poco-caro",
    genre: "Proverbio",
    title: "Quel poco che si ha",
    excerpt: "Chi pocu ha, caru teni.",
    saying: {
      topic: "Relazioni",
      translation: "Chi ha poco tiene caro ciò che ha.",
      example: "Un nonno conserva con cura il suo unico vestito buono.",
    },
    meaning: "Il valore di una cosa dipende anche da quanto sarebbe difficile sostituirla.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 47 contando dall’alto",
    words: ["caru", "pocu"],
  },
  {
    id: "mosca-scatti",
    genre: "Modo di dire",
    title: "Uno scatto inatteso",
    excerpt: "ha pigliàt’ ‘a musca",
    saying: {
      topic: "Relazioni",
      translation: "Gli è saltata la mosca al naso.",
      example: "A tavola il più tranquillo della famiglia sbotta per una domanda innocente.",
    },
    meaning: "L’immagine è quella dell’asino che si imbizzarrisce per una puntura. Si dice di chi si irrita di colpo.",
    area: "lametino",
    byline: "Francesco Polopoli · Dialettando",
    source: "mosca",
    locator: "Prima espressione · l’asino infastidito",
    words: ["musca", "pigliat"],
  },
  {
    id: "mosca-cavallo",
    genre: "Modo di dire",
    title: "Grande come un cavallo",
    excerpt: "ogni musca cci pàri ‘nu cavàllu",
    saying: {
      topic: "Battute",
      translation: "Ogni mosca gli sembra un cavallo.",
      example: "Basta un appunto su una riga e lui crede che gli abbiano bocciato tutto il lavoro.",
    },
    meaning: "Si prende in giro chi si offende facilmente e ingigantisce il minimo sgarbo.",
    area: "lametino",
    byline: "Francesco Polopoli · Dialettando",
    source: "mosca",
    locator: "Seconda espressione · la permalosità",
    words: ["musca", "cavallu"],
  },
  {
    id: "mosca-mite",
    genre: "Modo di dire",
    title: "Una persona mite",
    excerpt: "‘un ffà mali a ‘nna mùsca",
    saying: {
      topic: "Relazioni",
      translation: "Non farebbe male a una mosca.",
      example: "Accusano di prepotenza una ragazza che tutti conoscono per la sua gentilezza.",
    },
    meaning: "Si garantisce per il carattere di qualcuno. Anche una creatura minuscola sarebbe al sicuro con lui.",
    area: "lametino",
    byline: "Francesco Polopoli · Dialettando",
    source: "mosca",
    locator: "Terza espressione · la mitezza",
    words: ["musca", "mali-detto"],
  },
  {
    id: "fiera-trottole",
    genre: "Memoria",
    title: "La trottola di riserva",
    area: "sambiase",
    byline: "Ferdinando T. M. Vescio · Storicittà, 1994",
    meaning: "Alla fiera di San Biagio i tornitori delle Serre vendevano trottole di legno. Per la punta si passava poi dal fabbro. Chi voleva risparmiare si faceva montare un chiodo da ferratura. In una delle gare si cercava di spingere la trottola avversaria oltre un traguardo. Una volta superata la linea, gli altri potevano colpirla a turno con la punta della propria. Qualcuno teneva da parte una seconda trottola da offrire ai colpi al posto di quella buona.",
    source: "giocoVescio",
    locator: "Dalla fiera di San Biagio alle regole dei colpi finali",
    words: ["juacu", "strumbulu", "fhera", "mazza-punta", "posta-chiodo", "fhurgiaru", "fhorgia", "discipuli", "tira-lazzu", "supra-manu", "picone", "sarvu-piconi"],
  },
  {
    id: "pagare-per-tutti",
    genre: "Modo di dire",
    title: "Chi prende tutti i colpi",
    excerpt: "sarvu di piconi",
    saying: {
      topic: "Relazioni",
      translation: "Chi paga per tutti.",
      example: "La squadra perde, ma tutti se la prendono con il portiere.",
    },
    meaning: "A Sambiase i ragazzi tenevano una trottola di riserva per incassare i colpi al posto di quella preferita. Vescio ricorda che si chiamava così anche la persona che subiva le conseguenze per tutti gli altri.",
    area: "sambiase",
    byline: "Ferdinando T. M. Vescio",
    source: "giocoVescio",
    locator: "Ultimo capoverso · dal gioco alla persona",
    words: ["sarvu-piconi"],
  },
  {
    id: "corsa-carruacci",
    genre: "Memoria",
    title: "Dieci figurine per chi arrivava al Bracciu",
    area: "sambiase",
    byline: "Francesco Gaspare La Scala",
    meaning: "Le ruote erano tre. Sullo sterzo i ragazzi fissavano i tappi delle gazzose e delle limonate. Per le prove si partiva da Shantu Nicola, ma il giorno della gara ci si trovava alla Cruci da Chiazza. Un primo carretto scendeva ad avvertire i passanti. Poi partivano gli altri. Chi arrivava fino al Bracciu frenava con la suola delle scarpe e doveva rifare la salita a piedi, tirandosi dietro il carretto. Al vincitore spettavano dieci figurine di calciatori.",
    source: "carrioli",
    locator: "Gran Premio Carruacci Formula Uno · costruzione, prove, gara e premio",
    words: ["carruacciu", "coppe", "sputazza", "morga", "mulingiane-lividi", "pizzulati", "vignanu"],
  },
  {
    id: "papanella-cucinella",
    genre: "Modo di dire",
    title: "Sempre in coppia",
    excerpt: "Papanella e cucinella",
    saying: {
      topic: "Battute",
      translation: "Sempre insieme, come due complici.",
      example: "Due cugini si appartano ridendo e poco dopo spariscono le sedie del festeggiato.",
    },
    meaning: "Polopoli fa risalire l’espressione al gioco di imitare i grandi in cucina. La battuta insinua che due persone inseparabili stiano preparando uno scherzo alle spalle di qualcuno.",
    area: "lametino",
    byline: "Francesco Polopoli · Dialettando",
    source: "papanella",
    locator: "Titolo e primo capoverso",
    words: ["papanella-coppia"],
  },
  {
    id: "tana-libera",
    genre: "Memoria",
    title: "L’ultimo poteva liberarli tutti",
    area: "lametino",
    byline: "Francesco Polopoli",
    meaning: "La conta sceglieva chi doveva chiudere gli occhi contro il muro. Quando scopriva un compagno, doveva ancora batterlo nella corsa alla tana. La partita restava aperta finché c’era un bambino nascosto. Se l’ultimo riusciva a toccare il muro per primo, poteva liberare anche quelli già presi.",
    source: "nascondino",
    locator: "Titolo e descrizione delle regole in chiusura",
    words: ["ammucciatella"],
  },
  {
    id: "asino-vola",
    genre: "Memoria",
    title: "La trappola del dito alzato",
    area: "lametino",
    byline: "Francesco Polopoli",
    meaning: "Le mani stavano sulle ginocchia o sul tavolo, in vista. Chi guidava il gioco nominava qualcosa, diceva che volava e puntava sempre l’indice in alto. Gli altri dovevano ascoltare bene prima di imitarlo. Se toccava all’asino, bisognava tenere la mano ferma. Chi si lasciava trascinare dal gesto faceva penitenza.",
    source: "vola",
    locator: "Regole della cantilena ed espressione finale sull’asino",
    words: ["vulari", "ciucciu"],
  },
  {
    id: "iniziale-miceli",
    genre: "Memoria",
    title: "Come si legge quella S. davanti a Miceli?",
    area: "lametino",
    byline: "Dora Coscarelli · il Lametino",
    meaning: "Nella zona tra Nicastro e Sambiase si ricordava una chiesa dedicata a san Michele. La storica Giovanna De Sensi ne collega il nome a quello della contrada, Santu Miceli. Gli studiosi non concordano su dove sorgesse la chiesa. Secondo l’archeologo Antonio Vescio, qualcuno avrebbe letto l’iniziale di San come Salvatore. Resta da documentare quando e come la forma estesa sia entrata negli stradari.",
    source: "viaMiceli",
    locator: "Intervista a Vescio e confronto fra De Sensi e De Sarro",
    words: ["santu-miceli"],
  },
  {
    id: "cicale-grano",
    genre: "Proverbio",
    title: "Il canto e la mietitura",
    excerpt: "I cicali u 'ndi metinu granu.",
    saying: {
      topic: "Lavoro",
      translation: "Le cicale non mietono grano.",
      example: "Al momento di sparecchiare, chi ha tenuto banco per tutta la cena si allontana.",
    },
    meaning: "La cicala si fa sentire per tutta l’estate, ma al raccolto non dà una mano. È una frecciata a chi lascia il lavoro agli altri.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, detto 13 contando dall’alto",
    words: ["cicali", "metinu", "granu"],
  },
  {
    id: "proposta-risposta",
    genre: "Proverbio",
    title: "Una proposta e la sua risposta",
    excerpt: "Assicundu a proposta cci vò lla risposta.",
    saying: {
      topic: "Relazioni",
      translation: "La risposta va data secondo la proposta.",
      example: "Un amico propone di dividere le spese ma vuole tenere tutto l’incasso. Gli si risponde per le rime.",
    },
    meaning: "La rima tra proposta e risposta suggerisce di regolare la replica su ciò che l’altro ha appena chiesto.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 6 contando dall’alto",
    words: ["assicundu", "risposta"],
  },
  {
    id: "sputo-cielo",
    genre: "Proverbio",
    title: "Lo sputo che torna",
    excerpt: "Chi 'ncialu sputa 'nfaccia torna.",
    saying: {
      topic: "Relazioni",
      translation: "A chi sputa in cielo lo sputo torna in faccia.",
      example: "Una presa in giro finisce per mettere in imbarazzo chi l’aveva inventata.",
    },
    meaning: "Il gesto rivolto verso l’alto ricade su chi lo ha fatto. Si avverte qualcuno che rischia di danneggiare se stesso.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, detto 41 contando dall’alto",
    words: ["sputari", "nfaccia"],
  },
  {
    id: "amico-difetto",
    genre: "Proverbio",
    title: "Il difetto dell’amico",
    excerpt: "Ama amicu tua ccu llu difhiattu sua.",
    saying: {
      topic: "Relazioni",
      translation: "Ama il tuo amico con il suo difetto.",
      example: "Un amico arriva sempre in ritardo, ma quando serve una mano è il primo a presentarsi.",
    },
    meaning: "Si può riconoscere un difetto in un amico e continuare a volergli bene.",
    area: "sambiase",
    byline: "Raccolta di Santo Sesto",
    source: "scene",
    page: 4,
    locator: "Amicizia, p. 4, detto 5 contando dall’alto",
    words: ["difhiattu", "amicu"],
  },
  {
    id: "pane-vino-vicino",
    excerpt: "Ppi llu pani e llu vinu si cambia llu vicinu.",
    saying: {
      translation: "Per il pane e il vino si cambia vicino.",
      topic: "Relazioni",
      example: "Accetti un lavoro lontano e lasci la strada in cui sei cresciuto.",
    },
    genre: "Proverbio",
    title: "Il prezzo del vicinato",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "La necessità di procurarsi da vivere può costringere a lasciare il proprio vicinato.",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, incipit «Ppi llu pani»",
    words: ["vinu", "pani", "vicinu"],
  },
  {
    id: "sorelle-fratelli",
    excerpt: "Suaru e frati nimici pagati.",
    saying: {
      translation: "Sorelle e fratelli, nemici pagati.",
      topic: "Relazioni",
      example: "Alla divisione dell’orto due fratelli litigano perfino per la siepe.",
    },
    genre: "Proverbio",
    title: "Nemici in famiglia",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "Accosta con amarezza il legame di sangue a un’ostilità che sembra fatta per mestiere.",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, incipit «Suaru e frati»",
    words: ["frati", "nimicu", "suaru"],
  },
  {
    id: "vicino-specchio",
    excerpt: "Vicinu mia, spicchjiali mia.",
    saying: {
      translation: "Vicino mio, specchio mio.",
      topic: "Relazioni",
      example: "Ti lamenti della radio del vicino e lui ti ricorda a che ora accendi la tua.",
    },
    genre: "Proverbio",
    title: "Lo specchio del vicino",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "Chi vive accanto a noi ci restituisce un’immagine delle nostre abitudini.",
    source: "scene",
    page: 1,
    locator: "Scene di vita, p. 1, incipit «Vicinu mia, spicchjiali»",
    words: ["vicinu", "specchjiu"],
  },
  {
    id: "pazzi-funghi",
    excerpt: "I pazzi mangianu fungi.",
    saying: {
      translation: "I pazzi mangiano funghi.",
      topic: "A tavola",
      example: "Un amico si vanta di conoscere ogni fungo del bosco e il nonno lo prende in giro.",
    },
    genre: "Proverbio",
    title: "Il rischio dei funghi",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "È una battuta sulla temerarietà di chi si fida troppo di ciò che raccoglie.",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, incipit «I pazzi mangianu»",
    words: ["pazzi", "fungi"],
  },
  {
    id: "gelosia-corna",
    excerpt: "L'omu gilusu mori curnutu.",
    saying: {
      translation: "L’uomo geloso muore cornuto.",
      topic: "Battute",
      example: "Un personaggio della commedia sorveglia la moglie e si lascia ingannare sotto il naso.",
    },
    genre: "Proverbio",
    title: "La gelosia",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "La battuta fa finire il geloso proprio come teme.",
    source: "scene",
    page: 2,
    locator: "Consigli, p. 2, incipit «L'omu gilusu mori»",
    words: ["gilusu", "curnutu"],
  },
  {
    id: "abito-chierica",
    excerpt: "Abitu un fa monacu e chjirica un fa priaviti.",
    saying: {
      translation: "L’abito non fa il monaco e la tonsura non fa il prete.",
      topic: "Relazioni",
      example: "Un tale si proclama esperto appena indossa il camice.",
    },
    genre: "Proverbio",
    title: "L’abito e la tonsura",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "La seconda metà ripete e rafforza la prima. I segni esteriori da soli dicono poco di una persona.",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, incipit «Abitu un fa»",
    words: ["monacu", "chjirica"],
  },
  {
    id: "cane-macelleria",
    excerpt: "U cani d'a vucciria chjinu i sangu e muartu i fhami.",
    saying: {
      translation: "Il cane della macelleria, pieno di sangue e morto di fame.",
      topic: "Animali",
      example: "Dopo aver servito cento coperti il cameriere torna a casa a stomaco vuoto.",
    },
    genre: "Proverbio",
    title: "Il cane della macelleria",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "Si può vivere in mezzo all’abbondanza senza riceverne una parte.",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, incipit «U cani d'a»",
    words: ["vucciria", "muartu", "fhami", "cani", "sangu"],
  },
  {
    id: "debiti-peccati",
    excerpt: "I debita si paganu e lli piccata si cianginu.",
    saying: {
      translation: "I debiti si pagano e i peccati si piangono.",
      topic: "Relazioni",
      example: "Dopo mesi di acquisti a credito arrivano tutte le scadenze insieme.",
    },
    genre: "Proverbio",
    title: "Debiti e peccati",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "A ogni azione segue un conto da regolare, in denaro o con il rimorso.",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, incipit «I debita si»",
    words: ["debita", "piccatu"],
  },
  {
    id: "testimone-moglie",
    excerpt: "Si un cridi a mia dumanda a muglierima.",
    saying: {
      translation: "Se non credi a me, chiedi a mia moglie.",
      topic: "Battute",
      example: "Un pescatore racconta di una cattura enorme e chiama a conferma la moglie.",
    },
    genre: "Detto",
    title: "La testimone di casa",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "La battuta sta nella scelta di un testimone che potrebbe avere tutto l’interesse a dare ragione a chi parla.",
    source: "scene",
    page: 3,
    locator: "Filosofia, p. 3, incipit «Si un cridi»",
    words: ["cridi", "muglierima"],
  },
  {
    id: "pioggia-montagna",
    excerpt: "Quandu chjiovi dda muntagna piglia 'a zappa e và 'ncampagna.",
    saying: {
      translation: "Quando piove dalla montagna, prendi la zappa e va’ in campagna.",
      topic: "Tempo",
      example: "Le nuvole si addensano sui monti e il nonno prende gli attrezzi.",
    },
    genre: "Proverbio",
    title: "La pioggia dalla montagna",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "Fa coppia con il detto sulla pioggia dal mare. Qui il contadino esce a lavorare, nell’altro resta a cucinare.",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, incipit «Quandu chjiovi dda»",
    words: ["zappa", "chjovi", "muntagna"],
  },
  {
    id: "freddo-corno",
    excerpt: "U friddu i marzu trasi intra u' cuarnu du voi.",
    saying: {
      translation: "Il freddo di marzo entra nel corno del bue.",
      topic: "Tempo",
      example: "A marzo il vento passa attraverso il cappotto appena esci di casa.",
    },
    genre: "Proverbio",
    title: "Il corno del bue",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "Il gelo di fine inverno riesce a penetrare perfino nel corno duro di un bue.",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, incipit «U friddu i»",
    words: ["cuarnu", "voi", "fhriddu", "marzu"],
  },
  {
    id: "marzo-focolare",
    excerpt: "U veru marzu è allu fuacu.",
    saying: {
      translation: "Il vero marzo è accanto al fuoco.",
      topic: "Tempo",
      example: "Il primo giorno di primavera riaccendete la stufa.",
    },
    genre: "Proverbio",
    title: "Marzo al fuoco",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "Il mese che apre la primavera può ancora costringere a cercare il calore del focolare.",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, incipit «U veru marzu»",
    words: ["fuacu", "marzu"],
  },
  {
    id: "lunedi-martedi",
    excerpt: "Di luni e di marti 'nne si spusa e 'nne si parti.",
    saying: {
      translation: "Di lunedì e di martedì non ci si sposa e non si parte.",
      topic: "Tempo",
      example: "Una coppia propone il lunedì per le nozze e una zia ricorda il detto.",
    },
    genre: "Proverbio",
    title: "Matrimoni e partenze",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "La credenza associa due giorni della settimana alle scelte importanti. La formula raccolta a Sambiase comincia dal lunedì.",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, incipit «Di luni e»",
    words: ["luni", "marti"],
  },
  {
    id: "natale-pipa",
    excerpt: "Veni Natali e nun tegnu dinari, mi pigliu 'na pippa e mi mintu a fumari.",
    saying: {
      translation: "Arriva Natale e non ho soldi, prendo una pipa e mi metto a fumare.",
      topic: "Battute",
      example: "Davanti alla lista dei regali uno zio recita il detto e richiude il portafoglio.",
    },
    genre: "Detto",
    title: "Natale senza soldi",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "Alla mancanza di denaro per le feste si risponde in rima con un piccolo gesto di rassegnazione.",
    source: "scene",
    page: 4,
    locator: "Tempo, p. 4, incipit «Veni Natali e»",
    words: ["natali", "dinari", "pippa"],
  },
  {
    id: "pace-salute",
    excerpt: "Paci e beni saluti e dinari.",
    saying: {
      translation: "Pace e bene, salute e denaro.",
      topic: "Relazioni",
      example: "Al brindisi di Capodanno la nonna alza il bicchiere e augura il meglio a tutti.",
    },
    genre: "Detto",
    title: "Un augurio in quattro parole",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "L’augurio mette insieme la serenità degli affetti e la sicurezza materiale.",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, incipit «Paci e beni»",
    words: ["dinari", "paci"],
  },
  {
    id: "sciocco-sindaco",
    excerpt: "E' miagliu fissa ca sindacu.",
    saying: {
      translation: "Meglio sciocco che sindaco.",
      topic: "Battute",
      example: "Alla riunione del condominio tutti si lamentano e nessuno vuole presiedere.",
    },
    genre: "Proverbio",
    title: "Il peso della carica",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "La battuta prende di mira le grane che accompagnano una carica pubblica.",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, incipit «E' miagliu fissa»",
    words: ["sindicu", "fissa"],
  },
  {
    id: "corna-bastonate",
    excerpt: "Supra corna vastunati.",
    saying: {
      translation: "Oltre alle corna, le bastonate.",
      topic: "Battute",
      example: "Ti urtano l’auto parcheggiata e ti chiedono di pagare la riparazione dell’altra.",
    },
    genre: "Detto",
    title: "Le corna e le bastonate",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "Al torto già subito si aggiunge una seconda umiliazione.",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, incipit «Supra corna vastunati.»",
    words: ["vastunati", "supra", "corna"],
  },
  {
    id: "cielo-levante",
    excerpt: "Ariu picurinu o acqua o livantinu.",
    saying: {
      translation: "Cielo a pecorelle, o pioggia o vento di levante.",
      topic: "Tempo",
      example: "Prima di stendere il bucato guardi le nuvole e ricordi il detto.",
    },
    genre: "Proverbio",
    title: "Il cielo a pecorelle",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "Le piccole nuvole accostate suggeriscono due possibili cambiamenti del tempo nella tradizione locale.",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, incipit «Ariu picurinu o»",
    words: ["livantinu", "acqua"],
  },
  {
    id: "giorno-oscuro",
    excerpt: "Oji mi nghjiorna e oji mi scura.",
    saying: {
      translation: "Oggi per me si fa giorno e oggi si fa buio.",
      topic: "Tempo",
      example: "Hai passato tutta la giornata in bottega e ti accorgi che è già sera.",
    },
    genre: "Detto",
    title: "Dall’alba al buio",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "La ripetizione di «oggi» racchiude nello stesso giorno l’arrivo della luce e quello del buio.",
    source: "scene",
    page: 5,
    locator: "Varie, p. 5, incipit «Oji mi nghjiorna»",
    words: ["oji", "nghjiorna"],
  },
  {
    id: "occhi-gomiti",
    excerpt: "L'uacchji se toccanu ccu lli givita.",
    saying: {
      translation: "Gli occhi si toccano con i gomiti.",
      topic: "Battute",
      example: "Un bambino con le mani sporche di terra sta per strofinarsi gli occhi.",
    },
    genre: "Detto",
    title: "Gli occhi e i gomiti",
    byline: "Raccolta di Santo Sesto",
    area: "sambiase",
    meaning: "Il gesto impossibile è un modo scherzoso per dire di tenere le mani lontane dagli occhi.",
    source: "scene",
    page: 6,
    locator: "Salute, p. 6, incipit «L'uacchji se toccanu»",
    words: ["guvitu", "uacchji"],
  },
  {
    "id": "cane-padrone",
    "genre": "Proverbio",
    "title": "Il rispetto per il padrone",
    "excerpt": "Si rispetta llu cani ppi lu patruni.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Si rispetta il cane per il padrone.",
      "example": "Accogli con premura un ospite perché è amico di tuo padre."
    },
    "meaning": "Una cortesia può dipendere dal riguardo per chi è vicino al destinatario.",
    "source": "scene",
    "area": "sambiase",
    "page": 2,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Consigli, p. 2, detto 46 contando dall’alto",
    "words": [
      "rispittari",
      "cani",
      "patruni-animale"
    ]
  },
  {
    "id": "morti-posto",
    "genre": "Proverbio",
    "title": "La paura di perdere il posto",
    "excerpt": "I muarti un si levanu ppi un perdari u postu.",
    "saying": {
      "topic": "Battute",
      "translation": "I morti non si alzano per non perdere il posto.",
      "example": "Alla festa nessuno si alza per ballare, per timore di perdere la sedia."
    },
    "meaning": "La battuta esagera la paura di lasciare anche per poco una posizione conquistata.",
    "source": "scene",
    "area": "sambiase",
    "page": 3,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Filosofia, p. 3, detto 25 contando dall’alto",
    "words": [
      "muartu",
      "levanu",
      "perdari",
      "postu"
    ]
  },
  {
    "id": "possibile-desiderato",
    "genre": "Proverbio",
    "title": "Il limite del possibile",
    "excerpt": "Fa cumu pua e nno cumu vua.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Fa’ come puoi e non come vuoi.",
      "example": "Per la festa si usano i tavoli di casa e si rinuncia al noleggio."
    },
    "meaning": "Invita a misurare un progetto sui mezzi disponibili.",
    "source": "scene",
    "area": "sambiase",
    "page": 3,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Filosofia, p. 3, detto 26 contando dall’alto",
    "words": [
      "fhari",
      "puazzu",
      "buagghjiu"
    ]
  },
  {
    "id": "fratello-padre",
    "genre": "Proverbio",
    "title": "Il fratello maggiore",
    "excerpt": "Primu frati sicundu patri.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Primo fratello, secondo padre.",
      "example": "Il maggiore accompagna a scuola i piccoli ogni mattina."
    },
    "meaning": "Al maggiore dei fratelli viene riconosciuto un ruolo di cura verso gli altri.",
    "source": "scene",
    "area": "sambiase",
    "page": 3,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Filosofia, p. 3, detto 29 contando dall’alto",
    "words": [
      "primu",
      "frati",
      "sicundu",
      "pathri"
    ]
  },
  {
    "id": "sciocco-mille",
    "genre": "Proverbio",
    "title": "Il giudizio che si ritorce",
    "excerpt": "Chi pensa ca n'autru è fissa, c'è illu milli voti.",
    "saying": {
      "topic": "Battute",
      "translation": "Chi pensa che un altro sia sciocco lo è lui mille volte.",
      "example": "Si credeva più furbo di tutti e ha sbagliato proprio il suo conto."
    },
    "meaning": "L’esagerazione prende di mira chi sottovaluta gli altri.",
    "source": "scene",
    "area": "sambiase",
    "page": 3,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Filosofia, p. 3, detto 42 contando dall’alto",
    "words": [
      "fissa",
      "milli",
      "vota"
    ]
  },
  {
    "id": "limite-ferro",
    "genre": "Proverbio",
    "title": "Più forte del ferro",
    "excerpt": "Chillu chi un si po è cchjiù forti du fhìarru.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Quello che non si può fare è più forte del ferro.",
      "example": "Chiedono di finire in giornata un lavoro che richiede due asciugature."
    },
    "meaning": "Anche insistendo si può incontrare un limite che nessuno riesce a piegare.",
    "source": "scene",
    "area": "sambiase",
    "page": 3,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Filosofia, p. 3, detto 48 contando dall’alto",
    "words": [
      "puazzu",
      "forti-resistenza",
      "fhiarru"
    ]
  },
  {
    "id": "amici-fedeli",
    "genre": "Proverbio",
    "title": "Amicizia e fedeltà",
    "excerpt": "Amici ccu tutti e fideli ccu nissunu.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Amici con tutti e fedeli a nessuno.",
      "example": "Saluta tutti con entusiasmo ma si tira indietro quando un amico va difeso."
    },
    "meaning": "La facilità nel fare amicizia non garantisce lealtà quando occorre prendere posizione.",
    "source": "scene",
    "area": "sambiase",
    "page": 4,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Amicizia, p. 4, detto 4 contando dall’alto",
    "words": [
      "amicu",
      "tutti",
      "fideli",
      "nissunu"
    ]
  },
  {
    "id": "comprare-giustizia",
    "genre": "Proverbio",
    "title": "Denaro e conoscenze",
    "excerpt": "Ccu dinari e amicizzia s'accatta lla giustizzia.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Con denaro e amicizia si compra la giustizia.",
      "example": "In una favola il ricco porta doni all’arbitro prima della contesa."
    },
    "meaning": "Critica proverbiale del peso attribuito a ricchezza e conoscenze nei giudizi.",
    "source": "scene",
    "area": "sambiase",
    "page": 4,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Amicizia, p. 4, detto 8 contando dall’alto",
    "words": [
      "dinari",
      "amicizza",
      "accattari",
      "giustizzia"
    ]
  },
  {
    "id": "amico-bisogno",
    "genre": "Proverbio",
    "title": "Alla prova del bisogno",
    "excerpt": "'U veru amicu si canusci allu bisuagnu.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Il vero amico si riconosce nel bisogno.",
      "example": "Quando si rompe il furgone, un amico fa due viaggi per completare il trasloco."
    },
    "meaning": "La disponibilità a dare aiuto rende visibile la sincerità di un legame.",
    "source": "scene",
    "area": "sambiase",
    "page": 4,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Amicizia, p. 4, detto 9 contando dall’alto",
    "words": [
      "veru",
      "amicu",
      "canusci",
      "bbisuagnu"
    ]
  },
  {
    "id": "pera-matura",
    "genre": "Proverbio",
    "title": "Il tempo della pera",
    "excerpt": "U piri quandu è maturu cadi sulu.",
    "saying": {
      "topic": "Tempo",
      "translation": "La pera, quando è matura, cade da sola.",
      "example": "Dopo settimane di discussioni, la proposta viene accolta appena si libera una sala."
    },
    "meaning": "Per ottenere un risultato a volte conviene aspettare che si creino le condizioni adatte.",
    "source": "scene",
    "area": "sambiase",
    "page": 4,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Tempo, p. 4, detto 23 contando dall’alto",
    "words": [
      "piri",
      "maturu",
      "cadiri",
      "sula"
    ]
  },
  {
    "id": "amicizia-distanza",
    "genre": "Proverbio",
    "title": "Il saluto da lontano",
    "excerpt": "Amicu ti pò vidari quand'hai e ti saluta di ciantu miglia i via.",
    "saying": {
      "topic": "Relazioni",
      "translation": "L’amico ti vede di buon occhio quando hai mezzi e ti saluta da cento miglia di distanza.",
      "example": "Dopo una vincita ricompaiono conoscenti di cui non avevi più notizie."
    },
    "meaning": "Il saluto che arriva da lontano mette in ridicolo la premura di chi si fa vivo solo nella prosperità.",
    "source": "scene",
    "area": "sambiase",
    "page": 4,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Amicizia, p. 4, detto 10 contando dall’alto",
    "words": [
      "amicu",
      "puazzu",
      "vidiri",
      "saluta",
      "ciantu",
      "miglia",
      "via"
    ]
  },
  {
    "id": "amici-maiale",
    "genre": "Proverbio",
    "title": "Amici al momento della festa",
    "excerpt": "simu amici quandu ammàzzanu ‘u puarcu!",
    "saying": {
      "topic": "Relazioni",
      "translation": "Siamo amici quando ammazzano il maiale!",
      "example": "Un conoscente si presenta in cucina proprio mentre si preparano le porzioni da portare a casa."
    },
    "meaning": "Si scherza sui rapporti che si riaccendono soltanto quando c’è qualcosa da spartire.",
    "source": "polAmici",
    "area": "lametino",
    "byline": "Francesco Polopoli · raccolta e commento",
    "locator": "Primo capoverso, seconda massima",
    "words": [
      "amicu",
      "quandu",
      "ammazzanu",
      "puarcu"
    ]
  },
  {
    "id": "lumini-ix",
    "genre": "Canto popolare",
    "title": "Le sedie del Bambinello",
    "meaning": "Il ricordo del freddo della nascita lascia il posto a una litania. Si preparano sedie di materiali diversi per le figure sacre, fino ai ciottoli degli angioletti che giocano.",
    "area": "sambiase",
    "byline": "Tradizione orale · Apollo Lumini, ed. 1890",
    "source": "lumini1890",
    "page": 124,
    "locator": "Canto IX, pp. 106–107 · titolo redazionale",
    "words": [
      "mbambiniallu",
      "caru",
      "biallu",
      "notti",
      "niasci",
      "fhriddu",
      "assaggiasti",
      "povaru",
      "cantari",
      "litania",
      "paradisu",
      "purtava",
      "cantu-voce",
      "seggia",
      "cuttuni",
      "assetta",
      "signuri",
      "santi",
      "cuticchji",
      "ancilicchj",
      "picirillo",
      "jucavamu",
      "rosi",
      "juri",
      "fhari",
      "fhesta"
    ]
  },
  {
    "id": "lumini-x",
    "genre": "Canto popolare",
    "title": "Il bacio e l’altare",
    "meaning": "Maria prende il neonato, lo bacia e lo posa sull’altare. Gli angeli celebrano la dolcezza della madre. Il canto nomina anche l’asinello e Giuseppe.",
    "area": "nicastro",
    "byline": "Tradizione orale · Apollo Lumini, ed. 1890",
    "source": "lumini1890",
    "page": 125,
    "locator": "Canto X, p. 107 · titolo redazionale",
    "words": [
      "figliatu",
      "fhari",
      "biallu",
      "bambinu",
      "casa",
      "piglia-prendere",
      "bbasatu",
      "mintiri",
      "ataru",
      "angili",
      "cantari",
      "vuci",
      "duci",
      "inzuccarata",
      "asiniallu",
      "vecchiarellu"
    ]
  },
  {
    "id": "pardi-nicastro",
    "genre": "Memoria",
    "area": "nicastro",
    "source": "pardi98",
    "title": "Dalle pacchiane alla festa della Veterana",
    "meaning": "Pardi passa dall’abbigliamento delle contadine al nome di certi olivi. Alla Veterana descrive le pergamene appese a supporti di latta simili a cucchiai. Le denominazioni sono riportate in una prosa italiana.",
    "locator": "Pp. 33–35, prima e seconda colonna",
    "page": 122,
    "byline": "G. Pardi · 1898",
    "words": [
      "pacchiane",
      "saraceni-olivi",
      "cucchjara"
    ]
  },
  {
    "id": "persico-costume",
    "genre": "Memoria",
    "area": "lametino",
    "source": "persico17",
    "title": "Come si raccoglie la gonna",
    "meaning": "La sottoveste resta sotto il panno. Sopra si annoda la gonna in modo che la stoffa ricada sul dietro. Il racconto distingue il grembiule e lo scialle invernale.",
    "locator": "Dal capoverso sul costume a quello sugli accessori",
    "byline": "Annamaria Persico · 2017",
    "words": [
      "pacchiane",
      "cuda-abito",
      "fadiglia",
      "suttana",
      "pannu-abito",
      "mantisinu",
      "fadale",
      "gunnella",
      "fhazzulettuni-scialle"
    ]
  },
  {
    "id": "persico-nicastro",
    "genre": "Memoria",
    "area": "nicastro",
    "source": "persico17",
    "title": "Il fazzoletto sulle spalle",
    "meaning": "Nel confronto fra i costumi, Persico descrive un fazzoletto colorato con le punte infilate nel busto, poi sostituito da una camicetta.",
    "locator": "Capoverso sulle pacchiane nicastresi",
    "byline": "Annamaria Persico · 2017",
    "words": [
      "maccaturu",
      "camigetta"
    ]
  },
  {
    "id": "persico-sambiase",
    "genre": "Memoria",
    "area": "sambiase",
    "source": "persico17",
    "title": "Corpetto e panciotto",
    "meaning": "Persico descrive due capi sovrapposti soprattutto a Sambiase. Il corpetto si stringe davanti, il panciotto raccoglie le maniche.",
    "locator": "Capoverso sulla suttana, parte dedicata a Sambiase",
    "byline": "Annamaria Persico · 2017",
    "words": [
      "bustinu",
      "curse-corpetto",
      "spalliari"
    ]
  },
  {
    "id": "annus-abito",
    "genre": "Memoria",
    "area": "lametino",
    "source": "annus19",
    "title": "Un copricapo per le occasioni importanti",
    "meaning": "La descrizione distingue il lino del copricapo dalla stoffa pieghettata della gonna. Il nome dato al copricapo ha un referente diverso fuori dalla piana.",
    "locator": "Dalla descrizione del copricapo alla sezione sulla coda",
    "byline": "Annus del Lametino · 2019",
    "words": [
      "rituartu",
      "cuda-abito",
      "fadiglia",
      "gunnella",
      "pannu-abito",
      "suttana",
      "bustinu",
      "curse-corpetto"
    ]
  },
  {
    "id": "annus-nicastro",
    "genre": "Memoria",
    "area": "nicastro",
    "source": "annus19",
    "title": "Il capo portato sulle braccia a Nicastro",
    "meaning": "Il confronto tra i centri accosta la camicetta al fazzoletto colorato e distingue entrambi dal panciotto sambiasino.",
    "locator": "Sezione sulla coda, ultimo capoverso, pacchiane nicastresi",
    "byline": "Annus del Lametino · 2019",
    "words": [
      "camigetta",
      "maccaturu"
    ]
  },
  {
    "id": "annus-sambiase",
    "genre": "Memoria",
    "area": "sambiase",
    "source": "annus19",
    "title": "Il panciotto di Sambiase",
    "meaning": "Il nome del panciotto nero è accompagnato dall’indicazione esplicita delle pacchiane sambiasine.",
    "locator": "Sezione sulla coda, ultimo capoverso, pacchiane sambiasine",
    "byline": "Annus del Lametino · 2019",
    "words": [
      "spalliari"
    ]
  },
  {
    "id": "davoli-vestizione",
    "genre": "Poesia",
    "area": "sambiase",
    "source": "davoliAbito",
    "title": "La vestizione della pacchiana",
    "meaning": "La protagonista indossa un capo dopo l’altro. Il colore del panno racconta la sua condizione familiare. La scena si sposta poi sulla strada, dove i vicini la salutano.",
    "locator": "Poesia di Davoli, 28 versi dopo la presentazione di Polopoli · titolo redazionale",
    "byline": "Francesco Davoli, presentato da Francesco Polopoli · 2018",
    "words": [
      "vistiri",
      "pacchiane",
      "nsuttana",
      "carma",
      "mbualica",
      "pannu-abito",
      "niuru",
      "russu-colore",
      "maritu",
      "truvari",
      "muriri",
      "mintiri",
      "gunnella",
      "viardi",
      "franella",
      "bustinu",
      "spalliari",
      "mantisinu",
      "ricamatu",
      "purtuni",
      "fhazzulettuni-scialle",
      "strata",
      "fhata",
      "saluta"
    ]
  },
  {
    "id": "capelli-denti",
    "genre": "Proverbio",
    "title": "Quello che si vede",
    "excerpt": "Capilli e dianti un vò diri nianti.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Capelli e denti non vogliono dire niente.",
      "example": "Esempio redazionale. Davanti a una foto di classe, qualcuno pretende di riconoscere il più sveglio dall’aspetto."
    },
    "meaning": "L’apparenza da sola dice poco di una persona.",
    "source": "scene",
    "area": "sambiase",
    "page": 3,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Filosofia, p. 3, detto 9 contando dall’alto",
    "words": [
      "capilli",
      "dianti",
      "diri",
      "nenti"
    ]
  },
  {
    "id": "cento-nemici",
    "genre": "Proverbio",
    "title": "La lunga vita di chi ha nemici",
    "excerpt": "Chi teni ciantu nimici un mori mai.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Chi ha cento nemici non muore mai.",
      "example": "Esempio redazionale. A ogni elezione danno per finito lo stesso candidato, che puntualmente si ripresenta."
    },
    "meaning": "È un modo ironico per dire che l’ostilità di tanti non basta a far sparire un avversario.",
    "source": "scene",
    "area": "sambiase",
    "page": 3,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Filosofia, p. 3, detto 33 contando dall’alto",
    "words": [
      "ciantu",
      "nimicu",
      "muriri",
      "mmai"
    ]
  },
  {
    "id": "buoi-parola",
    "genre": "Proverbio",
    "title": "L’impegno preso",
    "excerpt": "I vua ppi lli corna, l'ùamini ppi lla parola.",
    "saying": {
      "topic": "Relazioni",
      "translation": "I buoi per le corna, gli uomini per la parola.",
      "example": "Esempio redazionale. Due soci si stringono la mano e uno ricorda all’altro quanto vale la promessa."
    },
    "meaning": "La promessa vincola chi l’ha fatta. Il detto accosta il gesto di trattenere un animale alla forza di un impegno.",
    "source": "scene",
    "area": "sambiase",
    "page": 3,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Filosofia, p. 3, detto 37 contando dall’alto",
    "words": [
      "voi",
      "corna-bue",
      "uamini",
      "parola-impegno"
    ]
  },
  {
    "id": "dietro-spalle",
    "genre": "Proverbio",
    "title": "Chi parla alle spalle",
    "excerpt": "Chi parra d'arriatu d'arrietu è tinutu.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Chi parla alle spalle viene tenuto indietro.",
      "example": "Esempio redazionale. Nessuno vuole confidare una novità a chi ha già raccontato i fatti degli altri."
    },
    "meaning": "Chi sparla degli assenti perde la fiducia del gruppo. La ripresa di «dietro» lega il comportamento alla conseguenza.",
    "source": "scene",
    "area": "sambiase",
    "page": 3,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Filosofia, p. 3, detto 49 contando dall’alto",
    "words": [
      "parra",
      "arriatu"
    ]
  },
  {
    "id": "dare-tutto",
    "genre": "Proverbio",
    "title": "Restare senza niente",
    "excerpt": "Chi tuttu dunau u culu mustrau.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Chi diede tutto mostrò il sedere.",
      "example": "Esempio redazionale. Prima di regalare tutti gli attrezzi, un artigiano ne tiene alcuni per le riparazioni di casa."
    },
    "meaning": "Con un’immagine volutamente grossolana si ricorda che chi cede ogni bene rischia di restare senza il necessario.",
    "source": "scene",
    "area": "sambiase",
    "page": 3,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Filosofia, p. 3, detto 51 contando dall’alto",
    "words": [
      "duna",
      "culu",
      "mustrari"
    ]
  },
  {
    "id": "porta-chiusa-maiale",
    "genre": "Proverbio",
    "title": "Gli amici rimasti fuori",
    "excerpt": "Ammazzasti u puarcu e ti chiudisti e d'amici tua tindi scurdasti.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Ammazzasti il maiale, ti chiudesti e ti dimenticasti dei tuoi amici.",
      "example": "Esempio redazionale. Dopo la raccolta un vicino trattiene per sé anche le olive promesse a chi lo ha aiutato."
    },
    "meaning": "Il rimprovero è per chi, avendo finalmente qualcosa da spartire, si chiude in casa. Qui a venir meno è chi ospita.",
    "source": "scene",
    "area": "sambiase",
    "page": 4,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Amicizia, p. 4, detto 11 contando dall’alto",
    "words": [
      "ammazzanu",
      "puarcu",
      "chiudisti",
      "amicu",
      "scurda"
    ]
  },
  {
    "id": "occhi-guardare",
    "genre": "Proverbio",
    "title": "A che servono gli occhi",
    "excerpt": "L'uacchi su fatti ppi guardari.",
    "saying": {
      "topic": "Battute",
      "translation": "Gli occhi sono fatti per guardare.",
      "example": "Esempio redazionale. Un passante indugia davanti alla vetrina e l’amica gli fa notare che si è fermato di nuovo."
    },
    "meaning": "Risposta scherzosa a chi rimprovera di essersi fermati a guardare qualcosa.",
    "source": "scene",
    "area": "sambiase",
    "page": 5,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Varie, p. 5, detto 40 contando dall’alto",
    "words": [
      "uacchji",
      "fhari",
      "guardava"
    ]
  },
  {
    "id": "manto-gile",
    "genre": "Proverbio",
    "title": "La stoffa sprecata",
    "excerpt": "Di nu mantu un facisti mancu nu gilè.",
    "saying": {
      "topic": "Lavoro",
      "translation": "Da un mantello non ricavasti nemmeno un gilet.",
      "example": "Esempio redazionale. Con una tavola intera si dovevano costruire due ripiani. Tra tagli e scarti non ne è uscito uno."
    },
    "meaning": "Il lavoro ha reso molto meno di quanto permetteva il materiale a disposizione.",
    "source": "scene",
    "area": "sambiase",
    "page": 5,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Varie, p. 5, detto 46 contando dall’alto",
    "words": [
      "mantu",
      "fhari",
      "gile"
    ]
  },
  {
    "id": "riposo-pasto",
    "genre": "Proverbio",
    "title": "Una pausa a tavola",
    "excerpt": "Si vua campari sanizzu sanizzu, dopu chi mangi riposati nu piazzu.",
    "saying": {
      "topic": "A tavola",
      "translation": "Se vuoi vivere in buona salute, dopo che mangi riposati un po’.",
      "example": "Esempio redazionale. Finito il pranzo, il nonno invita i commensali a restare ancora un poco sotto la pergola."
    },
    "meaning": "La ripetizione dell’aggettivo dà enfasi all’invito a rallentare. È una consuetudine raccontata in forma proverbiale.",
    "source": "scene",
    "area": "sambiase",
    "page": 6,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Salute, p. 6, detto 6 contando dall’alto",
    "words": [
      "buagghjiu",
      "campari",
      "sanizzu",
      "dopu",
      "mangiari",
      "riposati",
      "nu-piazzu"
    ]
  },
  {
    "id": "tavola-letto",
    "genre": "Proverbio",
    "title": "A tavola e a letto",
    "excerpt": "Ccu llu rugnusu mangia e vivi, ma allu liattu un dormiri.",
    "saying": {
      "topic": "Relazioni",
      "translation": "Con chi ha la rogna mangia e bevi, ma a letto non dormirci.",
      "example": "Esempio redazionale. Un collega è piacevole a pranzo, ma prima di mettersi in società con lui è bene conoscerlo meglio."
    },
    "meaning": "Si può essere ospitali mantenendo dei limiti. L’immagine usa un appellativo offensivo e riflette una credenza del passato.",
    "source": "scene",
    "area": "sambiase",
    "page": 6,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Salute, p. 6, detto 8 contando dall’alto",
    "words": [
      "rugnusu",
      "mangiari",
      "viviri",
      "liattu",
      "duarmi"
    ]
  },
  {
    "id": "morso-pelo",
    "genre": "Proverbio",
    "title": "Il pelo del cane",
    "excerpt": "U muzzicune d'u cani si sana ccu llu pilu.",
    "saying": {
      "topic": "Animali",
      "translation": "Il morso del cane guarisce con il pelo del cane.",
      "example": "Esempio redazionale. Per correggere la tinta troppo forte si recupera una parte della miscela da cui era nato il colore."
    },
    "meaning": "La soluzione viene cercata proprio in ciò che ha causato il guaio. È una metafora popolare, senza valore di cura.",
    "source": "scene",
    "area": "sambiase",
    "page": 6,
    "byline": "Raccolta di Santo Sesto",
    "locator": "Salute, p. 6, detto 11 contando dall’alto",
    "words": [
      "muzzicune",
      "cani",
      "sana-guarire",
      "pilu-cane"
    ]
  },
  {
    "id": "sesto86-ospitalita",
    "genre": "Proverbio",
    "title": "Un posto in più a tavola",
    "excerpt": "nduvi màngianu tri,\nmàngianu quattru,",
    "saying": {
      "topic": "A tavola",
      "translation": "Dove mangiano tre persone, possono mangiare quattro.",
      "example": "Esempio redazionale. Arriva un ospite inatteso e a tavola si aggiunge un piatto senza fare calcoli."
    },
    "meaning": "L’ospitalità si esprime contando sulla possibilità di condividere ciò che c’è.",
    "source": "sesto86",
    "area": "sambiase",
    "byline": "Santo Sesto · Quaderni Lametini n. 7",
    "locator": "Estratto HTML, righe 71–80",
    "words": ["sesto86-nduvi","mangiari","tri","sesto86-quattru"]
  },\n  {
    "id": "sesto86-soli",
    "genre": "Proverbio",
    "title": "Meglio soli",
    "excerpt": "mègliu sulu\nca mal'accumpagnàtu,",
    "saying": {
      "topic": "Relazioni",
      "translation": "Meglio soli che male accompagnati.",
      "example": "Esempio redazionale. Un lavoro urgente si conclude da soli invece di affidarlo a chi non mantiene gli impegni."
    },
    "meaning": "La compagnia inaffidabile è presentata come peggiore della solitudine.",
    "source": "sesto86",
    "area": "sambiase",
    "byline": "Santo Sesto · Quaderni Lametini n. 7",
    "locator": "Estratto HTML, righe 125–141",
    "words": ["sesto86-megliu","sulu","sesto86-accumpagnatu"]
  },\n  {
    "id": "sesto86-parenti",
    "genre": "Proverbio",
    "title": "Lontano dai parenti",
    "excerpt": "d' 'i tua,\narrassu cchjù chi pua,",
    "saying": {
      "topic": "Relazioni",
      "translation": "Dai tuoi, più lontano che puoi.",
      "example": "Esempio redazionale. Prima di condividere un affare con un familiare si fissano ruoli e confini chiari."
    },
    "meaning": "Il detto, di tono pessimista, consiglia di tenere separati gli interessi e i rapporti di parentela.",
    "source": "sesto86",
    "area": "sambiase",
    "byline": "Santo Sesto · Quaderni Lametini n. 7",
    "locator": "Estratto HTML, righe 142–147",
    "words": ["sesto86-parenti","sesto86-arrassu"]
  },\n  {
    "id": "sesto86-argento",
    "genre": "Proverbio",
    "title": "Dove c’è gente c’è argento",
    "excerpt": "nduvi cc'è aggenti\ncc'è argìantu,",
    "saying": {
      "topic": "Relazioni",
      "translation": "Dove c’è gente c’è argento.",
      "example": "Esempio redazionale. In una strada animata si trovano più facilmente aiuto, scambi e occasioni di lavoro."
    },
    "meaning": "La presenza di persone e relazioni è rappresentata come una forma di ricchezza.",
    "source": "sesto86",
    "area": "sambiase",
    "byline": "Santo Sesto · Quaderni Lametini n. 7",
    "locator": "Estratto HTML, righe 153–163",
    "words": ["sesto86-nduvi","argiantu"]
  },\n  {
    "id": "sesto86-amico",
    "genre": "Proverbio",
    "title": "Un amico vale più del denaro",
    "excerpt": "mègliu 'n'amìcu\nca cìantu ducàti,",
    "saying": {
      "topic": "Relazioni",
      "translation": "Meglio un amico che cento ducati.",
      "example": "Esempio redazionale. Una persona affidabile risolve un problema pratico che il denaro non avrebbe evitato."
    },
    "meaning": "L’amicizia è presentata come un bene più prezioso della ricchezza.",
    "source": "sesto86",
    "area": "sambiase",
    "byline": "Santo Sesto · Quaderni Lametini n. 7",
    "locator": "Estratto HTML, righe 186–200",
    "words": ["sesto86-megliu","sesto86-amicu","sesto86-ducati"]
  },\n  {
    "id": "sesto86-lascia",
    "genre": "Modo di dire",
    "title": "Riconosci l’amico e lascialo",
    "excerpt": "canùsci 'amicu\ne ddàssalu",
    "saying": {
      "topic": "Relazioni",
      "translation": "Riconosci l’amico e lascialo stare.",
      "example": "Esempio redazionale. Dopo aver capito che una collaborazione non funziona, si interrompe senza alimentare il litigio."
    },
    "meaning": "L’invito è a interrompere il rapporto con chi ha dimostrato di non meritare fiducia.",
    "source": "sesto86",
    "area": "sambiase",
    "byline": "Santo Sesto · Quaderni Lametini n. 7",
    "locator": "Estratto HTML, righe 201–210",
    "words": ["sesto86-canusci","sesto86-ddassalu","sesto86-amicu"]
  },\n  {
    "id": "sesto86-vicina",
    "genre": "Proverbio",
    "title": "Il fiore della cucina alla vicina",
    "excerpt": "alla mala vicina cci ha' cacciàri\n'u jùri d' 'a cucina,",
    "saying": {
      "topic": "Relazioni",
      "translation": "Alla vicina difficile devi offrire il fiore della cucina.",
      "example": "Esempio redazionale. Per stemperare un contrasto si riserva la parte migliore del pranzo alla vicina più scontrosa."
    },
    "meaning": "La cortesia verso il vicino difficile è descritta come uno strumento per evitare tensioni.",
    "source": "sesto86",
    "area": "sambiase",
    "byline": "Santo Sesto · Quaderni Lametini n. 7",
    "locator": "Estratto HTML, righe 211–226",
    "words": ["sesto86-vicina","juri"]
  },\n  {
    "id": "sesto86-pignata",
    "genre": "Proverbio",
    "title": "La pentola e il cucchiaio",
    "excerpt": "i guài d' 'a pignàta\ni 'i sa' lla cucchjàra\nchi cci rota",
    "saying": {
      "topic": "Relazioni",
      "translation": "I guai della pentola li conosce il cucchiaio che ci gira.",
      "example": "Esempio redazionale. Chi vive ogni giorno un problema domestico è il più adatto a spiegarne le difficoltà."
    },
    "meaning": "Solo chi è direttamente coinvolto conosce davvero i problemi di una famiglia.",
    "source": "sesto86",
    "area": "sambiase",
    "byline": "Santo Sesto · Quaderni Lametini n. 7",
    "locator": "Estratto HTML, righe 248–253",
    "words": ["pignata","cucchjara"]
  },\n  {
    "id": "sesto86-ballo",
    "genre": "Proverbio",
    "title": "Fuori dal ballo è facile",
    "excerpt": "chini è f fora d' 'abballu\nabballa bbeni,",
    "saying": {
      "topic": "Battute",
      "translation": "Chi è fuori dal ballo balla bene.",
      "example": "Esempio redazionale. È facile criticare un progetto quando non si è dovuto affrontarne i problemi."
    },
    "meaning": "Il proverbio ironizza sulla facilità dei giudizi di chi non partecipa all’azione.",
    "source": "sesto86",
    "area": "sambiase",
    "byline": "Santo Sesto · Quaderni Lametini n. 7",
    "locator": "Estratto HTML, righe 254–258",
    "words": ["sesto86-abballu","abballari"]
  },\n  {
    "id": "sesto86-lingua",
    "genre": "Proverbio",
    "title": "La lingua fa male",
    "excerpt": "'a lingua 'unn'ha ùassu\ne rrumpi llu mastrùassu",
    "saying": {
      "topic": "Battute",
      "translation": "La lingua non ha asso, ma spezza la spina dorsale.",
      "example": "Esempio redazionale. Una parola diffamatoria provoca un conflitto più grave del gesto da cui era nata."
    },
    "meaning": "La parola può produrre danni profondi; Sesto collega il proverbio alla maldicenza.",
    "source": "sesto86",
    "area": "sambiase",
    "byline": "Santo Sesto · Quaderni Lametini n. 7",
    "locator": "Estratto HTML, righe 259–269",
    "words": ["sesto86-lingua","sesto86-uassu","sesto86-mastruassu"]
  },
  {
    "id": "sesto86-parentado",
    "genre": "Proverbio",
    "title": "Chi non ha parenti",
    "excerpt": "amàru\nchini 'un dd'ha ddi sua,",
    "saying": {
      "topic": "Relazioni",
      "translation": "Infelice chi non ha i suoi.",
      "example": "Esempio redazionale. Chi affronta una difficoltà cerca prima il sostegno della propria famiglia."
    },
    "meaning": "Il proverbio compiange chi vive senza parenti cui rivolgersi nei momenti del bisogno.",
    "source": "sesto86",
    "area": "sambiase",
    "byline": "Santo Sesto · Quaderni Lametini n. 7",
    "locator": "Estratto HTML, righe 153–163",
    "words": ["amaru","sesto86-parenti-sua"]
  }

];