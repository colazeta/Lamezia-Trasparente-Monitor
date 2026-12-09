import type { CouncilSessionV0 } from "./councilSessionV0";

const checkedAt = "2026-12-09T03:02:00+01:00";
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
    checkedAt,
    searchNote: "Il Comune conferma la data della deliberazione n. 63. Non è stato acquisito un ordine del giorno ufficiale né verificata una registrazione istituzionale.",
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
  scheduledAt: { key: "scheduledAt", label: "Data della seduta", value: "2026-07-21", sourceStatus: "verificato", sourceUrl, limit: "Le delibere riportano le 12:08 come ora della riunione in prima convocazione; non è l’orario della convocazione, che non è stato verificato." },
  sessionStatus: { key: "sessionStatus", label: "Stato seduta", value: "svolta", sourceStatus: "verificato", sourceUrl, limit: "Le quattro delibere attestano lo svolgimento della seduta." },
  agenda: { key: "agenda", label: "Ordine del giorno", value: null, sourceStatus: "assente", limit: "Non acquisito. I quattro atti documentano i rispettivi temi, non l’elenco ufficiale completo." },
  sourceLink: { key: "sourceLink", label: "Fonte", value: "Apri la deliberazione n. 60", sourceStatus: "verificato", sourceUrl, limit: "Rinvia all’originale pubblicato all’Albo, non a una copia del portale." },
  liveStreaming: { key: "liveStreaming", label: "Streaming live", value: null, sourceStatus: "assente", limit: "Non verificato nelle fonti istituzionali consultate." },
  recording: { key: "recording", label: "Registrazione", value: null, sourceStatus: "assente", limit: "Nessuna registrazione comunale verificata." },
  minutesOrReport: { key: "minutesOrReport", label: "Verbale o resoconto", value: null, sourceStatus: "assente", limit: "Le delibere sono singoli atti e non sostituiscono il verbale integrale." },
  lastCheckedAt: { key: "lastCheckedAt", label: "Ultimo controllo", value: checkedAt, sourceStatus: "verificato", sourceUrl, limit: "Intestazione, oggetto e dati della prima pagina confrontati nei quattro originali." },
  dataLimits: { key: "dataLimits", label: "Limiti del dato", value: ["Le delibere indicano che il Consiglio si è riunito alle 12:08, in prima convocazione. Non attestano l’orario convocato.", "Rendiconto 2025, riequilibrio, regolamento TARI e definizione agevolata sono temi dei quattro atti consultati. L’ordine del giorno ufficiale non è stato acquisito.", "I quattro collegamenti rinviano all’Albo; nessun PDF è stato ripubblicato. Le delibere non sostituiscono il verbale integrale."], sourceStatus: "parziale", sourceUrl, limit: "Gli atti provano la seduta e i rispettivi temi; nessuna ricostruzione dell’agenda completa." },
};
