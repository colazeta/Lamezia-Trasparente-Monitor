import { sortEvents, type JourneyEvent } from "./contractJourney";

// Only public tender detail pages. The links to individual files can carry
// encoded filenames. Use the registration number and page as the locator.
const reggio = (id: number) =>
  `https://cmdrc.tuttogare.it/gare/dettaglio.php?codice=${id}`;
const lamezia = (id: number) =>
  `https://saq-lameziamultiservizi.tuttogare.it/gare/dettaglio.php?codice=${id}`;

type Lot = {
  cig: string;
  // Short civic title from the lot object. Keep each CIG distinct.
  title: string;
  acts?: JourneyEvent[];
  award?: [reference: string, date: string];
  notice?: [date: string, title: string];
  status?: "Deserto" | "Aggiudicazione definitiva";
};
type Page = {
  url: string;
  published: string;
  lots: Lot[];
  // These acts explicitly concern the procedure as a whole.
  common: JourneyEvent[];
};

function decision(date: string, number: number, note?: string): JourneyEvent {
  return {
    kinds: ["decision"],
    label: "Decisione di contrarre",
    date,
    dateLabel: "Registrazione della determina nel registro generale",
    source: `Comune · R.G. ${number}/${date.slice(0, 4)} · pag. 1`,
    note,
  };
}

function selection(
  date: string,
  label: string,
  reference: string,
): JourneyEvent {
  return {
    kinds: ["selection"],
    label,
    date,
    dateLabel: "Data dell’atto",
    source: "TuttoGare · " + reference,
  };
}

const commission = "Nomina della commissione giudicatrice";
// The signed appointment (p. 1) lists just these five CIGs. The sixth
// lot already had a separate notice of non-award on 5 October.
const digitalCommission = [
  {
    ...selection("2026-10-19", commission, "atto D191026.002"),
    note: "L’atto di nomina elenca i CIG dei lotti da 1 a 5.",
  },
];
const panel = "Nomina del seggio di gara";
const delegation =
  "Accettazione della delega e approvazione dei documenti di gara";

// R.G. 1424, attachment 10 of tender 74, pp. 2–3. The first table describes
// the whole project. Its numbering differs from the lots in the final tender.
const smartArena: JourneyEvent[] = [
  {
    kinds: ["programme"],
    date: null,
    label: "Smart Arena nel piano triennale dei servizi",
    note: "La determina riporta il codice dell’intervento F00301390795202500001 (CUI).",
    source: "Comune · R.G. 1424/2026 · pag. 2",
    url: lamezia(74),
    context: true,
  },
  {
    kinds: ["design"],
    date: "2022-02-07",
    label: "Approvato il progetto di fattibilità di Smart Arena",
    note: "La determina richiama la delibera di Giunta n. 38 per l’intero intervento.",
    source: "Comune · R.G. 1424/2026 · pag. 2",
    url: lamezia(74),
    context: true,
  },
  {
    kinds: ["design"],
    date: "2026-02-16",
    label: "Approvato il progetto esecutivo di Smart Arena",
    note: "Delibera di Giunta n. 50 per l’intero intervento, CUP C86G24000130001.",
    source: "Comune · R.G. 1424/2026 · pag. 2",
    url: lamezia(74),
    context: true,
  },
];
// Separate procedures 76 and 93 explicitly cite this same decision in their
// commission appointments. Do not infer the decision for 110 from the CUP.
const digitalLand = {
  ...decision(
    "2026-09-11",
    1424,
    "L’allegato 10 della gara 74 indice più procedure per Lametino Digital Land.",
  ),
  url: lamezia(74),
};

