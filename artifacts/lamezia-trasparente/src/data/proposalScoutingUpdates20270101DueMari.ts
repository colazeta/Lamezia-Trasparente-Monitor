import type { PublicProposal } from "./propostePubblicheCore";

const PROPOSAL_ID = "area-urbana-catanzaro-lamezia-governance-giovani-2026";
const EVENT_ID = "due-mari-masterplan-presentazione-regione-2026-12-22";
export const MASTERPLAN_DUE_MARI_SOURCE =
  "https://www.regione.calabria.it/masterplan-citta-territorio-dei-due-mari-una-nuova-visione-per-la-calabria-centrale-mancuso-da-catanzaro-a-lamezia-costruiamo-un-polo-strategico-per-lo-sviluppo-dell/";

/**
 * Sviluppo regionale dello stesso filone Città-Territorio dei Due Mari.
 * La presentazione del Masterplan è una prima proposta da sottoporre alla
 * concertazione: non è un'approvazione, un finanziamento o una risposta
 * attribuibile alla richiesta del Movimento Giovanile.
 */
export function applyScoutingUpdates20270101DueMari<T extends PublicProposal>(
  proposal: T,
): T {
  if (
    proposal.id !== PROPOSAL_ID ||
    proposal.events.some((event) => event.id === EVENT_ID)
  ) {
    return proposal;
  }

  return {
    ...proposal,
    periodLabel: "9 novembre–22 dicembre 2026",
    lastUpdated: "2026-12-22",
    linkedActs: [
      ...proposal.linkedActs,
      "Comunicato della Regione Calabria del 22 dicembre 2026: presentazione del Masterplan «Città-Territorio dei Due Mari», 56 interventi strategici e circa 1,58 miliardi di euro censiti; prima proposta da sottoporre alla concertazione. Fonte: " +
        MASTERPLAN_DUE_MARI_SOURCE,
    ],
    verificationNote:
      proposal.verificationNote +
      " AGGIORNAMENTO 22/12/2026: il comunicato della Regione Calabria documenta la presentazione del Masterplan «Città-Territorio dei Due Mari» alla Cittadella regionale di Catanzaro. Il programma indica 56 interventi strategici, con importi finora censiti per circa 1,58 miliardi di euro, di cui 20 interventi riferiti a Lamezia Terme, 28 a Catanzaro-Germaneto e 8 all'asse dell'Istmo. Il comunicato lo definisce una prima proposta da sottoporre alla concertazione con i soggetti del territorio e precisa che gli importi censiti non sono il costo definitivo, né le risorse disponibili. Non sono acquisiti l'elenco dei singoli interventi né atti di approvazione o finanziamento; il collegamento con la richiesta del Movimento Giovanile è tematico e non prova un recepimento.",
    events: [
      ...proposal.events,
      {
        id: EVENT_ID,
        date: "2026-12-22",
        type: "aggiornamento" as const,
        title: "La Regione presenta il Masterplan Città-Territorio dei Due Mari",
        summary:
          "La Regione Calabria presenta una proposta di 56 interventi strategici sull'asse Catanzaro–Lamezia, con circa 1,58 miliardi di euro censiti, da sottoporre alla concertazione. Venti interventi riguardano Lamezia Terme. Non risultano approvazione, finanziamenti assegnati o cantieri avviati.",
        sourceLabel:
          "Regione Calabria — comunicato del 22 dicembre 2026 sul Masterplan Città-Territorio dei Due Mari",
        sourceUrl: MASTERPLAN_DUE_MARI_SOURCE,
        evidenceLevel: "fonte_ufficiale" as const,
      },
    ],
  } as T;
}
