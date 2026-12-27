// Solo in generazione. La prima traccia datata del lotto non identifica
// necessariamente il primo atto della procedura, né chi ne sia responsabile.
import { z } from "zod";
import gare from "../../../../../data/public/contracts/anac-authority/latest.json";
import esiti from "../../../../../data/public/contracts/anac-awards/latest.json";
import fasi from "../../../../../data/public/contracts/anac-execution/latest.json";
import bdncp from "../../../../../data/public/contracts/anac-bdncp/latest.json";
import {
  LAMEZIA_CONTRACTING_AUTHORITY_TAX_ID,
  validateAnacAuthorityDiscoverySnapshot,
} from "../anacAuthorityDiscovery";
import { validateAnacBdncpSyncSnapshot } from "../anacBdncpSync";
import { bdncpUrlForCig } from "../bdncp";
import { contractActEvidence } from "../contractActEvidence";
import { buyerActs } from "../contractBuyerActs";
import { delegatedActs } from "../contractDelegatedActs";
import { fattiBeni } from "./fattiBeni";
import { fattiContratti } from "./fattiContratti";
import type { ProvaFattuale } from "./fatto";
import type { Riferimento } from "./tipi";

const dataValida = z.string().date();

function cigDeiCasi(prove: readonly ProvaFattuale[]) {
  const cig = new Set<string>();
  for (const p of prove) {
    for (const c of p.casi) {
      if (p.unita === "CIG") cig.add(c.id);
      // Il controllo di riuso ha già verificato unicità di sito, CUP e lotto.
      // Si usa esclusivamente il suo collegamento diretto al dettaglio ANAC.
      if (p.scheda === "CONF-02" && p.id === "riuso-lavori") {
        for (const a of c.atti) {
          if (!URL.canParse(a.url)) continue;
          const codice = new URL(a.url).searchParams.get("cig");
          if (codice && a.url === bdncpUrlForCig(codice)) cig.add(codice);
        }
      }
    }
  }
  return cig;
}

export function originiContratti(
  prove: readonly ProvaFattuale[] = [...fattiContratti(), ...fattiBeni()],
): Map<string, Riferimento[]> {
  const ente = validateAnacAuthorityDiscoverySnapshot(gare);
  const dati = validateAnacBdncpSyncSnapshot(bdncp);
  const esitiPerCig = new Map(esiti.records.map((r) => [r.cig, r]));
  if (
    ente.targetAuthority.taxId !== LAMEZIA_CONTRACTING_AUTHORITY_TAX_ID ||
    esiti.schemaVersion !== "anac-awards.v1" ||
    esitiPerCig.size !== esiti.records.length ||
    fasi.schemaVersion !== "anac-execution.v1"
  )
    throw Error("Fonti di origine dei contratti non confrontabili");

  const sospesi = new Set(fasi.withheldCigs);
  const avvisi = new Map(ente.records.map((r) => [r.cig, r]));
  const dettagli = new Map(dati.cigDetails?.records.map((r) => [r.cig, r]));
  const origini = new Map<string, Riferimento[]>();
  for (const cig of cigDeiCasi(prove)) {
    const url = bdncpUrlForCig(cig);
    const scheda = dettagli.get(cig);
    if (!url || sospesi.has(cig) || scheda?.cancelled) continue;
    const atti: Riferimento[] = [];
    // Le date di acquisizione servono solo a escludere eventi futuri.
    const anac = (
      titolo: string,
      data: string | null | undefined,
      acquisita: string,
    ) => {
      if (data && dataValida.parse(data) <= acquisita.slice(0, 10))
        atti.push({ titolo: "ANAC · " + titolo, data, url });
    };
    const avviso = avvisi.get(cig);
    const esito = esitiPerCig.get(cig);
    if (avviso)
      anac("pubblicazione", avviso.publicationDate, avviso.acquiredAt);
    if (scheda && !scheda.delegated) {
      anac("lettera di invito", scheda.invitation, scheda.acquiredAt);
      anac("pubblicazione", scheda.publication, scheda.acquiredAt);
    }
    if (avviso?.outcome === "AGGIUDICATA" && esito?.outcome === "AGGIUDICATA")
      anac("aggiudicazione", esito.awardDate, esito.acquiredAt);

    // Non retrodatare il lotto con la programmazione o il progetto generale.
    for (const a of [...buyerActs(cig), ...delegatedActs(cig)]) {
      if (
        !a.context &&
        a.url &&
        a.date &&
        a.kinds.some(
          (k) => k === "decision" || k === "publication" || k === "award",
        )
      )
        atti.push({
          titolo: a.source + (a.label ? " · " + a.label : ""),
          data: dataValida.parse(a.date),
          url: a.url,
        });
    }
    for (const r of contractActEvidence(cig)) {
      if (r.kind === "decision" || r.kind === "award")
        atti.push({
          titolo: r.reference + ", p. " + r.page + " · " + r.label,
          data: dataValida.parse(r.date),
          url: r.url,
        });
    }
    // Per ogni CIG si conserva la prima data documentata con le distinte
    // fonti a pari data. I fatti da controllare rimangono nella loro cronologia.
    atti.sort((a, b) => a.data.localeCompare(b.data));
    if (atti.length) {
      const prime = atti.filter((a) => a.data === atti[0].data);
      origini.set(cig, [...new Map(prime.map((a) => [a.url, a])).values()]);
    }
  }
  return origini;
}
