import type { AnacBdncpRecord } from "./anacBdncpSync";
import { usableCpv, type CigDetail } from "./anacCigDetails";
import { procurementHeading } from "./procurementText";

export const CANCELLED_CIG_NOTE =
  "ANAC indica il CIG come annullato. Lo stato del codice e l’esito dell’affidamento sono informazioni distinte.";

// The municipality's CIG is the join key. A tender, a CUP and a framework
// agreement can all cover several distinct contracts.
export function tenderFacts(
  record?: AnacBdncpRecord,
  detail?: CigDetail,
  cup?: string | null,
) {
  const historical =
    record?.cpvIsPrimary === false ? undefined : usableCpv(record?.cpvCode);
  const primary = detail?.primary;
  const amount =
    record?.tenderAmount && record.tenderAmount > 0
      ? record.tenderAmount
      : null;
  const method = record?.procedureType?.trim() || detail?.procedure;
  const outcome = record?.outcome?.trim().toUpperCase();
  const current = detail?.outcome?.trim().toUpperCase();
  const conflict = !!(outcome && current && outcome !== current);
  const discrepancies: string[] = [];
  if (detail?.cig === "9476260921")
    discrepancies.push(
      "Il bando e l’avviso del Comune indicano il CUP C87B20000610001. Le determine n. 595 e n. 1952 riportano un CUP diverso, a parità di CIG e intervento.",
    );
  if (detail?.cancelled)
    discrepancies.push(CANCELLED_CIG_NOTE);
  if (historical && primary && historical !== primary.code)
    discrepancies.push(
      "Il CPV principale della scheda di gara differisce da quello dell’archivio (" +
        historical +
        ").",
    );
  if (amount && detail?.tender && amount !== detail.tender)
    discrepancies.push(
      "Gli importi del lotto differiscono. È riportato quello dell’archivio.",
    );
  if (cup && detail?.cups?.length && !detail.cups.includes(cup))
    discrepancies.push(
      "La scheda di gara riporta un CUP diverso. Verifica gli atti del progetto.",
    );
  if (conflict)
    discrepancies.push(
      "Gli esiti registrati non concordano. Verifica la scheda di gara.",
    );
  return {
    cup: cup || (detail?.cups?.length === 1 ? detail.cups[0] : undefined),
    conflict,
    outcome: conflict ? null : outcome || current || null,
    outcomeDate: record?.outcomeDate ?? detail?.outcomeDate ?? null,
    deadline: record?.submissionDeadline ?? detail?.deadline,
    ref: {
      cpvCode: primary?.code ?? historical ?? null,
      cpvDescription:
        primary?.description ??
        (historical && (!primary || primary.code === historical)
          ? record?.cpvDescription
          : null),
      tender: amount ?? detail?.tender ?? null,
      publication:
        record?.publicationDate?.slice(0, 10) ?? detail?.publication ?? null,
      procedure: method ? procurementHeading(method) : undefined,
      contractType: detail?.contractType,
      tenderId: detail?.tenderId,
      tenderTotal: detail?.tenderTotal,
      ordinaryProcurement: detail?.ordinaryProcurement,
      tenderStart: detail?.invitation ?? detail?.creation,
      lotCount: detail?.lotCount,
      frameworkCig: detail?.frameworkCig,
      cui: detail?.cui,
      secondaryCpvs: detail?.secondary,
      checkedAt: detail?.acquiredAt,
      buyerUrl: detail?.buyerUrl,
      delegated: detail?.delegated,
      cancelled: detail?.cancelled,
      deadline: record?.submissionDeadline ?? detail?.deadline,
      discrepancies: discrepancies.length ? discrepancies : undefined,
    },
  };
}
