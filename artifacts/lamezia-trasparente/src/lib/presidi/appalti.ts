// Build only. The public projection never needs names, supplier keys or free text.
import fornitori from "../../data/generated/incarichimetroAwards.json";
import albo from "../../../../../data/public/contracts/albo-current/latest.json";
import gare from "../../../../../data/public/contracts/anac-authority/latest.json";
import esiti from "../../../../../data/public/contracts/anac-awards/latest.json";
import fasi from "../../../../../data/public/contracts/anac-execution/latest.json";
import { requireSafeContractSnapshot } from "../../../../../scripts/contracts/alboCurrentContracts.mjs";
import {
  LAMEZIA_CONTRACTING_AUTHORITY_TAX_ID,
  validateAnacAuthorityDiscoverySnapshot,
} from "../anacAuthorityDiscovery";
import { buildBdncpSearchUrl } from "../bdncp";
import { fasiPerCig } from "./fattiContratti";
import { gestione, inizioMandato } from "./periodi";
import type { Misura } from "./tipi";

const anac = "ANAC · elaborazione su dati CC BY-SA 4.0";
const diretto = "AFFIDAMENTO DIRETTO";
export type AmbitoMisure = "attuale" | "precedenti";

// Il giorno di passaggio non fornisce l'ordine fra atto e insediamento.
export function nelPeriodo(data: string | null, ambito?: AmbitoMisure) {
  return !ambito || gestione(data).ambito === ambito;
}

// Si conserva la finestra degli stessi tre esercizi dell'archivio generale.
// Il filtro precede tutti i rapporti, incluso il calcolo delle ricorrenze.
export function coortiAnnuali<T>(
  righe: T[],
  data: (r: T) => string,
  ambito?: AmbitoMisure,
) {
  const anni = [...new Set(righe.map((r) => data(r).slice(0, 4)))]
    .sort()
    .reverse()
    .slice(0, 3);
  const soglia = inizioMandato.slice(5).split("-").reverse().join("/");
  return anni.flatMap((anno) => {
    const coorte = righe.filter(
      (r) => data(r).startsWith(anno) && nelPeriodo(data(r), ambito),
    );
    if (!coorte.length) return [];
    const periodo =
      ambito && inizioMandato.startsWith(anno)
        ? anno +
          (ambito === "attuale" ? " · dopo il " : " · prima del ") +
          soglia
        : anno;
    return [{ periodo, coorte }];
  });
}

export function intervallo(date: string[]) {
  const ordinate = [...date].sort();
  return ordinate[0] === ordinate.at(-1)
    ? ordinate[0]
    : ordinate[0] + " – " + ordinate.at(-1);
}

type Lotto = {
  operatore: string;
  cpv: string;
  data: string;
  centesimi: number;
};

// A deliberately narrow analytical cohort. No monetary class in this file
// determines the applicable legal regime. Same-day ties have no ordering.
export function concentrazione(lotti: readonly Lotto[]) {
  const quote = new Map<string, number>();
  const precedenti = new Map<string, string>();
  const trimestri = new Map<string, number>();
  let ricorrenti = 0;
  let totale = 0;
  for (const { operatore, cpv, data, centesimi } of [...lotti].sort((a, b) =>
    a.data.localeCompare(b.data),
  )) {
    totale += centesimi;
    quote.set(operatore, (quote.get(operatore) ?? 0) + centesimi);
    const chiave = operatore + ":" + cpv.slice(0, 2);
    if (!precedenti.has(chiave)) precedenti.set(chiave, data);
    if (precedenti.get(chiave)! < data) ricorrenti++;
    const trimestre = cpv + ":" + Math.ceil(Number(data.slice(5, 7)) / 3);
    trimestri.set(trimestre, (trimestri.get(trimestre) ?? 0) + 1);
  }
  if (totale <= 0 || !Number.isSafeInteger(totale)) return null;
  const importi = [...quote.values()].sort((a, b) => b - a);
  return {
    totale: totale / 100,
    operatori: quote.size,
    primi: importi.slice(0, 5).reduce((a, b) => a + b, 0) / 100,
    hhi: Math.round(
      importi.reduce((sum, v) => sum + (v / totale) ** 2, 0) * 10000,
    ),
    ricorrenti,
    stessoTrimestre: [...trimestri.values()].reduce(
      (sum, n) => sum + (n > 1 ? n : 0),
      0,
    ),
  };
}

