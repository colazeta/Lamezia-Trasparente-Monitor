import proposte from "./proposte.json";
// Solo in generazione. L'abbinamento è sempre sul CIG, mai su nomi, oggetti o CUP.
import gare from "../../../../../data/public/contracts/anac-authority/latest.json";
import esiti from "../../../../../data/public/contracts/anac-awards/latest.json";
import fasi from "../../../../../data/public/contracts/anac-execution/latest.json";
import albo from "../../../../../data/public/contracts/albo-current/latest.json";
import { requireSafeContractSnapshot } from "../../../../../scripts/contracts/alboCurrentContracts.mjs";
import {
  LAMEZIA_CONTRACTING_AUTHORITY_TAX_ID,
  validateAnacAuthorityDiscoverySnapshot,
} from "../anacAuthorityDiscovery";
import { BDNCP_APPALTI_URL, bdncpUrlForCig } from "../bdncp";
import { contractActEvidence } from "../contractActEvidence";
import { buyerActs } from "../contractBuyerActs";
import { delegatedActs } from "../contractDelegatedActs";
import type { ProvaFattuale, CasoFattuale } from "./fatto";
import { gestione } from "./periodi";
import type { Riferimento } from "./tipi";

const it = (d: string) => d.split("-").reverse().join("/");
const giorno = (d: string) => d.slice(0, 10);
const ordine = (a: Riferimento, b: Riferimento) =>
  a.data.localeCompare(b.data) || a.titolo.localeCompare(b.titolo, "it");
const anac = (cig: string, titolo: string, data: string): Riferimento => {
  const url = bdncpUrlForCig(cig);
  if (!url) throw Error("CIG senza collegamento ANAC");
  return { titolo: "ANAC · " + titolo, url, data };
};
type Fase = Pick<(typeof fasi.records)[number], "cig" | "kind" | "date">;
type Atto = ReturnType<typeof contractActEvidence>[number];
const pdf = (r: Atto, titolo: string): Riferimento => ({
  data: r.date,
  titolo: r.reference + ", p. " + r.page + " · " + titolo,
  url: r.url,
});
const indice = (
  r: (typeof albo.records)[number],
  titolo: string,
): Riferimento => ({
  data: r.actDate,
  titolo: "Albo " + r.publicationNumber + " · " + titolo,
  url: "/contratti?q=" + r.cig,
});

// Trascrizioni verificate il 21 dicembre 2026. La corrispondenza tra le
// date non chiarisce da sola il significato del campo trasmesso ad ANAC.
export function propostaPer(
  cig: string,
  data: string,
  url: string,
  titolo: string,
) {
  const righe = proposte.filter(
    (r) =>
      Object.hasOwn(r.pagine, cig) &&
      r.decisione === data &&
      url ===
        "https://cmdrc.tuttogare.it/gare/dettaglio.php?codice=" + r.gara &&
      titolo.endsWith("atto " + r.numero),
  );
  if (righe.length !== 1) return;
  const r = righe[0],
    pagina = (r.pagine as Record<string, number | undefined>)[cig];
  if (!pagina) return;
  return {
    data: r.proposta,
    verbale: {
      titolo: "Verbale della proposta citato a p. " + pagina,
      url: r.url + "#page=" + pagina,
      data: r.proposta,
    },
    decisione: {
      titolo: "R.G. " + r.numero + " · dispositivo da p. " + r.dispositivo,
      url: r.url + "#page=" + r.dispositivo,
      data: r.decisione,
    },
  };
}

function caso(
  id: string,
  stato: CasoFattuale["stato"],
  fatto: string,
  atti: Riferimento[],
  evento: string | null,
): CasoFattuale {
  return {
    id,
    evento,
    titolo: "CIG " + id,
    stato,
    fatto,
    atti: atti.sort(ordine),
  };
}

