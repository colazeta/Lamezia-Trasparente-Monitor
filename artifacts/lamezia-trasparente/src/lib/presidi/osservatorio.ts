import { normalizza, type Quadro } from "./quadro";
import { nature, type Edizione, type Scheda } from "./tipi";

// I tre insiemi descrivono cosa si riesce a osservare. La valutazione resta
// indipendente, anche su schede con riscontri pubblici soltanto parziali.
export const livelli = {
  fonti: "Con riscontri",
  lacune: "Da documentare",
  interne: "Solo interne",
} as const;
export type Livello = keyof typeof livelli;
export function copertura(q: Quadro): Livello {
  return q.tracce ? "fonti" : q.interno ? "interne" : "lacune";
}
export const colori = Object.keys(livelli) as Livello[];
export const gruppi = {
  fonti: "Con riscontri",
  lacune: "Da documentare",
  interne: "Solo verifiche interne",
  autorita: "Rilievi delle autorità",
  organizzazione: "Criticità organizzative",
  carenza: "Carenze informative",
  interno: "Con verifiche riservate",
  misure: "Indicatori calcolati",
  novita: "Variazioni nell’ultima edizione",
  valutati: "Inadempimenti accertati",
} as const;
export type Gruppo = keyof typeof gruppi;
export const nelle = (q: Quadro, g: Gruppo) => {
  switch (g) {
    case "valutati":
      return q.esiti.some((e) => e.conformita === "non conforme");
    case "misure":
      return q.misure.length > 0;
    case "fonti":
    case "lacune":
    case "interne":
      return copertura(q) === g;
    default:
      return q[g];
  }
};
export const percorsi = [
  {
    id: "contratto",
    titolo: "Il ciclo di un appalto",
    intro: "Dalla stima della spesa alla verifica della consegna.",
    passi: [
      ["APP-04", "Programmazione"],
      ["APP-05", "Valore stimato"],
      ["APP-08", "Procedura"],
      ["APP-09", "Rotazione"],
      ["AMF-02", "White list"],
      ["APP-14", "Avvio"],
      ["APP-15", "Subappalti"],
      ["APP-03", "Modifiche"],
      ["APP-17", "Pagamento"],
      ["APP-18", "Chiusura"],
    ],
  },
  {
    id: "riuso",
    titolo: "Il riuso di un bene confiscato",
    intro: "Dal trasferimento al controllo sull’uso effettivo.",
    passi: [
      ["CONF-01", "Beni trasferiti"],
      ["PAT-02", "Inventario"],
      ["PAT-01", "Concessione"],
      ["CONF-02", "Riuso e verifiche"],
      ["COO-01", "Controllo civico"],
    ],
  },
  {
    id: "territorio",
    titolo: "Una trasformazione urbanistica",
    intro: "Dalle proposte agli obblighi del soggetto attuatore.",
    passi: [
      ["URB-01", "Atti pubblici"],
      ["URB-02", "Scelta motivata"],
      ["ORG-01", "Conflitti"],
      ["URB-03", "Convenzione"],
      ["POL-01", "Vigilanza"],
    ],
  },
  {
    id: "contributo",
    titolo: "Un contributo pubblico",
    intro: "Dalla definizione dei criteri al rendiconto.",
    passi: [
      ["BEN-01", "Criteri"],
      ["ORG-01", "Conflitti"],
      ["AMF-01", "Regime applicabile"],
      ["BEN-02", "Pubblicità"],
      ["BEN-03", "Impiego e recupero"],
    ],
  },
  {
    id: "servizio",
    titolo: "Un servizio pubblico locale",
    intro: "Dalla forma di gestione alla correzione delle criticità.",
    passi: [
      ["SPL-01", "Gestione"],
      ["SOC-01", "Vigilanza"],
      ["SPL-02", "Ricognizione"],
      ["SPL-03", "Correttivi"],
      ["SOC-02", "Partecipazioni"],
    ],
  },
  {
    id: "prevenzione",
    titolo: "Il sistema di prevenzione",
    intro: "Dalla programmazione all’esame dei risultati.",
    passi: [
      ["GOV-01", "Obiettivi"],
      ["GOV-02", "Processi esposti"],
      ["AML-01", "Responsabilità"],
      ["AML-02", "Formazione"],
      ["CTL-03", "Controlli"],
      ["CTL-01", "Seguito dei rilievi"],
      ["FOI-01", "Accesso civico"],
    ],
  },
] as const;
export type Percorso = (typeof percorsi)[number];
export type Filtri = {
  area: string;
  gruppo: string;
  natura: string;
  cerca: string;
  percorso: string;
};
export function indice(q: Quadro) {
  return normalizza(
    [
      ...Object.values(q.s),
      nature[q.s.natura],
      ...q.documenti.flatMap((v) => [v.titolo, v.data, v.fatto, v.seguito]),
      ...q.misure.flatMap((m) => [
        m.titolo,
        m.fonte,
        ...(m.riferimenti ?? []).map((r) => r.titolo),
      ]),
      ...q.rubriche.map((f) => f.titolo),
    ].join(" "),
  );
}
export function seleziona(tutte: Quadro[], filtri: Filtri) {
  const { area, gruppo, natura, cerca, percorso } = filtri;
  const p = percorsi.find((v) => v.id === percorso);
  const parole = normalizza(cerca).split(/\s+/).filter(Boolean);
  const base = p
    ? p.passi.flatMap(([id]) => tutte.filter((q) => q.s.id === id))
    : tutte;
  return base.filter((q) => {
    if (area && !q.s.id.startsWith(area + "-")) return false;
    if (
      gruppo &&
      (!Object.hasOwn(gruppi, gruppo) || !nelle(q, gruppo as Gruppo))
    )
      return false;
    if (natura && natura !== q.s.natura) return false;
    if (!parole.length) return true;
    const t = indice(q);
    return parole.every((p) => t.includes(p));
  });
}
export function statoScheda(q: Quadro) {
  if (q.esiti.some((v) => v.conformita === "non conforme"))
    return "Inadempimento accertato";
  if (q.autorita) return "Rilievo dell’autorità";
  if (q.organizzazione) return "Criticità organizzativa";
  if (q.carenza && q.tracce) return "Riscontro parziale";
  return livelli[copertura(q)];
}
export function daSeguire(tutte: Quadro[]) {
  return tutte
    .flatMap((q) => {
      const { s, documenti, misure } = q;
      const atto = documenti.find((f) => f.seguito);
      if (atto)
        return [
          {
            id: s.id,
            tipo:
              atto.tipo === "rilievo"
                ? "Rilievo dell’autorità"
                : atto.tipo === "organizzazione"
                  ? "Criticità organizzativa"
                  : "Seguito documentale",
            titolo:
              s.id === "APP-09"
                ? "Incarichi legali e rotazione"
                : s.id === "GOV-02"
                  ? "Mappatura dei processi a rischio"
                  : s.titolo,
            riga:
              s.id === "APP-09"
                ? "Quale riscontro ha ricevuto ANAC?"
                : s.id === "GOV-02"
                  ? "Cosa è cambiato dopo il riesame del 2023?"
                  : atto.seguito!,
          },
        ];
      const m = misure.find(
        (v) =>
          v.scheda === "APP-14" &&
          v.titolo === "Avvio registrato prima della stipula" &&
          v.valore > 0 &&
          v.totale,
      );
      if (m)
        return [
          {
            id: s.id,
            tipo: "Dato da verificare",
            titolo: "Avvii prima della stipula",
            riga:
              m.valore +
              " CIG su " +
              m.totale +
              " con date confrontabili. Quale atto li autorizza?",
          },
        ];
      return [];
    })
    .sort(
      (a, b) =>
        Number(b.id === "APP-09") - Number(a.id === "APP-09") ||
        Number(b.id === "GOV-02") - Number(a.id === "GOV-02"),
    );
}
export function lettura(d: Edizione) {
  const data = d.serie.letture
    .map((v) => v.data)
    .sort()
    .at(-1);
  const righe = d.serie.letture.filter((v) => v.data === data);
  const valide = righe.filter((v) => v.totale !== null);
  return {
    data,
    valide: valide.length,
    vuote: valide.filter((v) => v.totale === 0).length,
    conVoci: valide.filter((v) => Number(v.totale) > 0).length,
    assenti: d.serie.fonti.length - valide.length,
  };
}

