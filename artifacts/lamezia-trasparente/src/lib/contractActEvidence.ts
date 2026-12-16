import manifest from "../../../../data/public/albo/documents-manifest.json";

type ActKind =
  | "programme" | "design" | "decision" | "checks" | "executionChecks" | "award"
  | "signature" | "urgent" | "start" | "delivery" | "progress" | "subcontract" | "change"
  | "suspension" | "resumption" | "completion" | "inspection" | "regularExecution"
  | "commitment" | "liquidation" | "payment" | "extension";

type ActEvent = {
  kind: ActKind;
  headline: string;
  also?: "urgent" | "liquidation";
  date: string;
  label: string;
  url: string;
  page: number;
  reference: string;
};

// Build-time projection. A current exclusion always wins. The site also
// enforces its PDF allow-list and content hash independently when serving.
export function contractActPdf(publicationNumber: string): string | undefined {
  const rows = manifest.documents.filter(x => x.publication_number === publicationNumber);
  const decisions = manifest.decisions.filter(x => x.publication_number === publicationNumber);
  if (rows.length !== 1 || decisions.length !== 1) return;
  const document = rows[0]!;
  const decision = decisions[0]!;
  if (!/^[a-f0-9]{64}$/.test(document.sha256)) return;
  const path = `data/public/albo/documents/${publicationNumber.slice(0, 4)}/${document.sha256}.pdf`;
  if (document.id !== decision.id || ![document, decision].every(row =>
    row.sha256 === document.sha256 && row.storage_path === path &&
    row.public_visibility === "publishable" && row.privacy_risk === "low" &&
    row.preservation_status === "archived" && row.content_type === "application/pdf" &&
    row.reason === "eligible_low_risk_publishable_pdf"
  )) return;
  return `/${path}`;
}

type ActIdentity = { date: string; page: number; cup?: string };

type ReviewedSource = {
  publication: string;
  digest: string;
  facts: [kind: ActKind, date: string, page: number, label: string, also?: "urgent" | "liquidation"][];
};

type Review = ReviewedSource & {
  headline: string;
  // Opt in only when the PDF identifies one unambiguous contract for the act.
  identity?: ActIdentity;
  supporting?: ReviewedSource[];
};

// All three lots have a shared procurement history and distinct determinations,
// CIGs, page references and amounts. The dates come from the cited acts.
function nurseryLot(lot: {
  title: string; publication: string; digest: string; amount: string;
  history: number; service: number; codes: number; liquidation: number;
}): Review {
  return {
    headline: `Gestione dei nidi comunali · ${lot.title}`,
    publication: lot.publication,
    digest: lot.digest,
    identity: { date: "2026-08-17", page: lot.codes, cup: "C81H21000440005" },
    facts: [
      ["decision", "2021-09-29", lot.history, "Indetta la procedura aperta per la gestione dei tre nidi comunali"],
      ["decision", "2022-03-22", lot.history, "La determina n. 60 modifica il capitolato e gli atti di gara"],
      ["award", "2022-09-22", lot.history, "La centrale di committenza trasmette il fascicolo con l’aggiudicazione definitiva dei tre lotti"],
      ["delivery", "2022-09-22", lot.history, "Consegna del servizio in attesa della stipula"],
      ["signature", "2023-12-21", lot.history, "Sottoscritto il contratto di gestione, repertorio n. 3649"],
      ["extension", "2026-02-24", lot.service, "La determina n. 49 dispone la proroga tecnica da marzo 2026 alla fine dell’anno scolastico"],
      ["executionChecks", "2026-08-17", lot.service, "Il direttore dell’esecuzione verifica il servizio svolto da marzo a giugno 2026"],
      ["liquidation", "2026-08-17", lot.liquidation, `Disposta la liquidazione di ${lot.amount} € IVA inclusa per il periodo marzo–giugno 2026`],
    ],
  };
}

