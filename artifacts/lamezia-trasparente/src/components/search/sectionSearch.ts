import { Telescope } from "lucide-react";
import { OBSERVATORY } from "@/components/layout/branches";
import { atlases } from "@/components/atlas/editions";
import { isCurrent } from "@/lib/scadenze";
import { SCHOOL_ENROLLMENT } from "@/lib/schoolEnrollment";
import { SERVICE_FRAGMENT_IDS } from "@/lib/serviceFragments";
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
const schoolHref = "/avvisi#" + SERVICE_FRAGMENT_IDS.schoolEnrollment;
const datedSections = new Map([
  [schoolHref, { from: SCHOOL_ENROLLMENT.published, until: SCHOOL_ENROLLMENT.end }],
]);

/** Date-bound destinations share the editorial validity of their notice. */
export function isSearchSectionAvailable(href: string, now = new Date()) {
  const validity = datedSections.get(href);
  return !validity || isCurrent(validity, now);
}

// Exclude expiring notices from cmdk's fuzzy fallback: explicit matches are
// ranked by findSections, and recent links are independently date-filtered.
export const isDatedSection = (href: string) => datedSections.has(href);

const catalogue = COMMAND_PALETTE_GROUPS.flatMap((group) =>
  group.items.flatMap((item) => {
    const entry = section(item, group.label);
    if (item.href === "/avvisi") return [entry, {
      ...entry,
      label: "Iscrizioni scolastiche 2027/2028",
      statusLabel: undefined,
      href: schoolHref,
      keywords: "iscrizione iscrizioni scuola scuole scolastiche scolastica primaria secondaria infanzia unica online domanda domande di alla alle anno scolastico",
    }];
    if (item.href === "/opendata") return [entry, {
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
    }];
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

// Keep all matching destinations for the palette. Promote a single shortcut
// only when the query identifies a page without relying on fuzzy matching.
export function findSections(input: string, now = new Date()) {
  const query = normalise(input);
  const terms = query.split(" ");
  if (terms.every((word) => word.length < 2 || fillerWords.has(word))) return;
  const renting = terms.some((term) => rentTerms.includes(term));
  const matches = destinations.filter(({ item, words }) => {
    if (!isSearchSectionAvailable(item.href, now)) return false;
    if (item.href === schoolHref) {
      const enrolling = terms.includes("iscrizione") || terms.includes("iscrizioni");
      const school = terms.some(term => ["scuola", "scuole", "scolastiche", "scolastica", "primaria", "secondaria", "infanzia"].includes(term));
      if (!terms.includes("unica") && !(enrolling && school)) return false;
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
  const selected =
    direct ??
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