// CSV per fogli di calcolo. Mai interpretare i testi delle fonti come formule.
function campo(v: string | number) {
  const raw = String(v);
  const val = typeof v === "string" && /^\s*[=+@-]/.test(raw) ? "'" + raw : raw;
  return '"' + val.replaceAll('"', '""') + '"';
}
export function esporta(righe: Quadro[]) {
  const campi = [
    "Codice",
    "Funzione",
    "Presidio",
    "Natura",
    "Copertura",
    "Riscontro",
    "Accesso",
    "Domanda",
    "Competenza",
    "Condizioni",
    "Riferimento",
    "Frequenza",
    "Vulnerabilità",
    "Controllo atteso",
    "Documenti da cercare",
    "Unità",
    "Segnale",
    "Limite",
    "Possibile risposta",
    "Domanda al Comune",
    "Seguito",
    "Fonti documentali",
    "Misure descrittive",
    "Rubriche",
    "Scheda",
  ];
  return (
    "\uFEFF" +
    [
      campi,
      ...righe.map(({ s, ...q }) => [
        s.id,
        s.funzione,
        s.titolo,
        nature[s.natura],
        livelli[copertura({ ...q, s })],
        statoScheda({ ...q, s }),
        s.accesso,
        s.domanda,
        s.responsabile,
        s.quando,
        s.fonte,
        s.cadenza,
        s.rischio,
        s.presidio,
        s.documenti,
        s.unita,
        s.segnale,
        s.limite,
        s.risposta,
        s.conto,
        q.documenti.flatMap((v) => v.seguito ?? []).join(" | "),
        q.documenti.map((v) => [v.data, v.titolo, v.url].join(" ")).join(" | "),
        q.misure
          .map(
            (m) =>
              m.titolo +
              " · " +
              m.periodo +
              " · " +
              m.valore +
              (m.totale == null ? "" : " / " + m.totale) +
              " " +
              m.unita +
              " · " +
              m.limite +
              " · " +
              m.url,
          )
          .join(" | "),
        q.rubriche.map((r) => r.titolo + " " + r.url).join(" | "),
        "https://lamezia-trasparente.pages.dev/presidi/?scheda=" + s.id,
      ]),
    ]
      .map((r) => r.map(campo).join(";"))
      .join("\r\n") +
    "\r\n"
  );
}
export const promemoria = (s: Scheda) =>
  [
    s.id + " · " + s.titolo,
    s.domanda,
    "Competenza · " + s.responsabile,
    "Documenti · " + s.documenti,
    "Limite · " + s.limite,
    "Domanda al Comune · " + s.conto,
    "https://lamezia-trasparente.pages.dev/presidi/?scheda=" + s.id,
  ].join("\n\n");
