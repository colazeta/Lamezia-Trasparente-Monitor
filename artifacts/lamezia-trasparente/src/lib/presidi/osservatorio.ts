import { etichette, gestione, suffisso, type VistaMandato } from "./periodi";
import { normalizza, type Quadro } from "./quadro";
import { nature, type Edizione, type Scheda } from "./tipi";

// Gli insiemi descrivono cosa si riesce a osservare. La valutazione resta
// indipendente, anche su schede con riscontri pubblici soltanto parziali.
export const livelli = {
  fatti: "Casi osservati",
  fonti: "Altre fonti",
  lacune: "Da documentare",
  interne: "Solo interne",
} as const;
export type Livello = keyof typeof livelli;
export function copertura(q: Quadro): Livello {
  if (q.prove.some((p) => p.casi.some((c) => c.stato !== "non_osservabile")))
    return "fatti";
  return q.tracce ? "fonti" : q.interno ? "interne" : "lacune";
}
export const colori = Object.keys(livelli) as Livello[];
export const gruppi = {
  fatti: "Casi osservati",
  fonti: "Altre fonti",
  lacune: "Da documentare",
  interne: "Solo verifiche interne",
  aperte: "Casi da chiarire",
  eredita: "Passaggi attuali su pratiche precedenti",
  insufficienti: "Casi con dati insufficienti",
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
    case "eredita":
      return q.prove.some((p) =>
        p.casi.some((c) => c.tempo?.ambito === "attuale" && c.tempo.precedente),
      );
    case "aperte":
      return q.prove.some((p) =>
        p.casi.some((c) => c.stato === "da_verificare"),
      );
    case "insufficienti":
      return q.prove.some((p) =>
        p.casi.some((c) => c.stato === "non_osservabile"),
      );
    case "fatti":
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
      ...q.prove.flatMap((p) => [
        p.domanda,
        ...p.casi.flatMap((c) => [
          c.titolo,
          c.id,
          c.fatto,
          c.tempo?.gestione,
          c.tempo?.data,
          ...c.atti.map((a) => a.titolo),
        ]),
      ]),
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
  if (nelle(q, "aperte")) return "Da chiarire";
  if (q.prove.length && copertura(q) === "fonti") return "Dati insufficienti";
  if (q.carenza && q.tracce) return "Riscontro parziale";
  return livelli[copertura(q)];
}
export function daSeguire(tutte: Quadro[]) {
  return tutte
    .flatMap((q) => {
      const { s, documenti, misure } = q;
      const atto = documenti.find((f) => f.seguito);
      const raccordo = q.prove.find(
        (p) =>
          p.id === "piao-conteggio" &&
          p.casi.some((c) => c.stato === "da_verificare"),
      );
      if (raccordo)
        return [
          {
            id: s.id,
            titolo: "Mappatura dei processi",
            tipo: "Da chiarire",
            riga: raccordo.domanda,
          },
        ];
      if (
        q.prove.some(
          (p) =>
            p.id.startsWith("seguito-") &&
            p.casi.some((c) => c.stato === "riscontrato"),
        )
      )
        return [];
      const aperto = q.prove.find(
        (p) => p.id === "seguito-anac" || p.id === "seguito-piao",
      );
      if (!atto && aperto)
        return [
          {
            id: s.id,
            titolo:
              s.id === "APP-09"
                ? "Incarichi legali e rotazione"
                : "Mappatura dei processi a rischio",
            tipo: "Seguito documentale",
            riga: aperto.domanda,
          },
        ];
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
      if (q.prove.length) return [];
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
export function campo(v: string | number) {
  const raw = String(v);
  const val = typeof v === "string" && /^\s*[=+@-]/.test(raw) ? "'" + raw : raw;
  return '"' + val.replaceAll('"', '""') + '"';
}
export function esporta(righe: Quadro[], mandato: VistaMandato = "tutti") {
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
    "Verifiche per caso",
    "Periodo selezionato",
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
        q.documenti
          .map((v) =>
            [v.data, v.titolo, v.gestione, v.dataFatto, v.url].join(" "),
          )
          .join(" | "),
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
        q.prove
          .map((p) => p.domanda + " · " + p.casi.length + " verifiche")
          .join(" | "),
        etichette[mandato],
        "https://lamezia-trasparente.pages.dev/presidi/?scheda=" +
          s.id +
          suffisso(mandato),
      ]),
    ]
      .map((r) => r.map(campo).join(";"))
      .join("\r\n") +
    "\r\n"
  );
}
export const promemoria = (s: Scheda, mandato: VistaMandato = "attuale") =>
  [
    s.id + " · " + s.titolo + " · " + etichette[mandato],
    s.domanda,
    "Competenza · " + s.responsabile,
    "Documenti · " + s.documenti,
    "Limite · " + s.limite,
    "Domanda al Comune · " + s.conto,
    "https://lamezia-trasparente.pages.dev/presidi/?scheda=" +
      s.id +
      suffisso(mandato),
  ].join("\n\n");

