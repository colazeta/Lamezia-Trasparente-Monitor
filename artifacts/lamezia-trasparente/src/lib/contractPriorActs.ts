import type { JourneyEvent, Kind } from "./contractJourney";

// Read only when building the index. Each group cites the page that identifies
// this CIG and the page that documents each individual step. A project may
// include other contracts, e.g. for construction, supervision or inspection.
type Step = {
  kind: Kind;
  date: string;
  page: number;
  label: string;
  dateLabel?: string;
  note?: string;
  context?: true;
};
type Citation = {
  reference: string;
  url: string;
  cigPage: number;
  steps: Step[];
};

const reviewed: Record<string, Citation[]> = {
  BCBA630FB9: [
    {
      reference: "Avviso pubblico per Città culturale e digitale",
      url: "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/dorota/avviso-pubblico-lam5-4-8-1-a-citta-culturale-e-digitale.pdf",
      cigPage: 1,
      steps: [
        {
          kind: "programme",
          context: true,
          date: "2026-05-07",
          page: 4,
          label:
            "Validata la scheda aggiornata del progetto Città culturale e digitale",
          dateLabel: "Nota di validazione n. 38632",
        },
        // Publication date on https://www.comune.lamezia-terme.cz.it/it/news/avviso-pubblico-per-co-progettazione-esecutiva?type=3
        {
          kind: "selection",
          date: "2026-09-03",
          page: 1,
          label:
            "Pubblicato l’avviso per scegliere l’ente del Terzo settore con cui progettare i servizi",
          dateLabel: "Pubblicazione sul sito comunale",
          note: "L’avviso è datato 19 agosto. Il Comune lo ha pubblicato il 3 settembre.",
        },
      ],
    },
  ],
  A015882CCD: [
    {
      reference: "Delibera di Giunta n. 225/2025",
      url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/pinqua/2387-san-pietro-lametino/copia_delibera_n_225_prop_2025_2518_1.pdf",
      cigPage: 6,
      steps: [
        {
          kind: "design",
          context: true,
          date: "2021-04-15",
          page: 3,
          label:
            "La delibera n. 92 approva il progetto definitivo per il centro storico di San Pietro Lametino",
        },
        {
          kind: "programme",
          context: true,
          date: "2023-08-04",
          page: 6,
          label:
            "Il Consiglio approva il programma triennale dei lavori 2023–2025 che include l’intervento",
          note: "La delibera n. 21 comprende l’elenco annuale 2023. Il codice dell’intervento (CUI) è L00301390795202100017.",
        },
        {
          kind: "design",
          date: "2025-08-08",
          page: 7,
          label:
            "La Giunta approva il progetto esecutivo per i lavori a San Pietro Lametino",
          note: "A pagina 6 sono richiamati il rapporto di verifica del 7 agosto e la validazione del progetto dell’8 agosto.",
        },
      ],
    },
    {
      reference: "Determina n. 127/2025",
      url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/pinqua/2387-san-pietro-lametino/08-copia_attoesecutivo_n_1620_prop_2025_2804_2.pdf",
      cigPage: 4,
      steps: [
        {
          kind: "change",
          date: "2025-09-12",
          page: 7,
          label:
            "Autorizzata la sostituzione dell’impresa esecutrice del consorzio",
          note: "L’autorizzazione esclude i lavori della categoria OG2. Il Comune ha previsto la revoca in caso di esito negativo delle verifiche ancora in corso alla data dell’atto.",
        },
      ],
    },
    {
      reference: "Determina n. 176/2023",
      url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/pinqua/2387-san-pietro-lametino/02-copia-atto-esecutivo.pdf",
      cigPage: 6,
      steps: [
        {
          kind: "selection",
          date: "2023-10-02",
          page: 5,
          label: "Ordine di attivazione per San Pietro Lametino",
          dateLabel: "Prima nota del Comune",
          note: "La determina richiama la nota n. 71279 e le successive comunicazioni per attivare il contratto specifico.",
        },
        {
          kind: "other",
          date: "2023-11-27",
          page: 5,
          label:
            "Il Comune riceve l’ordine di attivazione firmato dall’operatore",
          dateLabel: "Protocollo in entrata",
        },
        {
          kind: "award",
          date: "2023-12-01",
          page: 8,
          label:
            "La determina n. 176 affida la progettazione esecutiva, le indagini e i lavori",
          dateLabel: "Determina di affidamento",
        },
      ],
    },
    {
      reference: "Determina n. 58/2025",
      url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/pinqua/2387-san-pietro-lametino/04-copia_attoesecutivo_n_576_prop_2025_1130_1.pdf",
      cigPage: 5,
      steps: [
        {
          kind: "urgent",
          date: "2023-12-14",
          page: 5,
          label:
            "Consegna in via d’urgenza della progettazione esecutiva e delle attività di supporto",
          note: "Il verbale riguarda i servizi di progettazione. La consegna dei lavori è successiva.",
        },
        {
          kind: "other",
          date: "2025-04-23",
          page: 6,
          label: "Approvato il nuovo schema del contratto specifico",
        },
      ],
    },
    {
      reference: "Avviso ai creditori per San Pietro Lametino",
      url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/lavori-pubblici/avviso-ai-creditori-san-pietro-lametino_signed.pdf",
      cigPage: 1,
      steps: [
        {
          kind: "delivery",
          date: "2025-08-27",
          page: 1,
          label: "Consegna dei lavori a San Pietro Lametino",
        },
        // Publication date on https://www.comune.lamezia-terme.cz.it/it/news/2073453
        {
          kind: "completion",
          date: "2026-11-04",
          page: 1,
          label: "Pubblicato l’avviso ai creditori per i lavori ultimati",
          dateLabel: "Pubblicato avviso ai creditori",
          note: "Il 4 novembre è la data di pubblicazione dell’avviso. Il documento non precisa la data di ultimazione e non attesta il collaudo o il saldo.",
        },
      ],
    },
  ],
  A0187A63A4: [
    {
      reference: "Determina n. 59/2025",
      url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/pinqua/2388-piu-servizi-al-territorio/copia_attoesecutivo_n_577_prop_2025_1131_1.pdf",
      cigPage: 5,
      steps: [
        {
          kind: "selection",
          date: "2023-10-02",
          page: 4,
          label: "Ordine di attivazione per Più servizi al territorio",
          dateLabel: "Prima nota del Comune",
          note: "La determina richiama la nota n. 71280 e le successive comunicazioni per attivare il contratto specifico.",
        },
        {
          kind: "other",
          date: "2023-11-22",
          page: 4,
          label:
            "Il Comune riceve l’ordine di attivazione firmato dall’operatore",
          dateLabel: "Protocollo in entrata",
        },
        {
          kind: "urgent",
          date: "2023-12-14",
          page: 5,
          label:
            "Consegna in via d’urgenza della progettazione esecutiva e delle attività di supporto",
          note: "Il verbale riguarda i servizi di progettazione. La consegna dei lavori è successiva.",
        },
        {
          kind: "other",
          date: "2025-04-23",
          page: 6,
          label: "Approvato il nuovo schema del contratto specifico",
        },
      ],
    },
    {
      reference: "Determina n. 106/2024",
      url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/pinqua/2388-piu-servizi-al-territorio/copia_determina_n_106_prop_2024_1448_iter_2.pdf",
      cigPage: 5,
      steps: [
        {
          kind: "subcontract",
          date: "2024-07-24",
          page: 6,
          label:
            "Autorizzato il subappalto delle prove strutturali, dei prelievi e delle misure",
        },
      ],
    },
  ],
  A01D5289C5: [
    {
      reference: "Determina n. 171/2023",
      url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/pinqua/2398-san-teodoro-lotto-1/attopubblicato_2023_3_1308.pdf",
      cigPage: 6,
      steps: [
        {
          kind: "selection",
          date: "2023-10-13",
          page: 5,
          label: "Ordine di attivazione per il primo lotto di San Teodoro",
          dateLabel: "Prima nota del Comune",
          note: "La determina richiama la nota n. 75131 e le successive comunicazioni per attivare il contratto specifico.",
        },
        {
          kind: "other",
          date: "2023-11-22",
          page: 5,
          label:
            "Il Comune riceve l’ordine di attivazione firmato dall’operatore",
          dateLabel: "Protocollo in entrata",
        },
      ],
    },
  ],
  B5172DCE0C: [
    {
      reference: "Determina n. 11/2025",
      url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/rriga/determina-affidamento-e-impegno-spesa-dl.pdf",
      // The CUP on the cover conflicts with the operative text on page 5.
      // Both the invitation on page 3 and the award specify this exact CIG.
      cigPage: 5,
      steps: [
        {
          kind: "invitation",
          date: "2025-01-02",
          page: 3,
          label:
            "Invito alla trattativa diretta sul MePA per la direzione lavori allo stadio Rocco Riga",
          note: "Richiesta di offerta n. 4982684. Il CUP sul frontespizio è diverso da quello riportato nella parte dispositiva a pagina 5. Il collegamento è basato sul CIG.",
        },
        {
          kind: "checks",
          date: "2025-01-03",
          page: 4,
          label:
            "Regolarità contributiva documentata dal certificato Inarcassa",
          dateLabel: "Data del certificato",
        },
        {
          kind: "award",
          date: "2025-01-10",
          page: 5,
          label:
            "Il Comune affida la direzione lavori e il coordinamento della sicurezza",
          dateLabel: "Determina di affidamento",
          note: "Il dispositivo indica lo stadio Rocco Riga. Il CUP in prima pagina è diverso da quello riportato nel dispositivo.",
        },
      ],
    },
    {
      reference: "Determina n. 147/2026",
      url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/dd-incarico-tecnico-di-direttore-dei-lavori-cse-liquidazione-saldo.pdf",
      cigPage: 1,
      steps: [
        {
          kind: "liquidation",
          date: "2025-11-25",
          page: 3,
          label:
            "La determina n. 441 dispone la liquidazione del compenso per la direzione lavori al primo e secondo SAL",
        },
        {
          kind: "liquidation",
          date: "2026-03-09",
          page: 3,
          label:
            "La determina n. 93 dispone la liquidazione del compenso per la direzione lavori al terzo SAL",
        },
        {
          kind: "liquidation",
          date: "2026-04-24",
          page: 5,
          label:
            "Disposta la liquidazione del saldo per la direzione lavori e la sicurezza",
        },
      ],
    },
  ],
  B6E1E25FE4: [
    {
      reference: "Determina n. 340/2026",
      url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/dd-approvazione-collaudo-tecnico-amministrativo-liquidazione-saldo.pdf",
      cigPage: 3,
      steps: [
        {
          kind: "award",
          date: "2025-05-16",
          page: 3,
          label:
            "La determina n. 187 affida il collaudo statico e tecnico-amministrativo dello stadio Rocco Riga",
          dateLabel: "Determina di affidamento",
        },
        {
          kind: "liquidation",
          date: "2025-09-30",
          page: 3,
          label:
            "La determina n. 376 dispone la liquidazione del primo acconto per il servizio di collaudo",
        },
        {
          kind: "liquidation",
          date: "2026-03-30",
          page: 3,
          label:
            "La determina n. 127 dispone la liquidazione del secondo acconto per il servizio di collaudo",
        },
        {
          kind: "other",
          date: "2026-08-12",
          page: 3,
          label:
            "Il Comune riceve l’atto unico di collaudo tecnico-amministrativo dello stadio",
          dateLabel: "Protocollo in entrata",
        },
        {
          kind: "liquidation",
          date: "2026-08-13",
          page: 5,
          label:
            "Disposta la liquidazione del compenso per il servizio di collaudo",
        },
      ],
    },
  ],
  B315DC888E: [
    {
      reference: "Determina n. 283/2024",
      url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/grenda/determina-affidamento-dl.pdf",
      cigPage: 3,
      steps: [
        {
          kind: "invitation",
          date: "2024-09-10",
          page: 3,
          label:
            "Invito alla trattativa diretta sul MePA per la direzione lavori allo stadio Renda",
          note: "Richiesta di offerta n. 4631835.",
        },
        {
          kind: "checks",
          date: "2024-10-15",
          page: 4,
          label:
            "La determina registra i controlli sulla regolarità contributiva e sul fascicolo dell’operatore",
          dateLabel: "Data della determina",
        },
      ],
    },
  ],
  B64F689DF0: [
    {
      reference: "Determina n. 27/2025",
      url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/144/copia_attoesecutivo_n_682_prop_2025_1183_3.pdf",
      cigPage: 1,
      steps: [
        {
          kind: "checks",
          date: "2025-05-06",
          page: 2,
          label: "La determina attesta l’acquisizione del DURC regolare",
          dateLabel: "Data della determina",
        },
        {
          kind: "award",
          date: "2025-05-06",
          page: 3,
          label:
            "Affidamento diretto sul MePA per l’adesione all’Archivio nazionale dello stato civile (ANSC)",
          dateLabel: "Determina di affidamento",
        },
      ],
    },
  ],
  B5E1FED7EA: [
    {
      reference: "Determina n. 130/2025",
      url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr-mensa/d-d-rs-n-130-del-28-03-2025-aggiudicazione.pdf",
      cigPage: 4,
      steps: [
        {
          kind: "selection",
          date: "2025-03-20",
          page: 4,
          label:
            "La commissione valuta due offerte per la mensa Ardito – Don Bosco",
          dateLabel: "Verbale di gara n. 1",
        },
        {
          kind: "checks",
          date: "2025-03-28",
          page: 5,
          label:
            "La determina riporta le verifiche nel fascicolo dell’operatore e l’acquisizione dei DURC",
          dateLabel: "Data della determina",
        },
      ],
    },
    {
      reference: "Determina n. 297/2025",
      url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr-mensa/dd-n-297-del-25-07-2025-liquidazione-anticipo-oe.pdf",
      cigPage: 1,
      steps: [
        {
          kind: "other",
          date: "2025-06-13",
          page: 4,
          label: "Il Comune riceve la richiesta di anticipazione sui lavori",
          dateLabel: "Protocollo in entrata",
        },
        {
          kind: "liquidation",
          date: "2025-07-25",
          page: 4,
          label:
            "Disposta la liquidazione dell’anticipo sui lavori e del saldo della progettazione esecutiva",
        },
      ],
    },
  ],
  B63A87D3EA: [
    {
      reference: "Determina n. 90/2025",
      url: "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/realizzazione-asilo-nido-nike/copia_attoesecutivo_n_1137_prop_2025_2053_1.pdf",
      cigPage: 5,
      steps: [
        {
          kind: "start",
          date: "2025-06-25",
          page: 3,
          label:
            "La direzione lavori conferma che i lavori del nido Nike sono iniziati",
          dateLabel: "Dichiarazione della direzione lavori",
          note: "Il 25 giugno è la data della dichiarazione. L’atto non precisa il giorno di effettivo inizio dei lavori.",
        },
        {
          kind: "other",
          date: "2025-06-26",
          page: 3,
          label:
            "Il Comune riceve la richiesta di anticipazione del 20% dell’importo contrattuale",
          dateLabel: "Protocollo in entrata",
        },
      ],
    },
  ],
  B4A8CE6CE1: [
    {
      reference: "Determina n. 47/2026",
      url: "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-nike/efficacia-aggiudicazione-dei-servizi-di-ingegneria-ed-architettura-atto-n-47-del-10-04-2026.pdf",
      cigPage: 5,
      steps: [
        {
          kind: "checks",
          date: "2026-04-09",
          page: 4,
          label:
            "Conclusa la verifica dei requisiti del gruppo incaricato della progettazione del nido Nike",
          dateLabel: "Verbale di verifica",
        },
      ],
    },
  ],
};

export function priorActs(cig: string): JourneyEvent[] {
  const key = cig.trim().toUpperCase();
  if (!/^[A-Z0-9]{10}$/.test(key)) return [];
  return (reviewed[key] ?? [])
    .flatMap(({ reference, url, cigPage, steps }) =>
      steps.map(({ kind, page, ...step }) => ({
        ...step,
        kinds: [kind],
        source: `Comune · ${reference} · pag. ${page}${page === cigPage ? "" : ` · CIG a pag. ${cigPage}`}`,
        url: `${url}#page=${page}`,
      })),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}