// Lo stesso evento può ricomparire in più edizioni. Non scegliere arbitrariamente
// una data se la fonte espone valori discordanti per una fase non ripetibile.
export function fasiPerCig(records: Fase[], sospesi: string[], fino: string) {
  const esclusi = new Set(sospesi);
  const cigs = new Map<string, Map<string, Set<string>>>();
  for (const { cig, kind, date } of records) {
    if (esclusi.has(cig)) continue;
    if (
      !/^20\d\d-\d\d-\d\d$/.test(date) ||
      date > fino ||
      !Number.isFinite(Date.parse(date)) ||
      giorno(new Date(date).toISOString()) !== date
    )
      throw Error("Data di fase ANAC non valida");
    const eventi = cigs.get(cig) ?? new Map<string, Set<string>>();
    const dateDistinte = eventi.get(kind) ?? new Set<string>();
    dateDistinte.add(date);
    if (
      dateDistinte.size > 1 &&
      ["start", "signature", "completion"].includes(kind)
    )
      throw Error("Date ANAC concorrenti, verificare la sospensione");
    eventi.set(kind, dateDistinte);
    cigs.set(cig, eventi);
  }
  return cigs;
}

function variante(
  cig: string,
  nazionali: Riferimento[],
  locali: Riferimento[],
) {
  // Lettura puntuale del doppio registro alla pagina 2. Il percorso contiene
  // l'impronta del PDF e proviene da contractActEvidence: un ritiro lo esclude.
  const doppio = locali.find(
    (r) =>
      cig === "8043231C2F" &&
      r.data === "2022-07-29" &&
      r.url.endsWith(
        "/d672de0b199c130c4c60a31c5197661a3c1e0f086812d58c913edcda600c9599.pdf#page=2",
      ),
  );
  if (doppio) {
    doppio.titolo = "Albo 2026/2770, p. 2 · registro di settore 79";
    locali.push({
      ...doppio,
      titolo: "Albo 2026/2770, p. 2 · registro generale 709",
      data: "2022-08-02",
    });
  }
  const comune = nazionali.find((a) => locali.some((b) => a.data === b.data));
  const stato = comune
    ? "riscontrato"
    : locali.length && nazionali.length
      ? "da_verificare"
      : "non_osservabile";
  const sintesi =
    comune && doppio && comune.data === "2022-08-02"
      ? "ANAC coincide con il registro generale del 02/08/2022. L’atto di settore è del 29/07/2022."
      : comune
        ? "Data comune ai due archivi · " + it(comune.data)
        : locali.length && nazionali.length
          ? "Le date delle modifiche non coincidono."
          : locali.length
            ? "Modifica del " +
              it(locali[0].data) +
              " nell’atto comunale. Data ANAC non osservata."
            : "Variante del " +
              it(nazionali[0].data) +
              " in ANAC. Atto comunale da reperire.";
  const riferimenti = [...nazionali, ...locali];
  const date = riferimenti.map((r) => r.data).sort();
  const coerenti = new Set(date.map((d) => gestione(d).nome)).size === 1;
  return caso(
    cig,
    stato,
    sintesi,
    riferimenti,
    comune?.data ?? (coerenti ? date[0] : null),
  );
}