// The order here is the published lot number, checked by verifyBuyerActs.ts.
// No outcomes, minutes or award dates are inferred from neighbouring lots.
export const buyerPages: readonly Page[] = [
  {
    url: reggio(7),
    published: "2024-09-19",
    lots: [
      {
        cig: "B312BA58C7",
        title: "Mensa nelle scuole dell’infanzia e primarie · 2024–2027",
        award: ["4327", "2024-12-18"],
      },
    ],
    common: [
      {
        kinds: ["programme"],
        label: "Refezione scolastica nel programma acquisti 2024–2026",
        date: "2024-03-21",
        dateLabel: "Data della delibera di Giunta n. 93",
        note: "La decisione di contrarre richiama il programma allegato al DUP e il CUI S00301390795202300001.",
        source: "Comune · R.G. 1117/2024 · pag. 2",
      },
      decision("2024-08-09", 1117),
      selection(
        "2024-09-05",
        "Modifiche alla gara per la refezione scolastica",
        "R.G. 1173/2024 · pag. 1",
      ),
      selection(
        "2024-10-16",
        "Nomina del seggio e della commissione",
        "prot. 88964",
      ),
    ],
  },
  {
    url: reggio(50),
    published: "2024-11-13",
    // The municipal record 2026/2747 already documents the decision and award.
    lots: [
      {
        cig: "B43A3A975A",
        title: "Calabria Food & Tourism Academy · Lavori del primo lotto",
      },
    ],
    common: [],
  },
  {
    url: reggio(83),
    published: "2025-01-23",
    lots: [
      {
        cig: "B54AF21088",
        title: "Ristrutturazione del Centro per l’impiego in corso Numistrano",
        award: ["726", "2025-02-26"],
      },
    ],
    common: [
      {
        kinds: ["design"],
        label: "Approvato il progetto di fattibilità del Centro per l’impiego",
        date: "2023-03-31",
        note: "Delibera di Giunta n. 110 richiamata nella decisione di contrarre.",
        source: "Comune · R.G. 1924/2024 · pag. 3",
        context: true,
      },
      {
        kinds: ["design"],
        label: "Verifica e validazione del progetto esecutivo",
        date: "2024-12-30",
        dateLabel: "Protocollazione dei verbali",
        note: "Verbali n. 101289 e 101290 richiamati nella decisione di contrarre.",
        source: "Comune · R.G. 1924/2024 · pag. 4",
      },
      {
        ...decision("2024-12-31", 1924),
        kinds: ["design", "decision"],
        label: "Approvazione del progetto esecutivo e decisione di contrarre",
        source: "Comune · R.G. 1924/2024 · pagg. 1 e 8",
      },
      selection("2025-02-10", panel, "prot. 11516"),
    ],
  },
  {
    url: reggio(269),
    published: "2025-12-15",
    lots: [
      {
        cig: "B995BAAB29",
        title: "Efficienza energetica del Palazzo di Città",
        award: ["149", "2026-01-19"],
      },
    ],
    common: [
      {
        kinds: ["design"],
        date: "2025-05-12",
        label: "Incarico di progettazione del Palazzo di Città",
        note: "La determina di settore n. 177 riguarda il precedente incarico di progettazione, CIG B6C501D828.",
        source: "Comune · R.G. 2154/2025 · pag. 3",
        context: true,
      },
      {
        ...decision("2025-12-11", 2154),
        kinds: ["design", "decision"],
        label: "Approvazione del progetto esecutivo e decisione di contrarre",
        source: "Comune · R.G. 2154/2025 · pagg. 1 e 5",
      },
      selection("2025-12-30", panel, "prot. 102602"),
    ],
  },
  {
    url: reggio(309),
    published: "2026-03-06",
    lots: [
      {
        cig: "BAB04D8A03",
        title: "Gestione del nido di via Conforti · Lotto 1",
        award: ["2692", "2026-08-07"],
      },
      {
        cig: "BAB04D9AD6",
        title: "Gestione del nido di via Spartivento · Lotto 2",
        award: ["2692", "2026-08-07"],
      },
      {
        cig: "BAB04DABA9",
        title: "Gestione del nido di via Giovanni XXIII · Lotto 3",
        award: ["2692", "2026-08-07"],
      },
    ],
    common: [
      decision("2025-07-31", 1357),
      selection("2026-03-03", delegation, "R.G. 791/2026 · pag. 1"),
      selection("2026-03-27", commission, "prot. 27041"),
      selection("2026-03-30", panel, "prot. 27466"),
    ],
  },
  {
    url: reggio(318),
    published: "2026-03-19",
    lots: [
      {
        cig: "BADCF087C1",
        title: "Accoglienza e integrazione · Lotto 1, servizi ordinari",
        award: ["1817", "2026-05-25"],
      },
      {
        cig: "BADCF09894",
        title:
          "Accoglienza e integrazione · Lotto 2, minori stranieri non accompagnati",
        award: ["1817", "2026-05-25"],
      },
    ],
    common: [
      decision("2025-12-30", 2304),
      selection("2026-03-16", delegation, "R.G. 963/2026 · pag. 1"),
      selection("2026-04-08", panel, "prot. 29994"),
      selection("2026-04-16", commission, "prot. 32618"),
    ],
  },
  {
    url: reggio(375),
    published: "2026-06-11",
    lots: [
      {
        cig: "BBFD0397C6",
        title: "Gestione delle sanzioni della Polizia locale per tre anni",
        award: ["3304", "2026-10-13"],
      },
    ],
    common: [
      {
        kinds: ["design"],
        date: "2026-05-11",
        label: "Approvazione del progetto del servizio",
        note: "La decisione di contrarre richiama la determina R.G. 718.",
        source: "Comune · R.G. 751/2026 · pag. 1",
      },
      decision("2026-05-19", 751),
      selection(
        "2026-07-08",
        "Nomina del seggio e della commissione",
        "prot. 60520/2026",
      ),
    ],
  },
  {
    url: lamezia(67),
    published: "2026-09-10",
    lots: [
      {
        cig: "BCE993D62A",
        title: "Gestione dell’area camper in località Capizzaglie",
        award: ["D261026.001", "2026-10-26"],
      },
    ],
    common: [
      {
        ...decision(
          "2026-09-02",
          1373,
          "La nomina della commissione richiama la determina R.G. 1373 per la concessione dell’area camper.",
        ),
        source: "TuttoGare · atto D250926.001",
      },
      selection("2026-09-25", commission, "atto D250926.001"),
    ],
  },
  {
    url: lamezia(74),
    published: "2026-09-22",
    lots: [
      {
        cig: "BD04E6460B",
        title: "Sale consiliari · Digital Land, lotto 1",
        acts: digitalCommission,
        award: ["D301026.001", "2026-10-30"],
        notice: ["2026-10-27", "Verbali ed esito del lotto 1"],
      },
      {
        cig: "BD04E656DE",
        title: "Totem digitali interattivi · Digital Land, lotto 2",
        acts: digitalCommission,
        award: ["D281026.001", "2026-10-28"],
        notice: ["2026-10-23", "Verbali ed esito del lotto 2"],
      },
      {
        cig: "BD04E667B1",
        title:
          "Piazze digitali e biciclette elettriche · Digital Land, lotto 3",
        acts: digitalCommission,
        award: ["D291026.002", "2026-10-29"],
        notice: ["2026-10-23", "Verbali ed esito del lotto 3"],
      },
      {
        cig: "BD04E67884",
        title: "Schermi a LED · Digital Land, lotto 4",
        acts: digitalCommission,
        award: ["D281026.002", "2026-10-28"],
        notice: ["2026-10-21", "Verbali ed esito del lotto 4"],
      },
      {
        cig: "BD04E68957",
        title: "Videosorveglianza delle aree PIP · Digital Land, lotto 5",
        acts: digitalCommission,
        award: ["D291026.001", "2026-10-29"],
        notice: ["2026-10-23", "Verbali ed esito del lotto 5"],
      },
      {
        cig: "BD04E69A2A",
        title: "Auto elettriche · Digital Land, lotto 6",
        status: "Deserto",
        notice: [
          "2026-10-05",
          "Preavviso di mancata aggiudicazione del lotto 6",
        ],
      },
    ],
    common: [...smartArena, digitalLand],
  },
  {
    url: lamezia(76),
    published: "2026-09-22",
    lots: [
      {
        cig: "BD0E68E7E6",
        title: "Piattaforma digitale Lametino Digital Land",
        award: ["D281026.003", "2026-10-28"],
        notice: [
          "2026-10-28",
          "Pubblicato il primo verbale di gara del 22 ottobre",
        ],
      },
    ],
    common: [
      ...smartArena,
      digitalLand,
      selection("2026-10-19", commission, "atto D191026.001"),
    ],
  },
  {
    url: lamezia(93),
    published: "2026-10-14",
    lots: [
      {
        cig: "BD5BCB26DE",
        title:
          "Prodotti editoriali, grafici e multimediali per Smart Arena e il Patto territoriale lametino",
        award: ["D021126.001", "2026-11-02"],
        notice: ["2026-10-28", "Pubblicato il primo verbale di gara"],
      },
    ],
    common: [
      ...smartArena,
      digitalLand,
      selection("2026-10-27", commission, "atto D271026.001"),
    ],
  },
  {
    url: lamezia(110),
    published: "2026-11-28",
    lots: [
      {
        cig: "BE215BDA1C",
        title:
          "Ambiente immersivo per la promozione del territorio e di Smart Arena",
        status: "Aggiudicazione definitiva",
      },
    ],
    common: smartArena,
  },
];

