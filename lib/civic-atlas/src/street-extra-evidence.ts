// Explicit list in the municipal notice of 14 August 2025. No inferred geometry.
export const extraStreetEvidence = [
  {
    odonymId: "anncsu:1245619",
    odonym: "VIA MARTIN LUTHER KING",
    areaId: "loc:07916010011",
    reportedLabel: "VIA MARTIN LUTHER KING",
  },
  {
    odonymId: "anncsu:1245762",
    odonym: "VIA PITAGORA",
    areaId: "quartiere:sambiase",
    reportedLabel: "VIA PITAGORA",
  },
  {
    odonymId: "anncsu:1245302",
    odonym: "VIA EUGENIO MONTALE",
    areaId: "loc:07916010011",
    reportedLabel: "VIA EUGENIO MONTALE",
  },
  {
    odonymId: "anncsu:1245405",
    odonym: "VIA GIORGIO PINNA",
    areaId: "loc:07916010011",
    reportedLabel: "VIA GIORGIO PINNA",
  },
  {
    odonymId: "anncsu:1245802",
    odonym: "LOCALITA' RISI",
    areaId: "loc:07916010011",
    reportedLabel: "LOCALITA' RISI",
  },
] as const;
export const extraStreetSource = {
  label: "Comune · deblatizzazione agosto 2025",
  url: "https://www.comune.lamezia-terme.cz.it/it/news/deblatizzazione-della-rete-fognaria-1884723",
  date: "2025-08-14",
};

// Dated documentary contexts: a property or service attests the local context, not a street perimeter.
export const reviewedStreetEvidence = [
  {
    odonymId: "anncsu:1246055",
    odonym: "CORSO VITTORIO EMANUELE",
    areaId: "catasto:B",
    reportedLabel: "Corso Vittorio Emanuele",
    sourceId: "casa-vini-2025",
    source: {
      label:
        "Comune · Concessione Casa dei vini e sapori (sezione catastale Sambiase)",
      url: "https://www.comune.lamezia-terme.cz.it/it/news/concessione-di-immobile-per-casa-dei-vini-e-sapori",
      date: "2025-04-04",
    },
    scope: "document-context",
    method: "municipal-document-context",
  },
  {
    odonymId: "anncsu:1245212",
    odonym: "PIAZZA D'ARMI",
    areaId: "catasto:A",
    reportedLabel: "ambito di piazza D’Armi",
    sourceId: "piazza-armi-2025",
    source: {
      label:
        "Comune · Concessione piazza S. Maria Maggiore nell'ambito piazza D'Armi (sezione catastale Nicastro)",
      url: "https://www.comune.lamezia-terme.cz.it/it/news/avviso-concessione-di-immobile-piazza-s-maria-maggiore",
      date: "2025-04-04",
    },
    scope: "document-context",
    method: "municipal-document-context",
  },
  {
    odonymId: "anncsu:1245837",
    odonym: "PIAZZA SAN DOMENICO",
    areaId: "quartiere:nicastro",
    reportedLabel: "PIAZZA S. DOMENICO",
    sourceId: "protezione-civile-2018",
    source: {
      label: "Comune · Piano di protezione civile, scheda 6, p. 81",
      url: "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=81",
      date: "2018-02-27",
    },
    scope: "document-context",
    method: "municipal-document-context",
  },
  {
    odonymId: "anncsu:1245064",
    odonym: "PIAZZA BOTTICELLI",
    areaId: "quartiere:sambiase",
    reportedLabel: "P.ZZA BOTTICELLI",
    sourceId: "protezione-civile-2018",
    source: {
      label: "Comune · Piano di protezione civile, scheda 6, p. 81",
      url: "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=81",
      date: "2018-02-27",
    },
    scope: "document-context",
    method: "municipal-document-context",
  },
  {
    odonymId: "anncsu:1245634",
    odonym: "PIAZZA MERCATO NUOVO",
    areaId: "catasto:A",
    reportedLabel: "piazza mercato nuovo",
    sourceId: "patrimonio-2013",
    source: {
      label: "Comune · Elenco immobili comunali, p. 2 (inventario storico)",
      url: "https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2017/533/DOC_2017_533_Elenco_beni_immobili_al_18-09-2013.pdf",
      date: "2013-09-18",
    },
    scope: "document-context",
    method: "municipal-document-context",
  },
] as const;