export function fattiContratti(): ProvaFattuale[] {
  requireSafeContractSnapshot(albo);
  const ente = validateAnacAuthorityDiscoverySnapshot(gare);
  if (
    ente.targetAuthority.taxId !== LAMEZIA_CONTRACTING_AUTHORITY_TAX_ID ||
    esiti.schemaVersion !== "anac-awards.v1" ||
    fasi.schemaVersion !== "anac-execution.v1" ||
    new Set(esiti.records.map((r) => r.cig)).size !== esiti.records.length
  )
    throw Error("Fonti ANAC non confrontabili");
  const comunali = new Set(
    ente.records.filter((r) => r.outcome === "AGGIUDICATA").map((r) => r.cig),
  );
  const esclusi = new Set(fasi.withheldCigs);
  const assegnati = new Map<string, string>();
  for (const r of esiti.records)
    if (
      comunali.has(r.cig) &&
      r.outcome === "AGGIUDICATA" &&
      r.awardDate &&
      r.awardDate <= giorno(esiti.generatedAt) &&
      !esclusi.has(r.cig)
    )
      assegnati.set(r.cig, r.awardDate);
  const eventi = fasiPerCig(
    fasi.records,
    fasi.withheldCigs,
    giorno(fasi.generatedAt),
  );
  const avvii: CasoFattuale[] = [],
    chiusure: CasoFattuale[] = [],
    modifiche: CasoFattuale[] = [],
    subappalti: CasoFattuale[] = [],
    liquidazioni: CasoFattuale[] = [],
    gareConAtto: CasoFattuale[] = [];
  // Anche un riferimento dell'Albo privo di riscontro ANAC può essere verificato
  // come tale, senza attribuirgli le fasi di un altro lotto.
  const unione = new Set([
    ...assegnati.keys(),
    ...albo.records.map((r) => r.cig),
  ]);
  for (const cig of [...unione].sort()) {
    if (esclusi.has(cig)) continue;
    const esito = assegnati.get(cig);
    const date = (tipo: string) =>
      esito ? [...(eventi.get(cig)?.get(tipo) ?? [])].sort() : [];
    const locali = albo.records
      .filter((r) => r.cig === cig)
      .sort((a, b) => a.actDate.localeCompare(b.actDate));
    const letti = contractActEvidence(cig);
    const [avvio] = date("start"),
      [stipula] = date("signature");
    if (avvio) {
      const atti = [anac(cig, "inizio effettivo", avvio)];
      if (stipula) atti.push(anac(cig, "stipula", stipula));
      for (const r of letti)
        if (r.kind === "signature" || r.kind === "delivery")
          atti.push(pdf(r, r.kind === "signature" ? "stipula" : "consegna"));
      const giorni = stipula
        ? (Date.parse(avvio) - Date.parse(stipula)) / 86400000
        : null;
      const fatto =
        giorni === null
          ? "Inizio il " + it(avvio) + ". Stipula non datata nell’estratto."
          : giorni === 0
            ? "Stipula e inizio il " + it(avvio) + "."
            : "Inizio " +
              Math.abs(giorni) +
              (Math.abs(giorni) === 1 ? " giorno" : " giorni") +
              (giorni < 0 ? " prima della stipula." : " dopo la stipula.");
      avvii.push(
        caso(
          cig,
          giorni === null
            ? "non_osservabile"
            : giorni < 0
              ? "da_verificare"
              : "riscontrato",
          fatto,
          atti,
          avvio,
        ),
      );
    }
    const [fine] = date("completion");
    if (fine) {
      const certificati = [
        ...date("inspection").map((d) =>
          anac(cig, "certificato di collaudo", d),
        ),
        ...date("regularExecution").map((d) =>
          anac(cig, "regolare esecuzione", d),
        ),
        ...letti
          .filter(
            (r) => r.kind === "regularExecution" || r.kind === "inspection",
          )
          .map((r) =>
            pdf(
              r,
              r.kind === "inspection" ? "collaudo" : "regolare esecuzione",
            ),
          ),
      ].sort(ordine);
      const seguito = certificati.find((r) => r.data >= fine);
      chiusure.push(
        caso(
          cig,
          seguito
            ? "riscontrato"
            : certificati.length
              ? "da_verificare"
              : "non_osservabile",
          "Ultimazione " +
            it(fine) +
            (seguito
              ? " · certificazione " + it(seguito.data)
              : certificati.length
                ? " · solo riferimenti anteriori"
                : " · certificazione da reperire"),
          [anac(cig, "ultimazione", fine), ...certificati],
          seguito?.data ?? fine,
        ),
      );
    }
    const cambi = date("change").map((d) =>
      anac(cig, "approvazione variante", d),
    );
    const varianti = [
      ...letti
        .filter((r) => r.kind === "change")
        .map((r) => pdf(r, "modifica")),
      ...locali
        .filter((r) => r.kind === "change")
        .map((r) => indice(r, "variante")),
    ].sort(ordine);
    if (cambi.length || varianti.length)
      modifiche.push(variante(cig, cambi, varianti));
    const attiDiGara = buyerActs(cig).filter(
      (r) =>
        r.kinds.includes("award") &&
        r.dateLabel === "Data dell’atto di aggiudicazione" &&
        !r.context,
    );
    const [atto] = attiDiGara;
    const autorizzazioni = [
      ...date("subcontract").map((d) =>
        anac(cig, "autorizzazione al subappalto", d),
      ),
      ...locali
        .filter((r) => r.kind === "subcontract")
        .map((r) => indice(r, "autorizzazione al subappalto")),
    ].sort(ordine);
    if (autorizzazioni.length) {
      const prima = autorizzazioni[0].data;
      const attiAggiudicazione: Riferimento[] = [];
      if (esito) attiAggiudicazione.push(anac(cig, "aggiudicazione", esito));
      else if (attiDiGara.length === 1 && atto?.date && atto.url)
        attiAggiudicazione.push({
          titolo: atto.source,
          data: atto.date,
          url: atto.url,
        });
      else {
        for (const r of delegatedActs(cig)) {
          if (r.kinds.includes("award") && !r.context && r.date && r.url)
            attiAggiudicazione.push({
              titolo: r.source + " · " + r.label,
              data: r.date,
              url: r.url,
            });
        }
      }
      // Quando la gara delegata distingue l’aggiudicazione dall’efficacia,
      // manteniamo entrambi i riferimenti e confrontiamo l’ultimo passaggio.
      const ultimo = attiAggiudicazione.sort(ordine).at(-1)?.data;
      subappalti.push(
        caso(
          cig,
          !ultimo
            ? "non_osservabile"
            : prima < ultimo
              ? "da_verificare"
              : "riscontrato",
          "Autorizzazione " +
            it(prima) +
            (ultimo
              ? " · " +
                (attiAggiudicazione.length > 1
                  ? "efficacia "
                  : "aggiudicazione ") +
                it(ultimo)
              : " · aggiudicazione da reperire"),
          [...attiAggiudicazione, ...autorizzazioni],
          prima,
        ),
      );
    }
    const regolare = locali.find((r) => r.kind === "regularExecution");
    if (regolare) {
      const liquidazione = locali.find(
        (r) => r.kind === "liquidation" && r.actDate > regolare.actDate,
      );
      const atti = [indice(regolare, "regolare esecuzione")];
      if (liquidazione) atti.push(indice(liquidazione, "liquidazione"));
      liquidazioni.push(
        caso(
          cig,
          liquidazione ? "riscontrato" : "non_osservabile",
          "Regolare esecuzione " +
            it(regolare.actDate) +
            (liquidazione
              ? " · liquidazione " + it(liquidazione.actDate)
              : " · liquidazione successiva non osservata"),
          atti,
          liquidazione?.actDate ?? regolare.actDate,
        ),
      );
    }
    if (esito && attiDiGara.length === 1 && atto?.date && atto.url) {
      const letto = propostaPer(cig, atto.date, atto.url, atto.source);
      const riscontro = letto && letto.data === esito;
      gareConAtto.push(
        caso(
          cig,
          esito === atto.date ? "riscontrato" : "da_verificare",
          (riscontro ? "ANAC e proposta " : "ANAC ") +
            it(esito) +
            " · atto di gara " +
            it(atto.date),
          [
            anac(cig, "aggiudicazione", esito),
            { titolo: atto.source, data: atto.date, url: atto.url },
            ...(letto ? [letto.verbale, letto.decisione] : []),
          ],
          gestione(atto.date).nome === gestione(esito).nome ? atto.date : null,
        ),
      );
    }
  }
  const fonti = [
    { titolo: "ANAC · dati elaborati, CC BY-SA 4.0", url: BDNCP_APPALTI_URL },
    { titolo: "Fascicoli comunali", url: "/contratti" },
  ];
  const conAlbo = [
    ...fonti,
    { titolo: "Albo pretorio", url: albo.officialUrl },
  ];
  const periodo = "ANAC al " + it(giorno(fasi.generatedAt));
  const conIndice = periodo + " · Albo del " + it(giorno(albo.observedAt));
  const unita = "CIG";
  const prove: ProvaFattuale[] = [
    {
      id: "anac-avvio",
      scheda: "APP-14",
      domanda: "La stipula risulta entro il giorno di avvio?",
      unita,
      periodo,
      fonti,
      perimetro:
        "CIG comunali aggiudicati con inizio effettivo ANAC. Esclusi i CIG con dati sospesi.",
      regola:
        "Confronto tra inizio effettivo e stipula ANAC per lo stesso CIG. La consegna è un evento distinto.",
      limite:
        "L’anticipo può essere autorizzato. Più contratti possono condividere il CIG.",
      prossimo:
        "Verificare il verbale di avvio e la motivazione dell’eventuale anticipo.",
      casi: avvii,
    },
    {
      id: "anac-chiusura",
      scheda: "APP-18",
      domanda: "All’ultimazione segue una certificazione datata?",
      unita,
      periodo,
      fonti,
      perimetro:
        "CIG comunali aggiudicati con ultimazione ANAC. Esclusi i CIG con dati sospesi.",
      regola:
        "Collaudo o regolare esecuzione dalla data di ultimazione, in ANAC o nei PDF comunali verificati.",
      limite:
        "La data non dimostra l’esito, la chiusura contabile o la scadenza del termine.",
      prossimo: "Verificare certificato, contestazioni e conto finale.",
      casi: chiusure,
    },
    {
      id: "anac-varianti",
      scheda: "APP-03",
      domanda: "Una data di variante coincide nelle due fonti?",
      unita,
      periodo: conIndice,
      fonti: conAlbo,
      perimetro:
        "CIG comunali aggiudicati in ANAC o presenti nell’indice dell’Albo con almeno una modifica osservata. Esclusi i CIG sospesi.",
      regola:
        "Stesso CIG e almeno una data ANAC coincidente con una modifica nei PDF verificati o nell’indice dell’Albo.",
      limite:
        "La coincidenza non misura gli importi. Uno stesso CIG può avere più varianti.",
      prossimo:
        "Confrontare registro di settore, registro generale e quadro economico.",
      casi: modifiche,
    },
    {
      id: "anac-subappalto",
      scheda: "APP-15",
      domanda: "L’autorizzazione segue un’aggiudicazione datata?",
      unita,
      periodo: conIndice,
      fonti: conAlbo,
      perimetro:
        "Autorizzazioni in ANAC per CIG comunali aggiudicati o nell’indice dell’Albo. Esclusi i CIG sospesi.",
      regola:
        "Si confronta la prima autorizzazione con l’aggiudicazione ANAC o, se assente, con l’atto del portale di gara e la sua eventuale efficacia.",
      limite:
        "L’indice usa l’oggetto dell’atto. Le date non provano chi abbia eseguito la prestazione.",
      prossimo:
        "Confrontare autorizzazione, prestazioni e data d’ingresso in cantiere.",
      casi: subappalti,
    },
    {
      id: "anac-liquidazione",
      scheda: "APP-17",
      domanda: "La regolare esecuzione precede un atto di liquidazione?",
      unita,
      periodo: "Albo del " + it(giorno(albo.observedAt)),
      fonti: conAlbo.slice(1),
      perimetro:
        "CIG con approvazione del certificato nell’indice contratti dell’Albo. Esclusi i CIG sospesi.",
      regola:
        "Per lo stesso CIG si cerca una liquidazione successiva nella stessa finestra dell’Albo, esclusi i SAL.",
      limite:
        "Gli oggetti degli atti non provano il pagamento o la coincidenza della singola prestazione.",
      prossimo: "Raccordare certificato, fattura, liquidazione e mandato.",
      casi: liquidazioni,
    },
    {
      id: "anac-gara",
      scheda: "APP-08",
      domanda:
        "La data di aggiudicazione coincide con quella dell’atto di gara?",
      unita,
      periodo: "ANAC al " + it(giorno(esiti.generatedAt)),
      fonti,
      perimetro:
        "CIG comunali aggiudicati con un solo atto di aggiudicazione datato su TuttoGare. Esclusi i CIG sospesi.",
      regola:
        "Confronto tra data di aggiudicazione ANAC e data dell’atto del lotto su TuttoGare. Esclusi gli avvisi.",
      limite:
        "Le date possono riferirsi a passaggi diversi. I lotti di una gara possono condividere un atto.",
      prossimo:
        "Verificare a quale fase si riferisce il campo ANAC e cercare eventuali rettifiche.",
      casi: gareConAtto,
    },
  ];
  return prove.filter((p) => p.casi.length);
}