function serie(
  periodo: string,
  lotti: Lotto[],
  base: number,
  ambito?: AmbitoMisure,
): Misura[] {
  const s = concentrazione(lotti);
  // A top-five share has no discriminatory value with five suppliers or fewer.
  if (!s || s.operatori <= 5) return [];
  const comune = {
    fonte: anac + " · Incarichimetro",
    url: "/incarichimetro?vista=fornitori",
    osservata: fornitori.checkedAt,
    periodo,
  };
  const limite =
    `Campione di ${lotti.length} CIG su ${base} aggiudicazioni comunali rintracciate, ${s.operatori} operatori. Affidamenti diretti, CPV principale 50–99, oltre 0 e sotto 100.000 € aggiudicati. Solo società o enti identificabili, un operatore e un lotto osservato per gara. Fascia descrittiva, copertura variabile.` +
    (ambito
      ? " Si contano solo le aggiudicazioni del periodo indicato, anche per i confronti nello stesso anno o trimestre."
      : "");
  return [
    {
      ...comune,
      scheda: "APP-01",
      titolo: "Valore aggiudicato ai primi cinque operatori",
      valore: s.primi,
      totale: s.totale,
      unita: "€",
      limite,
    },
    {
      ...comune,
      scheda: "APP-01",
      titolo: "Concentrazione del valore aggiudicato",
      valore: s.hhi,
      totale: null,
      unita: "punti HHI",
      limite:
        limite +
        " Somma dei quadrati delle quote di valore, su scala 0–10.000. Dipende anche dal numero di operatori.",
    },
    {
      ...comune,
      scheda: "APP-09",
      titolo:
        "CIG con un precedente allo stesso operatore nella stessa divisione CPV",
      valore: s.ricorrenti,
      totale: lotti.length,
      unita: "CIG",
      limite:
        limite +
        " Precedente in data anteriore nello stesso anno. Verificare settore, uscente, fasce e deroghe nel fascicolo.",
    },
    {
      ...comune,
      scheda: "APP-05",
      titolo:
        "CIG con almeno un altro affidamento dello stesso CPV nel trimestre",
      valore: s.stessoTrimestre,
      totale: lotti.length,
      unita: "CIG",
      limite:
        limite +
        " Codice completo e trimestre solare. Occorre ricostruire il fabbisogno e distinguere gli acquisti autonomi.",
    },
  ];
}

const giorno = (value: string) => value.slice(0, 10);

