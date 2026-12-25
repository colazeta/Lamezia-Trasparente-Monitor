import index from "../../../../data/public/albo/delibere-jcitygov.json";
import {
  ALBO_RECORDS,
  alboRegister,
  findPublication,
  officialRecordHref,
  publicationId,
  themeName,
  topicOf,
} from "../lib/alboRegister";
import type { DeliberaListItem } from "@/lib/delibereView";

export const ALBO_DELIBERE_URL = index.officialUrl;
const bilancio = [
  "bilancio_tributi",
  "Bilancio, tributi e partecipate",
] as const;
const scuola = ["scuola_educazione", "Scuola, educazione e infanzia"] as const;
const cultura = [
  "cultura_sport_turismo",
  "Cultura, sport, turismo ed eventi",
] as const;
const servizi = ["servizi_civici", "Servizi civici e cimiteriali"] as const;
type Theme = readonly [string, string];
type Reviewed = {
  number: string;
  detail: string;
  title: string;
  theme?: Theme;
};

// Editorial summaries, checked individually against the municipal register.
// Never fall back to the raw subject, a person’s name or a document URL.
const reviewed: Record<string, Reviewed> = {
  "2026/4201": {
    number: "310",
    detail: "295297",
    title:
      "Fabbrica – Spazi Civici per la Gioventù: approvata la partecipazione del Comune",
  },
  "2026/4107": {
    number: "307",
    detail: "292756",
    title:
      "Costabile Futuro: €50.000 regionali e approvato lo schema d’accordo con il Sistema Bibliotecario",
    theme: cultura,
  },
  "2026/4059": {
    number: "306",
    detail: "292298",
    title:
      "Patrocinio e contributi per le manifestazioni sportive del 13, 20 e 27 dicembre",
    theme: cultura,
  },
  "2026/4058": {
    number: "305",
    detail: "292295",
    title: "Variazione d’urgenza al bilancio di previsione 2026–2028",
    theme: bilancio,
  },
  "2026/4028": {
    number: "304",
    detail: "291500",
    title: "Variazione d’urgenza al bilancio di previsione 2026–2028",
    theme: bilancio,
  },
  "2026/4014": {
    number: "302",
    detail: "290774",
    title:
      "Asilo nido Estia, approvato il progetto esecutivo delle opere supplementari",
    theme: scuola,
  },
  "2026/4013": {
    number: "303",
    detail: "290771",
    title:
      "Asilo nido Nike, approvato il progetto esecutivo delle opere supplementari",
    theme: scuola,
  },
  "2026/3991": {
    number: "301",
    detail: "289887",
    title:
      "PIAO 2026–2028, modifica del piano triennale dei fabbisogni di personale",
  },
  "2026/3968": {
    number: "296",
    detail: "289180",
    title:
      "Uffici separati di stato civile, istituzione e convenzione per i locali in comodato gratuito",
    theme: servizi,
  },
  "2026/3967": {
    number: "295",
    detail: "289177",
    title:
      "Agorà Calabria, finanziamento del progetto Archaeological Community e indirizzi per la gestione",
    theme: cultura,
  },
  "2026/3966": {
    number: "294",
    detail: "289174",
    title: "Indirizzi per il progetto «Lamezia che incanta – Le voci di Ligea»",
    theme: cultura,
  },
  "2026/3965": {
    number: "293",
    detail: "289171",
    title: "Adozione della relazione sulla performance 2025",
  },
  "2026/3906": {
    number: "292",
    detail: "288072",
    title: "Variazione d’urgenza al bilancio di previsione 2026–2028",
    theme: bilancio,
  },
  "2026/3901": {
    number: "287",
    detail: "288053",
    title:
      "TARI 2027, proposta al Consiglio sulle tariffe provvisorie in attesa del piano economico finanziario",
    theme: bilancio,
  },
  "2026/3900": {
    number: "286",
    detail: "288051",
    title:
      "Istituzione del tavolo per il turismo e attivazione dell’osservatorio sui flussi turistici",
    theme: cultura,
  },
  "2026/3899": {
    number: "285",
    detail: "288049",
    title:
      "Imposta di soggiorno, proposta al Consiglio per l’istituzione e il regolamento",
    theme: bilancio,
  },
  "2026/3897": {
    number: "283",
    detail: "288045",
    title: "Variazione del bilancio di previsione 2026–2028",
    theme: bilancio,
  },
  "2026/3895": {
    number: "281",
    detail: "288038",
    title: "Canone unico patrimoniale, tariffe per il 2027",
    theme: bilancio,
  },
  "2026/3894": {
    number: "280",
    detail: "288036",
    title:
      "Addizionale comunale IRPEF, proposta al Consiglio di confermare l’aliquota per il 2027",
    theme: bilancio,
  },
  "2026/3893": {
    number: "279",
    detail: "288034",
    title: "IMU, proposta al Consiglio di confermare le aliquote per il 2027",
    theme: bilancio,
  },
};

