import type { PublicProposal } from "./propostePubblicheCore";

const GRECO_INTERROGAZIONE_245 = "https://www.consiglioregionale.calabria.it/portale/BancheDati/SindacatoIspettivo/DettaglioIIM?leg=13&numero=245&tipo=INTERROGAZIONE&titolo=Caro+voli+in+Calabria+e+risorse+pubbliche+destinate+al+sistema+aeroportuale.";

/** Appello del 3 novembre, rilancio del 19 e contesto istituzionale distinto. */
export const SCOUTED_PUBLIC_PROPOSALS_20261120_NUCIFERO = [
  {
    id: "aeroporto-caro-voli-accordi-nucifero-2026",
    title: "Richiesta di accordi tariffari con le compagnie aeree per i collegamenti con la Calabria",
    summary: "Fernando Nucifero, dirigente dell'UDC di Lamezia Terme, chiede alla Regione Calabria di valutare accordi strutturati con le compagnie aeree che operano negli scali calabresi, incluso Lamezia, per attenuare il costo dei biglietti nei periodi di maggiore domanda, anche tenendo conto dei rapporti di incentivazione pubblica. Il 19 novembre ribadisce la richiesta e sollecita un potenziamento dei collegamenti interni ferroviari, automobilistici e stradali. Importi degli incentivi, livelli tariffari e fattibilità degli accordi non sono stati accertati autonomamente.",
    promoterId: "fernando-nucifero-udc",
    promoter: "Fernando Nucifero (UDC)",
    promoterType: "forza_politica",
    coPromoters: [],
    periodLabel: "3–19 novembre 2026",
    year: "2026",
    theme: "Accordi tariffari per i collegamenti aerei regionali",
    threadId: "collegamenti-aerei-calabria-accordi-tariffari-nucifero-2026",
    threadLabel: "Accordi tariffari e accessibilità economica dei voli per la Calabria",
    territorialArea: "Aeroporti calabresi, incluso l'aeroporto di Lamezia Terme, Sant'Eufemia",
    institutionalRecipient: "Regione Calabria",
    channel: "comunicato",
    sourceLabel: "il Lametino — appello di Fernando Nucifero, 3 novembre 2026",
    sourceUrl: "https://www.lametino.it/calabria/caro-voli-lappello-di-nucifero-alla-regione-servono-accordi-con-le-compagnie-aeree.html",
    status: "proposta_emersa",
    linkedActs: [],
    verificationNote: "La proposta del 3 novembre riguarda il sistema aeroportuale regionale, con esplicito riferimento allo scalo di Lamezia Terme, e proviene da un dirigente politico lametino. È distinta dalla richiesta di Domenico Taverna per promotore e oggetto. Il Consiglio regionale pubblica l'interrogazione n. 245 del 16 novembre 2026, a firma di Filomena Greco, citata da Nucifero il 19 novembre. È un atto distinto: documenta le domande di Greco, non il deposito formale o il recepimento dell'appello di Nucifero. Una risposta della Giunta e l'attuazione di misure restano da verificare. Nessun importo di finanziamenti, prezzo dei biglietti, accordo con vettori o potere di regolare le tariffe è stato verificato da fonte primaria. Il destinatario è la Regione Calabria, ma non viene inferita competenza regionale sui prezzi o sugli incentivi: not_assessed. La geografia segnala l'area dello scalo lametino senza pretendere di localizzare una misura di scala regionale.",
    evidenceLevel: "fonte_stampa",
    firstSeen: "2026-11-03",
    lastUpdated: "2026-11-19",
    events: [
      {
        id: "nucifero-caro-voli-richiesta-2026-11-03",
        date: "2026-11-03",
        type: "emersione",
        title: "Nucifero propone accordi con vettori per attenuare il costo dei voli nei periodi di punta",
        summary: "Il promotore chiede un'intesa con compagnie aeree che tenga conto dei rapporti di incentivazione pubblica e preveda tutele tariffarie da valutare; nessuna convenzione formalizzata risulta documentata.",
        sourceLabel: "il Lametino, 3 novembre 2026",
        sourceUrl: "https://www.lametino.it/calabria/caro-voli-lappello-di-nucifero-alla-regione-servono-accordi-con-le-compagnie-aeree.html",
        evidenceLevel: "fonte_stampa",
      },
      {
        id: "greco-interrogazione-245-contesto-caro-voli-2026-11-16",
        date: "2026-11-16",
        type: "aggiornamento",
        title: "Contesto istituzionale: interrogazione di Greco sul caro voli",
        summary: "Nell'interrogazione n. 245 della XIII legislatura, Filomena Greco chiede alla Giunta conto delle risorse regionali destinate a SACAL, della destinazione dei fondi del POC per il trasporto aereo, delle eventuali garanzie sui prezzi e del sostegno ai calabresi fuori sede. L'atto documenta le domande della consigliera; non è il deposito dell'appello di Nucifero e non attesta una risposta o misure attuate.",
        sourceLabel: "Consiglio regionale della Calabria, interrogazione n. 245 del 16 novembre 2026",
        sourceUrl: GRECO_INTERROGAZIONE_245,
        evidenceLevel: "fonte_ufficiale",
      },
      {
        id: "nucifero-caro-voli-rilancio-2026-11-19",
        date: "2026-11-19",
        type: "aggiornamento",
        title: "Rinnovata la richiesta di accordi tariffari e collegamenti interni",
        summary: "Nucifero rinnova l'appello alla Regione e chiede anche il rafforzamento dei trasporti interni. Il promotore cita l'interrogazione n. 245 di Filomena Greco, documentata separatamente al 16 novembre. Il rilancio dell'appello resta attestato dalla stampa.",
        sourceLabel: "il Lametino, 19 novembre 2026",
        sourceUrl: "https://www.lametino.it/calabria/caro-voli-e-fondi-pubblici-nucifero-udc-regione-pretenda-tariffe-piu-accessibili.html",
        evidenceLevel: "fonte_stampa",
      },
    ],
  },
] as const satisfies readonly PublicProposal[];