export function osservaAppalti(ambito?: AmbitoMisure): Misura[] {
  requireSafeContractSnapshot(albo);
  const ente = validateAnacAuthorityDiscoverySnapshot(gare);
  if (
    ente.targetAuthority.taxId !== LAMEZIA_CONTRACTING_AUTHORITY_TAX_ID ||
    esiti.schemaVersion !== "anac-awards.v1" ||
    fasi.schemaVersion !== "anac-execution.v1" ||
    new Set(esiti.records.map((r) => r.cig)).size !== esiti.records.length
  ) {
    throw Error("Perimetro ANAC non verificabile");
  }
  const registro = new Map(ente.records.map((r) => [r.cig, r]));
  const lottiPerGara = new Map<string, number>();
  for (const { recordId } of ente.records) {
    if (recordId)
      lottiPerGara.set(recordId, (lottiPerGara.get(recordId) ?? 0) + 1);
  }
  const aggiudicazioni = esiti.records.filter(
    (r) =>
      r.outcome === "AGGIUDICATA" &&
      registro.get(r.cig)?.outcome === "AGGIUDICATA" &&
      r.awardDate &&
      r.awardDate <= giorno(esiti.generatedAt),
  );
  const perCig = new Map(aggiudicazioni.map((r) => [r.cig, r]));
  const misure: Misura[] = [];
  const base = {
    fonte: anac,
    url: "/contratti",
    osservata: giorno(fasi.generatedAt),
  };
  const eventi = fasi.records.filter((r) => perCig.has(r.cig));
  const esecuzione = new Set(
    eventi.filter((r) => r.kind !== "design").map((r) => r.cig),
  );
  const selezione =
    "Solo CIG del Comune con aggiudicazione datata ed esito concorde nei due archivi ANAC. Copertura parziale, variabile per anno.";
  const operatori = new Map<string, Lotto>();
  // The supplier index can be older than ANAC. Check the join against the
  // current release; never substitute a name, a bid price or a tender date.
  const duplicati = new Set<string>();
  const visti = new Set<string>();
  for (const r of fornitori.records) {
    if (visti.has(r.cig)) duplicati.add(r.cig);
    visti.add(r.cig);
    const gara = registro.get(r.cig);
    const esito = perCig.get(r.cig);
    if (
      !esito ||
      !gara ||
      gara.procedureType !== diretto ||
      !gara.cpvIsPrimary ||
      !r.solo ||
      r.lotCount !== 1 ||
      lottiPerGara.get(r.tenderId) !== 1 ||
      r.tenderId !== gara.recordId ||
      !r.date ||
      !/^[a-f0-9]{32}$/.test(r.operatorKey) ||
      r.date !== esito.awardDate ||
      !r.cpv ||
      !/^(?!99999999)[5-9]\d{7}-\d$/.test(r.cpv) ||
      r.cpv !== gara.cpvCode ||
      r.amount == null ||
      r.amount !== esito.awardAmount ||
      !(r.amount > 0 && r.amount < 100000)
    )
      continue;
    operatori.set(r.cig, {
      operatore: r.operatorKey,
      cpv: r.cpv,
      data: r.date,
      centesimi: Math.round(r.amount * 100),
    });
  }
  for (const cig of duplicati) operatori.delete(cig);
  for (const { periodo, coorte } of coortiAnnuali(
    aggiudicazioni,
    (r) => r.awardDate!,
    ambito,
  )) {
    const conProcedura = coorte.filter(
      (r) => registro.get(r.cig)?.procedureType,
    );
    if (conProcedura.length)
      misure.push({
        ...base,
        scheda: "APP-08",
        osservata: giorno(esiti.generatedAt),
        periodo,
        titolo: "Affidamenti diretti tra i CIG con procedura nota",
        valore: conProcedura.filter(
          (r) => registro.get(r.cig)?.procedureType === diretto,
        ).length,
        totale: conProcedura.length,
        unita: "CIG",
        limite:
          selezione +
          " Anno di aggiudicazione. La procedura registrata non consente di valutarne la motivazione.",
      });
    misure.push({
      ...base,
      scheda: "APP-02",
      periodo,
      titolo: "CIG aggiudicati con almeno una data di stipula o esecuzione",
      valore: coorte.filter((r) => esecuzione.has(r.cig)).length,
      totale: coorte.length,
      unita: "CIG",
      limite:
        selezione +
        (ambito
          ? " Conta la data di aggiudicazione. Si cercano le fasi fino alla raccolta anche se ricadono in un altro mandato."
          : " Anno di aggiudicazione, fasi osservate fino alla data di raccolta.") +
        " I rapporti più recenti hanno meno tempo di osservazione. Non misura gli adempimenti dovuti.",
    });
    misure.push(
      ...serie(
        periodo,
        coorte.flatMap((r) => operatori.get(r.cig) ?? []),
        coorte.length,
        ambito,
      ),
    );
  }

  const dateEventi = eventi.map((r) => r.date).sort();
  const periodo = `Fasi ANAC · ${dateEventi[0]} – ${dateEventi.at(-1)}`;
  const progetti = eventi.filter(
    (r) => r.kind === "design" && nelPeriodo(r.date, ambito),
  );
  if (progetti.length)
    misure.push({
      ...base,
      scheda: "APP-07",
      periodo: ambito
        ? "Approvazioni · " + intervallo(progetti.map((r) => r.date))
        : periodo,
      titolo: "CIG con data di approvazione del progetto esecutivo",
      valore: new Set(progetti.map((r) => r.cig)).size,
      totale: null,
      unita: "CIG",
      limite:
        selezione +
        " L’approvazione non documenta da sola la verifica e la validazione.",
      riferimenti: progetti.slice(0, 5).map((r) => ({
        titolo: "CIG " + r.cig,
        url: buildBdncpSearchUrl(r.cig),
        data: r.date,
      })),
    });

  const perFase = fasiPerCig(
    eventi,
    fasi.withheldCigs,
    giorno(fasi.generatedAt),
  );
  const avvii = [...perFase].flatMap(([cig, fasi]) => {
    const [avvio] = fasi.get("start") ?? [];
    const [stipula] = fasi.get("signature") ?? [];
    return avvio && stipula && nelPeriodo(avvio, ambito)
      ? [{ cig, date: avvio, stipula }]
      : [];
  });
  const anticipi = avvii.filter((r) => r.date < r.stipula);
  if (avvii.length)
    misure.push({
      ...base,
      scheda: "APP-14",
      periodo: ambito
        ? "Avvii · " + intervallo(avvii.map((r) => r.date))
        : periodo,
      titolo: "Avvio registrato prima della stipula",
      valore: anticipi.length,
      totale: avvii.length,
      unita: "CIG",
      limite:
        selezione +
        (ambito
          ? " Conta il giorno dell’avvio, anche se la stipula ricade in un altro mandato."
          : "") +
        " Solo CIG con entrambe le date e senza dati sospesi. Un CIG può riferirsi a più rapporti. Verificare titolo e presupposti dell’avvio anticipato.",
      riferimenti: anticipi.slice(0, 5).map((r) => ({
        titolo: `CIG ${r.cig} · stipula ${r.stipula}`,
        url: buildBdncpSearchUrl(r.cig),
        data: r.date,
      })),
    });

  const attiAlbo = albo.records.filter((r) => nelPeriodo(r.actDate, ambito));
  if (!attiAlbo.length) return misure;
  const date = attiAlbo
    .map((r) => (ambito ? r.actDate : r.publicationDate))
    .sort();
  const pubblicazioni = {
    osservata: giorno(albo.observedAt),
    periodo: ambito
      ? "Atti · " + intervallo(date)
      : `${date[0]} – ${date.at(-1)}`,
    url: albo.officialUrl,
    fonte: "Albo pretorio · indice contratti",
  };
  const cigs = [...new Set(attiAlbo.map((r) => r.cig))];
  if (ente.lastSuccessAt && registro.size)
    misure.push({
      ...pubblicazioni,
      fonte: pubblicazioni.fonte + " e " + anac,
      scheda: "APP-13",
      titolo:
        "CIG dell’Albo ritrovati nell’estratto ANAC per stazione appaltante",
      valore: cigs.filter((cig) => registro.has(cig)).length,
      totale: cigs.length,
      unita: "CIG",
      limite:
        (ambito ? "CIG distinti degli atti adottati nel periodo. " : "") +
        `Confronto per codice esatto con l’estratto ANAC del ${giorno(ente.lastSuccessAt)}. Fonti parziali e tempi diversi. Verificare la scheda BDNCP e il rinvio da Amministrazione trasparente.`,
    });
  for (const [scheda, titolo, tipo] of [
    ["APP-03", "Atti che richiamano una variante", "change"],
    ["APP-15", "Atti di autorizzazione al subappalto", "subcontract"],
    ["APP-17", "Liquidazioni riferite a uno stato di avanzamento", "progress"],
    [
      "APP-18",
      "Atti che richiamano la regolare esecuzione",
      "regularExecution",
    ],
  ] as const) {
    const atti = attiAlbo.filter((r) => r.kind === tipo);
    const insieme =
      scheda === "APP-17"
        ? attiAlbo.filter(
            (r) => r.kind === "liquidation" || r.kind === "progress",
          )
        : attiAlbo;
    if (!insieme.length) continue;
    misure.push({
      ...pubblicazioni,
      scheda,
      titolo,
      valore: atti.length,
      totale: insieme.length,
      unita: "atti",
      limite:
        (scheda === "APP-17"
          ? "Tra le liquidazioni censite. Il pagamento va verificato separatamente. "
          : "Tra le determine contrattuali censite. ") +
        "Classificazione dall’oggetto, per data di " +
        (ambito ? "adozione" : "pubblicazione") +
        ". L’Albo può non mostrare più gli atti scaduti.",
      riferimenti: atti.slice(0, 5).map((r) => ({
        titolo: `Albo ${r.publicationNumber} · CIG ${r.cig}`,
        data: r.actDate,
        url: "/contratti?q=" + r.cig,
      })),
    });
  }
  return misure;
}
