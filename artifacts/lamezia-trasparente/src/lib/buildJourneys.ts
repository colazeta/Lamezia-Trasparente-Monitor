// Build-time join. The browser only receives the observations relating to this municipality.
import type { StaticContractsDataset } from "./staticContractsDataset";
import type { CanonicalProcurementEvent } from "./canonicalContractsDataset";
import { procurementHeading, procurementText } from "./procurementText";
import {
  isCancelled,
  type Journey,
  type Journeys,
  type JourneyEvent,
  type Kind,
  milestone,
  sortEvents,
} from "./contractJourney";
import { contractProjectContext } from "./contractProjectContext";
import { contractActEvidence, contractActPdf } from "./contractActEvidence";
import { contractPlan } from "./contractPlans";

type Award = {
  cig: string;
  outcome: string | null;
  awardDate: string | null;
  awardAmount: number | null;
  numberOfTenderers: number | null;
  awardCriterion: string | null;
  sourceArchiveUrl: string;
};
type Execution = {
  cig: string;
  kind: Kind;
  date: string;
  sourceArchiveUrl: string;
};
export type ContractObservation = {
  journeys: Journeys;
  awardsAt: string;
  executionAt: string;
};

function dated(value: string | null) {
  if (value == null) return null;
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !Number.isFinite(Date.parse(value)) ||
    !new Date(value).toISOString().startsWith(value)
  ) {
    throw new Error("Data non valida nel registro dei contratti");
  }
  return value;
}
function archive(url: string) {
  if (
    !/^https:\/\/dati\.anticorruzione\.it\/opendata\/download\/dataset\/[a-z\d_-]+\/filesystem\/[\w.-]+\.zip$/i.test(
      url,
    )
  )
    throw new Error("Archivio ANAC non riconosciuto");
  return url;
}
function localEvent(event: CanonicalProcurementEvent): JourneyEvent {
  const actions = event.administrativeActions;
  const kinds: Kind[] = [];
  // Only describe the act. Mentions of options, a specific CIG or a payment
  // request do not establish extensions, signatures or actual transfers.
  if (
    event.taxonomyStatus === "classified" &&
    event.contractIdentityCigs.length === 1
  ) {
    if (actions.includes("decisione_contrarre")) kinds.push("decision");
    if (actions.includes("gara")) kinds.push("selection");
    if (actions.includes("affidamento") || actions.includes("aggiudicazione"))
      kinds.push("award");
    if (actions.includes("sal")) kinds.push("progress");
    if (actions.includes("liquidazione")) kinds.push("liquidation");
  }
  const titles: Partial<Record<Kind, string>> = {
    decision: "decisione di contrarre",
    selection: "gara",
    award: "affidamento",
    progress: "stato di avanzamento",
    liquidation: "liquidazione",
  };
  return {
    kinds: kinds.length ? kinds : ["other"],
    label: kinds.length
      ? "Atto comunale · " + kinds.map((k) => titles[k]).join(" e ")
      : "Pubblicazione all’Albo",
    note: procurementText(event.description || event.title),
    date: dated(event.date),
    source: "Albo " + (event.publicationNumber ?? "comunale"),
    url: event.publicationNumber
      ? contractActPdf(event.publicationNumber)
      : undefined,
  };
}