// Selected, individually checked references. The number and canonical label
// must agree with the pinned register. Never resolve a row by name alone.
type EvidenceGroup = {
  sourceId: string;
  source: { label: string; url: string; date: string };
  method:
    | "municipal-document-context"
    | "reported-document-context"
    | "municipal-service-context"
    | "historical-service-context";
  areaId: string;
  entries: [code: number, label: string, reportedLabel?: string][];
};
export const streetContextGroups: EvidenceGroup[] = [
  {
    sourceId: "atitech-sedi-2025",
    areaId: "loc:07916010011",
    method: "reported-document-context",
    source: {
      label: "Atitech · Certificato IPDR-1024-17, allegato sedi (edizione 18 novembre 2025)",
      url: "https://www.atitech.it/wp-content/uploads/2026/01/Atitech-S.p.A.-UNI_PdR-125_2022-Certificate-IPDR-1024-17.pdf#page=2",
      date: "2025-11-18",
    },
    entries: [[1244987, "VIA AEROPORTO", "Via Aeroporto"]],
  },
  {
    sourceId: "aism-savutano-20270101",
    areaId: "quartiere:savutano",
    method: "reported-document-context",
    source: {
      label: "AISM Catanzaro · sede dichiarata a Savutano (consultazione)",
      url: "https://www.aism.it/struttura/sezione-provinciale-aism-catanzaro/dove-siamo",
      date: "2027-01-01",
    },
    entries: [[1245041, "VIA BASILIO SPOSATO", "Via Basilio Sposato"]],
  },
  {
    sourceId: "lms-sant-eufemia-2016-12-09",
    areaId: "loc:07916010011",
    method: "historical-service-context",
    source: {
      label: "Il Lametino · avviso Multiservizi sui lavori idrici a Sant’Eufemia (9 dicembre 2016)",
      url: "https://www.lametino.it/ultimora/lamezia-lunedi-12-dicembre-sospesa-erogazione-acqua-potabile-a-sant-eufemia.html",
      date: "2016-12-09",
    },
    entries: [[1245624, "VIA MASSIMO CAMPIGLI", "Via Massimo Campigli"]],
  },
  {
    sourceId: "bosco-amatello-2018",
    areaId: "loc:07916010011",
    method: "historical-service-context",
    source: {
      label:
        "Il Lametino · Lamezia Multiservizi, lavori sulla rete idrica di Bosco Amatello",
      url: "https://www.lametino.it/ultimora/lamezia-multiservizi-riparazioni-su-rete-idrica-bosco-amatello-intera-zona-a-secco.html",
      date: "2018-12-27",
    },
    entries: [[1245330, "VIALE SAN BRUNO"]],
  },
  {
    sourceId: "verde-3-14",
    areaId: "loc:07916010014",
    method: "historical-service-context",
    source: {
      label: "Comune · Strade con presenza di verde, pagina 3 (consultazione)",
      url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
      date: "2026-12-19",
    },
    entries: [
      [1245332, "VIA FONTANA SAN NICOLA", "VIA E VICHI FONTANA S. NICOLA"],
      [1245591, "VIA FILIPPA", "VIA E C.DA FILIPPA"],
    ],
  },
  {
    sourceId: "verde-3-5",
    areaId: "loc:07916010005",
    method: "historical-service-context",
    source: {
      label: "Comune · Strade con presenza di verde, pagina 3 (consultazione)",
      url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
      date: "2026-12-19",
    },
    entries: [[1246096, "VIA MONTE GARIGLIONE"]],
  },
  {
    sourceId: "verde-4-5",
    areaId: "loc:07916010005",
    method: "historical-service-context",
    source: {
      label: "Comune · Strade con presenza di verde, pagina 4 (consultazione)",
      url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=4",
      date: "2026-12-19",
    },
    entries: [
      [1245448, "VIA GRANDINETTI", "VIA E RIONE GRANDINETTI"],
      [1245663, "VIA MONTE COCUZZO"],
      [1245665, "VIA MONTE CRISTO"],
      [1245667, "VIA MONTE PIZZUTO"],
      [1246092, "VIA MONTE GIOVE"],
      [1246152, "VIA MONTE MANCUSO"],
      [1246239, "VIA MONTE SPINA"],
    ],
  },
  {
    sourceId: "verde-5-2",
    areaId: "loc:07916010002",
    method: "historical-service-context",
    source: {
      label: "Comune · Strade con presenza di verde, pagina 5 (consultazione)",
      url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=5",
      date: "2026-12-19",
    },
    entries: [
      [1244979, "VIA ACQUAFREDDA", "C.DA E VIA ACQUAFREDDA"],
      [1246240, "VIA MAESTRALE"],
    ],
  },
  {
    sourceId: "verde-6-2",
    areaId: "loc:07916010002",
    method: "historical-service-context",
    source: {
      label: "Comune · Strade con presenza di verde, pagina 6 (consultazione)",
      url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=6",
      date: "2026-12-19",
    },
    entries: [[1246141, "VIA FAVONIO"]],
  },
  {
    sourceId: "verde-6-4",
    areaId: "loc:07916010004",
    method: "historical-service-context",
    source: {
      label: "Comune · Strade con presenza di verde, pagina 6 (consultazione)",
      url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=6",
      date: "2026-12-19",
    },
    entries: [
      [1244984, "VIA ANTONIO DE MEDICI", "VIA DE MEDICI ANTONIO (tratti)"],
      [1246246, "VIALE SAN FRANCESCO DI PAOLA"],
    ],
  },
  {
    sourceId: "verde-8-10",
    areaId: "loc:07916010010",
    method: "historical-service-context",
    source: {
      label: "Comune · Strade con presenza di verde, pagina 8 (consultazione)",
      url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=8",
      date: "2026-12-19",
    },
    entries: [
      [1245144, "VIA CAVALIERE NICOLA AZZARITO", "VIA CAV. AZZARITO NICOLA"],
    ],
  },
  {
    sourceId: "verde-8-12",
    areaId: "loc:07916010012",
    method: "historical-service-context",
    source: {
      label: "Comune · Strade con presenza di verde, pagina 8 (consultazione)",
      url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=8",
      date: "2026-12-19",
    },
    entries: [[1245444, "PIAZZA GOFFREDO MAMELI", "PIAZZA G. MAMELI"]],
  },
  {
    sourceId: "seggio-fronti",
    areaId: "loc:07916010005",
    method: "municipal-document-context",
    source: {
      label: "Comune · sezione elettorale 30, Fronti",
      url: "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/elettorale/2025-comunali/prospetto-sezioni-elettorali-lamezia-terme_con_variazioni-e-seggi-disabili.pdf#page=1",
      date: "2025",
    },
    entries: [[1245448, "VIA GRANDINETTI"]],
  },
  {
    sourceId: "sambiase-nord-2011",
    areaId: "quartiere:sambiase",
    method: "historical-service-context",
    source: {
      label: "Lamezia Multiservizi · raccolta a Sambiase nord",
      url: "https://www.lameziamultiservizi.it/ambiente/raccolta-domiciliarecompletato-sambiase-nord/",
      date: "2011-10-09",
    },
    entries: [
      [1245046, "VIA VINCENZO BELLINI"],
      [1245402, "VIA GIOBERTI"],
      [1245403, "VIA GIORDANO BRUNO", "Via Bruno Giordano"],
      [1245208, "VIA GABRIELE D'ANNUNZIO", "Via D’Annunzio"],
      [1245596, "VIA MAGGIORE TOSELLI"],
      [1244994, "VIA ALESSANDRO MANZONI", "Via Manzoni"],
    ],
  },
  {
    sourceId: "camminata-natale-2021",
    areaId: "quartiere:sambiase",
    method: "reported-document-context",
    source: {
      label: "Il Lametino · Camminata di Natale",
      url: "https://www.lametino.it/ultimora/lamezia-il-26-dicembre-al-via-la-camminata-di-natale-partenza-da-piazza-5-dicembre.html",
      date: "2021-12-21",
    },
    entries: [
      [1245155, "VIA CESARE BATTISTI"],
      [1245519, "VICO TERZO DI VIA CAVOUR", "Vico III Cavour"],
      [1245278, "VIA DOMENICO PORCHIO"],
      [1245347, "VIA FRANCESCO FIORENTINO"],
      [1244991, "VIA ALCIDE DE GASPERI", "Via De Gasperi"],
    ],
  },
  {
    sourceId: "carmelo-2018",
    areaId: "quartiere:sambiase",
    method: "reported-document-context",
    source: {
      label: "Il Lametino · processione del Carmelo",
      url: "https://www.lametino.it/eventi/lamezia-tutto-pronto-per-i-festeggiamenti-in-onore-della-madonna-del-carmelo-le-modifiche-al-traffico.html",
      date: "2018-07-16",
    },
    entries: [
      [1245120, "PIAZZA CARMINE"],
      [
        1245640,
        "VIA PADRE MICHELE DA SAMBIASE",
        "Via Padre Michele di Sambiase",
      ],
      [1244994, "VIA ALESSANDRO MANZONI", "Via A. Manzoni"],
      [1244991, "VIA ALCIDE DE GASPERI", "Via A. De Gasperi"],
    ],
  },
  {
    sourceId: "marcialonga-2022",
    areaId: "quartiere:sambiase",
    method: "reported-document-context",
    source: {
      label: "Il Lametino · Marcialonga, percorso e viabilità",
      url: "https://www.lametino.it/ultimora/lamezia-domani-37edizione-della-marcialonga-per-san-francesco-di-paola-ecco-percorso-e-modifiche-al-traffico.html",
      date: "2022-05-28",
    },
    entries: [
      [
        1245243,
        "VIA DEI PATRIOTI SAMBIASINI 1848",
        "Via dei Patrioti Sambiasini",
      ],
      [1245010, "VIA ANTONIO GRAMSCI"],
      [1245429, "VIA GIUSEPPE E PASQUALE PORCHIA", "Via G. e P. Porchia"],
      [1245773, "VIALE SALVEMINI", "Viale G. Salvemini"],
      [1246246, "VIALE SAN FRANCESCO DI PAOLA"],
      [1244984, "VIA ANTONIO DE MEDICI", "Via A. De Medici"],
    ],
  },
  {
    sourceId: "presepe-2025",
    areaId: "quartiere:sambiase",
    method: "reported-document-context",
    source: {
      label: "LameziaTerme.it · presepe vivente nel centro di Sambiase",
      url: "https://www.lameziaterme.it/lamezia-centro-storico-sambiase-si-anima-presepe-vivente/",
      date: "2025",
    },
    entries: [[1244982, "VIA ADDOLORATA"]],
  },
  {
    sourceId: "cafaldo-2026",
    areaId: "quartiere:cafaldo",
    method: "reported-document-context",
    source: {
      label: "Corriere di Lamezia · strade del rione Cafaldo",
      url: "https://www.corrieredilamezia.it/politica/2026_10_28/lamezia-strade-dissestate-nel-rione-cafaldo-cristiano-e-villella-chiedono-il-rifacimento-del-manto-stradale_67907/",
      date: "2026-10-28",
    },
    entries: [[1245596, "VIA MAGGIORE TOSELLI"]],
  },
  {
    sourceId: "capizzaglie-2023",
    areaId: "quartiere:capizzaglie",
    method: "reported-document-context",
    source: {
      label: "Il Lametino · strade del quartiere Capizzaglie",
      url: "https://www.lametino.it/ultimora/lamezia-cristiano-al-via-petizione-popolare-per-chiedere-bitumazione-strade-quartiere-capizzaglie.html",
      date: "2023-12-06",
    },
    entries: [
      [1245224, "VIA DEI BRUTII"],
      [1245221, "VIA DEGLI SVEVI", "Via Svevi"],
    ],
  },
  {
    sourceId: "marinella-2025",
    areaId: "loc:07916010007",
    method: "reported-document-context",
    source: {
      label: "CatanzaroOk · viabilità a Marinella",
      url: "https://www.catanzarook.it/lamezia-terme-incidente-stradale-in-localita-marinella",
      date: "2025-07-14",
    },
    entries: [[1246161, "VIA ALIDA NUCIFERO"]],
  },
  {
    sourceId: "stazione-2022",
    areaId: "loc:07916010011",
    method: "reported-document-context",
    source: {
      label: "Rete Ferroviaria Italiana · conferenza di servizi sulla stazione",
      url: "https://www.rfi.it/it/news-e-media/comunicati-stampa-e-news/2022/9/28/avviso-di-convocazione-conferenza-di-servizi-in-forma-semplifica.html",
      date: "2022-09-28",
    },
    entries: [[1245566, "PIAZZA LAMEZIA"]],
  },
  {
    sourceId: "nido-sant-eufemia",
    areaId: "loc:07916010011",
    method: "municipal-service-context",
    source: {
      label: "Comune · iscrizioni ai nidi 2026–2027",
      url: "https://www.comune.lamezia-terme.cz.it/it/news/115171/avviso-pubblico-per-l-iscirizione-agli-asili-nido-comunale-a-s-2026-2027",
      date: "2026-05-29",
    },
    entries: [[1245423, "VIA GIOVANNI VENTITREESIMO", "Via Giovanni XXIII"]],
  },
  {
    sourceId: "nido-sambiase",
    areaId: "quartiere:sambiase",
    method: "municipal-service-context",
    source: {
      label: "Comune · iscrizioni ai nidi 2026–2027",
      url: "https://www.comune.lamezia-terme.cz.it/it/news/115171/avviso-pubblico-per-l-iscirizione-agli-asili-nido-comunale-a-s-2026-2027",
      date: "2026-05-29",
    },
    entries: [[1245942, "VIA SPARTIVENTO", "Via Spartivento"]],
  },
  {
    sourceId: "contratto-quartiere-nicastro",
    areaId: "quartiere:nicastro",
    method: "reported-document-context",
    source: {
      label: "Il Lametino · Contratto di quartiere II",
      url: "https://www.lametino.it/ultimora/lamezia-avviati-lavori-progetto-contratto-di-quartiere-ii.html",
      date: "2015-05-07",
    },
    entries: [[1245430, "VIA GIUSEPPE GARIBALDI", "Via Garibaldi"]],
  },
  {
    sourceId: "piazza-fiorentino",
    areaId: "quartiere:sambiase",
    method: "reported-document-context",
    source: {
      label:
        "Istituto Borrello Fiorentino · Piano triennale 2022–2025, pagina 4",
      url: "https://nuvola.madisoft.it/file/api/public-file-preview/CZIC868008/f27870cf-aff9-4c68-93d0-2f1d38f6491f#page=4",
      date: "2021-12-20",
    },
    entries: [[1245327, "PIAZZA FRANCESCO FIORENTINO", "Piazza Fiorentino"]],
  },
  {
    sourceId: "biblioteca-oreste-borrello",
    areaId: "quartiere:nicastro",
    method: "municipal-service-context",
    source: {
      label: "Comune · Biblioteca Oreste Borrello, consultazione",
      url: "https://comune.lamezia-terme.cz.it/it/vivere/702718",
      date: "2026-12-19",
    },
    entries: [
      [1245974, "PIAZZA TOMMASO CAMPANELLA", "Piazza Tommaso Campanella"],
    ],
  },
  {
    sourceId: "ordinanza-35-2026",
    areaId: "quartiere:nicastro",
    method: "municipal-service-context",
    source: {
      label: "Comune · ordinanza 35, centro storico di Nicastro, p. 2",
      url: "https://cloud.municipiumapp.it/s3/3458/allegati/uff-ambiente/ordinanza-nr-35-del-07-07-2026.pdf#page=2",
      date: "2026-07-07",
    },
    entries: [
      [1245701, "CORSO NUMISTRANO"],
      [1245843, "PIAZZA SAN GIOVANNI"],
      [1245844, "VIA SAN GIOVANNI"],
      [1245873, "SALITA SANTA CATERINA"],
      [1245108, "LARGO CAPORALE"],
      [1245576, "VIA LISSANIA"],
      [1245358, "SALITA FRATELLI MARUCA"],
      [1246003, "VIA UBALDO DE' MEDICI", "Via Ubaldo De Medici"],
      [1244986, "VIA ANTONIO D'IPPOLITO", "Via Antonio d’Ippolito"],
      [1245751, "PIAZZA PIETRO ARDITO"],
      [1245406, "VIA GIOSUE' CARDUCCI", "Via Giosuè Carducci"],
      [1245297, "VIA ETTORE E RUGGERO DE MEDICI"],
      [1245634, "PIAZZA MERCATO NUOVO"],
      [1245635, "PIAZZA MERCATO VECCHIO"],
      [1245650, "VIA MONSIGNOR VITTORIO MOIETTA"],
    ],
  },
  {
    sourceId: "fermata-2025",
    areaId: "loc:07916010010",
    method: "municipal-service-context",
    source: {
      label: "Comune · fermata della navetta a San Pietro Lametino",
      url: "https://comune.lamezia-terme.cz.it/it/news/1905016",
      date: "2025-10-03",
    },
    entries: [
      [1245818, "VIA SABOTINO"],
      [1245674, "VIA MONTEGRAPPA"],
    ],
  },
  {
    sourceId: "lms-sud-2011",
    areaId: "quartiere:nicastro",
    method: "historical-service-context",
    source: {
      label: "Lamezia Multiservizi · raccolta a Nicastro sud",
      url: "https://www.lameziamultiservizi.it/ambiente/nicastro-sud-raccolta-differenziata-domiciliare-2/",
      date: "2011-04-19",
    },
    entries: [
      [1245754, "VIA PIETRO NENNI", "Via P. Nenni"],
      [1245052, "VIA BENEVENTO"],
      [1245223, "VIA DEI BIZANTINI"],
      [1245679, "VIA MONZABANO"],
      [1245673, "VIA MONTEBELLO"],
      [1245054, "VIA BEZZECCA"],
      [1246145, "VIA SAN FERMO"],
      [1246147, "VIA GOITO"],
      [1245850, "VIA SAN MARTINO"],
      [1245738, "VIA PESCHIERA"],
      [1246197, "VIA MILAZZO"],
      [1245936, "VIA SOLFERINO"],
    ],
  },
  {
    sourceId: "lms-centro-2011",
    areaId: "quartiere:sambiase",
    method: "historical-service-context",
    source: {
      label: "Lamezia Multiservizi · raccolta a Sambiase centro",
      url: "https://www.lameziamultiservizi.it/ambiente/sambiase-raccolta-differenziata-porta-a-porta/",
      date: "2011-06-20",
    },
    entries: [
      [1245074, "VIA BUSENTO"],
      [1245765, "VIA PODGORA"],
      [1245066, "VIA BRENTA"],
      [1245329, "VIA FIUME"],
      [1246075, "VIA ZARA"],
      [1245270, "VIA DE PRETIS"],
      [1245848, "VIA SAN GIUSTO"],
      [1245059, "VIA BOLZANO"],
      [1245787, "VIA QUARTO"],
      [1246070, "VIA XXV APRILE"],
      [1245135, "VIA CARSO"],
      [1245123, "VIA CARONTE"],
      [1245165, "VIA CLEARCO DI REGGIO"],
    ],
  },
  {
    sourceId: "pte-2019-7",
    areaId: "quartiere:nicastro",
    method: "historical-service-context",
    source: {
      label: "Piano tecnico-economico 2019 · zona 7 di Nicastro",
      url: "https://www.lametino.it/images/PTE_2019_-_corretto_08.03.2019_a9af2.pdf",
      date: "2019",
    },
    entries: [[1244985, "VIA ADIGE"]],
  },
  {
    sourceId: "pte-2019-8",
    areaId: "quartiere:nicastro",
    method: "historical-service-context",
    source: {
      label: "Piano tecnico-economico 2019 · zona 8 di Nicastro",
      url: "https://www.lametino.it/images/PTE_2019_-_corretto_08.03.2019_a9af2.pdf",
      date: "2019",
    },
    entries: [[1245901, "VIA SARNO"]],
  },
  {
    sourceId: "pte-2019-9",
    areaId: "quartiere:nicastro",
    method: "historical-service-context",
    source: {
      label: "Piano tecnico-economico 2019 · zona 9 di Nicastro",
      url: "https://www.lametino.it/images/PTE_2019_-_corretto_08.03.2019_a9af2.pdf",
      date: "2019",
    },
    entries: [
      [1245194, "LARGHETTO CROCEFISSO"],
      [1245169, "VIA COLONNELLO CASSOLI"],
      [1245547, "VIA ISONZO"],
      [1245771, "VIA PONTE SANT'ANTONIO"],
      [1245838, "VIA SAN DOMENICO"],
      [1245965, "VIA TEVERE"],
    ],
  },
  {
    sourceId: "pte-2019-10",
    areaId: "quartiere:nicastro",
    method: "historical-service-context",
    source: {
      label: "Piano tecnico-economico 2019 · zona 10 di Nicastro",
      url: "https://www.lametino.it/images/PTE_2019_-_corretto_08.03.2019_a9af2.pdf",
      date: "2019",
    },
    entries: [
      [1245370, "PIAZZA ELVIDIO BORELLI", "Piazza Borelli"],
      [1245257, "PIAZZA DELLA REPUBBLICA"],
      [1245021, "VIA ARNO"],
      [1245294, "VIA ENRICO FERMI"],
      [1245324, "VIA FILIPPO TURATI"],
      [1245676, "VIA MONTELUNGO"],
      [1245733, "VIA PASQUALE GIULIANI"],
      [1245799, "VIA RICCARDO FORTINA"],
      [1245908, "VIA SCARAMUZZINO"],
    ],
  },
  {
    sourceId: "protezione-civile-2018",
    areaId: "quartiere:sambiase",
    method: "municipal-document-context",
    source: {
      label: "Comune · Piano di protezione civile, scheda 6, p. 77",
      url: "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=77",
      date: "2018-02-27",
    },
    entries: [[1245411, "VIA GIOVANNI BERARDINO VESCIO", "Via G. B. Vescio"]],
  },
  {
    sourceId: "protezione-civile-2018",
    areaId: "quartiere:nicastro",
    method: "municipal-document-context",
    source: {
      label: "Comune · Piano di protezione civile, scheda 6, p. 78",
      url: "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=78",
      date: "2018-02-27",
    },
    entries: [
      [1245808, "VIA ROBERTO IL GUISCARDO"],
      [1245792, "VIA RAZIONALE"],
    ],
  },
  {
    sourceId: "protezione-civile-2018",
    areaId: "quartiere:nicastro",
    method: "municipal-document-context",
    source: {
      label: "Comune · Piano di protezione civile, scheda 6, p. 79",
      url: "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=79",
      date: "2018-02-27",
    },
    entries: [
      [1246258, "VIALE MICHELANGELO"],
      [1245710, "VIA OSPEDALE"],
      [1245978, "VIA TORRE"],
      [1245257, "PIAZZA DELLA REPUBBLICA", "P.zza della Repubblica"],
      [1245863, "VIA SANTO TEODORO", "Via S. Teodoro"],
      [1245811, "PIAZZA ROMA", "P.zza Roma"],
    ],
  },
  {
    sourceId: "protezione-civile-2018",
    areaId: "quartiere:sambiase",
    method: "municipal-document-context",
    source: {
      label: "Comune · Piano di protezione civile, scheda 6, p. 79",
      url: "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=79",
      date: "2018-02-27",
    },
    entries: [
      [1246055, "CORSO VITTORIO EMANUELE", "Corso V. Emanuele"],
      [1245255, "VIA DELLA PACE"],
    ],
  },
  {
    sourceId: "protezione-civile-2018",
    areaId: "quartiere:sambiase",
    method: "municipal-document-context",
    source: {
      label: "Comune · Piano di protezione civile, scheda 6, p. 80",
      url: "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=80",
      date: "2018-02-27",
    },
    entries: [
      [1245621, "PIAZZA MARTIRI DI TIEN AN MEN", "P.zza Martiri di Tienammen"],
      [1246097, "VIA GIOVANNI DE SENSI", "Via G. De Sensi"],
      [1245905, "VIA SAVUTANO"],
    ],
  },
  {
    sourceId: "protezione-civile-2018",
    areaId: "loc:07916010011",
    method: "municipal-document-context",
    source: {
      label: "Comune · Piano di protezione civile, scheda 6, p. 80",
      url: "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=80",
      date: "2018-02-27",
    },
    entries: [[1245264, "VIA DELLE NAZIONI"]],
  },
  {
    sourceId: "protezione-civile-2018",
    areaId: "quartiere:nicastro",
    method: "municipal-document-context",
    source: {
      label: "Comune · Piano di protezione civile, scheda 6, p. 81",
      url: "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=81",
      date: "2018-02-27",
    },
    entries: [
      [1245169, "VIA COLONNELLO CASSOLI", "Via Col. Cassoli"],
      [1245251, "VIA DEL PROGRESSO"],
    ],
  },
  {
    sourceId: "protezione-civile-2018",
    areaId: "quartiere:sambiase",
    method: "municipal-document-context",
    source: {
      label: "Comune · Piano di protezione civile, scheda 6, p. 81",
      url: "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=81",
      date: "2018-02-27",
    },
    entries: [
      [1245160, "VIA CIALDINI"],
      [1245923, "VIA SENATORE ARTURO PERUGINI", "Via Sen. Perugini"],
    ],
  },
  {
    sourceId: "protezione-civile-2018",
    areaId: "loc:07916010011",
    method: "municipal-document-context",
    source: {
      label: "Comune · Piano di protezione civile, scheda 6, p. 81",
      url: "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=81",
      date: "2018-02-27",
    },
    entries: [
      [1245249, "VIA DEL MARE"],
      [1245818, "VIA SABOTINO"],
    ],
  },
  {
    sourceId: "patrimonio-2013",
    areaId: "loc:07916010005",
    method: "municipal-document-context",
    source: {
      label: "Comune · inventario storico, campo sportivo Fronti",
      url: "https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2017/533/DOC_2017_533_Elenco_beni_immobili_al_18-09-2013.pdf",
      date: "2013-09-18",
    },
    entries: [[1245449, "RIONE GRANDINETTI"]],
  },
  {
    sourceId: "patrimonio-2013",
    areaId: "quartiere:capizzaglie",
    method: "municipal-document-context",
    source: {
      label: "Comune · inventario storico, scuola elementare Capizzaglie",
      url: "https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2017/533/DOC_2017_533_Elenco_beni_immobili_al_18-09-2013.pdf",
      date: "2013-09-18",
    },
    entries: [[1245827, "VIA SALVATORE FODERARO"]],
  },
  {
    sourceId: "patrimonio-2013",
    areaId: "quartiere:savutano",
    method: "municipal-document-context",
    source: {
      label: "Comune · inventario storico, scuola elementare Savutano",
      url: "https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2017/533/DOC_2017_533_Elenco_beni_immobili_al_18-09-2013.pdf",
      date: "2013-09-18",
    },
    entries: [[1245905, "VIA SAVUTANO"]],
  },
  {
    sourceId: "patrimonio-2013",
    areaId: "quartiere:san-teodoro",
    method: "municipal-document-context",
    source: {
      label: "Comune · inventario storico, scuola elementare San Teodoro",
      url: "https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2017/533/DOC_2017_533_Elenco_beni_immobili_al_18-09-2013.pdf",
      date: "2013-09-18",
    },
    entries: [[1245595, "VIA MAGGIORDOMO"]],
  },
  {
    sourceId: "patrimonio-2013",
    areaId: "quartiere:bella",
    method: "municipal-document-context",
    source: {
      label: "Comune · inventario storico, scuola materna Bella",
      url: "https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2017/533/DOC_2017_533_Elenco_beni_immobili_al_18-09-2013.pdf",
      date: "2013-09-18",
    },
    entries: [[1245568, "VIA LAZIO"]],
  },
  {
    sourceId: "patrimonio-2013",
    areaId: "quartiere:nicastro",
    method: "municipal-document-context",
    source: {
      label: "Comune · inventario storico, Castello Normanno-Svevo di Nicastro",
      url: "https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2017/533/DOC_2017_533_Elenco_beni_immobili_al_18-09-2013.pdf",
      date: "2013-09-18",
    },
    entries: [[1245240, "VIA DEI NORMANNI"]],
  },
  {
    sourceId: "patrimonio-2013",
    areaId: "catasto:A",
    method: "municipal-document-context",
    source: {
      label:
        "Comune · inventario storico, Palazzo Panariti, foglio 9 ex Nicastro",
      url: "https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2017/533/DOC_2017_533_Elenco_beni_immobili_al_18-09-2013.pdf",
      date: "2013-09-18",
    },
    entries: [[1245360, "PIAZZA FRANCESCO RENDA"]],
  },
  {
    sourceId: "patrimonio-2013",
    areaId: "catasto:C",
    method: "municipal-document-context",
    source: {
      label:
        "Comune · inventario storico, Bastione di Malta ed edificio di via Tetro, fogli 7 e 14 ex S. Eufemia",
      url: "https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2017/533/DOC_2017_533_Elenco_beni_immobili_al_18-09-2013.pdf",
      date: "2013-09-18",
    },
    entries: [
      [1245007, "VIA ANTONIO CAPPELLI"],
      [1245362, "VIA FRANCESCO TETRO"],
    ],
  },
  {
    sourceId: "cronaca-2019",
    areaId: "quartiere:sambiase",
    method: "reported-document-context",
    source: {
      label: "Il Lametino · piazze di Sambiase",
      url: "https://www.lametino.it/speciale-elezioni/lamezia-la-campagna-elettorale-di-cristiano-fa-tappa-a-sambiase.html",
      date: "2019-10-18",
    },
    entries: [[1245049, "PIAZZA BENEDETTO CROCE"]],
  },
];
