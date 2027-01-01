import type { PublicProposal } from "./propostePubblicheCore";

const PROPOSAL_ID = "aeroporto-intermodalita-rilancio-taverna-2026";
const EVENT_ID = "aeroporto-contratti-programma-enac-sacal-2026-12-17";
export const ENAC_CONTRATTI_PROGRAMMA_SOURCE =
  "https://comunicati.enac.gov.it/it/announcement/show/enac-e-sacal-firmano-i-contratti-di-programma-2025-2028-per-gli-aeroporti-di-lamezia-terme-e-reggio-calabria-investimenti-per-adeguamenti-infrastrutturali-e-generale-miglioramento-operativo";

/**
 * Sviluppo documentale dello stesso filone aeroportuale.
 * Il comunicato ENAC documenta la firma dei contratti di programma e la
 * spesa programmata: non è una risposta al promotore né prova l'avvio
 * dei lavori del terminal.
 */
export function applyScoutingUpdates20270101Aeroporto<T extends PublicProposal>(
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
    periodLabel: "1 settembre–17 dicembre 2026",
    lastUpdated: "2026-12-17",
    linkedActs: [
      ...proposal.linkedActs,
      "Comunicato ENAC n. 65/2026 del 17 dicembre 2026: firma dei Contratti di Programma 2025-2028 tra ENAC e SACAL; spesa programmata di circa 159 milioni di euro per Lamezia Terme, di cui 100 milioni finanziati dal CIS Volare Calabria e da soggetti terzi. Fonte: " +
        ENAC_CONTRATTI_PROGRAMMA_SOURCE,
    ],
    verificationNote:
      proposal.verificationNote +
      " AGGIORNAMENTO 17/12/2026: il comunicato ENAC n. 65/2026 documenta la sottoscrizione dei Contratti di Programma 2025-2028 tra ENAC e SACAL. Per Lamezia Terme indica una spesa programmata di circa 159 milioni di euro, con una quota di 100 milioni finanziata dal CIS Volare Calabria e da soggetti terzi. Il comunicato ricorda che la piena efficacia dei contratti richiede l'approvazione con decreti interministeriali. Non riporta il dettaglio degli interventi, non documenta l'avvio dei lavori del terminal e non costituisce una risposta alla richiesta di cronoprogramma del promotore.",
    events: [
      ...proposal.events,
      {
        id: EVENT_ID,
        date: "2026-12-17",
        type: "aggiornamento" as const,
        title: "ENAC e SACAL firmano i contratti di programma 2025-2028",
        summary:
          "L'ENAC comunica la firma dei contratti di programma con SACAL per il periodo 2025-2028. Per l'aeroporto di Lamezia la spesa programmata è di circa 159 milioni di euro, di cui 100 milioni dal CIS Volare Calabria e da soggetti terzi. Restano da verificare il dettaglio degli interventi e l'avvio dei lavori.",
        sourceLabel:
          "ENAC — comunicato stampa n. 65/2026, 17 dicembre 2026",
        sourceUrl: ENAC_CONTRATTI_PROGRAMMA_SOURCE,
        evidenceLevel: "fonte_ufficiale" as const,
      },
    ],
  } as T;
}
