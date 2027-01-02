import { Telescope } from "lucide-react";
import { OBSERVATORY } from "@/components/layout/branches";
import { atlases } from "@/components/atlas/editions";
import { SERVICE_NOTICE_META, isServiceNoticeCurrent, type ServiceNoticeKey } from "@/lib/serviceNoticeRegistry";
import { SERVICE_FRAGMENT_IDS } from "@/lib/serviceFragments";
import birthReference from "@/data/generated/lameziaIstatRcs2026.json";
import { ispraWasteSnapshot, ispraWasteTerritorialComparison, ispraWasteComparisonAvailable } from "@/data/ispraWasteSnapshot";
import citizenshipReference from "@/data/generated/lameziaIstatRcsCitizenship2026.json";
import {
  COMMAND_PALETTE_GROUPS,
  getNavItemStateLabel,
  publicSectionLabel,
  type NavItem,
} from "@/components/layout/navSections";

const rentTerms = ["affitti", "affitto", "locazione", "locazioni", "canoni"];
const housingTerms =
  "immobiliare casa case immobili prezzi abitare zone omi quotazioni";

export const sectionAliases: Record<string, string> = {
  "/convocazioni":
    "calendario eventi riunioni orari video rassegna stampa articoli",
  "/albo/": "atti pubblicazioni ordinanze determine concorsi",
  "/contratti":
    "gare appalti cig fornitori pagamenti soglie europee ue istogramma importi affidamento diretto",
  "/incarichimetro":
    "white list whitelist prefettura rating legalità agcm imprese operatori economici",
  "/promessometro":
    "promesse elettorali programma sindaco impegni riscontri risultati",
  "/atlante-territoriale": [housingTerms, "vendite", ...rentTerms].join(" "),
  "/pnrr": "opere finanziate fondi europei cup",
  "/accesso-civico": "richiesta documenti foia chiedere un documento",
  "/atlante-elettorale": "elezioni voti sezioni risultati comunali mappa",
  "/amministratori":
    "sindaco assessori consiglieri giunta preferenze sezioni voti proposte",
  "/segnalazioni": "segnalare un problema disservizio buche",
  "/opendata": "aeroporto clima popolazione famiglie turismo mobilità dataset",
};

