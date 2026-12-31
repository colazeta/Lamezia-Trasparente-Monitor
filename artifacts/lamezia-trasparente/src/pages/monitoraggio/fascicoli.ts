import storico from "./storico.json";
import { bdncpUrlForCig } from "../../lib/bdncp";
import { stati, type ProvaFattuale } from "../../lib/presidi/fatto";
import type { Signals } from "../contracts/contractEvidence";
import { azioni, limiti } from "../contracts/signalGuide";

export const esiti = {
  da_verificare: stati.da_verificare,
  segnale: "Segnali sui contratti",
  non_osservabile: stati.non_osservabile,
  riscontrato: stati.riscontrato,
};
type Esito = keyof typeof esiti;
type Regola = Signals["rules"][number];
type Lotto = Regola["hits"][number];
export type Fonte = {
  titolo: string;
  url: string;
  data?: string | null;
  dataOsservazione?: boolean;
};
export type Verifica = {
  contesto?: string;
  codice: string;
  ambito: string;
  esito: Esito;
  domanda: string;
  fatto: string;
  data?: string | null;
  metodo: string;
  limite: string;
  prossimo: string;
  riferimenti: Fonte[];
  link: string;
  traccia?: string;
  lotti?: Lotto[];
};
/** Il codice non dice di che cosa si parla: se c’è un oggetto, viene prima. */
export function nome(f: { titolo: string; contesto?: string }) {
  if (!f.contesto || !/^(?:CIG|CUP) [A-Z0-9]+$/.test(f.titolo)) return [f.titolo, f.contesto];
  return [f.contesto.charAt(0).toLocaleUpperCase("it") + f.contesto.slice(1), f.titolo];
}
export type Fascicolo = { contesto?: string; id: string; titolo: string; verifiche: Verifica[] };
const versioni: Record<string, (typeof storico)[keyof typeof storico]> = storico;
export function revisioni(id: string, v: Verifica) {
  return v.codice === "cronologie" && Object.hasOwn(versioni, id) ? (versioni[id] ?? []) : [];
}
export function descriviEsito(value: string) {
  return Object.hasOwn(esiti, value) ? esiti[value as Esito] : value;
}
export const giorno = (d?: string | null) =>
  d ? d.slice(0, 10).split("-").reverse().join("/") : "Data non disponibile";
const euro = new Intl.NumberFormat("it-IT", { style: "currency", useGrouping: "always", currency: "EUR" });
export const valore = (n?: number | null) => (n != null && n > 0 ? euro.format(n) : "Importo n.d.");
export const normalizza = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export function controlli(prove: ProvaFattuale[]) {
  return prove.flatMap((p) =>
    p.casi.map((c) => {
      const pnrr = p.id.startsWith("pnrr-");
      const cig = p.unita === "CIG";
      const seguito = p.id.startsWith("seguito-");
      const sito = p.id.startsWith("riuso-");
      // Una pubblicazione resta distinta dalla procedura anche se ne cita il codice.
      const rinvio = p.id === "rinvii-bdncp";
      // Il rinvio osservato può puntare a un CIG diverso. Derivare il confronto soltanto dalla dicitura controllata dell’atto.
      const riferimento = rinvio ? / · CIG ([A-Z0-9]{10})$/.exec(c.titolo)?.[1] : undefined;
      const anac = riferimento && bdncpUrlForCig(riferimento);
      const namespace = pnrr
        ? "cup"
        : cig
          ? "cig"
          : sito
            ? "sito"
            : ["piano-superfici", "piano-pubblicazione", "pareri-preventivi"].includes(p.id)
              ? "delibera"
              : p.id;
      const parametri = new URLSearchParams({
        vista: "casi",
        mandato: "tutti",
        scheda: p.scheda,
        prova: p.id,
        caso: c.id,
      });
      const v: Verifica = {
        codice: p.id,
        ambito: pnrr
          ? "PNRR"
          : cig || rinvio
            ? "Contratti"
            : sito || p.id === "inventario-beni"
              ? "Beni confiscati"
              : seguito
                ? "Seguiti del Comune"
                : "Delibere",
        esito: c.stato,
        domanda: p.domanda,
        fatto: c.fatto,
        data: c.evento,
        metodo: [p.periodo, p.perimetro, p.regola].join(" · "),
        limite: p.limite,
        prossimo: p.prossimo,
        riferimenti: [
          ...c.atti,
          ...(anac ? [{ titolo: "Confronta il CIG dell’atto in ANAC", url: anac }] : []),
        ],
        link: "/presidi?" + parametri,
        traccia: ["seguito-anac", "seguito-piao", "anac-avvio", "anac-chiusura"].includes(p.id)
          ? p.scheda
          : undefined,
      };
      return {
        id: namespace + ":" + c.id,
        titolo: pnrr ? c.titolo + " · CUP " + c.id : c.titolo,
        verifica: v,
      };
    }),
  );
}

