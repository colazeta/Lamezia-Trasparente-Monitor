import type { PublicProposal } from "./propostePubblicheCore";

const MUNICIPAL_REFERENCE =
  "https://comune.lamezia-terme.cz.it/s3/3458/allegati/avviso_signed-funzionarioamm.pdf#page=1";

/** Rinvio documentale del Comune, distinto dalla delibera originale e da una risposta a Mascaro. */
export function applyScoutingUpdates20261104Mascaro<T extends PublicProposal>(proposal: T): T {
  if (proposal.id !== "riequilibrio-piano-revoca-mascaro-2026") return proposal;
  return {
    ...proposal,
    periodLabel: "20 luglio – 3 novembre 2026",
    lastUpdated: "2026-11-03",
    linkedActs: [
      ...proposal.linkedActs,
      "Delibera del Consiglio comunale n. 91 del 3 novembre 2026: approvazione del Piano di riequilibrio pluriennale, richiamata in un avviso del Comune. Testo originale non acquisito.",
    ],
    verificationNote: proposal.verificationNote +
      " Il Comune richiama l’approvazione del Piano con delibera consiliare n. 91 del 3 novembre, distinta dalla variazione di bilancio n. 92 della stessa data. Il rinvio non sostituisce il testo originale della deliberazione né prova che la memoria Mascaro sia stata esaminata o abbia ricevuto risposta. Lo stato della proposta non cambia. Non si attesta un esito della Corte dei conti.",
    events: [
      ...proposal.events,
      {
        id: "mascaro-riequilibrio-voto-piano-contesto",
        date: "2026-11-03",
        type: "aggiornamento" as const,
        title: "Piano di riequilibrio: il Comune richiama la delibera n. 91",
        summary: "Un avviso del Comune indica che il Consiglio ha approvato il Piano con la delibera n. 91 del 3 novembre. L’avviso cita l’atto ma non ne riproduce il testo. Non documenta un accoglimento o un rigetto della richiesta di Mascaro.",
        sourceLabel: "Comune di Lamezia Terme — avviso che cita la delibera, p. 1",
        sourceUrl: MUNICIPAL_REFERENCE,
        evidenceLevel: "fonte_ufficiale" as const,
      },
    ],
  } as T;
}
