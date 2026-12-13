import { ALBO_PUBLIC_AREA_THEME_TAXONOMY as albo } from "../../publication-standardisation/src/albo-area-theme";
import type { PublicationAreaThemeRule } from "../../publication-standardisation/src/area-theme";
import type { CivicInput } from "./types";

export const CIVIC_CLASSIFICATION_VERSION = `civic.1+albo.${albo.version}`;
export type CivicPhase =
  | "menzione"
  | "proposto"
  | "deliberato"
  | "finanziato"
  | "realizzato";

type Input = Pick<
  CivicInput,
  "kind" | "themeIds" | "phase" | "phaseEvidence"
> & {
  /** Only the public subject or a single agenda item, never a private attachment. */
  text: string;
};

const unresolved = { id: "non_classificato", label: "Tema da verificare" };
export const CIVIC_THEMES = [
  ...albo.themes.map(({ id, label }) => ({ id, label })),
  unresolved,
];
type ThemeId = (typeof albo.themes)[number]["id"];
type Theme = {
  id: string;
  label: string;
  confidence: "high" | "medium" | "low";
  evidence: string;
};

// Navigation crosswalk, not a declaration of equivalence. Preserve source keys
// in the evidence. pa: codes are from proposalPaSemanticProfile (GOVE is EU).
const mappings: Record<ThemeId, string[]> = {
  scuola_educazione: ["pa:1", "istruzione", "scuole", "scuola"],
  welfare_salute: ["pa:2", "sociale", "welfare"],
  amministrazione_personale: [
    "pa:3",
    "pa:GOVE",
    "partecipazione",
    "trasparenza",
    "legalità",
    "comune",
  ],
  mobilita_sicurezza: [
    "pa:4",
    "pa:8",
    "mobilita",
    "sicurezza urbana",
    "sicurezza",
  ],
  territorio_edilizia: [
    "pa:5",
    "casa",
    "urbanistica",
    "centro storico",
    "territorio",
  ],
  servizi_civici: ["pa:6", "pa:13", "digitale", "digitalizzazione"],
  cultura_sport_turismo: ["pa:7", "pa:10", "cultura", "sport"],
  bilancio_tributi: ["pa:9"],
  ambiente_energia: ["pa:11", "ambiente", "mare/costa", "energia"],
  patrimonio_economia: ["pa:12", "pa:15"],
  lavori_infrastrutture: ["pa:14", "strade", "lavori pubblici"],
};

// All patterns are fixed and evaluated against normalised public text.
function terms(...patterns: RegExp[]) {
  return new RegExp(`\\b(?:${patterns.map((p) => p.source).join("|")})\\b`);
}