// Ciascuna coppia è contata una volta. A–B e B–C non implicano A–C.
export function confronti(lotti: Lotto[]) {
  return lotti.flatMap((a, i) =>
    lotti.slice(i + 1).flatMap((b) => {
      if (
        !a.project?.peers.includes(b.cig) ||
        !b.project?.peers.includes(a.cig) ||
        a.project.cup !== b.project.cup ||
        !a.day ||
        !b.day
      )
        return [];
      const giorni = Math.abs(Date.parse(b.day) - Date.parse(a.day)) / 86400000;
      if (!(giorni <= 30)) return [];
      const cpv = (s?: string | null) => (s && /^\d{8}(-\d)?$/.test(s) ? s.slice(0, 8) : null);
      const x = cpv(a.project.cpv),
        y = cpv(b.project.cpv);
      return [{ a: a.cig, b: b.cig, giorni, stesso: x && y ? x === y : null }];
    }),
  );
}

export const baseRegola = (r: Regola) =>
  r.count ? r.hits.length + " su " + r.count + " CIG valutabili" : "Nessun CIG valutabile";
export function segnali(indice: Signals) {
  return indice.rules.flatMap((r) => {
    const gruppi = new Map<string, Lotto[]>();
    for (const h of r.hits) {
      const id = h.project ? "cup:" + h.project.cup : "cig:" + h.cig;
      gruppi.set(id, [...(gruppi.get(id) ?? []), h]);
    }
    return [...gruppi].map(([id, lotti]) => {
      lotti.sort((a, b) => (a.day ?? "").localeCompare(b.day ?? "") || a.cig.localeCompare(b.cig));
      const primo = lotti[0],
        cup = primo.project?.cup;
      const coppie = confronti(lotti);
      const simili = coppie.filter((c) => c.stesso).length,
        noti = coppie.filter((c) => c.stesso !== null).length;
      const fatto = cup
        ? lotti.length +
          " CIG sullo stesso progetto · " +
          (coppie.length === 1 ? "1 coppia" : coppie.length + " coppie") +
          " entro 30 giorni. " +
          (noti
            ? "Codice merceologico (CPV) coincidente in " + simili + " su " + noti + "."
            : "Codici merceologici (CPV) non confrontabili.")
        : primo.note;
      const verifica: Verifica = {
        contesto: cup
          ? lotti.find((l) => l.project?.title)?.project?.title
          : primo.category?.toLocaleLowerCase("it"),
        codice: r.code,
        ambito: "Contratti",
        esito: "segnale",
        domanda: r.label,
        fatto,
        data: lotti.at(-1)?.day,
        limite: limiti[r.code],
        prossimo: azioni[r.code],
        metodo: r.method + " " + baseRegola(r) + " nell’intero indice.",
        riferimenti: [
          ...new Map(
            lotti.flatMap((l) => l.project?.plans ?? []).map((p) => [p.url, p] as const),
          ).values(),
          ...lotti.flatMap((l) => {
            const anac = bdncpUrlForCig(l.cig);
            return [
              { titolo: "Pubblicazione · CIG " + l.cig, url: "/contratti?q=" + l.cig, data: l.day },
              ...(anac
                ? [
                    {
                      titolo: "ANAC · " + l.cig,
                      url: anac,
                      data: l.checked,
                      dataOsservazione: true,
                    },
                  ]
                : []),
            ];
          }),
        ],
        link: "/contratti?vista=segnali&q=" + (cup ?? primo.cig),
        lotti: cup ? lotti : undefined,
      };
      return { id, titolo: cup ? "CUP " + cup : "CIG " + primo.cig, verifica };
    });
  });
}

