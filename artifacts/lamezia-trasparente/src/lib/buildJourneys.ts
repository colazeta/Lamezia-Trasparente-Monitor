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
import { regionalProjectForContract, regionalProjectSource, regionalProjectSummary } from "./regionalContractProjects";
import { contractActEvidence, contractActPdf } from "./contractActEvidence";
import { JCITYGOV_ALBO_OFFICIAL_URL } from "./jcitygovAlboSnapshot";
import type { MunicipalReference } from "./contractJourney";
import type { CigDetail, CigDetails } from "./anacCigDetails";
import { tenderFacts } from "./contractTender";
import { bdncpUrlForCig } from "./bdncp";
import { calvarioActs } from "./contractCalvario";
import { priorActs } from "./contractPriorActs";
import { earlierPdf } from "./contractEarlierPdf";
import { delegatedActs } from "./contractDelegatedActs";
import { buyerActs, buyerLot, buyerOutcome } from "./contractBuyerActs";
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
  if (event.albo?.provider === "jcitygov") {
    const { kind, label, subject } = event.albo;
    return {
      kinds: kind === "progress" ? ["progress", "liquidation"] : [kind],
      label,
      note: subject,
      date: dated(event.date),
      source: "Albo " + event.publicationNumber,
      url: JCITYGOV_ALBO_OFFICIAL_URL,
    };
  }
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
  const pdf =
    event.publicationNumber && contractActPdf(event.publicationNumber);
  return {
    kinds: kinds.length ? kinds : ["other"],
    label: kinds.length
      ? "Atto comunale · " + kinds.map((k) => titles[k]).join(" e ")
      : "Pubblicazione all’Albo",
    note: procurementText(event.description || event.title),
    date: dated(event.date),
    source: "Albo " + (event.publicationNumber ?? "comunale"),
    url: pdf
      ? pdf + (event.albo?.provider === "pdf" ? "#page=" + event.albo.page : "")
      : undefined,
  };
}

const cents = (value: number) => Math.round(value * 100);

