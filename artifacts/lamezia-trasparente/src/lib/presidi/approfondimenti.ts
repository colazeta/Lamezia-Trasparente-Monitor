// Solo in fase di generazione. I titoli restano nell'archivio di origine.
import civico from "../../../../../data/public/canonical/civic-snapshot.json";
import gare from "../../../../../data/public/contracts/anac-authority/latest.json";
import esiti from "../../../../../data/public/contracts/anac-awards/latest.json";
import {
  LAMEZIA_CONTRACTING_AUTHORITY_TAX_ID,
  validateAnacAuthorityDiscoverySnapshot,
} from "../anacAuthorityDiscovery";
import { bdncpUrlForCig } from "../bdncp";
import {
  coortiAnnuali,
  intervallo,
  nelPeriodo,
  type AmbitoMisure,
} from "./appalti";
import type { Misura } from "./tipi";

const { pnrr, albo } = civico;
const anac = "ANAC · CC BY-SA 4.0";
const data = (d: string) => d.slice(0, 10);
const titolo = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export function tracceProgetto(titoli: string[]) {
  const testi = titoli.map(titolo);
  return {
    nomina: testi.some((s) => /\bnomina (?:del )?(?:rup|r u p)\b/.test(s)),
    perizia: testi.some((s) =>
      /\bperizia (?:tecnica |suppletiva e )?di variante\b/.test(s),
    ),
  };
}

// Si escludono riferimenti multipli o qualificati (es. CIG AQ e CIG del
// contratto specifico). Non si sceglie mai il primo identificativo disponibile.
export function cigUnivoco(testo: string) {
  const normalizzato = testo.toUpperCase().replace(/\bC\.I\.G\.?/g, "CIG");
  if (normalizzato.match(/\bCIG\b/g)?.length !== 1) return null;
  const cig = normalizzato.match(/\bCIG[\s:.-]+([A-Z0-9]{10})\b/)?.[1];
  return cig && bdncpUrlForCig(cig) ? cig : null;
}

type Atto = (typeof albo.items)[number];

function riferimenti(atti: Atto[]) {
  return atti.slice(0, 5).map((r) => ({
    titolo: "Albo " + r.publication_number,
    data: r.act_date ?? "",
    url: "/albo/?atto=" + encodeURIComponent(r.id),
  }));
}