export function raggruppa(voci: ReturnType<typeof controlli>) {
  const archivio = new Map<string, Fascicolo>();
  for (const { id, titolo, verifica } of voci) {
    const f: Fascicolo = archivio.get(id) ?? { id, titolo, verifiche: [] as Verifica[] };
    f.contesto ??= verifica.contesto;
    f.verifiche.push(verifica);
    archivio.set(id, f);
  }
  const ordine = Object.keys(esiti);
  const recenti = (a: Verifica, b: Verifica) => (b.data ?? "").localeCompare(a.data ?? "");
  const priorita = (a: Verifica, b: Verifica) => ordine.indexOf(a.esito) - ordine.indexOf(b.esito);
  const lista = [...archivio.values()];
  for (const f of lista) f.verifiche.sort((a, b) => priorita(a, b) || recenti(a, b));
  return lista.sort(
    (a, b) =>
      priorita(a.verifiche[0], b.verifiche[0]) ||
      aperte(b) - aperte(a) ||
      recenti(a.verifiche[0], b.verifiche[0]) ||
      a.id.localeCompare(b.id),
  );
}
export const aperte = (f: Fascicolo) =>
  f.verifiche.filter((v) => v.esito === "da_verificare" || v.esito === "segnale").length;

export function corrisponde(f: Fascicolo, q: string) {
  const testo = normalizza(
    [
      f.titolo,
      f.contesto,
      f.id,
      ...f.verifiche.flatMap((v) => [
        v.domanda,
        v.contesto,
        v.ambito,
        v.fatto,
        ...v.riferimenti.map((r) => r.titolo),
        ...(v.lotti?.flatMap((l) => [l.project?.cpv, l.category]) ?? []),
      ]),
    ].join(" "),
  );
  return normalizza(q)
    .split(/\s+/)
    .every((t) => testo.includes(t));
}
export function firma(f: Fascicolo) {
  // Non salvare gli atti nel browser. Ignorare riordini e date di sola lettura.
  const chiavi = f.verifiche
    .map((v) =>
      JSON.stringify([
        v.codice,
        v.esito,
        v.fatto,
        v.data,
        v.contesto,
        v.riferimenti.map((a) => [a.url, a.dataOsservazione ? null : a.data]).sort(),
        v.lotti?.map((l) => [l.cig, l.day, l.category, l.project]),
        ...(v.codice === "cronologie"
          ? [
              v.domanda,
              v.limite,
              v.prossimo,
              v.metodo,
              v.riferimenti.map((a) => [a.url, a.data, a.titolo]).sort(),
            ]
          : []),
      ]),
    )
    .sort();
  let n = 0;
  for (const ch of JSON.stringify(chiavi)) n = (Math.imul(n, 31) + ch.charCodeAt(0)) | 0;
  return String(n);
}

export const fasi = [
  "Da approfondire",
  "Richiesta inviata",
  "Risposta ricevuta",
  "Verifica conclusa",
];
export type Seguiti = Record<string, { fase: string; firma: string }>;
export function leggiSeguiti(): Seguiti {
  const letti = JSON.parse(localStorage.getItem(chiave) ?? "{}");
  if (!letti || typeof letti !== "object" || Array.isArray(letti)) throw Error();
  const validi: Seguiti = {};
  for (const [k, v] of Object.entries(letti))
    if (
      k.includes(":") &&
      v &&
      typeof v === "object" &&
      "fase" in v &&
      typeof v.fase === "string" &&
      fasi.includes(v.fase) &&
      "firma" in v &&
      typeof v.firma === "string"
    )
      validi[k] = { fase: v.fase, firma: v.firma };
  return validi;
}
export const chiave = "lt-monitor-fascicoli-1";