// Selected factual references read in the archived municipal determinations.
// The page is the page of that determination, not of any earlier act it cites.
// Dates identify the named milestone, or the citing act when explicitly labelled.
// Do not match by project title, CUP alone, or the CIG of a framework agreement.
const reviewed: Record<string, Review> = {
  "9149428AD4": nurseryLot({
    title: "Lotto 1, via Conforti", amount: "102.581,49",
    publication: "2026/2740",
    digest: "bae98514d1edb48267c179f3e443c354c0d29b48f6e88f88ad8e860733482dd1",
    history: 1, service: 2, codes: 3, liquidation: 5,
  }),
  "9149468BD6": nurseryLot({
    title: "Lotto 2, via Spartivento", amount: "87.915,89",
    publication: "2026/2742",
    digest: "8e2a5b0a1fce079e952602086dcdf0c92aa0b77728ffecced43b38ef3e335190",
    history: 2, service: 2, codes: 4, liquidation: 6,
  }),
  "9149490DFD": nurseryLot({
    title: "Lotto 3, via Giovanni XXIII", amount: "70.774,29",
    publication: "2026/2741",
    digest: "cb7b693973629d75de257690d2522c9835a365f4ab5d7542588b013e4b28e731",
    history: 1, service: 1, codes: 3, liquidation: 5,
  }),
  B2DFC427E8: {
    headline: "Servizi postali comunali",
    publication: "2026/2782",
    digest: "7fadb8bb36071cf03405fde469d1b61892af4383b28968dfe9034c37caa43d18",
    identity: { date: "2026-08-21", page: 1 },
    facts: [
      ["award", "2024-09-20", 1, "Affidamento diretto dei servizi postali per 36 mesi e 29.310,52 € IVA inclusa"],
      ["signature", "2024-09-29", 1, "Atto di stipula n. 4574954"],
      ["start", "2024-10-01", 1, "Verbale di avvio del servizio postale"],
      ["executionChecks", "2026-08-21", 1, "La determina attesta la regolarità del servizio per luglio 2026"],
      ["liquidation", "2026-08-21", 2, "Disposta la liquidazione della fattura di luglio per 553,14 € IVA inclusa"],
    ],
  },
  "8043231C2F": {
    headline: "Scuola dell’infanzia di Bella · Adeguamento sismico",
    publication: "2026/2770",
    digest: "d672de0b199c130c4c60a31c5197661a3c1e0f086812d58c913edcda600c9599",
    identity: { date: "2026-08-27", page: 4, cup: "C88E18000170005" },
    facts: [
      ["design", "2018-05-31", 1, "La Commissione straordinaria approva il progetto definitivo"],
      ["design", "2018-12-27", 1, "Approvato il progetto esecutivo"],
      ["programme", "2019-03-06", 1, "Rimodulato il quadro economico dell’intervento a 642.048,32 €"],
      ["decision", "2019-06-28", 2, "Approvato lo schema di bando per la procedura aperta telematica"],
      ["award", "2021-01-26", 2, "Aggiudicati i lavori per 500.795,81 € oltre IVA"],
      ["checks", "2021-03-12", 2, "Verificati i requisiti dell’aggiudicatario e dell’esecutrice. Dichiarata efficace l’aggiudicazione"],
      ["signature", "2021-06-30", 3, "Stipula del contratto, repertorio n. 2349"],
      ["delivery", "2021-09-09", 3, "Consegna dei lavori di adeguamento sismico"],
      ["liquidation", "2021-10-18", 2, "Liquidazione dell’anticipazione del 20% per 110.175,08 € IVA inclusa"],
      ["change", "2022-07-29", 2, "La determina n. 79 approva una variante con modifica dell’importo contrattuale"],
      ["completion", "2025-01-19", 3, "Certificato di ultimazione dei lavori"],
      ["inspection", "2026-08-26", 4, "Rilasciato il certificato di collaudo tecnico-amministrativo"],
      ["executionChecks", "2026-08-27", 4, "La determina richiama i DURC regolari del consorzio e dell’impresa esecutrice"],
      ["inspection", "2026-08-27", 5, "Approvati il collaudo e lo stato finale di 542.628,40 € netti, inclusi gli oneri di sicurezza"],
    ],
  },
  B4A8CE6CE1: {
    headline: "Asilo nido Nike · Progettazione, direzione lavori e sicurezza",
    publication: "2026/2735",
    digest: "f86a73c444876cb21479002b5b16684ef2bb06a956974d7ffae2d7195c9382f9",
    facts: [
      ["award", "2024-12-09", 3, "La determina n. 185 aggiudica i servizi tecnici del nido Nike"],
      ["urgent", "2024-12-12", 4, "Il verbale dispone l’esecuzione in via d’urgenza dei servizi tecnici"],
      ["design", "2025-03-24", 4, "Approvato il progetto esecutivo redatto dal raggruppamento incaricato"],
      ["award", "2026-04-10", 4, "La determina n. 47 dichiara efficace l’aggiudicazione dei servizi tecnici"],
      ["signature", "2026-04-23", 4, "Stipulato con scrittura privata il contratto per i servizi tecnici"],
      ["liquidation", "2026-05-25", 4, "Liquidati i compensi per progettazione e coordinamento della sicurezza in fase di progettazione"],
      ["executionChecks", "2026-08-20", 6, "La determina sull’acconto per la direzione lavori richiama i certificati di regolarità contributiva"],
    ],
  },
  B63A87D3EA: {
    headline: "Lavori per il nuovo asilo nido Nike",
    publication: "2026/2730",
    digest: "8afc9d6ebf2babc6a9f34112c015ecc56f31ec6f03badb480e9e17e37bcbd335",
    facts: [
      ["programme", "2024-06-10", 1, "La Giunta approva le schede e il documento di indirizzo alla progettazione del nido Nike"],
      ["design", "2025-03-14", 1, "La Giunta approva il progetto di fattibilità tecnico-economica"],
      ["design", "2025-03-24", 2, "Approvati il progetto esecutivo e il quadro economico del nido"],
      ["decision", "2025-06-11", 2, "Il Comune approva l’ordine di attivazione dei lavori nell’accordo quadro"],
      ["award", "2025-06-11", 2, "Affidati i lavori del nido per 790.570,99 € inclusi gli oneri di sicurezza, oltre IVA"],
      ["delivery", "2025-06-17", 3, "Consegna dei lavori in via d’urgenza, prima della stipula", "urgent"],
      ["liquidation", "2025-07-03", 3, "La determina di settore n. 90 dispone la liquidazione dell’anticipazione del 20%"],
      ["signature", "2026-02-06", 2, "Stipula del contratto specifico per i lavori del nido"],
      ["executionChecks", "2026-05-30", 3, "DURC dell’appaltatore con esito regolare, richiamato per il terzo SAL"],
      ["progress", "2026-08-17", 3, "Emesso il certificato relativo al terzo SAL per 168.559,60 € IVA inclusa"],
    ],
  },
  A0187A63A4: {
    headline: "Più servizi al territorio · Riqualificazione di spazi urbani e percorsi storico-culturali",
    publication: "2026/2849",
    digest: "822da6fbc8a64277ca900127733da2cea352cf8cbb976b253f502254cb6c0063",
    facts: [
      ["programme", "2023-12-01", 3, "La determina di settore n. 175 approva il quadro economico aggiornato dell’intervento"],
      ["award", "2023-12-01", 4, "La determina di settore n. 175 affida i lavori in appalto integrato"],
      ["signature", "2025-04-24", 5, "Stipula del contratto specifico per «Più servizi al territorio»"],
      ["design", "2025-10-08", 4, "La Giunta approva il progetto esecutivo dell’intervento"],
      ["liquidation", "2025-12-16", 5, "Disposta la liquidazione dell’anticipazione per i sotto-interventi avviati"],
      ["subcontract", "2026-04-30", 7, "Autorizzato il subappalto dei lavori con determina n. 67"],
      ["executionChecks", "2026-05-25", 7, "DURC del subappaltatore richiamato nella determina di liquidazione"],
      ["change", "2026-08-04", 5, "Approvati gli elaborati della perizia di variante"],
      ["progress", "2026-08-19", 6, "Emessi i certificati per il secondo SAL di Parco Gancia e Piazza Garibaldi e il primo SAL di percorsi e aree verdi"],
    ],
    supporting: [{
      publication: "2026/2731",
      digest: "a2f5603b696f49f7759153582c4728633acac968c437fdf5a3c1a5b6e5ab3c07",
      facts: [
        ["liquidation", "2026-07-07", 5, "Liquidati i compensi per progettazione esecutiva e sicurezza, esclusa la quota dell’appaltatore"],
      ],
    }],
  },
  B43A3A975A: {
    headline: "Calabria Food & Tourism Academy · Lavori del primo lotto",
    publication: "2026/2747",
    digest: "018215911390d3e501dd7c1842db875e91c91241895cb15fb66cad4a9822f197",
    facts: [
      ["programme", "2021-10-14", 1, "Approvata la proposta per la Calabria Food & Tourism Academy con deliberazione n. 248"],
      ["design", "2024-09-05", 2, "Approvato il progetto esecutivo"],
      ["decision", "2024-11-07", 2, "Indetta la procedura aperta per il lotto 1"],
      ["award", "2025-01-07", 3, "La stazione unica appaltante dispone l’aggiudicazione efficace"],
      ["delivery", "2025-01-09", 3, "Verbale di consegna dei lavori"],
      ["signature", "2025-02-28", 3, "Sottoscritto il contratto di appalto"],
      ["progress", "2025-04-03", 3, "Approvazione e liquidazione del primo SAL", "liquidation"],
      ["progress", "2025-06-18", 3, "Approvazione e liquidazione del secondo SAL", "liquidation"],
      ["progress", "2025-08-11", 4, "Approvazione e liquidazione del terzo SAL", "liquidation"],
      ["change", "2025-10-06", 4, "La Giunta approva la variante. Il quadro economico dell’intervento resta di 1.459.000 €"],
      ["commitment", "2025-10-23", 4, "La determina n. 392 impegna somme aggiuntive per 204.100,15 € IVA inclusa. L’impegno non attesta un pagamento."],
      ["progress", "2025-11-11", 4, "Approvazione e liquidazione del quarto SAL", "liquidation"],
      ["completion", "2026-02-03", 5, "Ultimazione dei lavori indicata nel certificato protocollato il 13 febbraio"],
      ["progress", "2026-02-24", 4, "Approvazione e liquidazione del quinto e ultimo SAL", "liquidation"],
      ["regularExecution", "2026-03-16", 5, "Approvati la relazione sul conto finale e il certificato di regolare esecuzione"],
      ["executionChecks", "2026-08-20", 5, "La determina sullo svincolo delle ritenute richiama il DURC regolare"],
    ],
  },
  "9705430633": {
    headline: "Stadio G. Renda · Progettazione e lavori per tribune e impianti",
    publication: "2026/2726",
    digest: "ede98be0620845ed117228d306b2486f397b2d478cde7be34624615760641fc5",
    facts: [
      ["design", "2023-03-08", 1, "Approvato il progetto preliminare per tribune e impianti dello stadio Renda"],
      ["signature", "2023-11-09", 2, "Sottoscritto il contratto per progettazione e lavori"],
      ["delivery", "2024-08-30", 2, "Verbale di consegna dei lavori"],
      ["design", "2024-09-02", 2, "Approvato il progetto esecutivo"],
      ["progress", "2024-12-27", 2, "Approvato il primo SAL"],
      ["progress", "2025-05-19", 3, "Approvato il secondo SAL"],
      ["progress", "2025-12-11", 3, "Approvato il terzo SAL"],
      ["change", "2026-01-07", 4, "La Giunta approva la perizia suppletiva e di variante per 401.933,25 €"],
      ["commitment", "2026-03-06", 4, "La determina n. 90 dispone un impegno di 387.814,36 € per la variante. La somma impegnata è distinta dall’importo della perizia."],
      ["progress", "2026-03-11", 3, "Approvato il quarto SAL"],
      ["progress", "2026-03-31", 3, "Approvato il quinto e ultimo SAL"],
      ["completion", "2026-03-31", 4, "Il Comune prende atto del certificato di ultimazione dei lavori"],
      ["inspection", "2026-06-03", 5, "Approvato il certificato di collaudo statico delle strutture"],
    ],
    supporting: [{
      publication: "2026/2765",
      digest: "5609968da473ba3dc8bd6893278ff37e476bf8fe86557c6e92e88cdc73311465",
      facts: [
        ["inspection", "2026-08-26", 6, "Approvato il certificato di collaudo tecnico-amministrativo dei lavori allo stadio Renda"],
      ],
    }],
  },
  "80442759B9": {
    headline: "Scuola media di Sant’Eufemia · Adeguamento sismico ed efficientamento energetico del plesso A",
    publication: "2026/2736",
    digest: "1e23cabcc269bc29a7d85692de54f0623f38653295a0e5630286e077e54a8eb9",
    facts: [
      ["award", "2021-05-26", 1, "Dichiarata l’efficacia dell’aggiudicazione dei lavori alla scuola di Sant’Eufemia"],
      ["signature", "2021-10-04", 1, "Stipula del contratto di appalto"],
      ["delivery", "2024-09-16", 1, "Verbale di consegna dei lavori"],
      ["liquidation", "2024-10-31", 2, "Liquidazione dell’anticipazione del 20%"],
      ["executionChecks", "2026-07-06", 3, "DURC dell’impresa mandataria con esito regolare, richiamato per il terzo SAL"],
    ],
  },
  // These determinations cite other contracts. Only the relevant milestones
  // are linked to each CIG. The act as a whole is never reassigned.
  B315DC888E: {
    headline: "Stadio G. Renda · Direzione lavori e coordinamento della sicurezza",
    publication: "2026/2765",
    digest: "5609968da473ba3dc8bd6893278ff37e476bf8fe86557c6e92e88cdc73311465",
    facts: [
      ["award", "2024-10-15", 2, "La determina n. 283 affida i servizi di direzione lavori e coordinamento della sicurezza"],
      ["liquidation", "2024-12-27", 3, "Liquidazione del primo acconto per la direzione lavori"],
      ["liquidation", "2025-05-27", 3, "Liquidazione del secondo acconto per la direzione lavori"],
      ["liquidation", "2025-12-11", 4, "Liquidazione del terzo acconto per la direzione lavori"],
      ["liquidation", "2026-03-12", 4, "Liquidazione del quarto acconto per la direzione lavori"],
      ["liquidation", "2026-03-31", 4, "Liquidazione del saldo per la direzione lavori"],
    ],
  },
  BC89409ED8: {
    headline: "Capizzaglie · Realizzazione dell’area di sosta per camper",
    publication: "2026/2848",
    digest: "a93d91e754ea8192752c2e0abaea2a0cccaeebfa3e08507a7c2b4fbcfa43cdab",
    facts: [
      ["decision", "2026-06-03", 2, "La decisione a contrarre n. 208 avvia la procedura negoziata per i lavori"],
      ["award", "2026-07-31", 3, "La determina n. 317 aggiudica i lavori per 162.969,62 € oltre oneri di sicurezza e IVA"],
    ],
  },
  B5E1FED7EA: {
    headline: "Mensa dell’Istituto comprensivo Ardito Don Bosco · Progettazione e lavori",
    publication: "2026/2725",
    digest: "0e9bda925b7ba95ad4eb5fcbd97df50bd7d6c5d5c32e4d78cec03c36015cce93",
    facts: [
      ["design", "2025-02-11", 2, "Approvato il progetto di fattibilità per la nuova mensa"],
      ["decision", "2025-03-03", 2, "La determina n. 295 approva gli atti di gara"],
      ["award", "2025-03-28", 2, "Aggiudicato l’appalto per la mensa scolastica"],
      ["signature", "2025-05-20", 2, "Sottoscritto il contratto di appalto"],
      ["design", "2025-05-28", 2, "Approvato il progetto esecutivo della mensa"],
      ["delivery", "2025-05-30", 2, "Verbale di consegna dei lavori per la mensa"],
      ["change", "2026-03-03", 3, "La Giunta approva la perizia suppletiva e di variante"],
      ["commitment", "2026-03-12", 3, "La determina n. 97 impegna somme per la variante dei lavori"],
      ["progress", "2026-03-12", 3, "Approvazione e liquidazione del primo SAL", "liquidation"],
      ["progress", "2026-03-19", 4, "Approvazione e liquidazione del secondo SAL", "liquidation"],
      ["completion", "2026-06-30", 4, "Certificato di ultimazione dei lavori per la mensa"],
    ],
  },
  BC59BBA1AD: {
    headline: "Arredi per la mensa dell’Istituto comprensivo Ardito Don Bosco",
    publication: "2026/2725",
    digest: "0e9bda925b7ba95ad4eb5fcbd97df50bd7d6c5d5c32e4d78cec03c36015cce93",
    // The construction works in pp. 2–4 belong to another CIG.
    facts: [
      ["award", "2026-07-10", 4, "Affidamento diretto degli arredi della mensa per 34.160 € IVA inclusa"],
      ["executionChecks", "2026-08-13", 4, "La determina sugli arredi richiama il DURC regolare del fornitore"],
      ["regularExecution", "2026-08-13", 5, "Approvate le conclusioni del certificato di regolare esecuzione per la fornitura e posa degli arredi"],
    ],
  },
  A01D5289C5: {
    headline: "San Teodoro · Recupero degli immobili per l’accoglienza turistica, lotto 1",
    publication: "2026/2732",
    digest: "76b73980df65098c7c6b8a9b23b46b57e460900817bf17f454aad25a4988e49c",
    facts: [
      ["decision", "2023-11-30", 5, "Approvato l’ordine di attivazione dell’appalto integrato per il primo lotto"],
      ["award", "2023-11-30", 5, "Affidati i lavori e la progettazione per 3.804.828,06 € complessivi"],
      ["delivery", "2023-12-14", 6, "Consegna in via d’urgenza dei soli servizi di progettazione e supporto", "urgent"],
      ["design", "2025-12-23", 6, "La Giunta approva il progetto esecutivo per l’accoglienza turistica"],
      ["signature", "2025-12-24", 6, "Stipulato il contratto specifico di appalto integrato"],
      ["delivery", "2026-01-27", 6, "Verbale di consegna dei lavori senza riserve"],
      ["executionChecks", "2026-08-19", 7, "La determina sulla quota delle spese di progettazione richiama il DURC regolare"],
    ],
  },
  B9C8AB7512: {
    headline: "San Teodoro · Verifica e assistenza archeologica per la viabilità, lotto 5",
    publication: "2026/2729",
    digest: "d6b088defa2f9ff8eb3e7d4329cd3876fc4d4b9926dd8d2c9cfbbfbb21a431e7",
    facts: [
      ["award", "2025-12-30", 3, "Affidati i servizi di verifica archeologica e assistenza agli scavi per il quinto lotto"],
      ["signature", "2026-05-12", 3, "Stipulato il contratto dei servizi archeologici"],
      ["regularExecution", "2026-07-06", 4, "Redatto il certificato di regolare esecuzione per la sola verifica preventiva dell’interesse archeologico"],
      ["progress", "2026-07-06", 4, "Redatto lo stato di avanzamento della sorveglianza e assistenza archeologica fino al 15 maggio"],
      ["change", "2026-08-13", 3, "La determina n. 137 approva una modifica dell’importo dei servizi archeologici"],
      ["executionChecks", "2026-08-18", 4, "La determina richiama il DURC regolare dell’operatore"],
    ],
  },
  B9E7D56EB2: {
    headline: "San Teodoro · Verifica archeologica per il primo lotto",
    publication: "2026/2733",
    digest: "e68c2842bd0a0f642e107d82fca4b7a8b392ef9ed68d1a9da2fa3cb4c50ba89e",
    facts: [
      ["signature", "2026-07-07", 5, "Perfezionato su MePA il contratto per il servizio di verifica archeologica"],
      ["regularExecution", "2026-07-14", 5, "Redatto il certificato di regolare esecuzione del solo servizio archeologico"],
      ["executionChecks", "2026-08-19", 5, "La determina di liquidazione attesta la regolarità contributiva tramite DURC"],
    ],
  },
  BBD93EF334: {
    headline: "Luminarie e allestimento tecnico per le feste patronali 2026",
    publication: "2026/2799",
    digest: "d7106c9ca47af7e33409415d50dfb0123624ea128e7673991fd15330ccdefa32",
    facts: [
      ["executionChecks", "2026-08-05", 1, "La determina di liquidazione richiama il DURC regolare"],
      ["regularExecution", "2026-08-05", 2, "La determina di liquidazione richiama il certificato di regolare esecuzione dei servizi"],
    ],
  },
  BCD358274C: {
    headline: "Polizza assicurativa per il Palazzetto dello Sport in località Stretto",
    publication: "2026/2847",
    digest: "84d0ea9d42633daa9fa745d33fde2a99250b8afcecc06ec838a625af96d1fe76",
    facts: [
      ["checks", "2026-09-02", 2, "La determina di affidamento dà atto dell’acquisizione del DURC"],
    ],
  },
  BA558BFAEF: {
    headline: "Registrazione e trascrizione delle sedute del Consiglio comunale",
    publication: "2026/2846",
    digest: "c0ac83de611bd8ebdd9c1ca008bc13d178e12348ea2d7548895ad30d3c25e0bc",
    facts: [
      ["award", "2026-02-13", 1, "Affidato il servizio per sei mesi con un impegno di spesa di 3.000 €"],
      ["change", "2026-06-22", 1, "Aumento di 1.500 € per la durata delle sedute e il maggior numero di pagine da trascrivere"],
      ["executionChecks", "2026-09-02", 2, "Verificati la regolarità della prestazione, il rispetto dei termini e il DURC"],
    ],
  },
  BCBA630FB9: {
    headline: "Città culturale e digitale · Co-progettazione con il Terzo settore",
    publication: "2026/2842",
    digest: "be611fc3d01d1d91616297bb860a29332b808aeecfe5162c6d17fdaea96ad26c",
    facts: [
      ["programme", "2026-05-13", 3, "La Giunta approva le schede aggiornate. Il progetto riserva 650.000 € alla co-progettazione"],
      ["decision", "2026-09-02", 6, "Indetto l’avviso pubblico per individuare un ente del Terzo settore con cui progettare i servizi"],
    ],
  },
  BCBA16AF4C: {
    headline: "Area camper di Capizzaglie · Direzione lavori e sicurezza",
    publication: "2026/2746",
    digest: "7e72675ef147e077273c5c510ba42acd1b57e8b0d908f1cc88af6ad7ddd9ec0c",
    facts: [
      ["checks", "2026-08-20", 6, "La determina richiama il certificato di regolarità contributiva e il fascicolo virtuale dell’operatore"],
    ],
  },
  BCC389A2DD: {
    headline: "Plesso scolastico di via delle Rose · Attestato di prestazione energetica",
    publication: "2026/2762",
    digest: "71a38e9a3bb026b05931a8e6e0a89561c1d92d2ba3b5cdeeac958fa54b8d4ecf",
    facts: [
      ["checks", "2026-08-25", 11, "Acquisito il certificato di regolarità contributiva del professionista incaricato"],
    ],
  },
  BCB680D8DC: {
    headline: "Buoni pasto per il personale delle elezioni amministrative di maggio 2026",
    publication: "2026/2783",
    digest: "f9b4fc7f1ac8968b6de337f2f002fc6eef884da52de3e3420e8a31de0332d5b0",
    facts: [
      ["decision", "2026-08-17", 3, "Il Comune aderisce all’accordo quadro Consip per i buoni pasto"],
      ["checks", "2026-08-17", 3, "Verificata la regolarità contributiva del fornitore tramite DURC"],
    ],
  },
  B24820344C: {
    headline: "Centrale telefonica comunale · Servizi VoIP",
    publication: "2026/2784",
    digest: "a21b69ffcc755b60e02551cb01688e50d5ab340db58e114db2a99b18d1aeaffa",
    facts: [
      ["start", "2024-11-12", 1, "Attivazione del servizio di telefonia per tre anni"],
      ["executionChecks", "2026-08-21", 1, "La determina attesta la regolarità della prestazione e il rispetto dei termini"],
    ],
  },
  B10F05AA17: {
    headline: "Connettività del centro elaborazione dati e delle sedi periferiche",
    publication: "2026/2785",
    digest: "0c9b320273572985286f49b1e105f2e74f83f65fa27e8c4751a2c63e08007216",
    facts: [
      ["executionChecks", "2026-08-21", 1, "Verificate la regolarità della prestazione e la conformità ai requisiti pattuiti"],
    ],
  },
  B94F3C7834: {
    headline: "Energia elettrica per gli immobili comunali in regime di salvaguardia",
    publication: "2026/2798",
    digest: "ff86900ca6aec1bffb6f9db397d2dbafc398fdba474f070dd3bee78e4941b82f",
    facts: [
      ["executionChecks", "2026-08-07", 1, "La determina sulle fatture di maggio attesta la regolarità dei documenti e richiama il DURC"],
    ],
  },
  BA17F7B9CE: {
    headline: "Biblioteca comunale · Fornitura di libri da Giunti al Punto",
    publication: "2026/2797",
    digest: "fce4ffa05c5fd1c050b23281a9c659cd6ed6007f431839f3c232955cbd09f42c",
    facts: [
      ["checks", "2026-01-28", 3, "La determina attesta la regolarità contributiva della libreria tramite DURC"],
    ],
  },
  BA19CCDBF3: {
    headline: "Biblioteca comunale · Fornitura di libri da Mondadori Bookstore",
    publication: "2026/2802",
    digest: "416200bae87134717ef8d5389e3eecce06d8f4a7b774303690ec7c24892f0e54",
    facts: [
      ["checks", "2026-01-28", 4, "La determina attesta la regolarità contributiva della libreria tramite DURC"],
    ],
  },
  BA40458244: {
    headline: "Fornitura di libri dalla libreria UBIK",
    publication: "2026/2761",
    digest: "06ac1612c81a6e2610a20254cb2c078a23396dcd1243dbf330eacb6ddff931aa",
    facts: [
      ["checks", "2026-08-24", 4, "La determina di affidamento documenta la verifica della regolarità contributiva tramite DURC"],
    ],
  },
};

