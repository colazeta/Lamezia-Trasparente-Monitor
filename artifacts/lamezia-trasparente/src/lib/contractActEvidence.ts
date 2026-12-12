import manifest from "../../../../data/public/albo/documents-manifest.json";

type ActKind =
  | "programme" | "design" | "decision" | "checks" | "executionChecks" | "award"
  | "signature" | "start" | "delivery" | "progress" | "subcontract" | "change"
  | "suspension" | "resumption" | "completion" | "inspection" | "regularExecution"
  | "commitment" | "liquidation" | "payment";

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

type Review = {
  headline: string;
  publication: string;
  digest: string;
  facts: [kind: ActKind, date: string, page: number, label: string, also?: "urgent" | "liquidation"][];
};

// Selected factual references read in the archived municipal determinations.
// The page is the page of that determination, not of any earlier act it cites.
// Dates identify the named milestone, or the citing act when explicitly labelled.
// Do not match by project title, CUP alone, or the CIG of a framework agreement.
const reviewed: Record<string, Review> = {
  B63A87D3EA: {
    headline: "Lavori per il nuovo asilo nido Nike",
    publication: "2026/2730",
    digest: "8afc9d6ebf2babc6a9f34112c015ecc56f31ec6f03badb480e9e17e37bcbd335",
    facts: [
      ["programme", "2024-06-10", 1, "La Giunta approva le schede e il documento di indirizzo alla progettazione del nido Nike"],
      ["design", "2025-03-14", 1, "La Giunta approva il progetto di fattibilità tecnico-economica"],
      ["design", "2025-03-24", 2, "Approvati il progetto esecutivo e il quadro economico del nido"],
      ["decision", "2025-06-11", 2, "Il Comune approva l’ordine di attivazione dei lavori nell’accordo quadro"],
      ["delivery", "2025-06-17", 3, "Consegna dei lavori in via d’urgenza, prima della stipula", "urgent"],
      ["liquidation", "2025-07-03", 3, "La determina di settore n. 90 dispone la liquidazione dell’anticipazione del 20%"],
      ["signature", "2026-02-06", 2, "Stipula del contratto specifico per i lavori del nido"],
      ["executionChecks", "2026-05-30", 3, "DURC dell’appaltatore con esito regolare, richiamato per il terzo SAL"],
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
  BC59BBA1AD: {
    headline: "Arredi per la mensa dell’Istituto comprensivo Ardito Don Bosco",
    publication: "2026/2725",
    digest: "0e9bda925b7ba95ad4eb5fcbd97df50bd7d6c5d5c32e4d78cec03c36015cce93",
    // The construction works in pp. 2–4 belong to another CIG.
    facts: [
      ["executionChecks", "2026-08-13", 4, "La determina sugli arredi richiama il DURC regolare del fornitore"],
      ["regularExecution", "2026-08-13", 5, "Approvate le conclusioni del certificato di regolare esecuzione per la fornitura e posa degli arredi"],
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
  BA40458244: {
    headline: "Fornitura di libri dalla libreria UBIK",
    publication: "2026/2761",
    digest: "06ac1612c81a6e2610a20254cb2c078a23396dcd1243dbf330eacb6ddff931aa",
    facts: [
      ["checks", "2026-08-24", 4, "La determina di affidamento documenta la verifica della regolarità contributiva tramite DURC"],
    ],
  },
};

export function contractActEvidence(cig: string): ActEvent[] {
  const entry = reviewed[cig.trim().toUpperCase()];
  if (!entry) return [];
  const path = contractActPdf(entry.publication);
  // Keep the interpretation pinned to the exact public PDF that was read.
  if (!path?.endsWith(`/${entry.digest}.pdf`)) return [];
  return entry.facts.map(([kind, date, page, label, also]) => ({
    headline: entry.headline,
    kind, date, page, label, also,
    reference: `Albo ${entry.publication}`,
    url: `${path}#page=${page}`,
  }));
}
