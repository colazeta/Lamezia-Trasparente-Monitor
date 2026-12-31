// Build-time projection for the contracts register only. Never copy a raw
// JCityGov row into the public Albo corpus or into a contract description.
import current from "../../../../data/public/contracts/albo-current/latest.json";
import {
  requireSafeContractSnapshot,
  type CurrentAlboContracts,
} from "../../../../scripts/contracts/alboCurrentContracts.mjs";
import {
  contractIdForCig,
  type CanonicalProcurementEvent,
} from "./canonicalContractsDataset";
import { reviewedActCig } from "./contractActEvidence";
import { regionalProjectForAct } from "./regionalContractProjects";
import type { AlboPublicSnapshot } from "./contractsSource";

export type MunicipalActs = {
  observedAt: string;
  officialUrl: string;
  events: CanonicalProcurementEvent[];
};

type Act = CurrentAlboContracts["records"][number];
const descriptions: Record<
  Act["kind"],
  [
    string,
    CanonicalProcurementEvent["procurementPhase"],
    CanonicalProcurementEvent["administrativeActions"][number],
  ]
> = {
  decision: ["Decisione di contrarre", "gara", "decisione_contrarre"],
  award: ["Affidamento", "affidamento", "affidamento"],
  liquidation: ["Liquidazione", "pagamento", "liquidazione"],
  progress: ["Liquidazione per stato di avanzamento", "esecuzione", "sal"],
  change: ["Variante", "esecuzione", "variante"],
  subcontract: ["Autorizzazione al subappalto", "esecuzione", "contratto"],
  regularExecution: [
    "Certificato di regolare esecuzione",
    "conclusione",
    "collaudo",
  ],
  other: ["Determina", "unknown", "altro"],
};

function identifiedAct(
  number: string,
  cig: string,
  date: string,
  title: string,
  provider: "jcitygov" | "pdf",
): CanonicalProcurementEvent {
  const identity = "albo:" + provider + ":" + number;
  return {
    sourceRecordId: identity,
    eventId: "procurement-event:" + identity,
    publicationNumber: number,
    date,
    title,
    description: title,
    documentUrl: null,
    procurementRelevance: "confirmed",
    taxonomyStatus: "classified",
    procurementPhase: "unknown",
    administrativeActions: ["altro"],
    cigs: [cig],
    contractIdentityCigs: [cig],
    relatedCigs: [],
    cups: [],
    resolutionStatus: "resolved_exact_cig",
    contractIds: [contractIdForCig(cig)],
  };
}

function currentEvent(act: Act): CanonicalProcurementEvent {
  const [label, phase, action] = descriptions[act.kind];
  const title =
    act.direct && act.kind === "award" ? "Affidamento diretto" : label;
  const event = identifiedAct(
    act.publicationNumber,
    act.cig,
    act.actDate,
    title + " · " + act.subject,
    "jcitygov",
  );
  event.description =
    event.title +
    (act.direct && act.kind !== "award" ? " · Affidamento diretto" : "");
  const regional = regionalProjectForAct(act);
  if (regional) event.cups = [regional.cup];
  event.procurementPhase = phase;
  event.administrativeActions =
    act.kind === "progress" ? [action, "liquidazione"] : [action];
  event.albo = {
    provider: "jcitygov",
    published: act.publicationDate,
    expires: act.expiresOn,
    kind: act.kind,
    label: title,
    subject: act.subject,
    direct: act.direct,
  };
  return event;
}

export function municipalContractEvents(
  snapshot: AlboPublicSnapshot,
  input: unknown = current,
): MunicipalActs {
  requireSafeContractSnapshot(input);
  const events = input.records.map(currentEvent);
  for (const item of snapshot.items ?? []) {
    const number = item.publication_number;
    if (
      !number ||
      item.verification_status !== "official_source_acquired" ||
      item.public_visibility !== "publishable"
    )
      continue;
    const review = reviewedActCig(number);
    if (!review || item.act_date !== review.date) continue;
    const event = identifiedAct(
      number,
      review.cig,
      review.date,
      review.title,
      "pdf",
    );
    event.cups = review.cup ? [review.cup] : [];
    event.albo = { provider: "pdf", page: review.page };
    events.push(event);
  }
  return {
    observedAt: input.observedAt,
    officialUrl: input.officialUrl,
    events,
  };
}