// Expand the vocabulary for meetings, programmes and notices. "Intervento
// del consigliere" and "calendario lavori" alone do not describe public works.
const relatedTerms: Record<ThemeId, RegExp> = {
  mobilita_sicurezza: terms(
    /gestione delle violazioni|canadair/,
    /mobilita(?! (?:del personale|dei dipendenti))|aeroporto|trasport[io]|autobus|taxi|parcheggi|isol[ae] pedonal[ei]/,
    /pist[ae] ciclabil[ei]|ciclopedonal[ei]|sicurezza stradale|polizia locale|semafor[io]|traffico|telecamere/,
  ),
  territorio_edilizia: terms(
    /urbanistic[oaie]|edilizi[ao]|rigenerazione urbana|catasto|alloggi|piano strutturale|pianificazione territoriale|ricollocazione dei residenti/,
  ),
  lavori_infrastrutture: terms(
    /lavori (?:pubblici|stradali|edili|di)|manutenzione (?:stradale|ordinaria|straordinaria|urbana)/,
    /illuminazione (?:pubblica|stradale)|pubblica illuminazione|lampioni|marciapied[ei]|asfalt[oi]|asfaltatura/,
    /strad[ae] comunal[ei]|rete stradale|buche|infrastruttur[ae]|ristrutturazione|riqualificazione|messa in sicurezza/,
  ),
  scuola_educazione: terms(
    /scuole|scolastic[ai]|scolastiche|istruzione|universita|nido d infanzia|formazione (?:professionale|specialistica)|diritto allo studio/,
  ),
  welfare_salute: terms(
    /sanita|sanitari[aeo]|ospedal[ei]|ospedalier[oaie]|suem|welfare|politiche sociali|assistenza sociale|socio assistenzial[ei]/,
    /terzo settore|barriere architettoniche|disabili|dipendenze/,
  ),
  ambiente_energia: terms(
    /consumi energetici|gas metano|cinghiali/,
    /ambiente|amianto|rete fognaria|fognatur[ae]|acquedotto|energia elettrica|fotovoltaic[oi]|verde urbano|alberature/,
    /microforest[ae]|torrent[ei]|antincendio boschivo|parco urbano|dissesto idrogeologico|bonifica|randagismo|emissioni sonore|zone verdi|disinfestazione/,
  ),
  cultura_sport_turismo: terms(
    /arti di strada|street art|eventi storicizzati|area (?:per )?camper|spazi espositivi/,
    /cultura|cultural[ei]|turismo|turistic[oaie]|sport|palazzetto|concert[io]|festival|paralimpico/,
    /manifestazion[ei] (?:sportiv[ae]|cultural[ei])|feste patronali|spettacolo|cinema|patrocinio|organizzazione di (?:un evento|eventi)/,
  ),
  bilancio_tributi: terms(
    /bilancio|tributi|contribuenti|tari|imu|imposta di soggiorno|riequilibrio finanziario|riaccertamento|residui attivi/,
    /entrate comunali|societa partecipate|definizione agevolata|rendiconto|somme impignorabili/,
  ),
  amministrazione_personale: terms(
    /trasparenza|partecipazione democratica|personale comunale|assunzion[ei]|consiglier[ei] comunal[ei]/,
    /elezione del (?:vice)?presidente|mozione di sfiducia|approvazione dei verbali|controlli interni/,
    /piao|fabbisogni di personale|relazione sulla performance|automezzi comunali|funzioni tecniche|regolamenti in itinere/,
    /commissione consiliare|nomina|regolamento del consiglio|incarico dirigenziale|dipendenti|concorso pubblico/,
    /sedute dei consigli comunali|spese postali|spese legali|avvocatura|toga forense/,
  ),
  patrimonio_economia: terms(
    /alienazioni|valorizzazioni immobiliari|beni comunali|denominazione comunale d origine|chioschi/,
    /attivita produttive|commercio|agricoltura|mercat[io]|patrimonio immobiliare|comodato|locazione|concessione demaniale/,
    /beni confiscati|servizi per le imprese|imprese giovanili|nuove imprese|cessazione attivita/,
  ),
  servizi_civici: terms(
    /cimiterial[ei]|polizia mortuaria|servizi al cittadino|elezioni|anagrafe|servizi digitali|digitalizzazione/,
    /cloud|connettivita|servizi online|voip|software|rete informatica|progetto (?:territoriale )?digitale/,
    /tutela animale|benessere animale|canili|gattili|veterinarie|sterilizzazioni e microchip/,
  ),
};

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

// The Albo assigns a primary theme. In the atlas retain distinct secondary
// themes as well, using the same vocabulary and whole-term inclusion/exclusion.
const rules: readonly PublicationAreaThemeRule[] = [...albo.rules].sort(
  (a, b) =>
    Number(b.confidence === "high") - Number(a.confidence === "high") ||
    b.priority - a.priority,
);

function classifyThemes(
  text: string,
  { kind, themeIds: keys = [] }: Input,
): Theme[] {
  const found = new Map<string, Theme>();
  const padded = ` ${text} `;
  const has = (term: string) => padded.includes(` ${term} `);
  for (const { id, label } of albo.themes) {
    const key = [
      ...new Set(keys.filter((k) => k === id || mappings[id].includes(k))),
    ].join(", ");
    if (key)
      found.set(id, {
        id,
        label,
        confidence: "medium",
        evidence: `Categoria di origine · ${key}`,
      });
  }
  for (const rule of rules) {
    const { any = [], all = [], none = [] } = rule.match;
    if (none.some(has) || !all.every(has)) continue;
    const term = any.length
      ? any.find(
          (t) =>
            has(t) &&
            !(
              rule.id === "public-works-general" &&
              (t === "intervento" || t === "lavori")
            ),
        )
      : all[0];
    if (!term) continue;
    const theme = albo.themes.find((t) => t.id === rule.theme_id);
    if (!theme || found.has(theme.id)) continue;
    found.set(theme.id, {
      id: theme.id,
      label: theme.label,
      confidence: rule.confidence,
      evidence: `«${term}» · ${rule.id}`,
    });
  }
  for (const { id, label } of albo.themes) {
    if (found.has(id)) continue;
    const timetable =
      id === "amministrazione_personale" &&
      (kind === "commissione" || kind === "consiglio") &&
      text === "programmazione lavori";
    const term = timetable ? text : relatedTerms[id].exec(text)?.[0];
    if (term)
      found.set(id, { id, label, confidence: "medium", evidence: `«${term}»` });
  }
  return found.size
    ? [...found.values()]
    : [
        {
          ...unresolved,
          confidence: "low",
          evidence: /oggetto (?:non riprodotto|nella scheda)/.test(text)
            ? "Oggetto non disponibile per l’analisi tematica."
            : "Nessun tema riconoscibile nei dati disponibili.",
        },
      ];
}

