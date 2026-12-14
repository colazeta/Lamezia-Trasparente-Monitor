// Explicit list in the municipal notice of 14 August 2025. No inferred geometry.
export const extraStreetEvidence = [
  {
    "odonymId": "anncsu:1245619",
    "odonym": "VIA MARTIN LUTHER KING",
    "areaId": "loc:07916010011",
    "reportedLabel": "VIA MARTIN LUTHER KING"
  },
  {
    "odonymId": "anncsu:1245762",
    "odonym": "VIA PITAGORA",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "VIA PITAGORA"
  },
  {
    "odonymId": "anncsu:1245302",
    "odonym": "VIA EUGENIO MONTALE",
    "areaId": "loc:07916010011",
    "reportedLabel": "VIA EUGENIO MONTALE"
  },
  {
    "odonymId": "anncsu:1245405",
    "odonym": "VIA GIORGIO PINNA",
    "areaId": "loc:07916010011",
    "reportedLabel": "VIA GIORGIO PINNA"
  },
  {
    "odonymId": "anncsu:1245802",
    "odonym": "LOCALITA' RISI",
    "areaId": "loc:07916010011",
    "reportedLabel": "LOCALITA' RISI"
  }
] as const;
export const extraStreetSource = {label:"Comune · deblatizzazione agosto 2025",url:"https://www.comune.lamezia-terme.cz.it/it/news/deblatizzazione-della-rete-fognaria-1884723",date:"2025-08-14"};

// Dated documentary contexts: a property or service attests the local context, not a street perimeter.
export const reviewedStreetEvidence = [
  {
    "odonymId": "anncsu:1246055",
    "odonym": "CORSO VITTORIO EMANUELE",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "Corso Vittorio Emanuele",
    "sourceId": "casa-vini-2025",
    "source": {
      "label": "Comune · Concessione Casa dei vini e sapori (sezione catastale Sambiase)",
      "url": "https://www.comune.lamezia-terme.cz.it/it/news/concessione-di-immobile-per-casa-dei-vini-e-sapori",
      "date": "2025-04-04"
    },
    "scope": "document-context",
    "method": "municipal-document-context"
  },
  {
    "odonymId": "anncsu:1245212",
    "odonym": "PIAZZA D'ARMI",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "ambito di piazza D’Armi",
    "sourceId": "piazza-armi-2025",
    "source": {
      "label": "Comune · Concessione piazza S. Maria Maggiore nell'ambito piazza D'Armi (sezione catastale Nicastro)",
      "url": "https://www.comune.lamezia-terme.cz.it/it/news/avviso-concessione-di-immobile-piazza-s-maria-maggiore",
      "date": "2025-04-04"
    },
    "scope": "document-context",
    "method": "municipal-document-context"
  },
  {
    "odonymId": "anncsu:1245837",
    "odonym": "PIAZZA SAN DOMENICO",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "PIAZZA S. DOMENICO",
    "sourceId": "protezione-civile-2018",
    "source": {
      "label": "Comune · Piano di protezione civile, scheda 6, p. 81",
      "url": "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=81",
      "date": "2018-02-27"
    },
    "scope": "document-context",
    "method": "municipal-document-context"
  },
  {
    "odonymId": "anncsu:1245064",
    "odonym": "PIAZZA BOTTICELLI",
    "areaId": "quartiere:sambiase",
    "reportedLabel": "P.ZZA BOTTICELLI",
    "sourceId": "protezione-civile-2018",
    "source": {
      "label": "Comune · Piano di protezione civile, scheda 6, p. 81",
      "url": "https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf#page=81",
      "date": "2018-02-27"
    },
    "scope": "document-context",
    "method": "municipal-document-context"
  },
  {
    "odonymId": "anncsu:1245634",
    "odonym": "PIAZZA MERCATO NUOVO",
    "areaId": "quartiere:nicastro",
    "reportedLabel": "piazza mercato nuovo",
    "sourceId": "patrimonio-2013",
    "source": {
      "label": "Comune · Elenco immobili comunali, p. 2 (inventario storico)",
      "url": "https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2017/533/DOC_2017_533_Elenco_beni_immobili_al_18-09-2013.pdf",
      "date": "2013-09-18"
    },
    "scope": "document-context",
    "method": "municipal-document-context"
  }
] as const;