// Amministrazione trasparente has separate dates and identifiers. The
// register allows reading its list and CSV, not individual detail links.
const register =
  "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-p/-/papca/igrid/4807/3649";
const provisions = [
  [
    "giunta",
    "248",
    "2026-10-15",
    "2026-10-15",
    "Adozione del piano delle alienazioni e valorizzazioni immobiliari per il 2027",
  ],
  [
    "giunta",
    "249",
    "2026-10-15",
    "2026-10-15",
    "Adeguamento delle tariffe dei servizi a domanda individuale",
  ],
  ["giunta", "250", "2026-10-15", "2026-10-15", null],
  ["giunta", "251", "2026-10-19", "2026-10-21", null],
  [
    "consiglio",
    "88",
    "2026-11-03",
    "2026-11-27",
    "Ratifica della variazione urgente al bilancio 2026–2028 adottata con delibera di Giunta n. 244",
  ],
  [
    "consiglio",
    "89",
    "2026-11-03",
    "2026-11-27",
    "Ratifica della variazione al bilancio 2026–2028 adottata con delibera di Giunta n. 245",
  ],
  [
    "consiglio",
    "90",
    "2026-11-03",
    "2026-11-27",
    "Approvazione del piano delle alienazioni e valorizzazioni immobiliari per il 2027",
  ],
  [
    "consiglio",
    "91",
    "2026-11-03",
    "2026-11-27",
    "Approvazione del piano di riequilibrio finanziario pluriennale",
  ],
  [
    "consiglio",
    "92",
    "2026-11-03",
    "2026-11-27",
    "Variazione del bilancio di previsione 2026–2028",
  ],
] as const;

// An explicit citation in a municipal document is not a publication at the Albo.
const avviso =
  "https://comune.lamezia-terme.cz.it/s3/3458/allegati/avviso_signed-funzionarioamm.pdf";
const determina =
  "https://comune.lamezia-terme.cz.it/s3/3458/allegati/dorota/natale-2026-2027-in-fieri/copia_attoesecutivo_n_1566_prop_2026_2764_1.pdf";
const citations = [
  {
    organ: "giunta",
    number: "233",
    date: "2026-09-30",
    title: "Variazione del piano esecutivo di gestione 2026–2028",
    theme: bilancio,
    url: avviso,
  },
  {
    organ: "giunta",
    number: "241",
    date: "2026-09-30",
    title:
      "Approvazione del piano integrato di attività e organizzazione (PIAO) 2026–2028",
    theme: null,
    url: avviso,
  },
  {
    organ: "consiglio",
    number: "87",
    date: "2026-11-03",
    title: "Approvazione del bilancio consolidato 2025",
    theme: bilancio,
    url: determina,
  },
  {
    organ: "giunta",
    number: "244",
    date: "2026-10-08",
    title:
      "Variazione urgente al bilancio 2026–2028, citata dal Consiglio nella delibera n. 88",
    theme: bilancio,
    url: register,
  },
  {
    organ: "giunta",
    number: "245",
    date: "2026-10-08",
    title:
      "Variazione al bilancio 2026–2028, citata dal Consiglio nella delibera n. 89",
    theme: bilancio,
    url: register,
  },
  {
    organ: "giunta",
    number: "275",
    date: "2026-11-18",
    title:
      "Linee guida per il cartellone degli eventi da dicembre 2026 a gennaio 2027",
    theme: cultura,
    url: determina,
  },
] as const;