export function normalise(text: string) {
  return text
    .toLocaleLowerCase("it")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function section(item: NavItem, group: string) {
  return {
    href: item.href,
    label: publicSectionLabel(item.href, item.label),
    icon: item.icon,
    group,
    keywords: [item.label, item.keywords, sectionAliases[item.href]].join(" "),
    statusLabel:
      item.state === "available" ? undefined : getNavItemStateLabel(item),
  };
}

// Housing is a view of the territorial atlas, not a separate public route.
const housing = atlases.housing;
const rentalsHref = housing.href + "&mercato=rent";
const serviceSearch = {
  tax: { keywords: "rottamazione quinquies enti territoriali tributi", signals: [["rottamazione"]] },
  imu: { keywords: "saldo imu 2026 versamento aliquote", signals: [["saldo", "imu"]] },
  salvatore: { keywords: "via santissimo ss salvatore trento divieti viabilita 15 16 dicembre", signals: [["salvatore","divieti"],["trento","divieti"],["salvatore","viabilita"],["trento","viabilita"],["salvatore","trento"]] },
  card: { keywords: "carta dedicata a te primo acquisto 500 euro", signals: [["carta", "dedicata"], ["carta", "500"]] },
  aep: { keywords: "danni alle attivita economiche produttive contributo eventi 2023 2024 c1 aep", signals: [["danni", "attivita"], ["aep"]] },
  schoolEnrollment: { keywords: "iscrizione iscrizioni scuola scuole scolastiche scolastica primaria secondaria infanzia unica online domanda domande di alla alle anno scolastico", signals: [["unica"], ...["iscrizione","iscrizioni"].flatMap(word => ["scuola","scuole","scolastiche","scolastica","primaria","secondaria","infanzia"].map(school => [word,school]))] },
  schoolMeals: { keywords: "mensa refezione ristorazione scolastica scolastico scuola menu menù tariffe tariffa isee iscrizioni iscrizione dieta diete speciali pasto pasti portale genitori 2026 2027", signals: [["mensa","scolastica"],["refezione"],["menu","mensa"],["menu","scolastico"],["tariffe","mensa"],["iscrizione","mensa"],["iscrizioni","mensa"],["portale","genitori"],["dieta","mensa"],["diete","mensa"]] },
  voucher: { keywords: "voucher trasporto scolastico alunni studenti disabilita disabili scuola 2026 2027 domanda contributo", signals: [["voucher", "trasporto"], ["trasporto", "disabilita"], ["trasporto", "disabili"]] },
  holiday: { keywords: "natale insieme proposte cartellone eventi manifestazione interesse organizzatori 2026 2027", signals: [["natale","proposte"],["cartellone","proposte"]] },
  offices: { keywords: "orari uffici comunali natale chiusura festivita dicembre 2026", signals: [["orari","uffici","natale"],["chiusura","uffici"],["orari","uffici","festivita"]] },
  housing: { keywords: "una casa per tutti contributo affitto mensilita liquidate pagamento", signals: [["casa", "tutti"], ["mensilita", "affitto"]] },
  market: { keywords: "mercato di via misiani anticipato 4 6 gennaio 2027 mercoledi", signals: [["mercato", "misiani"]] },
  piao: { keywords: "consultazione piao 2027 2029 osservazioni cittadini associazioni pec rischi corruttivi trasparenza", signals: [["consultazione","piao"],["osservazioni","piao"]] },
  piaoInclusion: { keywords: "consultazione piao inclusione accessibilita 2027 2029 osservazioni associazioni runts disabilita", signals: [["piao","inclusione"],["piao","accessibilita"],["piao","runts"],["consultazione","piao"],["osservazioni","piao"]] },
  rent: { keywords: "contributo affitto affitti 2026 2027 domanda bando sostegno locazione ise isee", signals: [["contributo","affitto"],["contributo","affitti"],["bando","affitto"],["contributo","locazione"]] },
  poverty: { keywords: "buono servizio contro la povertà povertà esiti domande 2026 servizi residenziali", signals: [["buono","povertà"],["esiti","povertà"]] },
  welfareTraining: { keywords: "welfare di comunità formazione laboratorio mediazione conflitti iscrizioni", signals: [["welfare","formazione"],["welfare","laboratorio"],["mediazione","conflitti"]] },
  welfare: { keywords: "welfare locale avvio tavoli tematici terzo settore", signals: [["welfare","tavoli"],["tavoli","tematici"]] },
  fees: { keywords: "diritti di segreteria sue suap edilizia tariffario cila scia", signals: [["diritti","segreteria"],["tariffario","sue"],["tariffario","suap"]] },
  levyRegister: { keywords: "lista liste leva 2010 2027 iscrizione manifesto anagrafe domicilio", signals: [["lista","leva"],["liste","leva"],["leva","2010"],["leva","manifesto"],["iscrizione","leva"]] },
  cie: { keywords: "carta d identita cartacea cie proroga rinnovo appuntamento documento", signals: [["carta","cartacea"],["cie","proroga"],["cie","appuntamento"],["cie","rinnovo"]] },
} satisfies Record<ServiceNoticeKey,{keywords:string; signals:string[][]}>;

const researchHref = "/opendata#ricerca";
const researchKeywords = "dati dataset pacchetto pacchetti di per la ricerca download scarica scaricare zip csv excel xlsx esportazione";
const researchSignals = [["dati","ricerca"],["pacchetto","ricerca"],["pacchetti","ricerca"],["download","ricerca"],["zip","ricerca"],["csv","ricerca"],["excel","ricerca"],["xlsx","ricerca"],["esportazione","ricerca"]];

const wasteHref = "/opendata?tema=climate-territory";
const wasteSearch = [
  { fragment: "#waste-recycling-centre", label: "Isola ecologica di Rotoli", keywords: "isola ecologica ecocentro centro di raccolta rifiuti orari materiali conferimento rotoli contrada lamezia multiservizi", signals: [["isola","ecologica"],["ecocentro"],["centro","raccolta","rifiuti"],["rotoli","rifiuti"],["rotoli","orari"]] },
  { fragment: "#waste-collection-data", label: "Dati sulla raccolta differenziata", keywords: "dati percentuale quota raccolta differenziata catasto ispra rifiuti urbani comune lamezia tonnellate di sulla " + [ispraWasteSnapshot.previous.year, ispraWasteSnapshot.current.year].join(" "), signals: [["catasto","ispra"],["dati","raccolta"],["percentuale","raccolta"],["quota","raccolta"],["tonnellate","rifiuti"]] },
  { fragment: "#waste-territorial-comparison", label: "Confronto della raccolta differenziata", keywords: "confronto confronta territoriale raccolta differenziata rifiuti rapporto ispra urbani provincia catanzaro calabria italia lamezia " + ispraWasteTerritorialComparison.years.join(" ") + " " + ispraWasteTerritorialComparison.release.slice(0, 4), signals: [["confronto","raccolta"],["confronta","raccolta"],["confronto","rifiuti"],["rapporto","rifiuti"],["rapporto","ispra"],["raccolta","differenziata","calabria"],["raccolta","differenziata","italia"],["raccolta","differenziata","catanzaro"]] },
] as const;
const wasteSections = new Map(wasteSearch.map(item => [wasteHref + item.fragment, item] as const));

const noticeHref = (key: ServiceNoticeKey) => "/avvisi#" + SERVICE_FRAGMENT_IDS[key];
const datedSections = new Map(SERVICE_NOTICE_META.map(notice => [noticeHref(notice.key),notice] as const));

/** All date-bound destinations share the editorial validity of their cards. */
export function isSearchSectionAvailable(href: string, now = new Date()) {
  if (href === wasteHref + "#waste-territorial-comparison" && !ispraWasteComparisonAvailable) return false;
  const notice = datedSections.get(href);
  return !notice || isServiceNoticeCurrent(notice, now);
}

// These are distinct sections of the existing demographic sheet, not new datasets.
const demographyHref = "/opendata?tema=population-society&dataset=lamezia-demographic-trend";
const demographicSearch = [
  { fragment: "#paese-nascita", label: "Paese di nascita", keywords: "paese paesi luogo di nascita nati nate all estero residenti in italia lamezia istat " + birthReference.source.referenceDate.slice(0, 4), signals: [["paese","nascita"],["paesi","nascita"],["luogo","nascita"],["nati","estero"],["nate","estero"],["nati","italia"],["nate","italia"]] },
  { fragment: "#cittadinanza", label: "Cittadinanza dei residenti", keywords: "cittadinanza cittadinanze italiana italiane non straniera straniere stranieri cittadini residenti dei per lamezia istat " + citizenshipReference.source.referenceDate.slice(0, 4), signals: [["cittadinanza"],["cittadinanze"]] },
] as const;
const demographicSections = new Map(demographicSearch.map(item => [demographyHref + item.fragment,item] as const));

// Exclude expiring notices and specific data anchors from fuzzy fallback.
// Exact matches are ranked by findSections; recents are independently date-filtered.
export const isDatedSection = (href: string) => datedSections.has(href);
export const isExplicitSearchSection = (href: string) => isDatedSection(href) || demographicSections.has(href) || wasteSections.has(href) || href === researchHref;
const catalogue = COMMAND_PALETTE_GROUPS.flatMap((group) =>
  group.items.flatMap((item) => {
    const entry = section(item, group.label);
    if (item.href === "/avvisi") return [entry, ...SERVICE_NOTICE_META.map(notice => ({
      ...entry,
      label: notice.title,
      statusLabel: undefined,
      href: noticeHref(notice.key),
      keywords: serviceSearch[notice.key].keywords,
    }))];
    if (item.href === "/opendata") return [entry, {
      ...entry,
      label: "Dati per la ricerca",
      statusLabel: undefined,
      href: researchHref,
      keywords: researchKeywords,
    }, {
      ...entry,
      label: "TARI e rifiuti",
      statusLabel: undefined,
      href: "/opendata?tema=climate-territory#opendata-waste-calendars",
      keywords: "tari 2027 tari rifiuti raccolta differenziata calendario calendari compostiera bonus tariffe",
    }, {
      ...entry,
      label: "Piano regionale dei trasporti",
      statusLabel: undefined,
      href: "/opendata?tema=mobility-connections#opendata-regional-transport-plan",
      keywords: "prt calabria trasporti regionale piano della mobilità ferroviaria",
    }, {
      ...entry,
      label: "Piano urbano del traffico",
      statusLabel: undefined,
      href: "/opendata?tema=mobility-connections#municipal-traffic-plan",
      keywords: "pgtu piano generale del traffico urbano comune lamezia questionari consultazione",
    }, {
      ...entry,
      label: "Nuovo terminal dell’aeroporto",
      statusLabel: undefined,
      href: "/opendata?tema=mobility-connections#opendata-airport-terminal-works",
      keywords: "nuovo terminal aeroporto aerostazione cis volare lamezia lavori sacal ba106c088b",
    }, ...wasteSearch.map(item => ({
      ...entry, label: item.label, statusLabel: undefined, href: wasteHref + item.fragment, keywords: item.keywords,
    })), ...demographicSearch.map(item => ({
      ...entry, label: item.label, statusLabel: undefined, href: demographyHref + item.fragment, keywords: item.keywords,
    }))];
    if (item.href !== atlases.territory.href) return [entry];
    return [
      { ...entry, keywords: [item.label, item.keywords].join(" ") },
      {
        ...entry,
        label: atlases.environment.title,
        href: atlases.environment.href,
        icon: atlases.environment.Icon,
        keywords: "incendi ex sir roghi fumo innesco epicentro origine satelliti inquinamento qualità aria vento anomalie termiche arpacal pm10",
      },
      {
        ...entry,
        label: atlases.roads.title,
        href: atlases.roads.href,
        icon: atlases.roads.Icon,
        keywords: "mappa incidenti stradali sinistri strade incroci pedoni feriti mortali cronaca aci",
      },
      {
        ...entry,
        label: housing.title,
        href: housing.href,
        icon: housing.Icon,
        keywords: housingTerms + " vendite",
      },
      {
        ...entry,
        label: housing.title + " · Affitti",
        href: rentalsHref,
        icon: housing.Icon,
        keywords: [housingTerms, ...rentTerms].join(" "),
      },
    ];
  }),
);

export const searchSections = [
  ...catalogue,
  {
    label: OBSERVATORY.label,
    href: OBSERVATORY.href,
    group: "Navigazione",
    icon: Telescope,
    keywords: "osservatorio civico ricerche analisi verifiche",
    statusLabel: undefined,
  },
];

const fillerWords = new Set(
  "di in da del della delle degli alla il le la lo ai per con sul su una un".split(
    " ",
  ),
);

const mobilityFragments = new Map([
  ["#opendata-regional-transport-plan", new Set(["prt"])],
  ["#municipal-traffic-plan", new Set(["pgtu", "traffico"])],
  ["#opendata-airport-terminal-works", new Set(["terminal", "aerostazione", "volare", "ba106c088b"])],
]);

const destinations = searchSections.map((item) => ({
  item,
  label: normalise(item.label),
  words: normalise(item.label + " " + item.keywords).split(" "),
}));

// Exact questions about the project, not broad keywords such as “Comune” or
// “aggiornamento”: the latter must remain available for other civic searches.
const projectQuestions = new Map<string, string>([
  ["chi gestisce il sito", "/chi-siamo"],
  ["chi gestisce a lumera", "/chi-siamo"],
  ["chi siete", "/chi-siamo"],
  ["progetto civico indipendente", "/chi-siamo"],
  ["il sito e indipendente", "/chi-siamo"],
  ["quando sono stati aggiornati i dati", "/stato-monitoraggio"],
  ["ultimo aggiornamento delle fonti", "/stato-monitoraggio"],
  ["quanto sono aggiornati i dati", "/stato-monitoraggio"],
  ["cosa c e di nuovo", "/novita"],
  ["novita del sito", "/novita"],
  ["ultimi aggiornamenti del sito", "/novita"],
]);

// Keep all matching destinations for the palette. Promote a single shortcut
// only when the query identifies a page without relying on fuzzy matching.
export function findSections(input: string, now = new Date()) {
  const query = normalise(input);
  const projectHref = projectQuestions.get(query);
  if (projectHref) {
    const shortcut = destinations.find(({ item }) => item.href === projectHref)?.item;
    if (shortcut && isSearchSectionAvailable(shortcut.href, now)) return { shortcut, related: [] };
  }
  const terms = query.split(" ");
  if (terms.every((word) => word.length < 2 || fillerWords.has(word))) return;
  const renting = terms.some((term) => rentTerms.includes(term));
  const matches = destinations.filter(({ item, words }) => {
    if (!isSearchSectionAvailable(item.href, now)) return false;
    if (item.href === researchHref && !researchSignals.some(group => group.every(term => terms.includes(term)))) return false;
    const notice = datedSections.get(item.href);
    const demographic = demographicSections.get(item.href);
    const waste = wasteSections.get(item.href);
    if (waste && !waste.signals.some(group => group.every(term => terms.includes(term)))) return false;
    if (demographic && !demographic.signals.some(group => group.every(term => terms.includes(term)))) return false;
    if (notice && !serviceSearch[notice.key].signals.some(group => group.every(term => terms.includes(normalise(term))))) return false;
    // A generic PIAO consultation query can show both notices while both
    // are current. At noon do not silently substitute the different RUNTS
    // consultation for the expired general one; specific inclusion queries stay.
    if (notice?.key === "piaoInclusion" && !terms.some(term => ["inclusione","accessibilita","runts","disabilita"].includes(term))) {
      if (!isSearchSectionAvailable(noticeHref("piao"),now)) return false;
    }
    const fragment = "#" + (item.href.split("#")[1] ?? "");
    const signals = mobilityFragments.get(fragment);
    const specificPlanQuery = fragment === "#opendata-regional-transport-plan" && terms.includes("piano") &&
      (terms.includes("regionale") || terms.includes("trasporti"));
    // Broad queries (e.g. "aeroporto" or "mobilità") keep their existing
    // dataset/section matches. Specific terms expose the actual destination.
    return (!signals || specificPlanQuery || terms.some((term) => signals.has(term))) &&
      (item.href !== rentalsHref || renting) && terms.every((term) => words.includes(term));
  });
  if (!matches.length) return;
  // The home page calls the dedicated supplier view “Fornitori”.
  const direct =
    query === "fornitori"
      ? matches.find(({ item }) => item.href === "/incarichimetro")
      : matches.find(({ label }) => label === query);
  const prefixes = matches.filter(({ label }) => label.startsWith(query + " "));
  const notices = matches.filter(({ item }) => isDatedSection(item.href));
  const demographicMatches = matches.filter(({ item }) => demographicSections.has(item.href));
  const wasteMatches = matches.filter(({ item }) => wasteSections.has(item.href));
  const selected =
    direct ?? matches.find(({item}) => item.href === researchHref) ?? (notices.length === 1 ? notices[0] : undefined) ??
    (demographicMatches.length === 1 ? demographicMatches[0] : undefined) ??
    (wasteMatches.length === 1 ? wasteMatches[0] : undefined) ??
    (matches.length === 1
      ? matches[0]
      : prefixes.length === 1
        ? prefixes[0]
        : undefined);
  return {
    shortcut: selected?.item,
    related: matches
      .filter((entry) => entry !== selected)
      .map(({ item }) => item),
  };
}