export function bozza(f: Fascicolo, v: Verifica) {
  if (v.esito === "riscontrato") return null;
  const esclusioni =
    "Se disponibili, chiedo i riferimenti pubblici o copia delle sole parti accessibili, con esclusione dei dati personali non necessari e delle informazioni riservate.";
  if (v.codice === "rinvii-bdncp") {
    const confronto = v.riferimenti.find((a) => a.titolo.startsWith("Confronta il CIG"));
    return (
      "Oggetto – Verifica del collegamento alla BDNCP · " +
      f.titolo +
      "\n\nAl Comune di Lamezia Terme,\nsi chiede di verificare il collegamento alla BDNCP indicato nella griglia comunale per " +
      f.titolo +
      " e, se necessario, di aggiornarlo con il riferimento al lotto.\n" +
      v.riferimenti
        .filter((r) => r.dataOsservazione || r === confronto)
        .map((r) => r.titolo + " – " + r.url)
        .join("\n")
    );
  }
  const documenti: Record<string, string> = {
    ravvicinati:
      "le decisioni di contrarre per i CIG " +
      v.lotti?.map((l) => l.cig).join(", ") +
      " e il quadro economico del progetto, per confrontare oggetto, importo e programmazione delle prestazioni",
    offerte:
      "il disciplinare e il verbale di gara nella parte relativa al numero di offerte pervenute e ammesse",
    limite:
      "la decisione di contrarre, la stima del valore e gli eventuali preventivi acquisiti prima dell’affidamento",
    impresa:
      "la decisione di contrarre nella parte che motiva la scelta dell’impresa e l’eventuale deroga alla rotazione",
    termine:
      "il bando, le eventuali proroghe del termine per le offerte e la motivazione dei termini ridotti",
    modifiche:
      "la perizia o la determina che approva la modifica, con motivazione, importo e scadenza",
    avvio:
      "il verbale di consegna o di avvio, con la motivazione dell’urgenza, e la data di stipula",
    "pnrr-rendiconti": "il rendiconto allegato alla determina e l’eventuale rettifica del CUP",
    "anac-gara":
      "il verbale con la proposta di aggiudicazione e il provvedimento di aggiudicazione",
    "seguito-accessi":
      "il prospetto aggregato degli esiti delle richieste di accesso per il periodo indicato, se predisposto",
    "seguito-controlli":
      "il riepilogo aggregato del campione di atti e dei criteri di estrazione richiamati nella relazione di fine mandato, se predisposto",
  };
  if (!Object.hasOwn(documenti, v.codice)) return null;
  return (
    "Oggetto – Richiesta di documenti · " +
    f.titolo +
    "\n\nAl Comune di Lamezia Terme,\ncon riferimento a " +
    f.titolo +
    ", chiedo di consultare " +
    documenti[v.codice] +
    ". " +
    esclusioni +
    "\n\nRiferimenti\n" +
    v.riferimenti
      .filter((r) => !r.dataOsservazione)
      .map((r) => r.titolo + (r.data ? " · " + giorno(r.data) : ""))
      .join("\n")
  );
}

export function schedaTesto(f: Fascicolo, edizione: string, assoluto: (s: string) => string) {
  return [
    "Monitor civico · a Lumera",
    f.titolo,
    f.contesto ?? "",
    edizione,
    "Copertura parziale. Un segnale non dimostra irregolarità. Un documento non reperito può esistere.",
    ...f.verifiche.flatMap((v) => [
      "",
      esiti[v.esito] + " · " + v.domanda,
      v.fatto,
      ...(v.lotti ?? []).map((l) =>
        [
          l.cig,
          giorno(l.day),
          l.project?.cpv,
          l.category,
          valore(l.project?.lot),
          "Altri CIG entro 30 giorni " + l.project?.peers.join(", "),
        ].join(" · "),
      ),
      v.metodo,
      v.limite,
      "Prossima verifica – " + v.prossimo,
      ...v.riferimenti.map((a) =>
        [
          a.dataOsservazione ? "Consultazione" : null,
          a.data && giorno(a.data),
          a.titolo,
          assoluto(a.url),
        ]
          .filter(Boolean)
          .join(" · "),
      ),
      ...revisioni(f.id, v).flatMap(({ data, scheda }, i, all) => [
        "Revisione " + (i + 1) + " del " + giorno(data) + " · " + descriviEsito(scheda.esito),
        ...(i === all.length - 1
          ? []
          : [
              scheda.domanda,
              scheda.fatto,
              scheda.metodo,
              scheda.limite,
              scheda.prossimo,
              ...scheda.riferimenti.map((a) =>
                [giorno(a.data), a.titolo, assoluto(a.url)].join(" · "),
              ),
            ]),
      ]),
      assoluto(v.link),
    ]),
    "ANAC · elaborazione su dati CC BY-SA 4.0",
    assoluto("/monitoraggio?fascicolo=" + encodeURIComponent(f.id)),
  ].join("\n");
}
