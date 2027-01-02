import { atlases } from "@/components/atlas/editions";

/**
 * L’albero del sito: ogni sezione sta in un solo ramo.
 *
 * Barra, Esplora, raccolte, mappa del sito e fila delle sezioni vicine leggono
 * tutte da qui. `src/test/branches.test.ts` ferma una pagina pubblica che non
 * ha un ramo e non è tra quelle fuori dal menu.
 */
export interface BranchItem {
  href: string;
  /** Nome breve, letto dentro la raccolta. */
  label: string;
  description: string;
}

export interface Branch {
  slug: string;
  href: string;
  label: string;
  items: readonly BranchItem[];
}

type Entry = readonly [href: string, label: string, description: string];

function branch(slug: string, label: string, entries: readonly Entry[]): Branch {
  return {
    slug,
    href: slug === "oggi" ? "/" : `/esplora/${slug}`,
    label,
    items: entries.map(([href, name, description]) => ({
      href,
      label: name,
      description,
    })),
  };
}

export const TODAY = branch("oggi", "Oggi", [
  ["/vivere-lamezia", "Vivere Lamezia", "Eventi, mostre e spettacoli in città"],
  ["/avvisi", "Avvisi", "Domande, contributi e orari degli uffici comunali"],
  [
    "/stagioni",
    "Che tempo fa di solito",
    "Neve, freddo, pioggia o caldo, settimana per settimana",
  ],
]);

export const ATLAS = branch("mappe", "Atlante", [
  ["/zone", "Zone", "Quartieri e frazioni, uno per uno. Confini nostri, non del Comune"],
  [atlases.territory.href, "Territorio", "Popolazione, zona per zona"],
  [atlases.housing.href, "Abitare", "Quotazioni e affitti, zona per zona"],
  [atlases.mobility.href, "Mobilità", "Le 18 linee urbane e i tempi di viaggio"],
  [atlases.bike.href, "In bici", "Piste, pendenze e servizi vicini"],
  [atlases.roads.href, "Incidenti", "Sicurezza stradale. Copertura parziale"],
  [atlases.environment.href, "Ambiente", "Segnali termici e qualità dell’aria. Copertura parziale"],
  [atlases.night.href, "Notte", "Luce e traffico. 30 tratti da verificare"],
  [atlases.themes.href, "Temi", "Atti e proposte, zona per zona"],
  [atlases.elections.href, "Elezioni", "Comunali 2025 per sezione. Confini stimati"],
]);

export const DATA_CATALOG = "/opendata";
export const DATA = branch("dati", "Dati", [
  [DATA_CATALOG, "Catalogo", "I dati della città, da leggere e scaricare"],
  ["/fonti-dati", "Fonti", "Da dove arrivano i dati"],
  ["/stato-monitoraggio", "Stato delle fonti", "Quanto sono aggiornate"],
  ["/metodologia", "Metodologia", "Come leggere i numeri"],
  ["/aggiornamenti", "Notifiche", "Segui gli atti e i contratti che ti interessano"],
  ["/feeds", "Feed", "Per seguire gli aggiornamenti"],
  ["/sviluppatori", "API", "Per chi sviluppa"],
]);

export const OBSERVATORY = branch("osservatorio", "Osservatorio", [
  ["/monitoraggio", "Monitor civico", "Le verifiche in corso"],
  [
    "/promessometro",
    "Programma del sindaco",
    "Le proposte del 2025 e gli atti che le riguardano",
  ],
  ["/performance", "Risultati del Comune", "I primi obiettivi verificati e i documenti che mancano"],
  [
    "/incarichimetro",
    "Fornitori e incarichi",
    "Chi lavora per il Comune e per quali importi",
  ],
  ["/piao", "PIAO", "Misure anticorruzione e presìdi antiriciclaggio del Comune"],
]);