// Multiple CIGs can have supporting evidence in one PDF. A specific fact
// from that publication never identifies the act as a whole.
const byPublication = Object.entries(reviewed).flatMap(([cig, review]) =>
  [review, ...(review.supporting ?? [])].map((source) => ({ cig, source })),
);

// Keep both the identity and the interpretation pinned to the PDF reviewed.
function verifiedPath(entry: ReviewedSource): string | undefined {
  const path = contractActPdf(entry.publication);
  return path?.endsWith(`/${entry.digest}.pdf`) ? path : undefined;
}

export function reviewedActCig(publication: string): (ActIdentity & { cig: string; title: string }) | undefined {
  const matches = byPublication.filter(({ source }) => source.publication === publication);
  if (matches.length !== 1) return;
  const { cig, source } = matches[0]!;
  const entry = reviewed[cig]!;
  if (entry !== source || !entry.identity || !verifiedPath(entry)) return;
  return { cig, title: entry.headline, ...entry.identity };
}

export function contractActEvidence(cig: string): ActEvent[] {
  const review = reviewed[cig.trim().toUpperCase()];
  if (!review) return [];
  return [review, ...(review.supporting ?? [])].flatMap((entry) => {
    const path = verifiedPath(entry);
    if (!path) return [];
    return entry.facts.map(([kind, date, page, label, also]) => ({
      headline: review.headline,
      kind, date, page, label, also,
      reference: `Albo ${entry.publication}`,
      url: `${path}#page=${page}`,
    }));
  });
}
