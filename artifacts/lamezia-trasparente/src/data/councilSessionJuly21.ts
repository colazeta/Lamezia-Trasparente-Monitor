import type { CouncilSessionV0 } from "./councilSessionV0";

const checkedAt = "2026-12-09T03:02:00+01:00";
const convocationCheckedAt = "2026-12-09T08:34:00+01:00";
// Visually checked the scanned presidency notice dated 17 July, not Delibo’s generated text.
// PDF SHA-256: 41cad6a7afd1d73335300e6bbe31643e434ffc759e939934e349d15d6a2774f3.
const convocationCopy = "https://www.delibo.it/api/documento/5Eu0Aj-byUOURwi2";
const evidence = [
  ["2491", "38", "60", "Rendiconto della gestione 2025", "7494d97191856e5d960f388c363fc29c8eb67ece4f3e1a923a2d015837274389"],
  ["2492", "7", "61", "Procedura di riequilibrio finanziario", "4c818a2f53355996f933ca2703c39c59a427f968db479af044daf6bd8957efb3"],
  ["2503", "34", "62", "Modifica del regolamento TARI", "406dbd6fa543aee38a893729ca7f4840ead7e1bfc08a2cbf04d3d08241980b8a"],
  ["2504", "12", "63", "Adesione alla definizione agevolata", "96e4afc4141306fdd411bc69a4f8880783b39bde540b73bed051361e50c02b51"],
].map(([publication, attachment, act, subject, documentSha256]) => ({
  publicationNumber: `2026/${publication}`,
  sourceLabel: `Albo pretorio — deliberazione n. ${act}`,
  sourceUrl: `https://albo.tinnvision.cloud/allegati/2026_${publication}_${attachment}_ALLEG?ente=00301390795`,
  archivedDocumentUrl: null,
  documentSha256,
  retrievedAt: checkedAt,
  reviewedAt: checkedAt,
  verificationNote: `Deliberazione n. ${act} del 21 luglio 2026: ${subject}.`,
}));

const [main, ...other] = evidence;
const sourceUrl = main.sourceUrl;

export const july21CouncilSession: CouncilSessionV0 = {
  id: "albo-2026-2491-consiglio-comunale-2026-07-21",
  kind: "council",
  isDemoFixture: false,
  provenance: {
    publicationNumber: main.publicationNumber,
    sourceLabel: main.sourceLabel,
    sourceUrl,
    archivedDocumentUrl: null,
    documentSha256: main.documentSha256,
    retrievedAt: checkedAt,
    reviewedAt: checkedAt,
    noticeId: "albo-2026-2491",
    documentUrl: sourceUrl,
    sourceContentHash: main.documentSha256,
    embeddedDocumentSha256: null,
    sourceReviewStatus: "reviewed_against_official_decisions",
    supplementalEvidence: other,
  },
  contextResearch: {
    status: "reviewed_matches",
    checkedAt: convocationCheckedAt,
    searchNote: "La convocazione è stata letta nella copia dell’avviso comunale consultabile su Delibo. Nessuna registrazione istituzionale verificata.",
    articles: [{
      title: "Adesione alla definizione agevolata dei carichi iscritti a ruolo",
      url: "https://comune.lamezia-terme.cz.it/it/news/adesione-alla-rottamazione-quinquies-dei-carichi-iscritti-a-ruolo",
      publisher: "Comune di Lamezia Terme",
      publishedAt: "2026-10-09",
      relationship: "same_session",
      relevanceNote: "La pagina del Comune richiama la deliberazione n. 63 del 21 luglio. Non attesta l’intero ordine del giorno.",
      reviewedAt: checkedAt,
    }],
    media: [],
  },
  title: { key: "title", label: "Titolo", value: "Consiglio comunale — seduta del 21 luglio 2026", sourceStatus: "verificato", sourceUrl, limit: "Organo e data riportati nelle deliberazioni." },
  scheduledAt: { key: "scheduledAt", label: "Data della seduta", value: "2026-07-21", sourceStatus: "verificato", sourceUrl, limit: "L’avviso indica le 11:00 per la prima convocazione. Le delibere riportano le 12:08 come ora della riunione; non è l’orario della convocazione." },
  sessionStatus: { key: "sessionStatus", label: "Stato seduta", value: "svolta", sourceStatus: "verificato", sourceUrl, limit: "Le quattro delibere attestano lo svolgimento della seduta." },
  agenda: {
    key: "agenda",
    label: "Ordine del giorno",
    value: [
      "Rendiconto della gestione 2025 (proposta n. 1839)",
      "Procedura di riequilibrio finanziario pluriennale (proposta n. 2073)",
      "Adesione alla definizione agevolata dei carichi iscritti a ruolo (proposta n. 1719)",
      "Modifica e approvazione del regolamento TARI (proposta n. 485)",
    ],
    sourceStatus: "verificato",
    sourceUrl: convocationCopy,
    sourceLinkLabel: "Apri la convocazione (copia PDF su Delibo)",
    limit: "Convocazione: 21 luglio, ore 11:00, sala consiliare Renato Luisi. Seconda convocazione prevista, se necessaria: 22 luglio, ore 12:00. Le delibere riportano le 12:08 del 21 luglio come ora della riunione.",
  },
  sourceLink: { key: "sourceLink", label: "Fonte", value: "Apri la deliberazione n. 60", sourceStatus: "verificato", sourceUrl, limit: "Rinvia all’originale pubblicato all’Albo, non a una copia del portale." },
  liveStreaming: { key: "liveStreaming", label: "Streaming live", value: null, sourceStatus: "assente", limit: "Non verificato nelle fonti istituzionali consultate." },
  recording: { key: "recording", label: "Registrazione", value: null, sourceStatus: "assente", limit: "Nessuna registrazione comunale verificata." },
  minutesOrReport: { key: "minutesOrReport", label: "Verbale o resoconto", value: null, sourceStatus: "assente", limit: "Le delibere sono singoli atti e non sostituiscono il verbale integrale." },
  lastCheckedAt: { key: "lastCheckedAt", label: "Ultimo controllo", value: convocationCheckedAt, sourceStatus: "verificato", sourceUrl: convocationCopy, limit: "Controllata la copia dell’avviso del 17 luglio su Delibo; i quattro originali delle delibere restano linkati separatamente." },
  dataLimits: { key: "dataLimits", label: "Limiti del dato", value: ["La convocazione è una copia su Delibo dell’avviso datato 17 luglio; non è un collegamento all’Albo corrente. Non attesta lo svolgimento della seconda convocazione.", "L’ordine dei punti è quello dell’avviso, non la sequenza attestata di discussione o votazione.", "Le quattro delibere rinviano all’Albo e non sostituiscono il verbale integrale. Nessuna registrazione istituzionale verificata."], sourceStatus: "parziale", sourceUrl, limit: "La convocazione attesta orari previsti e ordine del giorno; le delibere attestano lo svolgimento." },
};
