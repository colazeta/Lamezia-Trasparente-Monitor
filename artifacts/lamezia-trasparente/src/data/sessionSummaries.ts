/**
 * Il riassunto di una seduta del Consiglio, in pochi punti.
 *
 * Nasce dai resoconti dei giornali già revisionati nella stessa scheda, non dal
 * verbale: ogni punto porta la sua fonte e la scheda lo dice. Dove esiste la
 * delibera, i voti vengono da lì (`sessionVotes.ts`). Niente giudizi, niente
 * virgolettati, niente parole attribuite a una persona.
 */
export interface SessionSummaryPoint {
  text: string;
  /** Indirizzi presenti tra gli articoli o gli atti revisionati della scheda. */
  sources: readonly string[];
}
export interface SessionSummary {
  session: string;
  /** Il giorno raccontato dai giornali. Serve in elenco quando manca l’avviso ufficiale. */
  day: string;
  /** Una riga per l’elenco delle sedute. */
  line: string;
  points: readonly SessionSummaryPoint[];
  reviewedAt: string;
}

const lametino = "https://www.lametino.it/ultime/";

export const sessionSummaries: readonly SessionSummary[] = [
  {
    session: "albo-2026-297027-consiglio-comunale-2026-12-28",
    day: "2026-12-28",
    line: "Confermate per il 2027 le aliquote Irpef, Imu e Tari. Approvate variazioni di bilancio.",
    points: [
      {
        text: "Restano ferme per il 2027 le aliquote di addizionale Irpef, Imu e Tari.",
        sources: [
          lametino +
            "consiglio-comunale-di-lamezia-conferma-aliquote-irpef-imu-e-tari-approvate-anche-alcune-variazioni-di-bilancio.html",
          "https://www.lameziainforma.it/politica/2026/12/28/il-consiglio-comunale-celebra-le-epifanie-delle-conferme-2026-sul-bilancio-2027-che-verra/71127/",
        ],
      },
      {
        text: "Approvate alcune variazioni di bilancio e il riconoscimento di debiti fuori bilancio.",
        sources: [
          lametino +
            "consiglio-comunale-di-lamezia-conferma-aliquote-irpef-imu-e-tari-approvate-anche-alcune-variazioni-di-bilancio.html",
        ],
      },
      {
        text: "All’ordine del giorno c’erano 28 punti. Per i voti servono le delibere, non ancora raccolte.",
        sources: [
          "https://www.lameziainforma.it/istituzione/2026/12/22/prima-di-capodanno-torna-a-riunirsi-il-consiglio-comunale-lametino/71041/",
        ],
      },
    ],
    reviewedAt: "2026-12-29",
  },
  {
    session: "editorial-consiglio-aperto-scordovillo-2026-11",
    day: "2026-11-19",
    line: "Consiglio aperto sul superamento del campo di Scordovillo.",
    points: [
      {
        text: "Seduta aperta, dedicata al superamento del campo di Scordovillo.",
        sources: [
          lametino +
            "lamezia-al-via-i-lavori-del-consiglio-comunale-aperto-sullo-sgombero-del-campo-rom.html",
          "https://www.lacnews24.it/politica/campo-rom-di-scordovillo-a-lamezia-un-consiglio-comunale-aperto-per-fare-il-punto-sullo-sgombero-nzz8u4u7",
        ],
      },
      {
        text: "L’amministrazione ha confermato il percorso del progetto.",
        sources: [
          lametino +
            "lamezia-al-via-i-lavori-del-consiglio-comunale-aperto-sullo-sgombero-del-campo-rom.html",
        ],
      },
      {
        text: "Opposizione e alcuni sindaci hanno chiesto più coinvolgimento e più informazioni.",
        sources: [
          "https://cityonelamezia.it/2026/11/19/lamezia-smantellamento-scordovillo-opposizione-e-sindaci-chiedono-maggiore-coinvolgimento/",
          "https://www.lameziaterme.it/scordovillo-scintille-in-aula-manca-chiarezza-murone-respinge-accuse/",
        ],
      },
    ],
    reviewedAt: "2026-12-29",
  },
  {
    session: "editorial-consiglio-bilancio-riequilibrio-2026-11",
    day: "2026-11-03",
    line: "Approvato il Piano di riequilibrio: dieci anni per risanare i conti.",
    points: [
      {
        text: "Approvato il Piano di riequilibrio finanziario, che dura dieci anni.",
        sources: [
          lametino +
            "lamezia-il-consiglio-comunale-approva-il-piano-di-riequilibrio-10-anni-per-risanare-lente.html",
          "https://www.ansa.it/calabria/notizie/2026/11/03/il-consiglio-comunale-di-lamezia-approva-il-piano-di-riequilibrio_9ec0c0d9-1469-428d-b394-557dc25388d6.html",
        ],
      },
      {
        text: "Il piano passa ora alla Corte dei conti, che deve esprimersi.",
        sources: [
          "https://calabria7.news/politica/il-comune-di-lamezia-prova-a-scongiurare-il-dissesto-piano-decennale-per-il-risanamento-decisivo-il-parere-della-corte-dei-conti/",
        ],
      },
      {
        text: "In aula anche il bilancio consolidato.",
        sources: [
          lametino +
            "lamezia-il-3-novembre-consiglio-comunale-fra-i-punti-approvazione-del-bilancio-consolidato-e-del-piano-di-riequilibrio.html",
          lametino +
            "lamezia-il-consiglio-comunale-approva-il-piano-di-riequilibrio-10-anni-per-risanare-lente.html",
        ],
      },
    ],
    reviewedAt: "2026-12-29",
  },
  {
    session: "albo-2026-3221-consiglio-comunale-2026-10-09",
    day: "2026-10-09",
    line: "Nominati i revisori dei conti. Seduta sospesa e ripresa il 12 ottobre.",
    points: [
      {
        text: "Nominato il Collegio dei revisori dei conti. Confermato il presidente uscente.",
        sources: [
          lametino +
            "lamezia-nominato-il-collegio-dei-revisori-dei-conti-rieletto-daffina-alla-presidenza.html",
        ],
      },
      {
        text: "Il 9 ottobre la seduta si è fermata: mancava il numero legale.",
        sources: [
          lametino +
            "lamezia-seduta-consiglio-sospesa-per-mancanza-numero-legale-niente-voto-su-debiti-fuori-bilancio-si-torna-in-aula-il-12-ottobre.html",
        ],
      },
      {
        text: "Il 12 ottobre approvati quattro debiti fuori bilancio.",
        sources: [
          lametino +
            "lamezia-dal-consiglio-comunale-via-libera-a-quattro-debiti-di-bilancio.html",
        ],
      },
      {
        text: "Respinte le mozioni della minoranza, tra cui quella sul rione Timpone.",
        sources: [
          "https://www.ntacalabria.it/politica/consiglio-comunale-a-lamezia-bocciate-mozioni-minoranza.html",
          "https://cityonelamezia.it/2026/10/13/rione-timpone-il-nostro-impegno-continua-nonostante-il-voto-contrario-alla-mozione/",
        ],
      },
    ],
    reviewedAt: "2026-12-29",
  },
  {
    session: "albo-2026-2673-consiglio-comunale",
    day: "2026-08-13",
    line: "Approvati l’assestamento e la salvaguardia degli equilibri di bilancio.",
    points: [
      {
        text: "Approvati l’assestamento e la salvaguardia degli equilibri di bilancio.",
        sources: [
          lametino +
            "lamezia-il-consiglio-comunale-approva-lassestamento-e-la-salvaguardia-degli-equilibri-di-bilancio.html",
        ],
      },
      {
        text: "In apertura le risposte alle interrogazioni. All’ordine del giorno c’erano 33 punti.",
        sources: [
          "https://www.lameziainforma.it/politica/2026/08/13/question-time-politico-evaso-in-consiglio-comunale/68885/",
          lametino +
            "lamezia-33-punti-in-consiglio-comunale-il-13-agosto-al-centro-assestamento-e-salvaguardia-equilibri-di-bilancio.html",
        ],
      },
    ],
    reviewedAt: "2026-12-29",
  },
];

const bySession = new Map(sessionSummaries.map((s) => [s.session, s]));
export const summaryOf = (session: string) => bySession.get(session);
