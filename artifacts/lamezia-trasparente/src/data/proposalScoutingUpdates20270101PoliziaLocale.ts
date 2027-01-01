import type { PublicProposal } from "./propostePubblicheCore";

const PROPOSAL_ID = "polizia-locale-turni-organico-cristiano-villella-2026";
const EVENT_ID = "polizia-locale-giunta-319-progetto-sicurezza-urbana-2026-12-21";
export const GIUNTA_319_ALBO =
  "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/296251";

/**
 * Atto comunale successivo al finanziamento già registrato il 18 dicembre.
 * La delibera approva il progetto e demanda l'avvio delle procedure
 * assunzionali: non documenta assunzioni effettive né modifiche dei turni.
 */
export function applyScoutingUpdates20270101PoliziaLocale<
  T extends PublicProposal,
>(proposal: T): T {
  if (
    proposal.id !== PROPOSAL_ID ||
    proposal.events.some((event) => event.id === EVENT_ID)
  ) {
    return proposal;
  }

  return {
    ...proposal,
    periodLabel: "11–21 dicembre 2026",
    lastUpdated: "2026-12-21",
    linkedActs: [
      ...proposal.linkedActs,
      "Deliberazione della Giunta comunale n. 319 del 21 dicembre 2026: approvazione, d'intesa con la Prefettura di Catanzaro, della proposta progettuale per l'assunzione di due istruttori di vigilanza a tempo determinato, con risorse vincolate di 55.411,91 euro. Albo 2026/4233.",
    ],
    verificationNote:
      proposal.verificationNote +
      " AGGIORNAMENTO 21/12/2026: la deliberazione di Giunta n. 319 del 21 dicembre 2026, letta sul PDF dell'Albo, prende atto dell'approvazione del progetto da parte del Comitato provinciale per l'ordine e la sicurezza pubblica e vincola 55.411,91 euro del Fondo per il potenziamento delle iniziative in materia di sicurezza urbana all'assunzione di due istruttori di vigilanza a tempo determinato. Demanda ai dirigenti l'avvio delle procedure assunzionali e la rendicontazione. Non documenta assunzioni già effettuate, modifiche dei turni né una risposta all'interrogazione dei consiglieri.",
    events: [
      ...proposal.events,
      {
        id: EVENT_ID,
        date: "2026-12-21",
        type: "aggiornamento" as const,
        title: "La Giunta approva il progetto per due istruttori di vigilanza a termine",
        summary:
          "Con la deliberazione n. 319 la Giunta approva, d'intesa con la Prefettura, il progetto per assumere a tempo determinato due istruttori di vigilanza e vincola 55.411,91 euro del fondo per la sicurezza urbana. L'atto demanda l'avvio delle procedure assunzionali: le assunzioni effettive restano da verificare.",
        sourceLabel:
          "Comune di Lamezia Terme — deliberazione di Giunta n. 319 del 21 dicembre 2026, Albo pretorio 2026/4233",
        sourceUrl: GIUNTA_319_ALBO,
        evidenceLevel: "fonte_ufficiale" as const,
      },
    ],
  } as T;
}