export function buyerLot(cig: string) {
  return buyerPages
    .flatMap((page) => page.lots)
    .find((item) => item.cig === cig);
}
export function buyerOutcome(cig: string) {
  const lot = buyerLot(cig);
  if (lot?.status === "Deserto") return "DESERTA";
  if (lot?.status === "Aggiudicazione definitiva" || lot?.award)
    return "AGGIUDICATA";
  return null;
}
export function buyerActs(cig: string): JourneyEvent[] {
  const page = buyerPages.find(({ lots }) =>
    lots.some((lot) => lot.cig === cig),
  );
  if (!page) return [];
  const index = page.lots.findIndex((lot) => lot.cig === cig);
  const lot = page.lots[index];
  const multi = page.lots.length > 1;
  const source = multi ? `TuttoGare · lotto ${index + 1}` : "TuttoGare";
  const url = page.url;
  const events: JourneyEvent[] = page.common.map((act) => ({
    ...act,
    kinds: [...act.kinds],
    url: act.url ?? url,
    note:
      multi && !act.context
        ? [
            act.note,
            `L’atto riguarda la gara complessiva di ${page.lots.length} lotti.`,
          ]
            .filter(Boolean)
            .join(" ")
        : act.note,
  }));
  for (const act of lot.acts ?? [])
    events.push({ ...act, kinds: [...act.kinds], url });
  events.push({
    kinds: ["publication"],
    date: page.published,
    label: "Pubblicazione sul portale di gara",
    dateLabel: "Data di pubblicazione sul portale di gara",
    source,
    url,
    ...(multi && {
      note: `La data riguarda la gara complessiva. Questo CIG identifica il lotto ${index + 1}.`,
    }),
  });
  if (lot.notice) {
    events.push({
      kinds: ["selection"],
      date: lot.notice[0],
      dateLabel: "Data di pubblicazione dell’avviso",
      label: lot.notice[1],
      source: source + " · Avvisi",
      url,
    });
  }
  if (lot.status) {
    events.push({
      kinds: ["outcome"],
      date: null,
      label:
        lot.status === "Deserto"
          ? `Lotto ${index + 1} deserto`
          : "Il portale indica «Aggiudicazione definitiva»",
      note: "La scheda riporta lo stato senza indicare la data dell’atto.",
      source,
      url,
    });
  }
  if (lot.award) {
    events.push({
      kinds: ["award"],
      label: multi ? `Aggiudicazione del lotto ${index + 1}` : "Aggiudicazione",
      date: lot.award[1],
      dateLabel: "Data dell’atto di aggiudicazione",
      source: source + " · atto " + lot.award[0],
      url,
    });
  }
  return sortEvents(events);
}
