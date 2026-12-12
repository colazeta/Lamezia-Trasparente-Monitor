import { contractActPdf } from "./contractActEvidence";
import type { JourneyEvent, Kind } from "./contractJourney";

type Citation = {
  publication: string;
  digest: string;
  determination: string;
  facts: [
    kind: Kind,
    date: string | null,
    page: number,
    label: string,
    detail?: Pick<JourneyEvent, "note" | "dateLabel" | "context">,
  ][];
};

// Manual review of the antecedents explicitly recounted by the citing act.
// Check sha256sum against digest, then read the subject and the cited PDF page
// with pdftotext -layout -f N -l N FILE -. Dates refer to the events described
// on that page. "determination" identifies the later document available to read.
// An undated invitation or offer keeps date: null, even when the act is dated.
// Never transfer an award from a framework agreement or a neighbouring lot.
const citations: Record<string, Citation> = {
  "80442759B9": {
    publication: "2026/2736",
    digest: "1e23cabcc269bc29a7d85692de54f0623f38653295a0e5630286e077e54a8eb9",
    determination: "144 del 20/08/2026",
    facts: [
      [
        "programme",
        "2017-01-04",
        1,
        "Il decreto n. 3 include il plesso A della scuola media di Sant’Eufemia tra gli interventi finanziati dal Patto per lo sviluppo della Calabria",
        { context: true },
      ],
      [
        "selection",
        "2019-06-28",
        1,
        "La determina R.G. n. 638 indice la gara aperta per l’adeguamento sismico ed energetico del plesso A",
      ],
      [
        "award",
        "2021-03-17",
        1,
        "Il Settore tecnico aggiudica i lavori con la determina n. 37",
        {
          note: "Registrata il 23 marzo al n. 289. L’aggiudicazione è dichiarata efficace il 26 maggio 2021.",
        },
      ],
    ],
  },
  B9E7D56EB2: {
    publication: "2026/2733",
    digest: "e68c2842bd0a0f642e107d82fca4b7a8b392ef9ed68d1a9da2fa3cb4c50ba89e",
    determination: "143 del 19/08/2026",
    facts: [
      [
        "invitation",
        "2026-01-09",
        5,
        "Il Comune invia su MePA la richiesta di offerta n. 5963835 per i servizi archeologici a San Teodoro, lotto 1",
        { note: "Alla richiesta è allegato l’ordine di attivazione n. 5." },
      ],
      [
        "other",
        "2026-03-12",
        5,
        "Il Settore tecnico firma l’ordine di attivazione n. 5",
      ],
      [
        "award",
        "2026-03-17",
        5,
        "La determina n. 31 (R.G. n. 405) affida la verifica archeologica e l’assistenza agli scavi",
        {
          dateLabel: "Determina di affidamento",
          note: "La data si riferisce alla determina comunale di affidamento.",
        },
      ],
      [
        "other",
        "2026-06-22",
        5,
        "L’operatore firma il contratto",
        {
          note: "Il Comune ne indica la conclusione su MePA il 7 luglio 2026.",
        },
      ],
    ],
  },
  BCC389A2DD: {
    publication: "2026/2762",
    digest: "71a38e9a3bb026b05931a8e6e0a89561c1d92d2ba3b5cdeeac958fa54b8d4ecf",
    determination: "147 del 25/08/2026",
    facts: [
      [
        "selection",
        "2026-08-23",
        10,
        "Il Comune avvia su MePA la trattativa diretta n. 6530946 per l’attestazione energetica della scuola di via delle Rose",
      ],
      [
        "offer",
        null,
        11,
        "L’operatore presenta su MePA l’offerta di 4.600 € oltre IVA e oneri previdenziali",
        {
          note: "La determina conferma il rispetto del termine senza indicare il giorno di presentazione.",
        },
      ],
    ],
  },
  BCBA16AF4C: {
    publication: "2026/2746",
    digest: "7e72675ef147e077273c5c510ba42acd1b57e8b0d908f1cc88af6ad7ddd9ec0c",
    determination: "343 del 20/08/2026",
    facts: [
      // Page 7 ties RdO 6525014 to this CIG. Pages 2–3 cite a separate
      // construction contract whose procedure cannot be attributed here.
      [
        "invitation",
        null,
        5,
        "Invito su MePA per la direzione lavori e la sicurezza dell’area camper di Capizzaglie",
        {
          note: "La determina associa la richiesta di offerta n. 6525014 a questo CIG a pagina 7. Non indica il giorno dell’invito.",
        },
      ],
      [
        "offer",
        null,
        6,
        "L’operatore presenta un’offerta di 19.800 € oltre oneri contributivi e IVA se dovuta",
        {
          note: "La determina riporta l’importo dell’offerta senza precisare la data.",
        },
      ],
    ],
  },
  B24820344C: {
    publication: "2026/2784",
    digest: "a21b69ffcc755b60e02551cb01688e50d5ab340db58e114db2a99b18d1aeaffa",
    determination: "86 del 21/08/2026",
    facts: [
      [
        "allocation",
        "2024-07-30",
        1,
        "La determina di settore n. 38 impegna la spesa per il router e per tre anni di servizi telefonici",
        {
          note: "Registrata il 6 agosto 2024 al n. 1071. Il servizio è attivato il 12 novembre.",
        },
      ],
    ],
  },
  B10F05AA17: {
    publication: "2026/2785",
    digest: "0c9b320273572985286f49b1e105f2e74f83f65fa27e8c4751a2c63e08007216",
    determination: "87 del 21/08/2026",
    facts: [
      [
        "allocation",
        "2024-03-28",
        1,
        "La determina di settore n. 19 impegna la spesa per tre anni di connettività del centro elaborazione dati e delle sedi periferiche",
        {
          note: "Registrata il 29 marzo al n. 424. Il Comune corregge il CIG il 2 aprile.",
        },
      ],
      [
        "other",
        "2024-04-02",
        1,
        "La determina R.G. n. 431 rettifica soltanto il CIG della determina n. 424, indicando B10F05AA17",
      ],
    ],
  },
  B94F3C7834: {
    publication: "2026/2798",
    digest: "ff86900ca6aec1bffb6f9db397d2dbafc398fdba474f070dd3bee78e4941b82f",
    determination: "324 del 07/08/2026",
    facts: [
      // The period already began in November. This is not a preparatory step.
      [
        "other",
        "2025-12-02",
        1,
        "La determina di settore n. 458 impegna la spesa per l’energia elettrica degli immobili comunali in salvaguardia",
        {
          note: "Registrata il 5 dicembre al n. 2096, riguarda il periodo da novembre 2025 a giugno 2026.",
        },
      ],
    ],
  },
  BA17F7B9CE: {
    publication: "2026/2797",
    digest: "fce4ffa05c5fd1c050b23281a9c659cd6ed6007f431839f3c232955cbd09f42c",
    determination: "37 del 28/01/2026",
    facts: [
      [
        "invitation",
        "2025-12-30",
        3,
        "Il Comune chiede un preventivo per i libri della biblioteca comunale (prot. n. 101059)",
      ],
      [
        "offer",
        "2026-01-13",
        3,
        "Il Comune riceve l’offerta per la fornitura dei libri (prot. n. 2774)",
        { dateLabel: "Offerta ricevuta" },
      ],
    ],
  },
  BA19CCDBF3: {
    publication: "2026/2802",
    digest: "416200bae87134717ef8d5389e3eecce06d8f4a7b774303690ec7c24892f0e54",
    determination: "38 del 28/01/2026",
    facts: [
      [
        "invitation",
        "2025-12-30",
        3,
        "Il Comune chiede un preventivo per i libri della biblioteca comunale (prot. n. 101057)",
      ],
      [
        "offer",
        "2026-01-12",
        3,
        "Il Comune riceve l’offerta per la fornitura dei libri (prot. n. 2314)",
        { dateLabel: "Offerta ricevuta" },
      ],
      [
        "offer",
        "2026-01-13",
        3,
        "Il Comune registra un’integrazione dell’offerta (prot. n. 3031)",
        { dateLabel: "Offerta integrata" },
      ],
    ],
  },
  BBD93EF334: {
    publication: "2026/2799",
    digest: "d7106c9ca47af7e33409415d50dfb0123624ea128e7673991fd15330ccdefa32",
    determination: "322 del 05/08/2026",
    facts: [
      [
        "programme",
        "2026-05-20",
        1,
        "La Giunta dà indirizzi per organizzare le feste patronali (delibera n. 143)",
        {
          context: true,
          note: "L’indirizzo riguarda l’insieme delle feste. Il Comune lo richiama nell’affidamento per luminarie e palchi.",
        },
      ],
      [
        "award",
        "2026-05-29",
        1,
        "Con la determina n. 201 (R.G. n. 837) il Comune affida il servizio di luminarie e l’allestimento dei palchi",
        { dateLabel: "Determina di affidamento" },
      ],
    ],
  },
  BCD358274C: {
    publication: "2026/2847",
    digest: "84d0ea9d42633daa9fa745d33fde2a99250b8afcecc06ec838a625af96d1fe76",
    determination: "355 del 02/09/2026",
    facts: [
      [
        "invitation",
        "2026-08-26",
        2,
        "Il Comune invita a presentare un’offerta su MePA per la polizza del Palazzetto dello Sport (richiesta n. 6536095)",
      ],
    ],
  },
  A01D5289C5: {
    publication: "2026/2732",
    digest: "76b73980df65098c7c6b8a9b23b46b57e460900817bf17f454aad25a4988e49c",
    determination: "142 del 19/08/2026",
    facts: [
      // The subject distinguishes "CIG CONTRATTO SPECIFICO" from "CIG AQ".
      [
        "other",
        "2025-12-22",
        6,
        "La determina R.G. n. 2266 approva il nuovo schema del contratto specifico per San Teodoro, lotto 1",
        {
          note: "Sostituisce lo schema allegato all’ordine di attivazione n. 1. La stipula segue il 24 dicembre.",
        },
      ],
    ],
  },
};

export function earlierPdf(cig: string): JourneyEvent[] {
  const key = cig.trim().toUpperCase();
  if (!Object.hasOwn(citations, key)) return [];
  const { publication, digest, determination, facts } = citations[key]!;
  const path = contractActPdf(publication);
  if (!path?.endsWith(`/${digest}.pdf`)) return [];
  return facts.map(([kind, date, page, label, detail]) => ({
    kinds: [kind],
    date,
    label,
    ...detail,
    source: `Albo ${publication} · pag. ${page} · determina n. ${determination}`,
    url: `${path}#page=${page}`,
  }));
}
