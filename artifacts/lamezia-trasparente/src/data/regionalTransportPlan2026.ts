/** Source-backed extract of the final Council attachment, not the March draft. */
export const REGIONAL_TRANSPORT_PLAN = {
  approvedOn:"2026-11-30",
  decisionUrl:"https://www.consiglioregionale.calabria.it/DEL13/108_file/deliberazione%20C.R.%20n.%20108_signed-signed-signed.pdf",
  summaryUrl:"https://www.consiglioregionale.calabria.it/DEL13/108_file/3%20-%20PRT_Cal_Executive%20Summary_08.pdf",
  attachmentsUrl:"https://www.consiglioregionale.calabria.it/DEL13/108.htm",
  lawUrl:"https://www.consiglioregionale.calabria.it/upload/testicoordinati/2026-39_2026-12-02.pdf#page=15",
  groups:[
    {id:"financed",title:"Interventi indicati come finanziati",caution:"Classificazione del Piano, non verifica autonoma della spesa o del cantiere.",items:[
      {id:"transversal-rail",title:"Ferrovia Lamezia–Catanzaro Lido",detail:"Adeguamento, velocizzazione ed elettrificazione della trasversale nel sistema ionico.",page:18},
      {id:"centrale-station",title:"Stazione di Lamezia Centrale",detail:"Accessibilità e interscambio della stazione.",page:18},
      {id:"airport-terminal-hangar",title:"Terminal partenze e hangar",detail:"Avancorpo del nuovo terminal e spazio per manutenzione aeronautica.",page:20},
      {id:"airport-cis",title:"CIS Volare all’aeroporto",detail:"Interventi del contratto istituzionale di sviluppo per lo scalo.",page:20},
    ]},
    {id:"feasibility",title:"Interventi da sviluppare con studi di fattibilità",caution:"Non attestano finanziamento, affidamento o realizzazione.",items:[
      {id:"rail-bypass",title:"Raccordo ferroviario di Lamezia",detail:"Riorganizzazione degli scambi per consentire instradamenti diretti (il cosiddetto baffo).",page:19},
      {id:"intermodal-hub",title:"Hub intermodale aeroporto–stazione",detail:"Interscambio treno, autobus, auto, noleggio e sharing; il Piano cita un DOCFAP.",page:20},
      {id:"freight-yard",title:"Scalo merci ferroviario",detail:"Sistemazione dello scalo merci di Lamezia.",page:22},
    ]},
  ],
} as const;

/** Municipal PGTU is a separate planning process, not part of the DCR 108 approval. */
export const MUNICIPAL_TRAFFIC_PLAN = {
  previousPlanYear: 2002,
  consultationClosedOn: "2026-03-19",
  announcementOn: "2026-03-20",
  responsesMoreThan: 450,
  informationPageUpdatedOn: "2026-06-18",
  verifiedOn: "2027-01-02",
  informationUrl: "https://www.comune.lamezia-terme.cz.it/it/page/161099",
  consultationUrl: "https://www.comune.lamezia-terme.cz.it/it/news/1968862",
} as const;
