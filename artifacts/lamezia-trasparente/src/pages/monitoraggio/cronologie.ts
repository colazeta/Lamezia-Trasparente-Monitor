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
const convocazione =
  "/data/public/albo/documents/2026/7009d226e0f6bb93193bedafed2cb9f3def611a1176e56ac8e2c4f70103c88c2.pdf";
const contratti =
  "https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/334c87f694c01ac564e6fd4466300057aeb6d295/data/public/contracts/anac-";
const schede = contratti + "bdncp/latest.json#L";
const esiti = contratti + "awards/latest.json#L";
const comune = contratti + "authority/latest.json#L";
const percorsi: Percorso[] = [
  {
    id: "cup:C86F25000170004",
    titolo: "Demolizioni per Nike ed Estia · CUP C86F25000170004",
    contesto: "Area comune dei nidi · CIG B9D855CBB2",
    ambito: "Nidi",
    domanda: "Quale capitolo finanzia il primo stato di avanzamento?",
    fatto:
      "L’impegno 1280/1 è sul capitolo 3233. La determina 8 indica 3233/1 a pagina 2 ma 33233/1 al punto 5. Il secondo stato torna a 3233/1.",
    esito: "da_verificare",
    metodo:
      "L’impegno di 155.081,92 euro compare due volte nel prospetto e si conta una volta. Le liquidazioni 144 e 565 sullo stesso impegno ammontano a 61.366,62 + 81.304,66 = 142.671,28 euro.",
    limite:
      "Un refuso è plausibile. La differenza di 12.410,64 euro rispetto all’impegno non determina il saldo dovuto. Le liquidazioni non attestano pagamenti.",
    prossimo:
      "Confrontare la registrazione contabile della liquidazione 144 con il punto 5 e cercare una rettifica.",
    passi: [
      [
        "2025-12-31",
        "Determina 205 · capitolo 3233/1, p. 4",
        "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/realizzazione-asilo-nido-nike/intervento-di-demolizione-di-corpi-di-fabbrica-ed-opere-murarie-in-area-di-pertinenza-atto-n-205-del-31-12-2025.pdf#page=4",
      ],
      [
        "2025-12-31",
        "Prospetto impegni · n. 1280/1, pp. 6–7",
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
      "La verifica riguarda la sequenza delle date. L’avviso sul servizio di settembre cita tre sedi, senza identificare Nike. L’ultimazione dei lavori non certifica l’apertura del nido.",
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
      [
        "2026-09-11",
        "Comune · sedi indicate per l’avvio del servizio del 15 settembre",
        "https://www.comune.lamezia-terme.cz.it/it/news/115171/avvio-del-servizio-di-asilo-nido-comunale",
      ],
      [
        "2026-12-04",
        "Comune · avviso ai creditori per l’edificio Nike",
        "https://comune.lamezia-terme.cz.it/it/news/avviso-ai-creditori-intervento-di-realizzazione-asilo-nido-nike-pnrr-m4c1i1-1",
      ],
    ],
  },
  {
    id: "servizio:acqua-bosco-amatello-san-bruno",
    titolo: "Acqua · Bosco Amatello e viale San Bruno",
    ambito: "Acqua",
    domanda: "Gli avvisi riguardano lo stesso guasto?",
    fatto:
      "A maggio Sorical localizza una perdita sulla rete di distribuzione a Bosco Amatello. A novembre indica la condotta principale che serve la zona. A dicembre segnala un calo di pressione da verificare.",
    esito: "non_osservabile",
    metodo:
      "Avvisi del gestore che citano l’area. La data indica la pubblicazione, non la durata del disservizio.",
    limite:
      "Gli orari di ripristino di maggio e novembre erano previsioni. Non è documentata una causa comune ai tre episodi.",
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
      "La convocazione per il 30 dicembre include due interrogazioni su Rotoli. Il punto 14 richiama la mozione approvata il 19 maggio e ne chiede lo stato di attuazione.",
    esito: "non_osservabile",
    metodo:
      "Confronto tra cronaca locale e punti 12 e 14 della convocazione del 23 dicembre, protocolli 90707 e 91174. Le due interrogazioni restano distinte.",
    limite:
      "L’inserimento all’ordine del giorno non attesta la discussione, la risposta o l’accensione degli impianti.",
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
      ["2026-12-23", "Consiglio del 30 dicembre · convocazione, p. 1", convocazione + "#page=1"],
      [
        "2026-12-23",
        "Rotoli · interrogazioni del 20 e del 23 novembre, punti 12 e 14, p. 2",
        convocazione + "#page=2",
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
    metodo:
      "A pagina 3 il lotto di 5.755 m² e i 990 m² lungo la SS18 ricompongono i 6.745 m² totali. La capacità edificatoria residua da registrare è una misura distinta, 2.360,75 − 1.220 = 1.140,75 m².",
    limite:
      "A pagina 4 restano da integrare frazionamento e planimetria. Non è documentata la stipula.",
    prossimo:
      "Cercare convenzione sottoscritta, atto di cessione e annotazione nel Registro dei diritti edificatori per la pratica CalabriaSUE 6.821.",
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
    domanda: "Come si ricava l’imponibile dei buoni pasto e quale ordine è stato eseguito?",
    fatto:
      "A pagina 2, 56 buoni a 6,125 euro netti danno 343,00 euro. L’atto e l’aggiudicazione riportano 300,16 euro, con uno scarto di 42,84 euro. ANAC indica sia l’aggiudicazione sia la cancellazione del CIG.",
    esito: "da_verificare",
    metodo:
      "Il totale indicato equivale a 5,36 euro per buono. Con 12,01 euro di IVA l’impegno di 312,17 euro torna. Il valore nominale di 7 euro è distinto dal prezzo netto.",
    limite:
      "La spesa è presunta. L’ordine a consuntivo dipende dai buoni maturati. Mancano il calcolo del prezzo effettivo e la sequenza degli stati del CIG.",
    prossimo:
      "Confrontare ordine Consip 9170844, prospetto dei buoni maturati e liquidazione sull’impegno 654. Cercare rettifiche o un nuovo CIG.",
    passi: [
      ["2026-08-13", "ANAC · importo di aggiudicazione di 300,16 euro", esiti + "2932-L2941"],
      ["2026-08-17", "Determina 84 · codice della procedura, p. 1", determina84 + "#page=1"],
      [
        "2026-08-17",
        "Quantità, prezzo unitario e ordine a consuntivo · p. 2",
        determina84 + "#page=2",
      ],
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
      ["2026-12-12", "Estratto ANAC del progetto · cerca BCB680D8DC", schede + "6229-L6249"],
    ],
  },
  {
    id: "servizio:strade-bella-via-lazio",
    titolo: "Viabilità · via Lazio, quartiere Bella",
    ambito: "Strade",
    domanda: "Che seguito ha avuto la segnalazione su via Lazio?",
    fatto:
      "Il punto 13 della convocazione richiama la diffida del 3 settembre e una richiesta di riscontro del 20 novembre.",
    esito: "non_osservabile",
    metodo:
      "Lettura dei protocolli richiamati nel punto 13. Via degli Enotri e via Guido Dorso, ai punti 10 e 15, sono richieste separate.",
    limite:
      "Il mancato riscontro è riferito nell’interrogazione. La convocazione non documenta tutte le comunicazioni del Comune o i lavori svolti.",
    prossimo:
      "Cercare la risposta al protocollo 90711, il verbale e l’eventuale ordine di manutenzione con indicazione della via.",
    passi: [
      ["2026-09-03", "Diffida 68150 · richiamata al punto 13, p. 2", convocazione + "#page=2"],
      ["2026-11-20", "Interrogazione 90711 · punto 13, p. 2", convocazione + "#page=2"],
      [
        "2026-12-23",
        "Convocazione del Consiglio per il 30 dicembre · p. 1",
        convocazione + "#page=1",
      ],
    ],
  },
  {
    id: "cig:B705577AC9",
    titolo: "Manutenzione stradale 2025–2026 · CIG B705577AC9",
    contesto: "Comune di Lamezia Terme · procedura ristretta · RDO 5391887",
    ambito: "Strade",
    domanda: "A quale fase si riferisce la scadenza dell’11 giugno?",
    fatto:
      "La scheda ANAC riporta un invito del 23 giugno, 12 giorni dopo la scadenza. Il 26 agosto risultano quattro offerte ammesse e un’aggiudicazione di 256.242 euro.",
    esito: "da_verificare",
    metodo:
      "Stesso CIG nei dati della stazione appaltante, nella scheda di gara e nelle aggiudicazioni. Confronto tra le date riportate nei campi scadenza e invito.",
    limite:
      "Nella procedura ristretta la scadenza potrebbe riguardare le candidature e l’invito la successiva offerta. Le date da sole non provano un ritardo.",
    prossimo: "Confrontare avviso, lettera d’invito e termine per le offerte della RDO 5391887.",
    passi: [
      ["2025-05-26", "ANAC · oggetto e stazione appaltante", comune + "2419-L2438"],
      ["2025-06-11", "Scheda di gara · termine riportato", schede + "3483-L3502"],
      ["2025-06-23", "Scheda di gara · invito", schede + "3483-L3502"],
      ["2025-08-26", "ANAC · aggiudicazione e offerte", esiti + "1720-L1730"],
    ],
  },
  {
    id: "cig:BB5E51AE6B",
    titolo: "Energia negli edifici · convenzione Consip SIE 4",
    contesto: "Comune di Lamezia Terme · lotto 15 · convenzione 6478551D66",
    ambito: "Servizi pubblici",
    domanda: "Il secondo ordine ha sostituito quello di aprile?",
    fatto:
      "Per l’ordine 9057249 la scheda riporta sia l’aggiudicazione sia la cancellazione. Dopo 29 giorni compare l’ordine 9091144 sulla stessa convenzione, per 3 euro in meno.",
    esito: "da_verificare",
    metodo:
      "Stesso Comune, convenzione e codice del servizio 71314200-4. Due CIG distinti, BB5E51AE6B e BBC3298D5D. Importi di aggiudicazione rispettivamente di 2.880.546,96 e 2.880.543,96 euro.",
    limite:
      "Una sostituzione è plausibile. Mancano il collegamento esplicito tra gli ordini e la data di cancellazione. Non si sommano gli importi né si desumono pagamenti.",
    prossimo:
      "Cercare revoca dell’ordine 9057249, adesione successiva e verbale di avvio con il CIG effettivamente utilizzato.",
    passi: [
      ["2026-04-22", "Comune · ordine Consip 9057249", comune + "4377-L4396"],
      ["2026-04-22", "Aggiudicazione BB5E51AE6B", esiti + "2692-L2701"],
      ["2026-05-21", "Comune · ordine Consip 9091144", comune + "4465-L4484"],
      ["2026-05-21", "Aggiudicazione BBC3298D5D", esiti + "2728-L2737"],
      [
        "2026-12-12",
        "Estrazione ANAC · primo ordine e indicazione di cancellazione",
        schede + "5683-L5702",
      ],
      [
        "2026-12-12",
        "Estrazione ANAC · secondo ordine sulla stessa convenzione",
        schede + "5772-L5792",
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