// Some tenders report the total award on every lot. Summing the lots would
// count it once per lot. When every lot is known and their values add up to
// that same total, each lot can only be worth its own value.
export function repeatedTenderAwards(
  awards: ReadonlyMap<string, Pick<Award, "awardAmount">>,
  cards: Iterable<Pick<CigDetail, "cig" | "tenderId" | "lotCount" | "tender">>,
) {
  const tenders = new Map<
    string,
    Pick<CigDetail, "cig" | "lotCount" | "tender">[]
  >();
  for (const card of cards) {
    if (!card.tenderId) continue;
    const lots = tenders.get(card.tenderId) ?? [];
    lots.push(card);
    tenders.set(card.tenderId, lots);
  }
  const repeated = new Map<string, { total: number; lots: number }>();
  for (const lots of tenders.values()) {
    const total = awards.get(lots[0].cig)?.awardAmount;
    if (
      !total ||
      lots.length < 2 ||
      !lots.every(
        (lot) =>
          lot.lotCount === lots.length &&
          lot.tender &&
          awards.get(lot.cig)?.awardAmount === total,
      ) ||
      lots.reduce((sum, lot) => sum + cents(lot.tender!), 0) !== cents(total)
    )
      continue;
    for (const lot of lots) repeated.set(lot.cig, { total, lots: lots.length });
  }
  return repeated;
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
  details?: CigDetails,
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
  const cards = new Map(details?.records.map((r) => [r.cig, r]));
  const repeated = repeatedTenderAwards(awardMap, cards.values());
  const journeys: Journeys = {};
  for (const { cig, id, cup: knownCup, procedureType } of data.contracts) {
    if (!cig) continue;
    const record = byCig.get(cig);
    const award = awardMap.get(cig);
    const card = cards.get(cig);
    const {
      ref,
      deadline,
      conflict,
      cup,
      outcome: primaryOutcome,
      outcomeDate,
    } = tenderFacts(record, card, knownCup);
    const buyer = buyerActs(cig);
    const awardOutcome = award?.outcome?.trim().toUpperCase() || null;
    const tenderOutcome = buyerOutcome(cig);
    const disagreement =
      conflict ||
      (!!tenderOutcome &&
        !!(primaryOutcome || awardOutcome) &&
        (primaryOutcome || awardOutcome) !== tenderOutcome) ||
      (!!primaryOutcome && !!awardOutcome && primaryOutcome !== awardOutcome);
    const outcome = disagreement
      ? null
      : primaryOutcome || awardOutcome || tenderOutcome;
    const events: JourneyEvent[] = [];
    const row: Journey = {
      id,
      method: ref.procedure ?? null,
      ...(cup ? { cup } : {}),
      ...(outcome && !primaryOutcome && !awardOutcome && tenderOutcome
        ? { buyerOutcome: true as const }
        : {}),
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
          ...(notice.dateLabel ? { dateLabel: notice.dateLabel } : {}),
          ...(notice.note ? { note: notice.note } : {}),
          date: dated(notice.date),
          url: notice.url,
        });
    }
    const regional =
      !row.withheld && !ref.discrepancies?.length
        ? regionalProjectForContract(cig, cup, data.procurementEvents)
        : undefined;
    if (regional) {
      row.regionalProject = { cup: regional.cup, title: regional.title };
      const source = regionalProjectSource(regional);
      events.push({
        kinds: ["programme"],
        date: dated(regional.date),
        context: true,
        label: regional.programme,
        note: regionalProjectSummary(regional),
        source: source.label,
        url: source.url,
      });
    }
    const acts: MunicipalReference[] = [];
    for (const act of contractActEvidence(cig)) {
      // A PDF may cite other lots. Its events retain their own dates, while
      // the source card uses the date of the act, never that of a cited fact.
      const number = act.reference.slice("Albo ".length);
      if (!acts.some((a) => a.number === number)) {
        const original = data.procurementEvents.find(
          (e) =>
            e.publicationNumber === number && e.albo?.provider !== "jcitygov",
        );
        acts.push({
          number,
          date: dated(original?.date ?? null),
          label: "Atto collegato",
          provider: "archive",
          url: act.url,
        });
      }
      row.headline = act.headline;
      events.push({
        kinds: act.also ? [act.kind, act.also] : [act.kind],
        date: dated(act.date),
        label: act.label,
        source: act.reference + " · pag. " + act.page,
        url: act.url,
      });
    }
    const lot = buyerLot(cig);
    if (lot && !row.headline) {
      row.headline = lot.title;
      row.tenderTitle = true;
    }
    if (cig === "93507399EC")
      row.headline =
        "Bonifica e messa in sicurezza dell’ex discarica di località Bagni";
    if (cig === "9476260921")
      row.headline = "Messa in sicurezza idrogeologica in località Calvario";
    for (const act of data.procurementEvents) {
      if (
        act.contractIdentityCigs.includes(cig) &&
        act.contractIds.includes(id)
      ) {
        const event = localEvent(act);
        const number = act.publicationNumber;
        // A clause extracted from the same PDF is more precise than its
        // catalogue entry. Keep the publication card and count the fact once.
        const detailed =
          number &&
          act.albo?.provider !== "jcitygov" &&
          events.some(
            (e) =>
              e.source.startsWith("Albo " + number + " · pag. ") &&
              e.date === event.date &&
              event.kinds.every((k) => e.kinds.includes(k)),
          );
        if (!detailed) events.push(event);
        if (!number) continue;
        if (act.albo?.provider === "jcitygov") {
          const { label, published, expires } = act.albo;
          acts.push({
            number,
            date: event.date,
            label,
            provider: "jcitygov",
            published,
            expires,
            url: event.url,
          });
        } else {
          const previous = acts.find(
            (a) => a.provider === "archive" && a.number === number,
          );
          const label =
            event.label?.replace(/^Atto comunale · (.)/, (_, initial: string) =>
              initial.toUpperCase(),
            ) ?? "Atto comunale";
          if (previous) {
            previous.label = label;
            previous.date = event.date;
            if (act.albo?.provider === "pdf") previous.url = event.url;
          } else {
            acts.push({
              number,
              date: event.date,
              label,
              provider: "archive",
              url: event.url,
            });
          }
        }
      }
    }
    if (acts.length) {
      row.acts = acts.sort(
        (a, b) =>
          (b.date ?? "").localeCompare(a.date ?? "") ||
          b.number.localeCompare(a.number, "it", { numeric: true }),
      );
      if (procedureType && / dichiarat[ao] nell'atto$/.test(procedureType)) {
        row.localMethod = procedureType.replace(
          / dichiarat[ao] nell'atto$/,
          "",
        );
      }
      if (record?.title)
        row.anacTitle = procurementHeading(procurementText(record.title));
      const latest = acts[0];
      if (latest?.provider === "jcitygov" && !row.headline) {
        const heading = events.find(
          (event) =>
            event.source === "Albo " + latest.number &&
            event.url === JCITYGOV_ALBO_OFFICIAL_URL,
        )?.note;
        // Very broad municipal subjects are not useful contract titles.
        // Fall back to the public lot title with its source made explicit.
        row.headline =
          row.anacTitle &&
          /^(?:Determina comunale|Servizi|Fornitura)$/.test(heading ?? "")
            ? row.anacTitle + " (ANAC)"
            : heading;
      }
    }
    if (cig === "93507399EC" || cig === "9476260921") row.tenderTitle = true;
    const localFacts = [
      ...earlierPdf(cig),
      ...priorActs(cig),
      ...calvarioActs(cig),
      ...delegatedActs(cig),
      ...buyer,
    ];
    for (const event of localFacts) {
      // Retain distinct evidence, including separately dated notices and acts.
      if (
        !events.some(
          (e) =>
            e.url === event.url &&
            e.date === event.date &&
            e.label === event.label,
        )
      )
        events.push({ ...event, date: dated(event.date) });
    }
    const direct = {
      source: "ANAC · Scheda CIG",
      url: bdncpUrlForCig(cig) ?? undefined,
    };
    const original = record
      ? { source: "ANAC · CIG", archive: archive(record.sourceArchiveUrl) }
      : direct;
    if (deadline) row.deadline = dated(deadline) ?? undefined;
    if (card?.creation)
      events.push({
        ...direct,
        kinds: ["creation"],
        date: dated(card.creation),
        note: "La data riguarda la registrazione del codice. La decisione di contrarre può avere una data diversa.",
      });
    if (
      card?.invitation &&
      !events.some(
        (e) =>
          !e.context &&
          e.kinds.includes("invitation") &&
          e.date === card.invitation,
      )
    )
      events.push({
        ...direct,
        kinds: ["invitation"],
        date: dated(card.invitation),
      });
    if (
      card?.perfected &&
      card.perfected !== ref.publication &&
      card.perfected !== card.creation
    )
      events.push({
        ...direct,
        kinds: ["perfected"],
        label: "Ultimo perfezionamento del CIG",
        date: dated(card.perfected),
      });
    if (ref.publication || row.method) {
      const combined =
        !!ref.publication &&
        card?.perfected === ref.publication &&
        card.perfected !== card.creation;
      events.push({
        ...(record?.publicationDate ||
        (!ref.publication && record?.procedureType)
          ? original
          : direct),
        kinds: combined ? ["publication", "perfected"] : ["publication"],
        date: dated(ref.publication),
        label: !ref.publication
          ? "Modalità della procedura"
          : combined
            ? "Pubblicazione e perfezionamento del CIG"
            : undefined,
        dateLabel: combined ? "Pubblicazione" : undefined,
        note: row.method ?? undefined,
      });
    }
    if (primaryOutcome || outcomeDate || conflict)
      events.push({
        ...(record?.outcomeDate || (!outcomeDate && record?.outcome)
          ? original
          : direct),
        kinds: ["outcome"],
        date: dated(outcomeDate),
        label: outcomeDate
          ? "Comunicazione dell’esito"
          : "Esito della procedura",
        note: disagreement
          ? "Le fonti riportano esiti diversi. Verifica nella banca dati ANAC."
          : primaryOutcome
            ? procurementHeading(primaryOutcome)
            : "Esito non specificato",
      });
    if (award && !disagreement && awardOutcome === "AGGIUDICATA") {
      if (award.awardDate) row.awardDate = award.awardDate;
      const shared = repeated.get(cig);
      // A cancelled code is often replaced by a new one for the same purchase.
      // Its amount stays in ANAC and never enters the totals here.
      if (shared && card?.tender && !card.cancelled) {
        row.awardAmount = card.tender;
        row.tenderAward = shared;
      } else if (
        !card?.cancelled &&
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
      const evidence =
        award.awardDate &&
        events.find(
          (e) =>
            e.date === award.awardDate &&
            e.kinds.includes("award") &&
            !e.context &&
            e.url,
        );
      if (evidence) evidence.archive = archive(award.sourceArchiveUrl);
      else
        events.push({
          kinds: ["award"],
          date: dated(award.awardDate),
          source: "ANAC · Aggiudicazioni",
          archive: archive(award.sourceArchiveUrl),
        });
    } else if (award && !disagreement && !primaryOutcome && awardOutcome) {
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
