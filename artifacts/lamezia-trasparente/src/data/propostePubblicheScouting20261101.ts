import type { PublicProposal } from "./propostePubblicheCore";

/**
 * Scouting del 1 novembre, su comunicato Federalberghi Calabria pubblicato il 31 ottobre.
 * Fonti: due testate che riproducono la medesima nota, non due riscontri istituzionali.
 * Il confronto dichiarato non prova un deposito né un recepimento o un'attuazione.
 */
export const SCOUTED_PUBLIC_PROPOSALS_20261101 = [
  {
    id: "turismo-imposta-soggiorno-tavolo-federalberghi-2026",
    title: "Coordinamento dell'accoglienza turistica e destinazione degli introiti dell'imposta di soggiorno",
    summary:
      "Nel comunicato pubblicato il 31 ottobre 2026 Federalberghi Calabria, tramite il presidente Fabrizio D'Agostino, esprime disponibilità all'introduzione dell'imposta di soggiorno a Lamezia Terme a condizione che le eventuali entrate siano destinate a finalità e servizi turistici e chiede l'istituzione immediata di un tavolo di coordinamento con amministrazione comunale, ricettività, ristorazione, taxi, trasporti e operatori culturali. Sollecita inoltre un progetto di accoglienza che consideri musei e orari, informazioni accessibili ai visitatori anche stranieri e collegamenti con aeroporto, stazione e mare. Le criticità dei servizi e l'impegno attribuito al Comune sono dichiarazioni del promotore, non accertamenti indipendenti.",
    promoterId: "federalberghi-calabria",
    promoter: "Federalberghi Calabria",
    promoterType: "categoria",
    coPromoters: ["Fabrizio D'Agostino"],
    periodLabel: "31 ottobre 2026",
    year: "2026",
    theme: "Coordinamento turistico e imposta di soggiorno",
    threadId: "turismo-accoglienza-lamezia-2026",
    threadLabel: "Coordinamento dell'accoglienza e destinazione turistica",
    territorialArea: "Intero territorio comunale di Lamezia Terme; servizi per i visitatori",
    institutionalRecipient: "Comune di Lamezia Terme — Sindaco e Assessorato al Turismo",
    channel: "comunicato",
    sourceLabel: "il Lametino, 31 ottobre 2026 — nota attribuita a Federalberghi Calabria",
    sourceUrl: "https://www.lametino.it/ultimora/federalberghi-calabria-si-a-tassa-di-soggiorno-a-lamezia-ma-risorse-siano-investite-nel-turismo.html",
    status: "proposta_emersa",
    linkedActs: [],
    verificationNote:
      "La nota originaria è attribuita a Federalberghi Calabria e pubblicata da il Lametino il 31 ottobre; la ripresa della stessa nota non è un riscontro indipendente. La comunicazione dell’Ente del 30 ottobre sull’incontro del 29 ottobre con le categorie precede la proposta pubblica e non è una risposta ad essa. La delibera di Giunta 286/2026, proposta 2827 e pubblicazione Albo 2026/3900 dal 30 novembre, istituisce il tavolo consultivo e ne definisce composizione e mandato. Non prova designazioni, prima seduta, avvio operativo dell’Osservatorio, entrata in vigore dell’imposta o assegnazione e impiego di gettito. Lo schema tributario è un atto distinto. L’atto 286 è uno sviluppo pertinente, non prova deposito, recepimento, attuazione o causalità. Destinatario documentato senza inferenza di competenza: not_assessed.",
    evidenceLevel: "fonte_stampa",
    firstSeen: "2026-10-31",
    lastUpdated: "2026-11-26",
    events: [
      {
        id: "federalberghi-turismo-imposta-tavolo-31-ottobre",
        date: "2026-10-31",
        type: "emersione",
        title: "Federalberghi chiede un tavolo turistico e destinazione vincolata degli eventuali introiti",
        summary:
          "La nota attribuita a Federalberghi Calabria chiede di istituire un tavolo con operatori del turismo e Amministrazione e di utilizzare eventuali entrate dell'imposta di soggiorno per finalità turistiche. Il promotore riferisce una disponibilità del Comune, non corroborata da una fonte istituzionale: non è registrata come risposta ufficiale o recepimento.",
        sourceLabel: "il Lametino, 31 ottobre 2026 — nota Federalberghi Calabria",
        sourceUrl: "https://www.lametino.it/ultimora/federalberghi-calabria-si-a-tassa-di-soggiorno-a-lamezia-ma-risorse-siano-investite-nel-turismo.html",
        evidenceLevel: "fonte_stampa",
      },
      {
        "id": "federalberghi-turismo-giunta-tavolo-2026-11-26",
        "date": "2026-11-26",
        "type": "aggiornamento",
        "title": "La Giunta istituisce formalmente il tavolo consultivo per il turismo",
        "summary": "La delibera 286 istituisce il tavolo consultivo permanente, prevede una riunione ordinaria almeno ogni trimestre e demanda al dirigente l’acquisizione delle designazioni. Le associazioni più rappresentative delle strutture ricettive possono designare un rappresentante; il tavolo può avanzare proposte sull’impiego delle eventuali entrate dell’imposta, ma non decide la spesa. Non sono documentati nomine, prima seduta o un legame causale con la proposta Federalberghi.",
        "sourceLabel": "Comune di Lamezia Terme, Albo pretorio 2026/3900 — delibera di Giunta n. 286 del 26 novembre 2026",
        "sourceUrl": "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/288051?p_p_state=pop_up",
        "evidenceLevel": "fonte_ufficiale"
      },
    ],
  },
] as const satisfies readonly PublicProposal[];