function base(
  id: string,
  organ: "giunta" | "consiglio",
  subject: string,
  theme?: Theme | null,
) {
  return {
    id,
    publicId: id,
    dedupeKey: "public:" + id,
    organ,
    subject,
    searchText: subject,
    actType: "Delibera di " + organ,
    office: null,
    themeId: theme?.[0] ?? null,
    themeLabel: theme?.[1] ?? null,
    isNew: false,
    internalHref: null,
    attachments: [],
    archivedDocumentPath: null,
    publicNote: null,
    privacyRisk: "medium" as const,
  };
}

/** Senza una sintesi controllata resta l’argomento del registro dell’Albo. */
function fromRegister(id: string): readonly [string, Theme | null] {
  const record = findPublication(id);
  const topic = record && topicOf(record);
  const theme = themeName(topic?.tema);
  return [
    topic?.nome ?? "Oggetto non riprodotto",
    topic && theme ? [topic.tema, theme] : null,
  ];
}

/** Ogni delibera vista all’Albo, anche se nessuno l’ha ancora riassunta. */
const indexed = new Set(index.records.map((r) => r.registration));
const fromAlbo = ALBO_RECORDS.flatMap((r): DeliberaListItem[] => {
  const organ = /^delibera-(giunta|consiglio)$/.exec(r.kind)?.[1] as
    | "giunta"
    | "consiglio"
    | undefined;
  if (!organ || !r.act || indexed.has(r.number)) return [];
  const id = publicationId(r.number);
  return [
    {
      ...base(id, organ, ...fromRegister(id)),
      origin: "jcitygov",
      actNumber: r.act.number,
      actDate: r.act.date,
      publicationNumber: r.number,
      publicationStart: r.start,
      publicationEnd: r.end,
      sourceUrl: officialRecordHref(r),
      verificationStatus: "official_source_acquired",
      lastObservedAt:
        r.source === "jcitygov" ? alboRegister.observedAt.slice(0, 10) : null,
      publicVisibility: "metadata_only",
    },
  ];
});

export const delibereRecenti: DeliberaListItem[] = [
  ...fromAlbo,
  ...index.records.map((r): DeliberaListItem => {
    if (r.organ !== "giunta" && r.organ !== "consiglio")
      throw new Error("Organo sconosciuto");
    const id = "albo-" + r.registration.replace("/", "-");
    const entry = reviewed[r.registration];
    const copy =
      r.organ === "giunta" && entry?.number === r.number ? entry : null;
    return {
      ...(copy
        ? base(id, r.organ, copy.title, copy.theme)
        : base(id, r.organ, ...fromRegister(id))),
      origin: "jcitygov",
      actNumber: r.number,
      actDate: r.actDate,
      publicationNumber: r.registration,
      publicationStart: r.start,
      publicationEnd: r.end,
      sourceUrl: copy
        ? "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/" +
          copy.detail
        : null,
      verificationStatus: "official_source_acquired",
      lastObservedAt: r.observedOn,
      publicVisibility: copy
        ? "publishable_with_minimisation"
        : "metadata_only",
    };
  }),
  ...provisions.map(
    ([organ, number, date, start, title]): DeliberaListItem => ({
      ...base(
        ["trasparenza", organ, date.slice(0, 4), number].join("-"),
        organ,
        title ?? "Oggetto non riprodotto",
        title ? bilancio : null,
      ),
      origin: "trasparenza",
      actNumber: number,
      actDate: date,
      publicationNumber: null,
      publicationStart: start,
      publicationEnd: "2031-12-31",
      sourceUrl: register,
      verificationStatus: "official_source_acquired",
      lastObservedAt: "2026-12-13",
      publicVisibility: title
        ? "publishable_with_minimisation"
        : "metadata_only",
    }),
  ),
  ...citations.map(
    (c): DeliberaListItem => ({
      ...base(
        ["citazione", c.organ, c.date.slice(0, 4), c.number].join("-"),
        c.organ,
        c.title,
        c.theme,
      ),
      origin: "citation",
      actNumber: c.number,
      actDate: c.date,
      publicationNumber: null,
      publicationStart: null,
      sourceUrl: c.url,
      verificationStatus: null,
      lastObservedAt: "2026-12-13",
      publicVisibility: "publishable_with_minimisation",
    }),
  ),
];