export function buildJourneys(
  data: StaticContractsDataset,
  awards: { schemaVersion: string; generatedAt: string; records: Award[] },
  execution: {
    schemaVersion: string;
    generatedAt: string;
    records: Execution[];
    withheldCigs?: string[];
  },
): ContractObservation {
  if (
    awards.schemaVersion !== "anac-awards.v1" ||
    execution.schemaVersion !== "anac-execution.v1"
  )
    throw new Error("Tracciato ANAC non supportato");
  const awardMap = new Map(awards.records.map((a) => [a.cig, a]));
  if (awardMap.size !== awards.records.length)
    throw new Error("Più aggiudicazioni per lo stesso CIG");
  const executionMap = new Map<string, Execution[]>();
  for (const record of execution.records) {
    if (!Object.hasOwn(milestone, record.kind) || !dated(record.date))
      throw new Error("Fase ANAC non valida");
    const rows = executionMap.get(record.cig) ?? [];
    rows.push(record);
    executionMap.set(record.cig, rows);
  }
  const byCig = new Map(data.authorityDiscovery.records.map((r) => [r.cig, r]));
  const journeys: Journeys = {};
  for (const { cig, id, cup } of data.contracts) {
    if (!cig) continue;
    const record = byCig.get(cig);
    const award = awardMap.get(cig);
    const primaryOutcome = record?.outcome?.trim().toUpperCase() || null;
    const awardOutcome = award?.outcome?.trim().toUpperCase() || null;
    const disagreement =
      !!primaryOutcome && !!awardOutcome && primaryOutcome !== awardOutcome;
    const outcome = disagreement ? null : primaryOutcome || awardOutcome;
    const events: JourneyEvent[] = [];
    const row: Journey = {
      id,
      method: record?.procedureType
        ? procurementHeading(record.procedureType)
        : null,
      outcome,
      events,
    };
    if (disagreement || execution.withheldCigs?.includes(cig))
      row.withheld = true;
    const plan = contractPlan(cig);
    if (plan && (!cup || cup === plan.cup)) {
      row.cup = plan.cup;
      events.push({
        kinds: ["programme"],
        date: dated(plan.date),
        context: true,
        label: plan.label,
        note:
          plan.title +
          " · CUP " +
          plan.cup +
          ". Riguarda l’investimento, che può comprendere più contratti.",
        source: "Comune · pag. " + plan.page,
        url: plan.url + "#page=" + plan.page,
      });
    }
    const project = contractProjectContext(cig, cup);
    if (project) {
      row.cup = project.cup;
      row.project = { cup: project.cup, title: project.title };
      for (const notice of project.events)
        events.push({
          kinds: notice.also ? [notice.kind, notice.also] : [notice.kind],
          source: notice.source ?? "Avviso comunale",
          label: notice.label,
          ...(notice.note ? { note: notice.note } : {}),
          date: dated(notice.date),
          url: notice.url,
        });
    }
    for (const act of contractActEvidence(cig)) {
      row.headline = act.headline;
      events.push({
        kinds: act.also ? [act.kind, act.also] : [act.kind],
        date: dated(act.date),
        label: act.label,
        source: act.reference + " · pag. " + act.page,
        url: act.url,
      });
    }
    for (const act of data.procurementEvents) {
      if (
        act.contractIdentityCigs.includes(cig) &&
        act.contractIds.includes(id)
      )
        events.push(localEvent(act));
    }
    if (record) {
      if (record.submissionDeadline)
        row.deadline = dated(record.submissionDeadline) ?? undefined;
      if (record.publicationDate || record.procedureType)
        events.push({
          kinds: ["publication"],
          date: dated(record.publicationDate),
          source: "ANAC · CIG",
          archive: archive(record.sourceArchiveUrl),
          ...(!record.publicationDate
            ? { label: "Modalità della procedura" }
            : {}),
          note: row.method ?? undefined,
        });
      if (primaryOutcome || record.outcomeDate)
        events.push({
          kinds: ["outcome"],
          date: dated(record.outcomeDate),
          source: "ANAC · CIG",
          archive: archive(record.sourceArchiveUrl),
          label: record.outcomeDate
            ? "Comunicazione dell’esito"
            : "Esito della procedura",
          note: disagreement
            ? "Le fonti riportano esiti diversi. Verifica nella banca dati ANAC."
            : primaryOutcome
              ? procurementHeading(primaryOutcome)
              : "Esito non specificato",
        });
    }
    if (award && !disagreement && awardOutcome === "AGGIUDICATA") {
      if (
        award.awardAmount != null &&
        award.awardAmount > 0 &&
        Number.isFinite(award.awardAmount)
      )
        row.awardAmount = award.awardAmount;
      if (
        award.numberOfTenderers != null &&
        Number.isSafeInteger(award.numberOfTenderers) &&
        award.numberOfTenderers > 0
      )
        row.tenderers = award.numberOfTenderers;
      if (award.awardCriterion)
        row.criterion = procurementHeading(award.awardCriterion);
      events.push({
        kinds: ["award"],
        date: dated(award.awardDate),
        source: "ANAC · Aggiudicazioni",
        archive: archive(award.sourceArchiveUrl),
      });
    } else if (award && !primaryOutcome && awardOutcome) {
      events.push({
        kinds: ["outcome"],
        date: null,
        label: "Esito della procedura",
        note: procurementHeading(awardOutcome),
        source: "ANAC · Aggiudicazioni",
        archive: archive(award.sourceArchiveUrl),
      });
    }
    for (const fact of executionMap.get(cig) ?? []) {
      if (
        disagreement ||
        isCancelled(row) ||
        (fact.kind !== "design" &&
          award?.awardDate &&
          fact.date < award.awardDate)
      ) {
        row.withheld = true;
        continue;
      }
      events.push({
        kinds: [fact.kind],
        date: fact.date,
        source: "ANAC · Esecuzione",
        archive: archive(fact.sourceArchiveUrl),
      });
    }
    row.events = sortEvents(events);
    journeys[cig] = row;
  }
  return {
    journeys,
    awardsAt: awards.generatedAt,
    executionAt: execution.generatedAt,
  };
}
