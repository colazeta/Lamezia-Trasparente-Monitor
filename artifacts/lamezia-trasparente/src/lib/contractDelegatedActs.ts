import type { JourneyEvent } from "./contractJourney";

// Public file PI008088-22. Recheck the CIG and CUP on the first page of each
// attachment when updating these manually reviewed facts. The portal exposes
// downloads through scripts, so link to the file list and cite the PDF pages.
const tender =
  "https://garetelematiche.cittametropolitana.rc.it/portalegare/index.php/bandi?RicQ=NO&VisQ=SI&bando=200057&getdettaglio=yes&jk=&scadenzaBando=2022-11-16T12%3A00%3A00&tipoDoc=BANDO_GARA_PORTALE&tipobando=Bando&xslt=XSLT_BANDO_GARA_PORTALE";

export function delegatedActs(cig: string): JourneyEvent[] {
  if (cig !== "93507399EC") return [];

  // CUP C84J18000000002. Earlier project decisions also cover work outside
  // this tender. The dates for the two awards distinguish decision from effect.
  return [
    {
      kinds: ["programme"],
      context: true,
      date: "2017-03-13",
      label:
        "La Regione include l’ex discarica di Bagni tra i siti da finanziare",
      dateLabel: "Decreto regionale n. 2718",
      source: "Comune · R.G. 772/2022 · pag. 1",
      url: tender,
    },
    {
      kinds: ["design"],
      context: true,
      date: "2018-05-10",
      label:
        "Il Comune riceve il decreto di approvazione del progetto definitivo",
      dateLabel: "Protocollo comunale n. 32810",
      note: "Il decreto regionale n. 3110/2018 approva e finanzia la bonifica dell’area di Bagni.",
      source: "Comune · R.G. 772/2022 · pag. 1",
      url: tender,
    },
    {
      kinds: ["design"],
      context: true,
      date: "2022-07-11",
      label: "Il responsabile del procedimento valida il progetto esecutivo",
      dateLabel: "Firma dell’attestazione di validazione",
      source: "Comune · R.G. 772/2022 · pag. 4",
      url: tender,
    },
    {
      kinds: ["design"],
      context: true,
      date: "2022-07-19",
      label: "La Giunta approva il progetto esecutivo di bonifica",
      dateLabel: "Delibera di Giunta n. 227",
      note: "Il progetto complessivo vale 9.579.178,76 €. La quota per lavori e sicurezza è di 7.581.333,87 €.",
      source: "Comune · R.G. 772/2022 · pag. 2",
      url: tender,
    },
    {
      kinds: ["decision"],
      date: "2022-08-12",
      label:
        "Il Comune decide di affidare i lavori con una gara aperta europea",
      dateLabel: "Registrazione della determina nel registro generale",
      note: "La determina del Settore tecnico n. 81 del 3 agosto affida la gara alla centrale di committenza della Città metropolitana di Reggio Calabria.",
      source: "Comune · R.G. 772/2022 · pagg. 1, 5–6",
      url: tender,
    },
    {
      kinds: ["decision"],
      date: "2022-08-31",
      label: "Il Comune modifica l’ordine delle verifiche di gara",
      note: "La determina integrativa prevede di esaminare le offerte prima dei documenti sui requisiti dei concorrenti.",
      source: "Comune · R.G. 802/2022 · pagg. 1–3",
      url: tender,
    },
    {
      kinds: ["selection"],
      date: "2022-10-07",
      label: "Il bando esce nella Gazzetta ufficiale dell’Unione europea",
      dateLabel: "Supplemento S194",
      source: "Reggio Calabria · Avviso di rettifica prot. 75562/2022 · pag. 1",
      url: tender,
    },
    {
      kinds: ["selection"],
      date: "2022-10-19",
      label: "Prorogato il termine per le offerte",
      dateLabel: "Pubblicazione della rettifica in Gazzetta Ufficiale",
      note: "La scadenza passa dall’8 al 16 novembre 2022 alle ore 12. La prima seduta viene fissata al 17 novembre.",
      source: "Gazzetta Ufficiale · 5ª serie speciale n. 122 · pag. 151",
      url: "https://www.gazzettaufficiale.it/atto/contratti/caricaDettaglioAtto/originario?atto.codiceRedazionale=TX22BHA23001&atto.dataPubblicazioneGazzetta=2022-10-19",
    },
    {
      kinds: ["award"],
      date: "2022-12-29",
      label: "Aggiudicazione in attesa della verifica dei requisiti",
      dateLabel: "Determina n. 4240 della stazione appaltante",
      source: "Reggio Calabria · R.G. 1905/2023 · pagg. 1–2",
      url: tender,
    },
    {
      kinds: ["award"],
      date: "2023-06-12",
      label: "La stazione appaltante dichiara efficace l’aggiudicazione",
      dateLabel: "Registrazione della determina nel registro generale",
      note: "Il raggruppamento formato da Cericola ed Eco Piana si aggiudica i lavori per 6.660.610,48 € oltre IVA, con un ribasso del 12,28%.",
      source: "Reggio Calabria · R.G. 1905/2023 · pagg. 1 e 5",
      url: tender,
    },
  ];
}
