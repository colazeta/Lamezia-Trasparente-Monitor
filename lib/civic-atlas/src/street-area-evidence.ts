// Evidence transcription. Never infer district boundaries from these service lists.
// IDs were reconciled against the pinned ANNCSU edition; ambiguous names stay in review.
export const streetAreaSources = {
  "municipal2025": {
    "label": "Comune di Lamezia Terme · deblattizzazione della rete fognaria",
    "url": "https://www.comune.lamezia-terme.cz.it/it/news/115178/deblatizzazione-della-rete-fognaria",
    "date": "2025-07-28",
    "method": "municipal-service-context"
  },
  "plan2016": {
    "label": "Piano tecnico-economico 2016 · zone di servizio",
    "url": "https://www.lametino.it/images/Piano_tecnico_economico_2016.pdf",
    "date": "2016",
    "method": "historical-service-context"
  },
  "service2022": {
    "label": "Lameziaterme.it · raccolta differenziata zona Sambiase",
    "url": "https://www.lameziaterme.it/attivazione-servizio-raccolta-differenziata-porta-porta-zona-sambiase/",
    "date": "2022",
    "method": "reported-service-context"
  }
} as const;
export const streetAreaEvidence = [
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245727",
    "odonym": "VIA PAPA MARCELLO SECONDO",
    "reportedLabel": "Via Papa Marcello II",
    "matchMethod": "explicit-name-reviewed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1244976",
    "odonym": "VIA ABRUZZI",
    "reportedLabel": "Abbruzzi",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1244980",
    "odonym": "VIA ADAMELLO",
    "reportedLabel": "Via Adamello",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1244981",
    "odonym": "VIA ADDA",
    "reportedLabel": "Via Adda",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1244986",
    "odonym": "VIA ANTONIO D'IPPOLITO",
    "reportedLabel": "D'ippolito Antonio",
    "matchMethod": "reordered-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1244992",
    "odonym": "VIA ALDO MORO",
    "reportedLabel": "Via Aldo Moro",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1244993",
    "odonym": "VIA ALDO PERONACI",
    "reportedLabel": "Via Aldo Peronaci",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1244995",
    "odonym": "VIA ALESSANDRO VOLTA",
    "reportedLabel": "Via A. Volta",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1244996",
    "odonym": "VIA MARASCO",
    "reportedLabel": "Via Marasco",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1244996",
    "odonym": "VIA MARASCO",
    "reportedLabel": "Marasco",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1244999",
    "odonym": "VIA ANDREA MANTEGNA",
    "reportedLabel": "Via A. Mantegna",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245006",
    "odonym": "VIA ANTONIO CANOVA",
    "reportedLabel": "Via Antonio Canova",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245025",
    "odonym": "VIA ASPROMONTE",
    "reportedLabel": "Aspromonte",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245031",
    "odonym": "VIA AURELIO CASSIODORO",
    "reportedLabel": "Via Aurelio Cassiodoro",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245033",
    "odonym": "VIA BAGNI",
    "reportedLabel": "Via Bagni",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245040",
    "odonym": "VIA BASILICATA",
    "reportedLabel": "Basilicata",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245044",
    "odonym": "VIA BEATO ANGELICO",
    "reportedLabel": "Via Beato Angelico",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245048",
    "odonym": "LARGO BELVEDERE",
    "reportedLabel": "Largo Belvedere",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245075",
    "odonym": "VIA CADORE",
    "reportedLabel": "Cadore",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245085",
    "odonym": "VIA CAIO FIORE",
    "reportedLabel": "Via Caio Fiore",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245085",
    "odonym": "VIA CAIO FIORE",
    "reportedLabel": "Via Fiore Caio",
    "matchMethod": "reordered-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245087",
    "odonym": "VIA CALABRIA",
    "reportedLabel": "Calabria",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245087",
    "odonym": "VIA CALABRIA",
    "reportedLabel": "Via Calabria",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245088",
    "odonym": "VIA CALATAFIMI",
    "reportedLabel": "Calatafimi",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010011",
    "odonymId": "anncsu:1245092",
    "odonym": "VIA CALLERI",
    "reportedLabel": "Via Calleri",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245093",
    "odonym": "VIA CALVARIO",
    "reportedLabel": "Calvario",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245094",
    "odonym": "VIA CAMPANIA",
    "reportedLabel": "Campania",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245094",
    "odonym": "VIA CAMPANIA",
    "reportedLabel": "Via Campania",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245098",
    "odonym": "VIA CANNETO",
    "reportedLabel": "Via Canneto",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245121",
    "odonym": "VIA CARNIA",
    "reportedLabel": "Carnia",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245146",
    "odonym": "VIA CAVALLERIZZA",
    "reportedLabel": "Via Cavallerizza",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245147",
    "odonym": "VIA CAVOUR",
    "reportedLabel": "Via Cavour",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245166",
    "odonym": "VIA COLADARCI",
    "reportedLabel": "Coladarci",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245171",
    "odonym": "VIA ENRICO COLOSIMO",
    "reportedLabel": "Colosimo Enrico",
    "matchMethod": "reordered-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245172",
    "odonym": "VIA COMMERCIO",
    "reportedLabel": "Via Commercio",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245177",
    "odonym": "VIA CONCIAPELLE",
    "reportedLabel": "Conciapelle",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245178",
    "odonym": "VIA CONFORTI",
    "reportedLabel": "Via Conforti",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245185",
    "odonym": "VIA COSCHI",
    "reportedLabel": "Via Coschi",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245191",
    "odonym": "VIA CRATI",
    "reportedLabel": "Via Crati",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245192",
    "odonym": "VIA CRISTOFORO COLOMBO",
    "reportedLabel": "Via C. Colombo",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245193",
    "odonym": "VIA CROCEFISSO",
    "reportedLabel": "Via Crocefisso",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245205",
    "odonym": "VIA DAMIANO CHIESA",
    "reportedLabel": "Via D. Chiesa",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245219",
    "odonym": "VIA DEGLI ITALI",
    "reportedLabel": "Via Degli Itali",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245223",
    "odonym": "VIA DEI BIZANTINI",
    "reportedLabel": "Via dei Bizantini",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245236",
    "odonym": "VIALE DEI MILLE",
    "reportedLabel": "Viale dei Mille",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245237",
    "odonym": "VIA DEI MONACI BASILIANI",
    "reportedLabel": "Via Dei Monaci Basiliani",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245237",
    "odonym": "VIA DEI MONACI BASILIANI",
    "reportedLabel": "Via dei Monaci Basiliani",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245238",
    "odonym": "VIA DEI MORGETI",
    "reportedLabel": "Via dei Morgeti",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245246",
    "odonym": "VIA DEI TIGLI",
    "reportedLabel": "Via dei Tigli",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245247",
    "odonym": "LARGO DEL GESU'",
    "reportedLabel": "Del Gesu",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245248",
    "odonym": "VIA DEL LAVORO",
    "reportedLabel": "Via Del lavoro",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010011",
    "odonymId": "anncsu:1245249",
    "odonym": "VIA DEL MARE",
    "reportedLabel": "Via del Mare",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245250",
    "odonym": "VIA DEL MULINO",
    "reportedLabel": "Del Mulino",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245261",
    "odonym": "VIA DELLA VITTORIA",
    "reportedLabel": "Via della Vittoria",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010011",
    "odonymId": "anncsu:1245264",
    "odonym": "VIA DELLE NAZIONI",
    "reportedLabel": "Via delle Nazioni",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245266",
    "odonym": "VIA DELLE ROSE",
    "reportedLabel": "Via Delle Rose",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245267",
    "odonym": "VIA DELLE TERME",
    "reportedLabel": "Via delle Terme",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245279",
    "odonym": "VIA DUCA D'AOSTA",
    "reportedLabel": "Duca D'Aosta",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245280",
    "odonym": "VIA DUCA DEGLI ABRUZZI",
    "reportedLabel": "Via Duca degli Abbruzzi",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245289",
    "odonym": "VIA PADRE ELIA IANNAZZO",
    "reportedLabel": "Via Padre Elia Iannazzo",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245291",
    "odonym": "VIA EMILIA",
    "reportedLabel": "Emilia",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245295",
    "odonym": "VIA ENRICO TOTI",
    "reportedLabel": "Via Enrico Toti",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245297",
    "odonym": "VIA ETTORE E RUGGERO DE MEDICI",
    "reportedLabel": "De Medici Ettore e Ruggero",
    "matchMethod": "reordered-untyped"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245299",
    "odonym": "VIA EROI DI SAPRI",
    "reportedLabel": "Via Eroi di Sapri",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010011",
    "odonymId": "anncsu:1245303",
    "odonym": "VIALE EUROPA",
    "reportedLabel": "Viale Europa",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245305",
    "odonym": "VIA FABIO FILZI",
    "reportedLabel": "Via Fabio Filzi",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245309",
    "odonym": "VIA FEDERICO SECONDO",
    "reportedLabel": "Federico Secondo",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245310",
    "odonym": "VIA FEDERICO NICOTERA",
    "reportedLabel": "Via F. Nicotera",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245321",
    "odonym": "VIA FIDIA",
    "reportedLabel": "Via Fidia",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245328",
    "odonym": "VIA FIRENZE",
    "reportedLabel": "Via Firenze",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245337",
    "odonym": "VIA FORMITI",
    "reportedLabel": "Formiti",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245349",
    "odonym": "VIA FRANCESCO IERACE",
    "reportedLabel": "Via F.Ierace",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245358",
    "odonym": "SALITA FRATELLI MARUCA",
    "reportedLabel": "Fratelli Maruca",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245361",
    "odonym": "VIA FRIULI",
    "reportedLabel": "Friuli",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245363",
    "odonym": "VIA FRANCESCO VIRGILIO",
    "reportedLabel": "Via F. Virgilio",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245367",
    "odonym": "VIA GABRIELE CIANFLONE",
    "reportedLabel": "Via Gabriele Cianflone",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245388",
    "odonym": "VIA GESUALDO SCARDAMAGLIA",
    "reportedLabel": "Via Gesualdo Scardamaglia",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245389",
    "odonym": "VIA GIACOMO LEOPARDI",
    "reportedLabel": "Via Giacomo Leopardi",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245390",
    "odonym": "VIA GIACOMO MATTEOTTI",
    "reportedLabel": "Via Giacomo Matteotti",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010011",
    "odonymId": "anncsu:1245395",
    "odonym": "LOCALITA' GINEPRI",
    "reportedLabel": "Località Ginepri",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245399",
    "odonym": "VIA GIOACCHINO DA FIORE",
    "reportedLabel": "Da Fiore Gioacchino",
    "matchMethod": "reordered-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245400",
    "odonym": "VIA GIOACCHINO MURAT",
    "reportedLabel": "Via Gioacchino Murat",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245409",
    "odonym": "VIA GIORGIO AMENDOLA",
    "reportedLabel": "Via Giorgio Amendola",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245418",
    "odonym": "CORSO GIOVANNI NICOTERA",
    "reportedLabel": "C.so G. Nicotera",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245419",
    "odonym": "VIA GIOVANNI PASCOLI",
    "reportedLabel": "Via Giovanni Pascoli",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245440",
    "odonym": "VIA GIUSTINIANO PORCHIO",
    "reportedLabel": "Via G.Porchio",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245445",
    "odonym": "VIA GORIZIA",
    "reportedLabel": "Via Gorizia",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245451",
    "odonym": "LARGO GREGORACI",
    "reportedLabel": "Gregoraci",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245456",
    "odonym": "VIA GIUSEPPE TOMAINO",
    "reportedLabel": "Via G. Tomaino",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245486",
    "odonym": "VIALE PRIMO MAGGIO",
    "reportedLabel": "Viale I Maggio",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245535",
    "odonym": "VIA INDIPENDENZA",
    "reportedLabel": "Via Indipendenza",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245545",
    "odonym": "VIA ISAAC NEWTON",
    "reportedLabel": "Via Isaac Newton",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245546",
    "odonym": "VIA ISNARDI",
    "reportedLabel": "Via Isnardi",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245548",
    "odonym": "VIA ISTRIA",
    "reportedLabel": "Istria",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010011",
    "odonymId": "anncsu:1245549",
    "odonym": "PIAZZA ITALIA",
    "reportedLabel": "Piazza Italia",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245568",
    "odonym": "VIA LAZIO",
    "reportedLabel": "Lazio",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245572",
    "odonym": "VIA LEONARDO DA VINCI",
    "reportedLabel": "Via Leonardo Da Vinci",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245574",
    "odonym": "VIA LIGURIA",
    "reportedLabel": "Liguria",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245575",
    "odonym": "VIA LIPARI",
    "reportedLabel": "Lipari",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245576",
    "odonym": "VIA LISSANIA",
    "reportedLabel": "Via Lissania",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245576",
    "odonym": "VIA LISSANIA",
    "reportedLabel": "Lissania",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245577",
    "odonym": "VIA LOMBARDIA",
    "reportedLabel": "Lombardia",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245583",
    "odonym": "VIA LUIGI EINAUDI",
    "reportedLabel": "Via Einaudi Luigi",
    "matchMethod": "reordered-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245587",
    "odonym": "VIA LUIGI SETTEMBRINI",
    "reportedLabel": "Via L. Settembrini",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245593",
    "odonym": "VIA MADONNA DEL CARMINE",
    "reportedLabel": "Via Madonna del Carmine",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245594",
    "odonym": "VIA MAGENTA",
    "reportedLabel": "Via Magenta",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245595",
    "odonym": "VIA MAGGIORDOMO",
    "reportedLabel": "Maggiordomo",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245608",
    "odonym": "VIA MARCHE",
    "reportedLabel": "Marche",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245613",
    "odonym": "VIA MARIO PAOLA",
    "reportedLabel": "Via Mario Paola",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245613",
    "odonym": "VIA MARIO PAOLA",
    "reportedLabel": "Paola Mario",
    "matchMethod": "reordered-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245618",
    "odonym": "VIA MARTE",
    "reportedLabel": "Marte",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245631",
    "odonym": "VIA MEDAGLIE D'ORO",
    "reportedLabel": "Via Medaglie d’Oro",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245635",
    "odonym": "PIAZZA MERCATO VECCHIO",
    "reportedLabel": "P.zza Mercato Vecchio",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245641",
    "odonym": "VIA MICHELE NICOTERA",
    "reportedLabel": "Via Michele Nicotera",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245645",
    "odonym": "VIA MILITE IGNOTO",
    "reportedLabel": "Via Milite Ignoto",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245651",
    "odonym": "VIA MOLISE",
    "reportedLabel": "Molise",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245661",
    "odonym": "VIA MONTANARA",
    "reportedLabel": "Via Montanara",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245674",
    "odonym": "VIA MONTEGRAPPA",
    "reportedLabel": "Montegrappa",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245677",
    "odonym": "VIA MONTENERO",
    "reportedLabel": "Via Montenero",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245680",
    "odonym": "VIA MOSCONA'",
    "reportedLabel": "Mosconà",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245685",
    "odonym": "VIA NAPOLI",
    "reportedLabel": "Via Napoli",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245688",
    "odonym": "LARGO NETTUNO",
    "reportedLabel": "Nettuno",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245690",
    "odonym": "VIA NICCOLO' PAGANINI",
    "reportedLabel": "Via N. Paganini",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245696",
    "odonym": "VIA NIOLA",
    "reportedLabel": "Niola",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245698",
    "odonym": "VIA NOBILE",
    "reportedLabel": "Via Nobile",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245700",
    "odonym": "VIA NICOLA SPOSATO",
    "reportedLabel": "Via Sposato Nicola",
    "matchMethod": "reordered-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245701",
    "odonym": "CORSO NUMISTRANO",
    "reportedLabel": "C.so Numistrano",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245704",
    "odonym": "VIA OCINARO",
    "reportedLabel": "Ocinaro",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245717",
    "odonym": "VIA PALERMO",
    "reportedLabel": "Via Palermo",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245718",
    "odonym": "VIA PALESTRO",
    "reportedLabel": "Via Palestro",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245732",
    "odonym": "VIA PASQUALE CELLI",
    "reportedLabel": "Via Pasquale Celli",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245732",
    "odonym": "VIA PASQUALE CELLI",
    "reportedLabel": "Celli Pasquale",
    "matchMethod": "reordered-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245744",
    "odonym": "VIA PIAVE",
    "reportedLabel": "Via Piave",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245745",
    "odonym": "VIA PASQUALE D'AMICO",
    "reportedLabel": "Via D’Amico Pasquale",
    "matchMethod": "reordered-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245748",
    "odonym": "VIA PIEMONTE",
    "reportedLabel": "Piemonte",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245752",
    "odonym": "VIA PIETRO BADOGLIO",
    "reportedLabel": "Via Pietro Badoglio",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245753",
    "odonym": "VIA PIETRO MASCAGNI",
    "reportedLabel": "Via P. Mascagni",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245754",
    "odonym": "VIA PIETRO NENNI",
    "reportedLabel": "Via P. Nenni",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245760",
    "odonym": "VIA PISA",
    "reportedLabel": "Via Pisa",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245764",
    "odonym": "VIA PO",
    "reportedLabel": "Via Po",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245766",
    "odonym": "VIA POERIO",
    "reportedLabel": "Via Poerio",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245777",
    "odonym": "VIA SENATORE PRIMERANO",
    "reportedLabel": "Via Primerano Senatore",
    "matchMethod": "reordered-typed"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245781",
    "odonym": "VIA PRUNIA",
    "reportedLabel": "Via Prunia",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245784",
    "odonym": "VIA PUGLIE",
    "reportedLabel": "Puglie",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245794",
    "odonym": "VIA REGGIO CALABRIA",
    "reportedLabel": "Via Reggio Calabria",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245795",
    "odonym": "VIA REGINA ELENA",
    "reportedLabel": "Via Regina Elena",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245796",
    "odonym": "VIA REGINA MARGHERITA",
    "reportedLabel": "Via Regina Margherita",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245796",
    "odonym": "VIA REGINA MARGHERITA",
    "reportedLabel": "Via Regina Margherita",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245798",
    "odonym": "VIA RENO",
    "reportedLabel": "Via Reno",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245800",
    "odonym": "VIA RICCARDO LOMBARDI",
    "reportedLabel": "Via Riccardo Lombardi",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245805",
    "odonym": "VIA RAFFAELE MATARAZZO",
    "reportedLabel": "Via R. Matarazzo",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245810",
    "odonym": "VIA ROMA",
    "reportedLabel": "Via Roma",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245823",
    "odonym": "VIA SACERDOTE ANTONIO GRASSO",
    "reportedLabel": "Via Sacerdote Antonio Grasso",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245827",
    "odonym": "VIA SALVATORE FODERARO",
    "reportedLabel": "Via S. Foderaro",
    "matchMethod": "unique-initial-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245828",
    "odonym": "VIA SALVATORE MICELI",
    "reportedLabel": "Via Salvatore Miceli",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245830",
    "odonym": "VIA SALVATORE RENDA",
    "reportedLabel": "Via Salvatore Renda",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245843",
    "odonym": "PIAZZA SAN GIOVANNI",
    "reportedLabel": "P.zza San Giovanni",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245873",
    "odonym": "SALITA SANTA CATERINA",
    "reportedLabel": "Salita Santa Caterina",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245878",
    "odonym": "VIA SANTA LUCIA",
    "reportedLabel": "Via Santa Lucia",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245878",
    "odonym": "VIA SANTA LUCIA",
    "reportedLabel": "Santa Lucia",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245881",
    "odonym": "VIA SANTA MARIA",
    "reportedLabel": "Via Santa Maria",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245895",
    "odonym": "VIA SANTISSIMO SALVATORE",
    "reportedLabel": "Santissimo Salvatore",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245898",
    "odonym": "VIA SANT'UMILE DI BISIGNANO",
    "reportedLabel": "Via Sant’Umile di Bisignano",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245899",
    "odonym": "VIA SAPRI",
    "reportedLabel": "Sapri",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245900",
    "odonym": "VIA SARDEGNA",
    "reportedLabel": "Sardegna",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245905",
    "odonym": "VIA SAVUTANO",
    "reportedLabel": "Via Savutano",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245919",
    "odonym": "LARGO SCORPIONE",
    "reportedLabel": "Scorpione",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245920",
    "odonym": "VIA SEBASTIANO GUZZI",
    "reportedLabel": "Via Sebastiano Guzzi",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245921",
    "odonym": "VIA SELE",
    "reportedLabel": "Via Sele",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245924",
    "odonym": "VIA SERRA",
    "reportedLabel": "Via Serra",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245924",
    "odonym": "VIA SERRA",
    "reportedLabel": "Serra",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245929",
    "odonym": "VIA SICILIA",
    "reportedLabel": "Sicilia",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245938",
    "odonym": "VIA SOTTOTENENTE NOTARO",
    "reportedLabel": "Via Notaro Sottotenente",
    "matchMethod": "reordered-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245943",
    "odonym": "VIA SPAVENTA",
    "reportedLabel": "Via Spaventa",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245953",
    "odonym": "LARGO STRANO",
    "reportedLabel": "Strano",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245956",
    "odonym": "VIA TAGLIAMENTO",
    "reportedLabel": "Via Tagliamento",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245960",
    "odonym": "VIA TERINA",
    "reportedLabel": "Terina",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245960",
    "odonym": "VIA TERINA",
    "reportedLabel": "Via Terina",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245966",
    "odonym": "VIA TICINO",
    "reportedLabel": "Via Ticino",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245967",
    "odonym": "VIA TIMAVO",
    "reportedLabel": "Via Timavo",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1245969",
    "odonym": "VIA TIMPONE",
    "reportedLabel": "Timpone",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245973",
    "odonym": "VIA TOMMASO CAMPANELLA",
    "reportedLabel": "Via Tommaso Campanella",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245975",
    "odonym": "VIA TOMMASO MARIA FUSCO",
    "reportedLabel": "Via Tommaso Maria Fusco",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1245976",
    "odonym": "VIA TORINO",
    "reportedLabel": "Via Torino",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245987",
    "odonym": "VIA TOSCANA",
    "reportedLabel": "Via Toscana",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1245987",
    "odonym": "VIA TOSCANA",
    "reportedLabel": "Toscana",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245987",
    "odonym": "VIA TOSCANA",
    "reportedLabel": "Via Toscana",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1245998",
    "odonym": "VIA TRENTO",
    "reportedLabel": "Via Trento",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1246003",
    "odonym": "VIA UBALDO DE' MEDICI",
    "reportedLabel": "Via Ubaldo De Medici",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1246008",
    "odonym": "VIA UMBERTO I",
    "reportedLabel": "Via Umberto I",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1246011",
    "odonym": "VIA UMBRIA",
    "reportedLabel": "Umbria",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1246028",
    "odonym": "VIA VENETO",
    "reportedLabel": "Veneto",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1246029",
    "odonym": "VIA VENEZIA",
    "reportedLabel": "Via Venezia",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1246029",
    "odonym": "VIA VENEZIA",
    "reportedLabel": "Via Venezia",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1246031",
    "odonym": "LARGO VERITA'",
    "reportedLabel": "Largo Verità",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1246038",
    "odonym": "VIA VIGNOLA STELLA",
    "reportedLabel": "Vignola Stella",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1246044",
    "odonym": "VIA VINCENZO BILOTTA",
    "reportedLabel": "Via Vincenzo Bilotta",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1246048",
    "odonym": "VIA VINICIO CORTESE",
    "reportedLabel": "Via Vinicio Cortese",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1246052",
    "odonym": "VIA VITO GALATI",
    "reportedLabel": "Via Vito Galati",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1246056",
    "odonym": "VIA VITTORIO VENETO",
    "reportedLabel": "Vittorio Veneto",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1246058",
    "odonym": "VIA VOLTURNO",
    "reportedLabel": "Volturno",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "odonymId": "anncsu:1246068",
    "odonym": "VIA XX SETTEMBRE",
    "reportedLabel": "Via XX Settembre",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1246073",
    "odonym": "VIA ZANOTTI BIANCO",
    "reportedLabel": "Via Zanotti Bianco",
    "matchMethod": "exact-typed"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1246109",
    "odonym": "VIA VINCENZINA DE MARIA",
    "reportedLabel": "Via De Maria Vincenzina",
    "matchMethod": "reordered-typed"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1246112",
    "odonym": "VIA MADONNA DELLA SPINA",
    "reportedLabel": "Madonna della Spina",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "odonymId": "anncsu:1246127",
    "odonym": "VIA FONTE",
    "reportedLabel": "Fonte",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "odonymId": "anncsu:1246162",
    "odonym": "CONTRADA ROMEO SALADINI",
    "reportedLabel": "Romeo Saladini",
    "matchMethod": "exact-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "loc:07916020027",
    "odonymId": "anncsu:1246169",
    "odonym": "VIA IDA FALVO D'URSO",
    "reportedLabel": "Falvo D'Urso Ida",
    "matchMethod": "reordered-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "loc:07916020027",
    "odonymId": "anncsu:1246171",
    "odonym": "VIA BASILIO DE FAZIO",
    "reportedLabel": "De Fazio Basilio",
    "matchMethod": "reordered-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "loc:07916020027",
    "odonymId": "anncsu:1246183",
    "odonym": "VIA NICE GARGANO",
    "reportedLabel": "Gargano Nice",
    "matchMethod": "reordered-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "loc:07916020027",
    "odonymId": "anncsu:1246200",
    "odonym": "VIA DARIO GALLI",
    "reportedLabel": "Galli Dario",
    "matchMethod": "reordered-untyped"
  },
  {
    "sourceId": "plan2016",
    "areaId": "loc:07916020027",
    "odonymId": "anncsu:1246202",
    "odonym": "VIA CONCETTA FLORO",
    "reportedLabel": "Floro Concetta",
    "matchMethod": "reordered-untyped"
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "odonymId": "anncsu:1246211",
    "odonym": "CONTRADA PALADINA",
    "reportedLabel": "Contrada Paladina",
    "matchMethod": "exact-typed"
  }
] as const;
export const streetAreaReview = [
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Col. Cassoli",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Loriedo",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Cap. Manfredi",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Misiani",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Aversa e Precenzano",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Mons. Luisi",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Piazza Stocco",
    "candidateIds": [
      "anncsu:1245950",
      "anncsu:1245284"
    ]
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Garibaldi",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Vico I Belvedere",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Innocenzo IX",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Luigi De Sarro",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Francesco Tramonte",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Michelangelo",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Campigli",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Generale Carlo Alberto Della Chiesa",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Fermi",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "Via Scarpino",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "P.zza Fiorentino",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Fiorentino",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "C.so Vitt. Emanuele",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via P. Marasco",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "P.zza 5 Dicembre",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Cupiraggi",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "C.so Eroi di Sapri",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via della Libertà",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via F. Costabile Poeta",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via G. Marconi",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Matarazzo",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via G. Sinopoli",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Piazza Garibaldi",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Mazzini",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Padre Iannazzo",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Ceravolo",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via dei Borboni di Napoli",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Manzoni",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010011",
    "reportedLabel": "Via Gaileri",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010011",
    "reportedLabel": "Via Pinna",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010011",
    "reportedLabel": "Via Cefaly",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010011",
    "reportedLabel": "Via Mondello",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010011",
    "reportedLabel": "Via Antonio Urbano",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010011",
    "reportedLabel": "Località Cafarone",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916010004",
    "reportedLabel": "Via dei Borboni di Napoli",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916020035",
    "reportedLabel": "Via Velati Rametta",
    "candidateIds": []
  },
  {
    "sourceId": "municipal2025",
    "areaId": "loc:07916020035",
    "reportedLabel": "Via Casturi",
    "candidateIds": []
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "reportedLabel": "Lupia",
    "candidateIds": []
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:bella",
    "reportedLabel": "Saladini",
    "candidateIds": []
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Barberio Eugenio",
    "candidateIds": []
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Belvedere",
    "candidateIds": [
      "anncsu:1245048",
      "anncsu:1245047"
    ]
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Capitolo",
    "candidateIds": [
      "anncsu:1245104",
      "anncsu:1245105"
    ]
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Caporale",
    "candidateIds": [
      "anncsu:1245108",
      "anncsu:1245107"
    ]
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Colonna",
    "candidateIds": []
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Conforti",
    "candidateIds": [
      "anncsu:1245178",
      "anncsu:1245179"
    ]
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "De Medici Ubaldo",
    "candidateIds": [
      "anncsu:1246003",
      "anncsu:1246004"
    ]
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Garibaldi",
    "candidateIds": []
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Materazzo Raffaele",
    "candidateIds": []
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Piedichiusa",
    "candidateIds": [
      "anncsu:1245747",
      "anncsu:1245746"
    ]
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "San Teodoro",
    "candidateIds": []
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Seggio",
    "candidateIds": []
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Sila",
    "candidateIds": [
      "anncsu:1245931",
      "anncsu:1245930"
    ]
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Stocco",
    "candidateIds": [
      "anncsu:1245950",
      "anncsu:1245284",
      "anncsu:1245951"
    ]
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Torre",
    "candidateIds": [
      "anncsu:1245979",
      "anncsu:1245978"
    ]
  },
  {
    "sourceId": "plan2016",
    "areaId": "quartiere:san-teodoro",
    "reportedLabel": "Trempa",
    "candidateIds": [
      "anncsu:1245992",
      "anncsu:1245993"
    ]
  },
  {
    "sourceId": "plan2016",
    "areaId": "loc:07916020027",
    "reportedLabel": "De Stefani",
    "candidateIds": []
  },
  {
    "sourceId": "plan2016",
    "areaId": "loc:07916020027",
    "reportedLabel": "Tropea",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Borrello Enrico",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Corso Gramsci",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Costa Antonio",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Pane",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Turco F.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Budera G.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Tucci C.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Preti M.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Badoglio P.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Deledda",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Goldoni C.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Pirandello L.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Maiorana E.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Marconi",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Caputi G.B.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Dei Patrioti Sambiasini",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Buonarroti M.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Petronio A.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Generale Cristaudo",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via De Sensi G.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Segre E.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Don Sturzo L.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Rubino F.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Rubino Domenico",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Quasimodo",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Funaro",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Luzzo M.",
    "candidateIds": []
  },
  {
    "sourceId": "service2022",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Via Montesanti E.",
    "candidateIds": []
  }
] as const;
