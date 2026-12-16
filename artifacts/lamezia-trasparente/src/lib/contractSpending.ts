export const spendingLabels = {
  scuola: "Scuola e infanzia",
  sociale: "Servizi sociali",
  mobilita: "Strade e mobilità",
  ambiente: "Ambiente e verde",
  energia: "Energia e utenze",
  territorio: "Edifici e territorio",
  cultura: "Cultura ed eventi",
  sport: "Sport",
  sicurezza: "Sicurezza pubblica",
  digitale: "Digitale e reti",
  comune: "Gestione comunale",
  altro: "Da classificare",
} as const;

export type SpendingKey = keyof typeof spendingLabels;

interface SpendingInput {
  title: string;
  headline?: string;
  anacTitle?: string;
  cpvCode?: string | null;
  cpvDescription?: string | null;
  description?: string | null;
}

function normalize(text: string): string {
  return text
    .replace(/&#(\d{2,4});/g, (_, code) => String.fromCharCode(Number(code)))
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

type Rule = [SpendingKey, RegExp];

// Prima la destinazione civica, poi il mezzo impiegato (ad es. software per la mensa).
const purposes: Rule[] = [
  [
    "scuola",
    /\b(?:scuol[ae]|scolastic[oaie]|scolastiche|asil[oi] nid[oi]|micro nid[oi]|nid[oi] comunal[ei]|gestione dei nidi|infanzia|istituto comprensivo|pedagogic[oaie]|scuolabus|prescolastica)\b/,
  ],
  [
    "sociale",
    /\b(?:servizi sociali|intervento sociale|assistenza sociale|protezione internazionale|msna|disabili(?:ta)?|inclusione sociale|centro anziani|senza dimora)\b/,
  ],
  [
    "sport",
    /\b(?:sport|sportiv[oaie]|stadio|basket|pallacanestro|piscina comunale|campo (?:da |di )?calcio)\b/,
  ],
  [
    "sicurezza",
    /\b(?:polizia|protezione civile|video ?sorveglianza|sicurezza urbana|gestione delle violazioni|codice della strada)\b/,
  ],
  [
    "comune",
    /\b(?:elettoral[ei]|elezioni|referendum|seggi|referendari[aoie]|tributi|tari|buoni pasto|dipendenti comunali|consiglio comunale)\b/,
  ],
  [
    "mobilita",
    /\b(?:viabilita|strad[ae]|stradal[ei]|mobilita(?! (?:del personale|dei dipendenti))|parcheggio?|trasporto pubblico|pist[ae] ciclabil[ei]|semafor[oi]|marciapied[ei]|bituminos[oaie])\b/,
  ],
  [
    "ambiente",
    /\b(?:rifiuti|raccolta differenziata|igiene urbana|fognatur[ae]|fognari[oaie]|torrent[ei]|verde (?:pubblico|urbano)|area verde|aree verdi|zone verdi|pineta|disinfestazione|derattizzazione|bonifica ambientale)\b/,
  ],
  [
    "cultura",
    /\b(?:cultura|culturale|(?:iniziative|manifestazioni|attivita|beni|servizi|eventi) culturali|bibliotec(?:a|he)|bibliopoint|lettura|libr[oi]|teatr[oi]|cinema|castello|muse[oi]|turis[mt]\w*|tourism|camper|luminarie|festivita|fest[ae] (?:patronal[ei]|religios[ae])|natale|capodanno|concert[oi]|fier[ae]|fieristic\w*|espositiv[oaie]|spettacol[oi]|organizzazione (?:di (?:un )?|dell |degli )event[oi])\b/,
  ],
  [
    "energia",
    /\b(?:energia|efficientamento energetico|efficienza energetica|eco ?efficienza|illuminazione pubblica|gas metano|gas naturale|gasolio|utenze elettriche|fotovoltaic[oaie])\b/,
  ],
  [
    "digitale",
    /\b(?:digital[ei]|informatic[oaie]|informatiche|software|computer|voip|telefonic[oaie]|telefonia|connettivita|internet|apparati di rete|wi ?fi|led wall|digitalizzazione|piattaforma (?:b2b|ai|informatica)|cloud|banche dati)\b/,
  ],
  [
    "territorio",
    /\b(?:immobil[ei]|edific(?:io|i)|edilizi[ao]|patrimonio (?:immobiliare|e del territorio)|ben[ei] confiscat[oi]|manufatt[oi]|riqualificazione|rigenerazione urbana|piano strutturale|piano operativo temporale|urbanistic[oaie]|ascensor[ei]|serramenti|impianti termici|catastal[ei]|opere pubbliche|oopp)\b/,
  ],
  [
    "comune",
    /\b(?:postal[ei]|notifica|affissioni|stampa|contabilita|contabil[ei]|fiscal[ei]|assicurativ[oaie]|polizz[ae]|ragioneria|fotocopiator[ie]|automezzi comunali|uffici (?:comunali|del comune)|personale comunale|uscieri|consiliar[ei]|facchinaggio|toga forense|supporto al rup|esecuzione dei contratti pubblici)\b/,
  ],
];

// I prefissi specifici precedono le famiglie più ampie. I codici trasversali
// (es. 92000000, attività culturali e sportive) non bastano per decidere.
const cpvFamilies: Rule[] = [
  ["scuola", /^(?:45214|555231|55524|3916|801|802)/],
  ["sociale", /^(?:853|331962)/],
  ["sport", /^(?:926|374|45236|452122)/],
  ["sicurezza", /^(?:323235|341142|358112)/],
  ["mobilita", /^(?:45233|452233|34992|713112|441136)/],
  ["ambiente", /^(?:904|905|773|45246|90921)/],
  ["energia", /^(?:652|653|71314|091|093)/],
  ["cultura", /^(?:7995|923|925|22113|71351914|55221)/],
  ["digitale", /^(?:72|302|324|325|32322|48|642)/],
  ["comune", /^(?:641|665|792|30199|30121|798|7994|79411|79412|909192|98392)/],
  ["territorio", /^(?:710|712|713|45|507|716314|909112)/],
];

function match(rules: Rule[], value: string): SpendingKey | undefined {
  return rules.find(([, pattern]) => pattern.test(value))?.[0];
}

/** Ambito indicativo della spesa, distinto dal tipo di appalto e dalla classificazione di bilancio. */
export function spendingCategory(input: SpendingInput): SpendingKey {
  const subject = [
    input.headline,
    input.title,
    input.anacTitle,
    input.description,
  ]
    .map((text) => normalize(text ?? ""))
    .join(" | ");
  // Nei lavori su più strutture, nessuna singola destinazione rappresenta l'intera spesa.
  const mixedBuildings =
    (/\b(?:scuola|asilo nido)\b/.test(subject) &&
      /\b(?:palazzo municipale|centro anziani)\b/.test(subject)) ||
    (/\bimmobili pubblici\b/.test(subject) &&
      /\b(?:sociali e culturali|culturali e sportive)\b/.test(subject));
  if (mixedBuildings) return "territorio";

  const purpose = match(purposes, subject);
  if (purpose) return purpose;

  const code = input.cpvCode?.trim() ?? "";
  if (/^\d{8}(?:-\d)?$/.test(code)) {
    const family = match(cpvFamilies, code);
    if (family) return family;
  }
  const cpvText = normalize(input.cpvDescription ?? "");
  if (/\bculturali e sportivi\b/.test(cpvText)) return "altro";
  return match(purposes, cpvText) ?? "altro";
}
