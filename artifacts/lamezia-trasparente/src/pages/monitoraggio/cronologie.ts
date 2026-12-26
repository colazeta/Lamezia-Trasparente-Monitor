import type { Verifica } from "./fascicoli";

// Letture redazionali con fonti puntuali. Una riga per passaggio, anche se
// l'atto è pubblicato in più sezioni. Le date indicano i fatti descritti.
type Passo = [data: string, titolo: string, url: string];
type Percorso = Omit<Verifica, "codice" | "riferimenti" | "data" | "link"> & {
  id: string;
  titolo: string;
  passi: [Passo, ...Passo[]];
};
const piano =
  "/data/public/albo/documents/2026/b02f6768f54f8a9096b21adc7ce1f434bf69ae455dfce05d7124f0e9568b5908.pdf";
const strada =
  "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/avviso-ad-opponendum_signed.pdf#page=1";
const servizi =
  "/data/public/albo/documents/2026/7e72675ef147e077273c5c510ba42acd1b57e8b0d908f1cc88af6ad7ddd9ec0c.pdf";
const determina84 =
  "/data/public/albo/documents/2026/f9b4fc7f1ac8968b6de337f2f002fc6eef884da52de3e3420e8a31de0332d5b0.pdf";
const percorsi: Percorso[] = [
  {
    id: "cup:C86F25000170004",
    titolo: "Demolizioni per Nike ed Estia · CUP C86F25000170004",
    contesto: "Area comune dei nidi · CIG B9D855CBB2",
    ambito: "Nidi",
    domanda: "Quale capitolo finanzia il primo stato di avanzamento?",
    fatto:
      "La determina 8 indica 3233/1 a pagina 2 e 33233/1 a pagina 3. Il secondo stato riporta 3233/1.",
    esito: "da_verificare",
    metodo:
      "Stesso CUP e CIG. Confronto tra impegno, primo e secondo stato di avanzamento. Le copie contano una volta.",
    limite: "La differenza può essere un refuso. L’atto di liquidazione non prova il pagamento.",
    prossimo:
      "Verificare il capitolo sull’impegno 1280, la liquidazione 144 e le eventuali rettifiche.",
    passi: [
      [
        "2025-12-31",
        "Determina 205 · capitolo 3233/1, p. 4",
        "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-nike/intervento-di-demolizione-di-corpi-di-fabbrica-ed-opere-murarie-in-area-di-pertinenza-atto-n-205-del-31-12-2025.pdf#page=4",
      ],
      [
        "2025-12-31",
        "Prospetto impegni · n. 1280, p. 6",
        "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-nike/intervento-di-demolizione-di-corpi-di-fabbrica-ed-opere-murarie-in-area-di-pertinenza-atto-n-205-del-31-12-2025.pdf#page=6",
      ],
      [
        "2026-01-26",
        "Primo stato · 3233/1, p. 2",
        "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-estia/liquidazione-sal-n-1-dei-lavori-atto-n-8-del-26-01-2026.pdf#page=2",
      ],
      [
        "2026-01-26",
        "Stesso atto · 33233/1, punto 5, p. 3",
        "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-estia/liquidazione-sal-n-1-dei-lavori-atto-n-8-del-26-01-2026.pdf#page=3",
      ],
      [
        "2026-01-26",
        "Liquidazione 144 · impegno 1-1280-1, p. 4",
        "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-estia/liquidazione-sal-n-1-dei-lavori-atto-n-8-del-26-01-2026.pdf#page=4",
      ],
      [
        "2026-02-17",
        "Secondo stato · 3233/1, p. 3",
        "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-estia/liquidazione-sal-n-2-dei-lavori-atto-n-20-del-17-02-2026.pdf#page=3",
      ],
      [
        "2026-02-17",
        "Liquidazione 565 · impegno 1-1280-1, p. 4",
        "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-estia/liquidazione-sal-n-2-dei-lavori-atto-n-20-del-17-02-2026.pdf#page=4",
      ],
    ],
  },
  {
    id: "cup:C86F24000150006",
    titolo: "Nido Nike · CUP C86F24000150006",
    contesto: "Edificio Nike · CIG B63A87D3EA",
    ambito: "Nidi",
    domanda: "Perché la consegna precede la firma del contratto?",
    fatto:
      "Il Comune ha autorizzato l’esecuzione d’urgenza prima della consegna. L’avviso ai creditori conferma le date.",
    esito: "riscontrato",
    metodo:
      "Confronto tra autorizzazione, richiamo del verbale e avviso ai creditori. L’accordo quadro B280C7CFC7 resta distinto.",
    limite:
      "La verifica riguarda la sequenza delle date. L’ultimazione dei lavori non certifica l’apertura del nido.",
    prossimo: "Cercare collaudo, data di apertura e numero di posti effettivamente attivati.",
    passi: [
      [
        "2025-06-11",
        "Autorizzazione all’esecuzione d’urgenza · registro generale 965, punto 11, p. 8",
        "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/realizzazione-asilo-nido-nike/copia_attoesecutivo_n_965_prop_2025_1791_1.pdf#page=8",
      ],
      [
        "2025-06-17",
        "Consegna dei lavori · verbale richiamato nel registro generale 1137, p. 2",
        "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/realizzazione-asilo-nido-nike/copia_attoesecutivo_n_1137_prop_2025_2053_1.pdf#page=2",
      ],
      [
        "2026-02-06",
        "Stipula del contratto specifico · avviso ai creditori, p. 1",
        "https://comune.lamezia-terme.cz.it/s3/3458/allegati/avviso-ai-creditori-asilo-nido-nike_signed.pdf#page=1",
      ],
    ],
  },
  {
    id: "servizio:acqua-bosco-amatello-san-bruno",
    titolo: "Acqua · Bosco Amatello e viale San Bruno",
    ambito: "Acqua",
    domanda: "Gli avvisi riguardano lo stesso guasto?",
    fatto: "Sorical segnala due perdite e un calo di pressione in tre date diverse.",
    esito: "non_osservabile",
    metodo:
      "Avvisi del gestore che citano l’area. La data indica la pubblicazione, non la durata del disservizio.",
    limite: "La ricorrenza della zona non identifica il tratto di rete o la causa.",
    prossimo: "Confrontare tratti interessati, interventi eseguiti e orari di ripristino.",
    passi: [
      [
        "2026-05-19",
        "Sorical · perdita in zona Bosco Amatello",
        "https://www.soricalspa.com/avvisi/lamezia-disservizi-zona-bosco-amatello/",
      ],
      [
        "2026-11-20",
        "Sorical · perdita in viale San Bruno",
        "https://www.soricalspa.com/avvisi/lamezia-terme-disservizi-in-viale-san-bruno/",
      ],
      [
        "2026-12-25",
        "Sorical · calo di pressione e verifiche tecniche",
        "https://www.soricalspa.com/avvisi/lamezia-terme-verifiche-tecniche-in-corso-in-viale-san-bruno-e-in-localita-bosco-amatello/",
      ],
    ],
  },
  {
    id: "servizio:illuminazione-pip-rotoli",
    titolo: "Illuminazione · area PIP di Rotoli",
    ambito: "Illuminazione",
    domanda: "Che seguito ha avuto la richiesta di illuminazione?",
    fatto:
      "La stampa riferisce della mozione 36726/2026, della discussione in Consiglio e di un successivo sollecito.",
    esito: "non_osservabile",
    metodo: "Resoconti giornalistici distinti dagli atti del Comune. Date degli articoli.",
    limite: "I resoconti non documentano da soli voto, affidamento o accensione degli impianti.",
    prossimo: "Verificare verbale, eventuale ordine di intervento e data di attivazione.",
    passi: [
      [
        "2026-05-14",
        "Il Lametino · mozione all’ordine del giorno",
        "https://www.lametino.it/ultime/lamezia-consiglio-comunale-del-19-maggio-18-i-punti-tra-mozioni-e-interrogazioni.html",
      ],
      [
        "2026-05-19",
        "Il Lametino · resoconto della seduta",
        "https://www.lametino.it/ultime/lamezia-dal-consiglio-comunale-via-libera-a-pratiche-urbanistiche-private-e-commissione-pari-opportunita.html",
      ],
      [
        "2026-11-20",
        "Il Lametino · richiesta sui tempi di intervento",
        "https://www.lametino.it/ultime/lamezia-consigliere-branca-contrada-rotoli-ancora-al-buio-servono-risposte-certe.html",
      ],
    ],
  },
  {
    id: "delibera:giunta-2026-216",
    titolo: "Piano attuativo · Giunta 216/2026",
    ambito: "Urbanistica",
    domanda: "Le aree per servizi sono state cedute al Comune?",
    fatto:
      "La Giunta approva il piano e lo schema di convenzione. Per gli standard urbanistici sono previsti 990 m².",
    esito: "non_osservabile",
    metodo: "Lettura della delibera e degli adempimenti richiamati nello schema.",
    limite: "Dallo schema non si ricavano la stipula effettiva o una scadenza certa.",
    prossimo: "Cercare convenzione sottoscritta, frazionamento e atto di cessione.",
    passi: [
      ["2025-01-07", "Protocollo 977 richiamato nella delibera · p. 2", piano + "#page=2"],
      ["2026-08-06", "Pareri tecnico e contabile · p. 6", piano + "#page=6"],
      ["2026-08-24", "Superfici approvate · p. 3", piano + "#page=3"],
      ["2026-08-24", "Schema di convenzione · pp. 4–6", piano + "#page=4"],
    ],
  },
  {
    id: "cup:C81B21003460001",
    titolo: "San Teodoro · viabilità interna, lotto 5 · CUP C81B21003460001",
    contesto: "Lotto 5 · CIG B8F31A5A06",
    ambito: "Strade",
    domanda: "Quale passaggio dei lavori risulta concluso?",
    fatto: "L’avviso ai creditori riporta l’ultimazione dei lavori il 10 agosto 2026.",
    esito: "riscontrato",
    metodo: "Date del contratto e dell’ultimazione riportate dal Comune per il lotto 5.",
    limite: "L’avviso non prova il collaudo, il saldo o l’apertura al pubblico.",
    prossimo: "Cercare il certificato di regolare esecuzione o di collaudo e gli atti sul saldo.",
    passi: [
      ["2026-02-24", "Contratto 7893 · avviso, p. 1", strada],
      ["2026-08-10", "Ultimazione dichiarata · avviso, p. 1", strada],
      [
        "2026-10-22",
        "Comune · pubblicazione dell’avviso ai creditori",
        "https://www.comune.lamezia-terme.cz.it/it/news/2059188",
      ],
    ],
  },
  {
    id: "cup:C84H24000630005",
    titolo: "Direzione lavori e sicurezza · CUP C84H24000630005",
    contesto: "Determina 343 · registro generale 1349 · CIG BCBA16AF4C",
    ambito: "Contratti",
    domanda: "Perché lo stesso atto richiama più capitoli di spesa?",
    fatto:
      "Il cofinanziamento delle opere è distinto dai servizi tecnici. Per questi, l’impegno 648 conferma 25.122,24 euro sul capitolo 4604.",
    esito: "riscontrato",
    metodo:
      "Servizi per 19.800 euro, oneri per 792 e IVA per 4.530,24. Confronto con il visto contabile.",
    limite: "Il visto indica il capitolo base, senza articolo. L’impegno non attesta il pagamento.",
    prossimo:
      "Cercare la liquidazione dei servizi e verificare separatamente il mandato di pagamento.",
    passi: [
      [
        "2026-07-27",
        "Giunta 209 richiamata nella determina · cofinanziamento sui capitoli 3233/1 e 3961/2, p. 2",
        servizi + "#page=2",
      ],
      ["2026-08-20", "Determina 343 · CIG e CUP, p. 1", servizi + "#page=1"],
      ["2026-08-20", "Servizi tecnici · capitolo 4604/0, pp. 6–7", servizi + "#page=6"],
      ["2026-08-21", "Visto · impegno 648, progressivo 1, p. 8", servizi + "#page=8"],
      ["2026-08-21", "Albo · pubblicazione 2026/2746", "/albo/albo-2026-2746"],
    ],
  },
  {
    id: "cig:BCB680D8DC",
    titolo: "Determina 84 · CIG BCB680D8DC",
    contesto: "Registro generale 1354 · Albo 2026/2783",
    ambito: "Contratti",
    domanda: "Qual è la sequenza degli stati di questo affidamento?",
    fatto:
      "Il Comune impegna 312,17 euro. L’estratto ANAC del 12 dicembre riporta insieme l’aggiudicazione e il contrassegno di cancellazione.",
    esito: "da_verificare",
    metodo:
      "Stesso CIG. Imponibile di 300,16 euro nell’atto e nella scheda ANAC. Il documento aggiunge 12,01 euro di IVA.",
    limite:
      "La scheda non ricostruisce la successione degli stati. L’impegno non prova il pagamento.",
    prossimo:
      "Verificare eventuali rettifiche, un CIG sostitutivo e gli atti successivi sull’impegno 654.",
    passi: [
      ["2026-08-17", "Determina 84 · codice della procedura, p. 1", determina84 + "#page=1"],
      ["2026-08-17", "Imponibile e IVA · p. 4", determina84 + "#page=4"],
      [
        "2026-08-25",
        "Registro generale 1354 · impegno 654, progressivo 1, p. 5",
        determina84 + "#page=5",
      ],
      [
        "2026-12-12",
        "Acquisizione della scheda ANAC · verifica lo stato aggiornato",
        "https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=BCB680D8DC",
      ],
      [
        "2026-12-12",
        "Estratto ANAC del progetto · cerca BCB680D8DC",
        "https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/7ec94b3eeebbd83599b1fa4176bb6d706f075890/data/public/contracts/anac-bdncp/latest.json",
      ],
    ],
  },
];
export const cronologie = percorsi.map(({ id, titolo, passi, ...contenuto }) => ({
  id,
  titolo,
  verifica: {
    ...contenuto,
    codice: "cronologie",
    data: passi.at(-1)![0],
    riferimenti: passi.map(([data, titolo, url]) => ({ data, titolo, url })),
    link: "/monitoraggio?verifica=cronologie",
  } satisfies Verifica,
}));