/** Le raccolte storiche alimentano anche i filtri di Novità. */
export const SHELF: readonly Branch[] = [
  branch("decisioni", "Decisioni", [
    ["/convocazioni", "Sedute", "Consiglio e commissioni, con gli ordini del giorno"],
    ["/delibere", "Delibere", "Le decisioni di Giunta e Consiglio"],
    ["/albo/", "Albo Pretorio", "Gli atti pubblicati dal Comune"],
    ["/regolamenti", "Regolamenti", "Le regole del Comune, versione dopo versione"],
  ]),
  branch("spesa", "Spesa", [
    ["/programmazione", "Programmazione", "Lavori e acquisti previsti per il triennio 2026–2028"],
    ["/atti-con-importo", "Atti con importo", "Atti letti sul PDF, con gli importi e la fonte"],
    ["/contratti", "Contratti", "Gare, affidamenti e importi"],
    ["/pnrr", "PNRR", "Progetti, finanziamenti e pagamenti"],
  ]),
  branch("chi-governa", "Chi governa", [
    ["/organi", "Organi", "Consiglio, Giunta e commissioni"],
    ["/amministratori", "Amministratori", "Ruoli e profili pubblici"],
    [
      "/macchina-comunale",
      "Personale e assunzioni",
      "Dipendenti, posti scoperti e concorsi previsti",
    ],
  ]),
  ATLAS,
  branch("tradizioni", "Memorie", [
    ["/natale", "Natale lametino", "Feste, cibi e canti dall’Immacolata all’Epifania"],
    ["/vocabolario", "Vocabolario", "Le parole del dialetto, con le fonti"],
    ["/grammatica", "Grammatica", "Come funziona il lametino"],
    ["/poesie", "Poesie", "I poeti, il loro mestiere e i canti del 1893"],
    ["/leggende", "Leggende", "I racconti e che cosa c’è davvero in quei luoghi"],
    ["/sapori", "Sapori", "Dieci ricette con le dosi, e che cosa si mangiava"],
    ["/tracce", "Tracce", "Dal Neolitico al Novecento, anche sulla mappa"],
    ["/calendario-civico", "Calendario civico", "Le date della città e chi c’era"],
    ["/preferiti", "Preferiti", "Le parole, i proverbi e i testi che hai salvato"],
  ]),
  branch("legalita", "Legalità", [
    ["/legalita", "Guida alle verifiche", "Dalle domande sui controlli ai documenti del Comune"],
    ["/cronaca", "Cronaca", "Le notizie dal 2025, episodio per episodio"],
    [
      "/beni-confiscati",
      "Beni confiscati",
      "Dove sono e come vengono riutilizzati",
    ],
    ["/presidi", "Presìdi comunali", "I controlli che spettano al Comune"],
  ]),
  DATA,
];

/** Atlante e Dati hanno un ingresso proprio nella navigazione principale. */
export const ARCHIVE = SHELF.filter((entry) => entry !== ATLAS && entry !== DATA);

export const PARTICIPATION = branch("partecipa", "Partecipa", [
  [
    "/segnalazioni",
    "Prepara una segnalazione",
    "Scrivi la bozza e copiala. L’invio non è attivo",
  ],
  ["/accesso-civico", "Chiedi un documento", "Prepara una richiesta di accesso civico"],
  ["/proposte-civiche", "Leggi le proposte", "Le idee dei cittadini e a che punto sono"],
  ["/terzo-settore", "Terzo settore", "Enti iscritti al RUNTS e beneficiari del 5 per mille"],
  [
    "/interventi-locali",
    "Che cosa funziona altrove",
    "Politiche locali già valutate, in Italia e fuori",
  ],
]);

export const PROJECT = branch("progetto", "Il progetto", [
  ["/guida", "Mappa del sito", "Tutte le sezioni"],
  ["/chi-siamo", "Chi siamo", "Un progetto civico, indipendente dal Comune"],
  ["/contatti", "Contatti", "Scrivi alla redazione"],
  ["/note-legali", "Note legali", "Limiti e riuso dei dati"],
  ["/novita", "Novità", "Che cosa è uscito e che cosa è in arrivo"],
]);

export const BRANCHES: readonly Branch[] = [
  TODAY,
  ...SHELF,
  OBSERVATORY,
  PARTICIPATION,
  PROJECT,
];

/**
 * Pagine pubbliche senza una voce nel menu. L’indirizzo resta attivo e la
 * ricerca le trova. Quando si riempiono passano nel ramo indicato.
 */
export const OFF_MENU: Readonly<
  Record<string, { branch: string; reason: "vuota" | "doppione" }>
> = {
  "/atti-fondamentali": { branch: "decisioni", reason: "vuota" },
  "/pareri": { branch: "decisioni", reason: "vuota" },
  "/legalita/trame-festival": { branch: "legalita", reason: "vuota" },
  "/statistiche": { branch: "dati", reason: "vuota" },
  "/criticita-pubbliche": { branch: "partecipa", reason: "vuota" },
  "/iscrizioni": { branch: "partecipa", reason: "vuota" },
  "/domande": { branch: "partecipa", reason: "doppione" },
};

export function findBranch(slug: string) {
  return BRANCHES.find((entry) => entry.slug === slug);
}