export function approfondimenti(ambito?: AmbitoMisure): Misura[] {
  const elenco: Misura[] = [];
  if (
    civico.reconciliation.status !== "verified" ||
    civico.reconciliation.unexplained_differences
  )
    throw Error("Perimetro civico non riconciliato");
  const progetti = pnrr.projects
    .filter((p) => p.verification_status === "official_municipal_project_page")
    .map((p) => ({
      ...p,
      ...tracceProgetto(p.attachments.map((a) => a.title)),
    }));
  // La data della scheda non permette di datare una nomina o una variante.
  if (!ambito && progetti.length) {
    for (const [scheda, chiave, nome, limite] of [
      [
        "APP-06",
        "nomina",
        "Progetti con un allegato che menziona la nomina del RUP",
        "Verificare il provvedimento, le sostituzioni e la ripartizione delle responsabilità.",
      ],
      [
        "APP-03",
        "perizia",
        "Progetti con un allegato che menziona una perizia di variante",
        "Verificare causale, autorizzazione, importo e tempi della modifica. Non si contano le singole varianti.",
      ],
    ] as const) {
      const collegati = progetti.filter((p) => p[chiave]);
      elenco.push({
        scheda,
        titolo: nome,
        fonte: "PNRR · schede del Comune",
        url: pnrr.metadata.source_url,
        osservata: data(pnrr.metadata.materialized_at),
        periodo: "Edizione PNRR",
        valore: collegati.length,
        totale: progetti.length,
        unita: "progetti",
        limite:
          "Ricerca di espressioni esplicite nei titoli, una volta per progetto. Uno stesso atto può riguardare più progetti. I documenti con altri titoli restano fuori dal conteggio. " +
          limite,
        riferimenti: collegati.slice(0, 5).map((p) => ({
          titolo: "Progetto " + p.cup,
          data: p.published_at?.slice(0, 10) ?? "",
          url: p.source_url,
        })),
      });
    }
  }

  const atti = albo.items.filter(
    (r) =>
      nelPeriodo(r.act_date, ambito) &&
      r.public_visibility === "publishable" &&
      r.privacy_risk === "low" &&
      r.verification_status === "official_source_acquired" &&
      r.act_type === "DETERMINAZIONE DIRIGENZIALE" &&
      /^albo-\d{4}-\d+$/.test(r.id) &&
      /^\d{4}\/\d+$/.test(r.publication_number),
  );
  const diretti = atti.filter((r) =>
    /\baffidamento diretto\b/.test(titolo(r.subject)),
  );
  if (diretti.length) {
    const opzioni = diretti.filter((r) =>
      /\bopzione (?:di )?proroga\b/.test(titolo(r.subject)),
    );
    elenco.push({
      scheda: "APP-19",
      titolo:
        "Affidamenti diretti con opzione di proroga menzionata nell’oggetto",
      fonte: "Albo · estratto storico comunale",
      url: "/albo/",
      osservata: data(albo.retrieved_at),
      periodo: ambito
        ? "Determine · " + intervallo(diretti.map((r) => r.act_date!))
        : "Estratto del " + data(albo.retrieved_at),
      valore: opzioni.length,
      totale: diretti.length,
      unita: "determine",
      limite:
        "Solo determine pubblicabili classificate a basso rischio per la riservatezza che citano espressamente l’affidamento diretto. La previsione iniziale non prova che l’opzione sia stata esercitata. Per misurare la durata occorrono il contratto originario e l’eventuale atto di prosecuzione.",
      riferimenti: riferimenti(opzioni),
    });
  }
  const ente = validateAnacAuthorityDiscoverySnapshot(gare);
  if (ente.targetAuthority.taxId !== LAMEZIA_CONTRACTING_AUTHORITY_TAX_ID)
    throw Error("Ente estraneo");
  if (!ente.lastSuccessAt || !ente.records.length) return elenco;
  const lettura = data(ente.lastSuccessAt);
  const cigs = new Set(ente.records.map((r) => r.cig));
  const collegamentiCup = new Set(
    pnrr.albo_evidence
      .filter(
        (r) =>
          r.evidence_status === "official_albo_public_record" &&
          r.cups.length === 1 &&
          r.match_basis.includes("official_project_cup") &&
          progetti.some(
            (p) =>
              p.cup === r.cups[0] &&
              p.albo_evidence_ids.some((id) => id === r.id),
          ),
      )
      .map((r) => r.id),
  );
  const liquidazioni = atti.filter(
    (r) =>
      collegamentiCup.has(r.id) &&
      /\bliquidazione\b/.test(titolo(r.subject)) &&
      cigUnivoco(r.subject),
  );
  if (liquidazioni.length) {
    const riscontri = liquidazioni.filter((r) =>
      cigs.has(cigUnivoco(r.subject)!),
    );
    elenco.push({
      scheda: "APP-16",
      titolo:
        "Liquidazioni con CUP di progetto e CIG ritrovato nell’estratto ANAC",
      fonte: "Albo, progetti PNRR e " + anac,
      url: "/contratti",
      osservata: lettura,
      periodo: ambito
        ? "Determine · " + intervallo(liquidazioni.map((r) => r.act_date!))
        : "Albo del " + data(albo.retrieved_at),
      valore: riscontri.length,
      totale: liquidazioni.length,
      unita: "determine",
      limite:
        "Determine pubblicabili che citano una liquidazione, collegate a un solo CUP comunale e con un unico CIG leggibile. Si verifica soltanto la presenza del codice nell’estratto ANAC parziale. Per controllare il pagamento e la pertinenza del CIG occorre riconciliare il mandato con il contratto.",
      riferimenti: riferimenti(riscontri),
    });
  }
  const esitiPerCig = new Map(esiti.records.map((r) => [r.cig, r]));
  const lotti = new Map<string, number>();
  for (const { recordId: id } of ente.records)
    if (id) lotti.set(id, (lotti.get(id) ?? 0) + 1);
  const direttiAnac = ente.records.flatMap((r) => {
    const esito = esitiPerCig.get(r.cig);
    if (
      !r.recordId ||
      lotti.get(r.recordId) !== 1 ||
      r.procedureType !== "AFFIDAMENTO DIRETTO" ||
      r.outcome !== "AGGIUDICATA" ||
      esito?.outcome !== "AGGIUDICATA" ||
      !esito.awardDate ||
      esito.awardDate < "2024-01-01" ||
      esito.awardDate > data(esiti.generatedAt) ||
      !r.tenderAmount ||
      r.tenderAmount <= 0 ||
      !esito.awardAmount ||
      esito.awardAmount <= 0
    )
      return [];
    return [{ data: esito.awardDate, importo: r.tenderAmount }];
  });
  for (const { periodo, coorte } of coortiAnnuali(
    direttiAnac,
    (r) => r.data,
    ambito,
  )) {
    elenco.push({
      scheda: "APP-11",
      titolo: "Affidamenti diretti con importo di gara sotto 40.000 euro",
      fonte: anac + " · procedure e aggiudicazioni",
      url: "/contratti",
      osservata: data(esiti.generatedAt),
      periodo,
      valore: coorte.filter((r) => r.importo < 40000).length,
      totale: coorte.length,
      unita: "CIG",
      limite:
        "Anno di aggiudicazione, importi di gara e di aggiudicazione positivi, un solo lotto osservato per gara. Estratto parziale delle procedure al " +
        lettura +
        ". Fascia orientativa per ricercare i fascicoli. Il valore stimato complessivo e il regime applicabile vanno verificati. Non misura il campione estratto né i controlli conclusi.",
    });
  }
  return elenco;
}