type PhaseResult = { phase: CivicPhase; phaseEvidence: string };
const mention: PhaseResult = {
  phase: "menzione",
  phaseEvidence:
    "Il riferimento non basta a stabilire una fase dell’intervento.",
};

const proposal = terms(
  /proposta (?:di|al consiglio)|si propone|mozione per|intervento proposto/,
  /richiesta di (?:intervento|finanziamento|approvazione)|domanda di finanziamento/,
);
const inconclusive = terms(
  /revoc\w*|annull\w*|rigett\w*|diniego|respint\w*|mancat\w*|negat\w*|sospes\w*|rinvi\w*/,
  /non|mai|senza|ipotetic\w*|qualora|previst\w*|da verificare|in attesa|eventuale|parzial\w*/,
  /prenotazione|disimpegno|riduzione dell impegno|richiesta|istanza|bozza|schema|da approvare/,
);
const completed = terms(
  /lavori (?:sono stati |sono )?(?:ultimati|completati|conclusi)/,
  /(?:opera|intervento|progetto) (?:e stat[oa] |e )?(?:realizzat[oa]|completat[oa]|ultimat[oa])/,
  /collaudo (?:finale )?(?:positivo|con esito positivo)/,
  /approvazione (?:del )?certificato di (?:regolare esecuzione|ultimazione dei lavori)/,
);
const financed = terms(
  /finanziamento (?:assegnato|concesso|ottenuto)|ammess[oa] al finanziamento/,
  /(?:opera|progetto|intervento) (?:e stat[oa] |e )?finanziat[oa]/,
);
const allocation = terms(
  /concessione (?:del )?finanziamento|assegnazione (?:di )?(?:somme|fondi)|impegno (?:di )?spesa/,
);
const approved = terms(
  /(?:progetto|intervento|opera) (?:e stat[oa] |e )?(?:approvat[oa]|deliberat[oa])/,
);
const approval = terms(
  /approvat[oa] (?:il progetto|l intervento|l opera|il piano|il regolamento|il programma)/,
  /(?:approvazione|adozione) (?:(?:del|della|dell|dei|degli) )?(?:progetto|intervent[oi]|opera|lavori|piano|regolamento|programma)/,
);

// A stage is attached to one reference. Never transfer it through a shared
// place, topic, CIG or CUP. A tender, a payment or a SAL cannot prove delivery.
function classifyPhase(input: Input, text: string): PhaseResult {
  if (input.phase)
    return {
      phase: input.phase,
      phaseEvidence:
        input.phaseEvidence?.trim() || "Fase indicata nella scheda di origine.",
    };
  if (input.kind === "proposta" || input.kind === "programma")
    return {
      phase: "proposto",
      phaseEvidence:
        input.kind === "programma"
          ? "Impegno programmatico."
          : "Proposta documentata.",
    };
  const request = proposal.exec(text);
  if (request && !/\b(?:nessuna|non)\b/.test(text))
    return { phase: "proposto", phaseEvidence: `«${request[0]}»` };

  // Agendas and citizen reports are not decisions. Explicitly verified
  // outcomes, when available, are supplied separately by the source adapter.
  if (
    ![
      "delibera",
      "determina",
      "atto",
      "progetto",
      "intervento",
      "contratto",
    ].includes(input.kind)
  )
    return mention;
  if (input.text.includes("?") || inconclusive.test(text)) return mention;
  const delivery = completed.exec(text);
  if (delivery)
    return { phase: "realizzato", phaseEvidence: `«${delivery[0]}»` };
  const operative = input.kind === "delibera" || input.kind === "determina";
  const funding =
    financed.exec(text) ??
    (operative &&
      !/\b(?:liquidazione|debito fuori bilancio)\b/.test(text) &&
      allocation.exec(text));
  if (funding) return { phase: "finanziato", phaseEvidence: `«${funding[0]}»` };
  const decision = approved.exec(text) ?? (operative && approval.exec(text));
  return decision
    ? { phase: "deliberato", phaseEvidence: `«${decision[0]}»` }
    : mention;
}

export function classifyCivic(input: Input) {
  const text = normalize(input.text);
  return {
    themes: classifyThemes(text, input),
    ...classifyPhase(input, text),
  };
}
export type CivicClassification = ReturnType<typeof classifyCivic>;
