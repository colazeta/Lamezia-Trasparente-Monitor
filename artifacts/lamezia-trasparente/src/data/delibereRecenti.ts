import index from "../../../../data/public/albo/delibere-jcitygov.json";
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
    organ: "consiglio",
    number: "91",
    date: "2026-11-03",
    title: "Approvazione del piano di riequilibrio finanziario pluriennale",
    theme: bilancio,
    url: avviso,
  },
  {
    organ: "consiglio",
    number: "92",
    date: "2026-11-03",
    title: "Variazione del bilancio di previsione 2026–2028",
    theme: bilancio,
    url: avviso,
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

export const delibereRecenti: DeliberaListItem[] = [
  ...index.records.map((r): DeliberaListItem => {
    if (r.organ !== "giunta" && r.organ !== "consiglio")
      throw new Error("Organo sconosciuto");
    const id = "albo-" + r.registration.replace("/", "-");
    const entry = reviewed[r.registration];
    const copy =
      r.organ === "giunta" && entry?.number === r.number ? entry : null;
    return {
      ...base(
        id,
        r.organ,
        copy?.title ?? "Oggetto non riprodotto",
        copy?.theme,
      ),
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