import { stati, type ProvaFattuale, type CasoFattuale } from "./fatto";
export type RigaCaso = { prova: ProvaFattuale; caso: CasoFattuale };
const priorita = { da_verificare: 0, riscontrato: 1, non_osservabile: 2 };
export function righeCasi(
  prove: ProvaFattuale[],
  cerca = "",
  stato = "",
  scheda = "",
): RigaCaso[] {
  const parole = normalizza(cerca).split(/\s+/).filter(Boolean);
  return prove
    .filter((p) => !scheda || p.scheda === scheda)
    .flatMap((prova) => prova.casi.map((caso) => ({ prova, caso })))
    .filter(({ prova: p, caso: c }) => {
      if (stato && c.stato !== stato) return false;
      const t = normalizza(
        [
          p.scheda,
          p.domanda,
          c.id,
          c.titolo,
          c.fatto,
          c.tempo?.gestione,
          c.tempo?.data,
          ...c.atti.map((a) => a.titolo),
        ].join(" "),
      );
      return parole.every((w) => t.includes(w));
    })
    .sort((a, b) => priorita[a.caso.stato] - priorita[b.caso.stato]);
}
export function linkCaso({ prova: p, caso: c }: RigaCaso): `/${string}` {
  return `/presidi/?${new URLSearchParams({ scheda: p.scheda, prova: p.id, caso: c.id }).toString()}${suffisso(c.tempo?.ambito ?? "attuale")}`;
}
function riferimentoCsv(a?: import("./tipi").Riferimento) {
  return a
    ? [
        a.data,
        a.titolo,
        new URL(a.url, "https://lamezia-trasparente.pages.dev").href,
      ].join(" ")
    : "";
}
export function esportaCasi(righe: RigaCaso[]) {
  return (
    "\uFEFF" +
    [
      [
        "Scheda",
        "Verifica",
        "Domanda",
        "Unità",
        "Codice",
        "Caso",
        "Stato",
        "Fatto",
        "Periodo del controllo",
        "Gestione",
        "Data di riferimento",
        "Criterio temporale",
        "Gestione precedente documentata",
        "Prima traccia esaminata",
        "Anagrafica CUP",
        "Periodo",
        "Perimetro",
        "Regola",
        "Limite",
        "Da cercare",
        "Atti",
        "Fonti",
        "Link",
      ],
      ...righe.map(({ prova: p, caso: c }) => [
        p.scheda,
        p.id,
        p.domanda,
        p.unita,
        c.id,
        c.titolo,
        stati[c.stato],
        c.fatto,
        etichette[c.tempo?.ambito ?? "incerti"],
        c.tempo?.gestione ?? "",
        c.tempo?.data ?? "",
        c.tempo?.criterio ?? "",
        c.tempo?.precedente ? gestione(c.tempo.precedente.data).nome : "",
        riferimentoCsv(c.tempo?.precedente ?? c.tempo?.primaTraccia),
        riferimentoCsv(c.tempo?.anagrafica),
        p.periodo,
        p.perimetro,
        p.regola,
        p.limite,
        p.prossimo,
        c.atti
          .map((a) =>
            [
              a.dataOsservazione ? "Consultazione" : "Data",
              a.data,
              a.titolo,
              new URL(a.url, "https://lamezia-trasparente.pages.dev").href,
            ].join(" "),
          )
          .join(" | "),
        p.fonti
          .map(
            (a) =>
              a.titolo +
              " " +
              new URL(a.url, "https://lamezia-trasparente.pages.dev").href,
          )
          .join(" | "),
        "https://lamezia-trasparente.pages.dev" +
          linkCaso({ prova: p, caso: c }),
      ]),
    ]
      .map((r) => r.map(campo).join(";"))
      .join("\r\n") +
    "\r\n"
  );
}
